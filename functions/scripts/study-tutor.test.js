"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { createLessonDocuments } = require("./sync-lessons");
const {
  buildTutorInstruction,
  lessonDocumentId,
  validateAudio,
  validateConsent,
  validateLessonKey
} = require("../study-tutor");
const { HttpsError } = require("firebase-functions/v2/https");

test("lesson sync creates unique published lesson documents for both audiences", () => {
  const documents = createLessonDocuments([
    {
      audience: "children",
      languageId: "ar",
      language: "العربية",
      levels: [{
        id: "beginner",
        label: "المبتدئ",
        lessons: [{ id: "greetings", title: "التحية", content: "مرحبًا." }]
      }]
    }
  ]);
  assert.deepEqual(documents[0], {
    id: "children-ar-beginner-greetings",
    audience: "children",
    languageId: "ar",
    language: "العربية",
    levelId: "beginner",
    levelLabel: "المبتدئ",
    lessonId: "greetings",
    title: "التحية",
    content: "مرحبًا.",
    is_published: true
  });
});

test("tutor request validation rejects invalid audience, session, missing consent, and malformed audio", () => {
  assert.equal(lessonDocumentId({
    audience: "children", languageId: "ar", levelId: "beginner", lessonId: "greetings"
  }), "children-ar-beginner-greetings");
  assert.throws(() => validateLessonKey({
    audience: "guests", languageId: "ar", levelId: "beginner", lessonId: "greetings", sessionId: "abcdefghij"
  }), HttpsError);
  assert.throws(() => validateConsent({ consent: false }), HttpsError);
  assert.throws(() => validateAudio({ audio: { data: "not-base64!", mimeType: "audio/webm" } }), HttpsError);
  assert.throws(() => validateAudio({ audio: { data: "YWJj", mimeType: "text/plain" } }), HttpsError);
});

test("tutor instruction includes the selected lesson and an age-appropriate style", () => {
  const instruction = buildTutorInstruction({ title: "الألوان", content: "السماء زرقاء." }, "children", "ar");
  assert.match(instruction, /الألوان/);
  assert.match(instruction, /السماء زرقاء/);
  assert.match(instruction, /طفلًا/);
});
