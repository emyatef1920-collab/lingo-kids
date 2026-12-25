import assert from "node:assert/strict";
import test from "node:test";
import { findSpeechVoice, speakText, splitSpeechText, stopSpeaking } from "../../data/speech-synthesis.mjs";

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

test("waits for voices, chooses the requested language, and queues each narration chunk", async () => {
  const spoken = [];
  let voiceList = [];
  let listener;
  const synthesis = {
    cancelCalls: 0,
    cancel() { this.cancelCalls += 1; },
    getVoices() { return voiceList; },
    addEventListener(_name, callback) { listener = callback; },
    removeEventListener() { listener = null; },
    speak(utterance) { spoken.push(utterance); }
  };
  const createUtterance = (text) => ({ text });
  const pending = speakText("Bonjour. Comment allez-vous?", "fr-FR", {
    synthesis,
    createUtterance,
    voiceTimeoutMs: 100
  });
  voiceList = [{ lang: "fr-CA" }];
  listener();

  assert.equal(await pending, 1);
  assert.equal(synthesis.cancelCalls, 1);
  assert.equal(spoken.length, 1);
  assert.equal(spoken[0].lang, "fr-FR");
  assert.equal(spoken[0].voice, voiceList[0]);
});

test("reports unsupported narration and can cancel an in-flight voice lookup", async () => {
  await assert.rejects(() => speakText("texte", "fr-FR", { synthesis: null }), /غير مدعومة/u);

  let listener;
  const synthesis = {
    cancel() {},
    getVoices() { return []; },
    addEventListener(_name, callback) { listener = callback; },
    removeEventListener() {},
    speak() { assert.fail("cancelled speech must not start"); }
  };
  const pending = speakText("Hello.", "en-US", {
    synthesis,
    createUtterance: (text) => ({ text }),
    voiceTimeoutMs: 100
  });
  stopSpeaking(synthesis);
  listener();
  assert.equal(await pending, 0);
});
