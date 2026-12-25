import assert from "node:assert/strict";
import test from "node:test";
import { buildFallbackSpeechUrls, findSpeechVoice, speakText, splitSpeechText, stopSpeaking } from "../../data/speech-synthesis.mjs";

function createAudioMock(created) {
  const audio = {
    url: "",
    paused: true,
    ended: false,
    onended: null,
    onerror: null,
    play() {
      audio.paused = false;
      return Promise.resolve();
    },
    pause() {
      audio.paused = true;
    },
    removeAttribute() {},
    load() {}
  };
  return {
    audio,
    createAudio(url) {
      audio.url = url;
      created.push(audio);
      return audio;
    }
  };
}

test("selects the exact or base-language voice without crossing languages", () => {
  const voices = [
    { lang: "en-GB" },
    { lang: "fr-CA" }
  ];
  assert.equal(findSpeechVoice(voices, "fr-FR"), voices[1]);
  assert.equal(findSpeechVoice(voices, "de-DE"), null);
});

test("splits long narration into bounded chunks without dropping text", () => {
  const text = Array.from({ length: 300 }, (_, index) => `Sentence ${index + 1}.`).join(" ");
  const chunks = splitSpeechText(text, 160);
  assert.ok(chunks.length > 1);
  assert.ok(chunks.every((chunk) => chunk.length <= 160));
  assert.equal(chunks.join(" ").replace(/\s+/gu, " "), text);
});

test("speaks synchronously with a matching voice and finishes on the last chunk", async () => {
  const spoken = [];
  let cancelCalls = 0;
  let ended = 0;
  const synthesis = {
    speaking: false,
    pending: false,
    cancel() { cancelCalls += 1; },
    getVoices() { return [{ lang: "en-GB" }, { lang: "fr-CA" }]; },
    speak(utterance) { spoken.push(utterance); }
  };
  const count = await speakText("Bonjour. Comment allez-vous?", "fr-FR", {
    synthesis,
    createUtterance: (text) => ({ text }),
    onEnd: () => { ended += 1; },
    startTimeout: 0
  });
  assert.equal(count, 1);
  assert.equal(cancelCalls, 0);
  assert.equal(spoken.length, 1);
  assert.equal(spoken[0].lang, "fr-FR");
  assert.equal(spoken[0].voice.lang, "fr-CA");
  spoken[0].onend();
  assert.equal(ended, 1);
});

test("falls back to audio narration when no local voice matches the language", async () => {
  const created = [];
  const { createAudio } = createAudioMock(created);
  let ended = 0;
  const synthesis = {
    speaking: false,
    pending: false,
    cancel() {},
    getVoices() { return [{ lang: "en-US" }]; },
    speak() { assert.fail("native speech must not start without a matching voice"); }
  };
  const count = await speakText("مرحبًا بكم في منصة نبض", "ar-SA", {
    synthesis,
    createAudio,
    onEnd: () => { ended += 1; }
  });
  assert.equal(count, 1);
  assert.equal(created.length, 1);
  assert.match(created[0].url, /tl=ar/);
  assert.equal(created[0].paused, false);
  created[0].onended();
  assert.equal(ended, 1);
});

test("hands over to audio narration when the native voice fails", async () => {
  const created = [];
  const { createAudio } = createAudioMock(created);
  const spoken = [];
  const synthesis = {
    speaking: false,
    pending: false,
    cancel() {},
    getVoices() { return [{ lang: "ar-SA" }]; },
    speak(utterance) { spoken.push(utterance); }
  };
  await speakText("مرحبًا", "ar-SA", {
    synthesis,
    createUtterance: (text) => ({ text }),
    createAudio,
    startTimeout: 0
  });
  assert.equal(spoken.length, 1);
  assert.equal(created.length, 0);
  spoken[0].onerror({ error: "synthesis-failed" });
  assert.equal(created.length, 1);
  assert.match(created[0].url, /tl=ar/);
});

test("hands over to audio narration when the native voice never starts", async () => {
  const created = [];
  const { createAudio } = createAudioMock(created);
  const spoken = [];
  let cancelCalls = 0;
  const synthesis = {
    speaking: false,
    pending: false,
    cancel() { cancelCalls += 1; },
    getVoices() { return [{ lang: "en-US" }]; },
    speak(utterance) { spoken.push(utterance); }
  };
  await speakText("Hello there", "en-US", {
    synthesis,
    createUtterance: (text) => ({ text }),
    createAudio,
    startTimeout: 20
  });
  assert.equal(spoken.length, 1);
  assert.equal(created.length, 0);
  await new Promise((resolve) => setTimeout(resolve, 70));
  assert.equal(created.length, 1);
  assert.ok(cancelCalls >= 1);
  assert.match(created[0].url, /tl=en/);
  assert.equal(created[0].paused, false);
});

test("keeps native narration when the voice starts before the timeout", async () => {
  const created = [];
  const { createAudio } = createAudioMock(created);
  const spoken = [];
  const synthesis = {
    speaking: false,
    pending: false,
    cancel() {},
    getVoices() { return [{ lang: "en-US" }]; },
    speak(utterance) { spoken.push(utterance); }
  };
  await speakText("Hello there", "en-US", {
    synthesis,
    createUtterance: (text) => ({ text }),
    createAudio,
    startTimeout: 25
  });
  spoken[0].onstart();
  await new Promise((resolve) => setTimeout(resolve, 70));
  assert.equal(created.length, 0);
});

test("plays long fallback narration chunk by chunk and stops on demand", async () => {
  const created = [];
  const { createAudio } = createAudioMock(created);
  let ended = 0;
  const text = Array.from({ length: 40 }, (_, index) => `هذه جملة رقم ${index + 1} لاختبار القراءة الطويلة.`).join(" ");
  const count = await speakText(text, "ar-SA", {
    synthesis: null,
    createAudio,
    onEnd: () => { ended += 1; }
  });
  assert.ok(count > 1);
  assert.equal(created.length, 1);
  for (let index = 1; index < count; index += 1) {
    created[index - 1].onended();
    assert.equal(created.length, index + 1);
  }
  assert.equal(ended, 0);
  const lastAudio = created[count - 1];
  stopSpeaking(null);
  assert.equal(lastAudio.paused, true);
  assert.equal(lastAudio.onended, null);
  assert.equal(ended, 0);
});

test("moves to the next audio provider when a chunk fails to load", async () => {
  const urls = [];
  const audios = [];
  const createAudio = (url) => {
    const audio = {
      url,
      onended: null,
      onerror: null,
      play() { return Promise.resolve(); },
      pause() {},
      removeAttribute() {},
      load() {}
    };
    urls.push(url);
    audios.push(audio);
    return audio;
  };
  await speakText("مرحبًا", "ar-SA", { synthesis: null, createAudio });
  audios[0].onerror();
  assert.equal(urls.length, 2);
  assert.match(urls[1], /translate\.google\.com/);
});

test("builds language-aware fallback URLs and rejects empty or unsupported speech", async () => {
  const urls = buildFallbackSpeechUrls("Bonjour", "fr-FR");
  assert.equal(urls.length, 2);
  assert.ok(urls.every((url) => url.includes("tl=fr")));
  await assert.rejects(() => speakText("   ", "ar-SA", { synthesis: null }), /لا يوجد نص/u);
  await assert.rejects(() => speakText("Hello", "en-US", { synthesis: null, allowFallback: false }), /غير مدعومة/u);
  const noVoice = {
    cancel() {},
    getVoices() { return [{ lang: "en-US" }]; },
    speak() {}
  };
  await assert.rejects(() => speakText("مرحبًا", "ar-SA", { synthesis: noVoice, allowFallback: false }), /لا يتوفر صوت/u);
});
