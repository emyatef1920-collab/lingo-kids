"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { validateBatch } = require("./curriculum-batch");

const batchPath = path.resolve(__dirname, "..", "..", "data", "curriculum", "ar-batch-001.json");
const batch = JSON.parse(fs.readFileSync(batchPath, "utf8"));
const foundationBatchPath = path.resolve(__dirname, "..", "..", "data", "curriculum", "foundation-languages-001.json");
const foundationBatch = JSON.parse(fs.readFileSync(foundationBatchPath, "utf8"));

test("validates the Arabic starter batch and its complete first catalog", () => {
  const summary = validateBatch(batch);
  assert.deepEqual(summary, {
    batchId: "ar-batch-001",
    pathways: 4,
    foundations: 1,
    items: 4,
    chapters: 20
  });
  assert.equal(batch.foundations[0].letters.length, 28);
  assert.deepEqual(batch.pathways[0].levels.map((level) => level.id), ["A1", "A2", "B1", "B2", "C1", "C2"]);
});

test("rejects repeated content identifiers before any Firestore writes", () => {
  const duplicateBatch = JSON.parse(JSON.stringify(batch));
  duplicateBatch.items[1].id = duplicateBatch.items[0].id;
  assert.throws(() => validateBatch(duplicateBatch), /id مكرر/);
});

test("rejects published content without a rights record", () => {
  const unverifiedBatch = JSON.parse(JSON.stringify(batch));
  delete unverifiedBatch.items[0].license_proof;
  assert.throws(() => validateBatch(unverifiedBatch), /license_proof مطلوب/);
});

test("rejects incomplete CEFR pathways", () => {
  const incompleteBatch = JSON.parse(JSON.stringify(batch));
  incompleteBatch.pathways[0].levels.pop();
  assert.throws(() => validateBatch(incompleteBatch), /مستويات A1 إلى C2/);
});

test("validates complete letter, word, sentence, and number data for all four foundations", () => {
  assert.deepEqual(validateBatch(foundationBatch), {
    batchId: "foundation-languages-001",
    pathways: 0,
    foundations: 4,
    items: 0,
    chapters: 0
  });

  const expectedLetters = { ar: 28, en: 26, fr: 26, de: 30 };
  foundationBatch.foundations.forEach((foundation) => {
    assert.equal(foundation.letters.length, expectedLetters[foundation.languageId]);
    assert.equal(foundation.numbers.length, 11);
    foundation.letters.forEach((letter) => {
      const words = foundation.wordGroups[letter.letter];
      assert.ok(words.length >= 2, `${foundation.languageId} ${letter.letter} must have two words`);
      words.forEach((word) => assert.ok(word.sentences.length >= 2));
    });
  });
});

test("rejects a foundation missing one letter's group of examples", () => {
  const incompleteBatch = JSON.parse(JSON.stringify(foundationBatch));
  delete incompleteBatch.foundations[1].wordGroups.A;
  assert.throws(() => validateBatch(incompleteBatch), /مجموعة كلمات لكل حرف/);
});

test("rejects a word with fewer than two example sentences", () => {
  const incompleteBatch = JSON.parse(JSON.stringify(foundationBatch));
  incompleteBatch.foundations[1].wordGroups.A[0].sentences.pop();
  assert.throws(() => validateBatch(incompleteBatch), /جملتين على الأقل/);
});
