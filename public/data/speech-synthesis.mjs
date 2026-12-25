const maxUtteranceCharacters = 1800;
let activeRequest = 0;

export function findSpeechVoice(voices, language) {
  const normalizedLanguage = language.toLocaleLowerCase();
  const baseLanguage = normalizedLanguage.split("-")[0];
  return voices.find((voice) => voice.lang.toLocaleLowerCase() === normalizedLanguage) ||
    voices.find((voice) => voice.lang.toLocaleLowerCase().split("-")[0] === baseLanguage) ||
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

function getAvailableVoices(synthesis, timeoutMs) {
  const voices = synthesis.getVoices();
  if (voices.length) return Promise.resolve(voices);

  return new Promise((resolve) => {
    let timer;
    const finish = () => {
      clearTimeout(timer);
      synthesis.removeEventListener("voiceschanged", finish);
      resolve(synthesis.getVoices());
    };
    synthesis.addEventListener("voiceschanged", finish, { once: true });
    timer = setTimeout(finish, timeoutMs);
  });
}

export async function speakText(text, language, {
  synthesis = globalThis.speechSynthesis,
  createUtterance = (value) => new SpeechSynthesisUtterance(value),
  onError = () => {},
  onEnd = () => {},
  voiceTimeoutMs = 1200
} = {}) {
  if (!synthesis) throw new Error("ميزة الاستماع غير مدعومة في هذا المتصفح.");
  if (!String(text).trim()) throw new Error("لا يوجد نص لتشغيله.");

  const request = ++activeRequest;
  synthesis.cancel();
  const voices = await getAvailableVoices(synthesis, voiceTimeoutMs);
  if (request !== activeRequest) return 0;

  const voice = findSpeechVoice(voices, language);
  const chunks = splitSpeechText(text);
  if (!chunks.length) throw new Error("لا يوجد نص لتشغيله.");

  let errorReported = false;
  let ended = false;
  chunks.forEach((chunk, index) => {
    const utterance = createUtterance(chunk);
    utterance.lang = language;
    if (voice) utterance.voice = voice;
    utterance.onerror = (event) => {
      if (errorReported || ["canceled", "interrupted"].includes(event.error)) return;
      errorReported = true;
      onError(event.error === "language-unavailable"
        ? `لا يتوفر صوت ${language} على هذا الجهاز. ثبّت صوتًا لهذه اللغة من إعدادات النظام.`
        : `تعذّر تشغيل الصوت${event.error ? `: ${event.error}` : ""}.`);
    };
    if (index === chunks.length - 1) {
      utterance.onend = () => {
        if (ended || request !== activeRequest) return;
        ended = true;
        onEnd();
      };
    }
    synthesis.speak(utterance);
  });
  return chunks.length;
}

export function stopSpeaking(synthesis = globalThis.speechSynthesis) {
  activeRequest += 1;
  synthesis?.cancel();
}
