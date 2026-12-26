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
const longStoryBatchPath = path.resolve(__dirname, "..", "..", "data", "curriculum", "adult-tide-atlas-001.json");
const longStoryBatch = JSON.parse(fs.readFileSync(longStoryBatchPath, "utf8"));
const kidsStoryBatchPath = path.resolve(__dirname, "..", "..", "data", "curriculum", "kids-wind-library-001.json");
const kidsStoryBatch = JSON.parse(fs.readFileSync(kidsStoryBatchPath, "utf8"));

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
      assert.ok(words.length >= 3, `${foundation.languageId} ${letter.letter} must have at least three words`);
      words.forEach((word) => assert.ok(word.sentences.length >= 3, `${foundation.languageId} ${word.word} must have at least three sentences`));
    });
  });
});

test("rejects a foundation missing one letter's group of examples", () => {
  const incompleteBatch = JSON.parse(JSON.stringify(foundationBatch));
  delete incompleteBatch.foundations[1].wordGroups.A;
  assert.throws(() => validateBatch(incompleteBatch), /مجموعة كلمات لكل حرف/);
});

test("rejects a word with fewer than three example sentences", () => {
  const incompleteBatch = JSON.parse(JSON.stringify(foundationBatch));
  incompleteBatch.foundations[1].wordGroups.A[0].sentences.pop();
  assert.throws(() => validateBatch(incompleteBatch), /ثلاث جمل على الأقل/);
});

test("rejects a letter with fewer than three example words", () => {
  const incompleteBatch = JSON.parse(JSON.stringify(foundationBatch));
  incompleteBatch.foundations[1].wordGroups.A.pop();
  assert.throws(() => validateBatch(incompleteBatch), /ثلاث كلمات على الأقل/);
});

test("validates the complete 20-page original story and its four aligned language editions", () => {
  assert.deepEqual(validateBatch(longStoryBatch), {
    batchId: "adult-tide-atlas-001",
    pathways: 0,
    foundations: 0,
    items: 4,
    chapters: 80
  });
  assert.deepEqual(longStoryBatch.items.map((item) => item.languageId).sort(), ["ar", "de", "en", "fr"]);

  const editions = longStoryBatch.items.map((item) => ({
    item,
    chapters: item.parts.flatMap((part) => part.chapters)
  }));
  editions.forEach(({ item, chapters }) => {
    assert.equal(item.audience, "adults");
    assert.equal(item.pageCount, 20);
    assert.equal(chapters.length, 20);
    chapters.forEach((chapter) => assert.ok(chapter.text.length >= 200, `${item.languageId} ${chapter.id} must contain full story text`));
  });
  editions.slice(1).forEach(({ chapters }) => {
    assert.deepEqual(chapters.map((chapter) => chapter.id), editions[0].chapters.map((chapter) => chapter.id));
  });
});

test("validates the first 100-sentence children's story page in all four languages", () => {
  const storyManifestPath = path.resolve(__dirname, "..", "..", "data", "curriculum", "stories-manifest.json");
  const storyManifest = JSON.parse(fs.readFileSync(storyManifestPath, "utf8"));
  const publicManifest = fs.readFileSync(path.resolve(__dirname, "..", "..", "public", "data", "curriculum", "stories-manifest.json"), "utf8");
  assert.deepEqual(validateBatch(kidsStoryBatch), {
    batchId: "kids-wind-library-page-001",
    pathways: 0,
    foundations: 0,
    items: 4,
    chapters: 4
  });
  assert.deepEqual(storyManifest.files, ["adult-tide-atlas-001.json", "kids-wind-library-001.json"]);
  assert.equal(publicManifest, `${JSON.stringify(storyManifest, null, 2)}\n`);
  assert.deepEqual(kidsStoryBatch.items.map((item) => item.languageId).sort(), ["ar", "de", "en", "fr"]);
  kidsStoryBatch.items.forEach((item) => {
    assert.equal(item.audience, "children");
    assert.equal(item.ageRange, "10–12");
    assert.equal(item.pageCount, 1);
    assert.equal(item.plannedPageCount, 50);
    const [chapter] = item.parts[0].chapters;
    const sentences = chapter.text.split(/\r?\n/u);
    assert.equal(sentences.length, 100, `${item.languageId} must have exactly 100 sentences`);
    assert.ok(sentences.every((sentence) => sentence.trim()));
  });

  const publicBatch = fs.readFileSync(path.resolve(__dirname, "..", "..", "public", "data", "curriculum", "kids-wind-library-001.json"), "utf8");
  assert.equal(publicBatch, `${JSON.stringify(kidsStoryBatch, null, 2)}\n`);
});
