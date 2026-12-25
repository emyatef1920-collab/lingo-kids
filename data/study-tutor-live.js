function toBase64(bytes) {
  let binary = "";
  for (let index = 0; index < bytes.length; index += 1) binary += String.fromCharCode(bytes[index]);
  return btoa(binary);
}

function fromBase64(value) {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

function toLiveSetupConfig(config) {
  return {
    generationConfig: {
      responseModalities: config.responseModalities,
      temperature: config.temperature,
      maxOutputTokens: config.maxOutputTokens
    },
    inputAudioTranscription: config.inputAudioTranscription,
    outputAudioTranscription: config.outputAudioTranscription,
    realtimeInputConfig: config.realtimeInputConfig,
    systemInstruction: config.systemInstruction
  };
}

function resampleTo16k(input, sourceRate) {
  const outputLength = Math.floor(input.length * 16000 / sourceRate);
  const output = new Int16Array(outputLength);
  for (let index = 0; index < outputLength; index += 1) {
    const position = index * sourceRate / 16000;
    const left = Math.floor(position);
    const right = Math.min(left + 1, input.length - 1);
    const fraction = position - left;
    const sample = input[left] * (1 - fraction) + input[right] * fraction;
    output[index] = Math.max(-1, Math.min(1, sample)) * (sample < 0 ? 32768 : 32767);
  }
  return output;
}

function audioBufferFromPcm(context, encoded, sampleRate) {
  const bytes = fromBase64(encoded);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const samples = Math.floor(bytes.byteLength / 2);
  const buffer = context.createBuffer(1, samples, sampleRate);
  const channel = buffer.getChannelData(0);
  for (let index = 0; index < samples; index += 1) channel[index] = view.getInt16(index * 2, true) / 32768;
  return buffer;
}

export async function startStudyTutorLive({
  token,
  model,
  config,
  stream,
  context = new AudioContext({ sampleRate: 16000 }),
  signal,
  onTurn,
  onStatus,
  onError
}) {
  const socketUrl = new URL("wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained");
  socketUrl.searchParams.set("access_token", token);
  const socket = new WebSocket(socketUrl);
  const microphone = context.createMediaStreamSource(stream);
  const processor = context.createScriptProcessor(1024, 1, 1);
  const mutedOutput = context.createGain();
  const audioSources = new Set();
  let nextPlaybackTime = 0;
  let setupComplete = false;
  let stopped = false;
  let inputText = "";
  let outputText = "";
  let setupTimer;
  let rejectReady = () => {};

  mutedOutput.gain.value = 0;
  microphone.connect(processor);
  processor.connect(mutedOutput);
  mutedOutput.connect(context.destination);

  const stopAudioOutput = () => {
    for (const source of audioSources) {
      try {
        source.stop();
      } catch {
        audioSources.delete(source);
      }
    }
    audioSources.clear();
    nextPlaybackTime = context.currentTime;
  };

  const stop = () => {
    if (stopped) return;
    stopped = true;
    clearTimeout(setupTimer);
    signal?.removeEventListener("abort", abortConnection);
    processor.onaudioprocess = null;
    microphone.disconnect();
    processor.disconnect();
    mutedOutput.disconnect();
    stream.getTracks().forEach((track) => track.stop());
    stopAudioOutput();
    if (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING) socket.close();
    void context.close();
    if (!setupComplete) rejectReady(new Error("تم إيقاف المحادثة الحية قبل الاتصال."));
  };

  const ready = new Promise((resolve, reject) => {
    rejectReady = reject;
    setupTimer = setTimeout(() => {
      reject(new Error("انتهت مهلة الاتصال بالمحادثة الحية."));
      stop();
    }, 15000);
    socket.addEventListener("open", () => {
      const setupModel = model.startsWith("models/") ? model : `models/${model}`;
      socket.send(JSON.stringify({
        setup: {
          model: setupModel,
          ...toLiveSetupConfig(config)
        }
      }));
    });
    socket.addEventListener("message", (event) => {
      let message;
      try {
        message = JSON.parse(event.data);
      } catch {
        onError(new Error("وصلت رسالة غير مفهومة من المحادثة الحية."));
        stop();
        return;
      }
      if (message.setupComplete) {
        setupComplete = true;
        clearTimeout(setupTimer);
        resolve();
        onStatus("المحادثة الحية جاهزة. تحدث الآن؛ يمكنك مقاطعة المدرس بصوتك.");
      }
      const serverContent = message.serverContent;
      if (!serverContent) return;
      if (serverContent.inputTranscription?.text) inputText += serverContent.inputTranscription.text;
      if (serverContent.outputTranscription?.text) outputText += serverContent.outputTranscription.text;
      if (serverContent.interrupted) stopAudioOutput();
      for (const part of serverContent.modelTurn?.parts || []) {
        const inlineData = part.inlineData || part.inline_data;
        if (inlineData?.mimeType?.startsWith("audio/pcm") && inlineData.data) {
          const source = context.createBufferSource();
          source.buffer = audioBufferFromPcm(context, inlineData.data, 24000);
          source.connect(context.destination);
          source.onended = () => audioSources.delete(source);
          const playbackStart = Math.max(context.currentTime, nextPlaybackTime);
          source.start(playbackStart);
          nextPlaybackTime = playbackStart + source.buffer.duration;
          audioSources.add(source);
        }
      }
      if (serverContent.turnComplete) {
        const turn = { userText: inputText.trim(), assistantText: outputText.trim() };
        inputText = "";
        outputText = "";
        if (turn.userText && turn.assistantText) onTurn(turn);
      }
    });
    socket.addEventListener("error", () => {
      const error = new Error("تعذّر الاتصال بخدمة المحادثة الحية.");
      if (!setupComplete) reject(error);
      else onError(error);
      stop();
    });
    socket.addEventListener("close", (event) => {
      if (!stopped) {
        const error = new Error(event.reason || "انقطع اتصال المحادثة الحية.");
        if (!setupComplete) reject(error);
        else onError(error);
        stop();
      }
    });
  });
  const abortConnection = () => stop();
  if (signal?.aborted) abortConnection();
  else signal?.addEventListener("abort", abortConnection, { once: true });

  processor.onaudioprocess = (event) => {
    if (!setupComplete || socket.readyState !== WebSocket.OPEN) return;
    const pcm = resampleTo16k(event.inputBuffer.getChannelData(0), context.sampleRate);
    socket.send(JSON.stringify({
      realtimeInput: {
        audio: {
          data: toBase64(new Uint8Array(pcm.buffer)),
          mimeType: "audio/pcm;rate=16000"
        }
      }
    }));
  };

  try {
    await ready;
    return { stop };
  } catch (error) {
    stop();
    throw error;
  }
}
