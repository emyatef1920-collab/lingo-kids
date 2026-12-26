const maxUtteranceCharacters = 180;
const fallbackChunkCharacters = 220;
const nativeStartTimeout = 1800;
let activeRequest = 0;
let fallbackAudio = null;
let nativeKeepAliveTimer = null;

function clearNativeKeepAlive() {
  if (nativeKeepAliveTimer === null) return;
  clearInterval(nativeKeepAliveTimer);
  nativeKeepAliveTimer = null;
}

export function findSpeechVoice(voices, language) {
  const normalizedLanguage = String(language || "").toLocaleLowerCase();
  const baseLanguage = normalizedLanguage.split("-")[0];
  return voices.find((voice) => String(voice.lang || "").toLocaleLowerCase() === normalizedLanguage) ||
    voices.find((voice) => String(voice.lang || "").toLocaleLowerCase().split("-")[0] === baseLanguage) ||
    null;
}

export function splitSpeechText(text, maxCharacters = maxUtteranceCharacters) {
  const normalized = String(text).trim();
  if (!normalized) return [];
  const sentences = normalized.match(/[^.!?؟。]+[.!?؟。]+[»"”’)\]]*|[^.!?؟。]+$/gu) || [normalized];
  const chunks = [];
  let current = "";

  const appendWords = (sentence) => {
    const words = sentence.trim().split(/\s+/u);
    for (const word of words) {
      if (word.length > maxCharacters) {
        if (current) chunks.push(current);
        current = "";
        for (let offset = 0; offset < word.length; offset += maxCharacters) {
          chunks.push(word.slice(offset, offset + maxCharacters));
        }
      } else if (!current) {
        current = word;
      } else if (current.length + word.length + 1 <= maxCharacters) {
        current += ` ${word}`;
      } else {
        chunks.push(current);
        current = word;
      }
    }
  };

  for (const sentence of sentences) {
    const trimmedSentence = sentence.trim();
    if (!trimmedSentence) continue;
    if (current && current.length + trimmedSentence.length + 1 > maxCharacters) {
      chunks.push(current);
      current = "";
    }
    if (trimmedSentence.length > maxCharacters) {
      appendWords(trimmedSentence);
    } else {
      current = current ? `${current} ${trimmedSentence}` : trimmedSentence;
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

export function buildFallbackSpeechUrls(text, language) {
  const languageCode = String(language || "ar").trim().toLowerCase().split("-")[0] || "ar";
  const encodedText = encodeURIComponent(text);
  return [
    `https://code.responsivevoice.org/getvoice.php?t=${encodedText}&tl=${languageCode}&sv=g1&vn=&pitch=0.5&rate=0.5&vol=1`,
    `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${languageCode}&q=${encodedText}`
  ];
}

function stopFallbackAudio() {
  const audio = fallbackAudio;
  fallbackAudio = null;
  if (!audio) return;
  audio.onended = null;
  audio.onerror = null;
  try { audio.pause(); } catch {}
  try { audio.removeAttribute("src"); audio.load(); } catch {}
}

function playFallbackSpeech(chunks, language, request, { createAudio, onEnd, onError, rate = 1 }) {
  let chunkIndex = 0;
  let sourceIndex = 0;
  let failed = false;

  const fail = () => {
    if (failed || request !== activeRequest) return;
    failed = true;
    stopFallbackAudio();
    onError("تعذّر تشغيل الصوت لهذا النص. تحقّق من الاتصال بالإنترنت ومن إعدادات صوت الجهاز.");
  };

  const playNext = () => {
    if (request !== activeRequest || failed) return;
    if (chunkIndex >= chunks.length) {
      stopFallbackAudio();
      onEnd();
      return;
    }
    const urls = buildFallbackSpeechUrls(chunks[chunkIndex], language);
    if (sourceIndex >= urls.length) {
      fail();
      return;
    }
    let audio;
    try {
      audio = createAudio(urls[sourceIndex]);
    } catch {
      sourceIndex += 1;
      playNext();
      return;
    }
    if (!audio || typeof audio.play !== "function") {
      fail();
      return;
    }
    fallbackAudio = audio;
    audio.preload = "auto";
    try { audio.playbackRate = rate; } catch {}
    audio.onended = () => {
      chunkIndex += 1;
      sourceIndex = 0;
      playNext();
    };
    audio.onerror = () => {
      if (request !== activeRequest) return;
      sourceIndex += 1;
      playNext();
    };
    let playback;
    try {
      playback = audio.play();
    } catch {
      sourceIndex += 1;
      playNext();
      return;
    }
    if (playback && typeof playback.catch === "function") {
      playback.catch((error) => {
        if (request !== activeRequest || failed) return;
        if (error && error.name === "NotAllowedError") {
          failed = true;
          stopFallbackAudio();
          onError("المتصفح منع تشغيل الصوت تلقائيًا. اضغط على زر الاستماع مرة أخرى.");
          return;
        }
        sourceIndex += 1;
        playNext();
      });
    }
  };

  playNext();
}

export async function speakText(text, language, {
  synthesis = globalThis.speechSynthesis,
  createUtterance = (value) => new SpeechSynthesisUtterance(value),
  createAudio = (url) => new Audio(url),
  onError = () => {},
  onEnd = () => {},
  allowFallback = true,
  rate = 1,
  chunkCharacters = maxUtteranceCharacters,
  fallbackChunkCharacters: fallbackChunkSize = fallbackChunkCharacters,
  startTimeout = nativeStartTimeout
} = {}) {
  const normalized = String(text).trim();
  if (!normalized) throw new Error("لا يوجد نص لتشغيله.");

  const request = ++activeRequest;
  clearNativeKeepAlive();
  stopFallbackAudio();
  const playbackRate = Math.min(2, Math.max(0.5, Number(rate) || 1));
  const hasNativeSynthesis = Boolean(synthesis && typeof synthesis.speak === "function");
  if (hasNativeSynthesis) {
    try {
      if (synthesis.speaking || synthesis.pending) synthesis.cancel();
    } catch {}
  }

  const voices = hasNativeSynthesis && typeof synthesis.getVoices === "function" ? synthesis.getVoices() : [];
  const voice = hasNativeSynthesis ? findSpeechVoice(voices, language) : null;

  if (voice) {
    const chunks = splitSpeechText(normalized, chunkCharacters);
    if (!chunks.length) throw new Error("لا يوجد نص لتشغيله.");
    let handedOff = false;
    let errorReported = false;
    let ended = false;
    let started = false;
    let startTimer = null;
    const clearStartTimer = () => {
      if (startTimer === null) return;
      clearTimeout(startTimer);
      startTimer = null;
    };
    const handOffToFallback = () => {
      clearStartTimer();
      clearNativeKeepAlive();
      if (handedOff || request !== activeRequest) return;
      handedOff = true;
      try { synthesis.cancel(); } catch {}
      if (!allowFallback) {
        onError("تعذّر تشغيل الصوت على هذا الجهاز.");
        return;
      }
      const audioChunks = splitSpeechText(normalized, fallbackChunkSize);
      if (!audioChunks.length) {
        onError("لا يوجد نص لتشغيله.");
        return;
      }
      playFallbackSpeech(audioChunks, language, request, { createAudio, onEnd, onError, rate: playbackRate });
    };
    chunks.forEach((chunk, index) => {
      const utterance = createUtterance(chunk);
      utterance.lang = language;
      utterance.voice = voice;
      utterance.rate = playbackRate;
      utterance.onstart = () => {
        started = true;
        clearStartTimer();
        if (nativeKeepAliveTimer === null) {
          nativeKeepAliveTimer = setInterval(() => {
            try {
              if (synthesis.speaking) synthesis.resume();
            } catch {}
          }, 5000);
        }
      };
      utterance.onerror = (event) => {
        if (request !== activeRequest || errorReported || handedOff) return;
        const error = (event && event.error) || "";
        if (["canceled", "interrupted"].includes(error)) return;
        errorReported = true;
        if (allowFallback) {
          handOffToFallback();
          return;
        }
        clearStartTimer();
        clearNativeKeepAlive();
        onError(error === "language-unavailable"
          ? `لا يتوفر صوت ${language} على هذا الجهاز. ثبّت صوتًا لهذه اللغة من إعدادات النظام.`
          : `تعذّر تشغيل الصوت${error ? `: ${error}` : ""}.`);
      };
      if (index === chunks.length - 1) {
        utterance.onend = () => {
          if (ended || handedOff || request !== activeRequest) return;
          ended = true;
          clearStartTimer();
          clearNativeKeepAlive();
          onEnd();
        };
      }
      synthesis.speak(utterance);
    });
    if (startTimeout > 0 && !started) {
      startTimer = setTimeout(() => {
        if (started || handedOff || ended || request !== activeRequest) return;
        handOffToFallback();
      }, startTimeout);
    }
    return chunks.length;
  }

  if (!allowFallback) {
    if (!hasNativeSynthesis) throw new Error("ميزة الاستماع غير مدعومة في هذا المتصفح.");
    throw new Error(`لا يتوفر صوت ${language} على هذا الجهاز. ثبّت صوتًا لهذه اللغة من إعدادات النظام.`);
  }

  const audioChunks = splitSpeechText(normalized, fallbackChunkSize);
  if (!audioChunks.length) throw new Error("لا يوجد نص لتشغيله.");
  playFallbackSpeech(audioChunks, language, request, { createAudio, onEnd, onError, rate: playbackRate });
  return audioChunks.length;
}

export function stopSpeaking(synthesis = globalThis.speechSynthesis) {
  activeRequest += 1;
  clearNativeKeepAlive();
  stopFallbackAudio();
  try { synthesis?.cancel(); } catch {}
}
