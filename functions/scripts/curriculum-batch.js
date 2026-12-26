const languages = new Set(["ar", "en", "fr", "de"]);
const audiences = new Set(["children", "adults"]);
const cefrLevels = ["A1", "A2", "B1", "B2", "C1", "C2"];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function requireText(value, field, context) {
  assert(typeof value === "string" && value.trim().length > 0, `${context}: ${field} مطلوب.`);
}

function validateChapters(item, itemContext) {
  assert(Array.isArray(item.parts) && item.parts.length > 0, `${itemContext}: أضيفي جزءًا واحدًا على الأقل.`);
  const partIds = new Set();
  const chapterIds = new Set();

  item.parts.forEach((part, partIndex) => {
    const partContext = `${itemContext}، الجزء ${partIndex + 1}`;
    requireText(part.id, "id", partContext);
    requireText(part.title, "title", partContext);
    assert(!partIds.has(part.id), `${partContext}: معرّف الجزء مكرر (${part.id}).`);
    partIds.add(part.id);
    assert(Array.isArray(part.chapters) && part.chapters.length > 0, `${partContext}: أضيفي فصلًا واحدًا على الأقل.`);
    part.chapters.forEach((chapter, chapterIndex) => {
      const chapterContext = `${partContext}، الفصل ${chapterIndex + 1}`;
      requireText(chapter.id, "id", chapterContext);
      requireText(chapter.title, "title", chapterContext);
      requireText(chapter.text, "text", chapterContext);
      assert(chapter.text.length <= 200000, `${chapterContext}: النص يتجاوز 200,000 حرف.`);
      const compoundId = `${part.id}/${chapter.id}`;
      assert(!chapterIds.has(compoundId), `${chapterContext}: معرّف الفصل مكرر (${compoundId}).`);
      chapterIds.add(compoundId);
    });
  });
}

function validatePublishedRights(item, context) {
  if (!item.is_published) return;
  requireText(item.license_proof, "license_proof", context);
  requireText(item.source_name, "source_name", context);
  assert(/^\d{4}-\d{2}-\d{2}$/.test(item.reviewed_at || ""), `${context}: reviewed_at يجب أن يكون بصيغة YYYY-MM-DD.`);
  const parsed = new Date(`${item.reviewed_at}T00:00:00Z`);
  assert(Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === item.reviewed_at, `${context}: reviewed_at غير صالح.`);
  assert(item.reviewed_at <= new Date().toISOString().slice(0, 10), `${context}: reviewed_at لا يمكن أن يكون في المستقبل.`);
}

function validateFoundationWordGroups(foundation, context, letters) {
  if (foundation.wordGroups === undefined) return;
  assert(foundation.wordGroups && typeof foundation.wordGroups === "object" && !Array.isArray(foundation.wordGroups),
    `${context}: wordGroups يجب أن يكون كائنًا.`);
  assert(Object.keys(foundation.wordGroups).length === letters.size,
    `${context}: أضيفي مجموعة كلمات لكل حرف.`);
  Object.keys(foundation.wordGroups).forEach((letter) => {
    assert(letters.has(letter), `${context}: مجموعة الكلمات تحتوي حرفًا غير موجود (${letter}).`);
  });
  foundation.letters.forEach((letter, letterIndex) => {
    const examples = foundation.wordGroups[letter.letter];
    const letterContext = `${context}، الحرف ${letterIndex + 1}`;
    assert(Array.isArray(examples) && examples.length >= 3,
      `${letterContext}: أضيفي ثلاث كلمات على الأقل.`);
    examples.forEach((example, exampleIndex) => {
      const exampleContext = `${letterContext}، الكلمة ${exampleIndex + 1}`;
      ["word", "meaning", "pronunciation"].forEach((field) =>
        requireText(example[field], field, exampleContext)
      );
      assert(Array.isArray(example.sentences) && example.sentences.length >= 3,
        `${exampleContext}: أضيفي ثلاث جمل على الأقل.`);
      example.sentences.forEach((sentence, sentenceIndex) => {
        const sentenceContext = `${exampleContext}، الجملة ${sentenceIndex + 1}`;
        if (typeof sentence === "string") {
          requireText(sentence, "text", sentenceContext);
        } else {
          assert(sentence && typeof sentence === "object" && !Array.isArray(sentence),
            `${sentenceContext}: الجملة يجب أن تكون نصًا أو كائنًا.`);
          requireText(sentence.text, "text", sentenceContext);
        }
        if (typeof sentence === "object" && sentence.translation !== undefined) {
          requireText(sentence.translation, "translation", sentenceContext);
        }
      });
    });
  });
}

function validateBatch(batch) {
  assert(batch && typeof batch === "object" && !Array.isArray(batch), "ملف الدفعة يجب أن يحتوي كائن JSON.");
  assert(batch.schemaVersion === 1, "schemaVersion غير مدعوم؛ المطلوب 1.");
  requireText(batch.batch?.id, "batch.id", "الدفعة");
  requireText(batch.batch?.title, "batch.title", "الدفعة");
  assert(/^[a-z0-9][a-z0-9-]{2,63}$/.test(batch.batch.id), "batch.id يجب أن يستخدم أحرفًا لاتينية صغيرة وأرقامًا وواصلات.");
  assert(batch.batch.status === "published" || batch.batch.status === "draft", "batch.status يجب أن يكون published أو draft.");
  assert(Array.isArray(batch.pathways), "pathways يجب أن تكون مصفوفة.");
  assert(Array.isArray(batch.foundations), "foundations يجب أن تكون مصفوفة.");
  assert(Array.isArray(batch.items), "items يجب أن تكون مصفوفة.");

  const pathwayLanguages = new Set();
  batch.pathways.forEach((pathway) => {
    const context = `المسار ${pathway.languageId || ""}`;
    assert(languages.has(pathway.languageId), `${context}: languageId غير مدعوم.`);
    assert(languages.has(pathway.instructionLanguageId), `${context}: instructionLanguageId غير مدعوم.`);
    assert(!pathwayLanguages.has(pathway.languageId), `${context}: المسار مكرر.`);
    pathwayLanguages.add(pathway.languageId);
    requireText(pathway.title, "title", context);
    assert(pathway.is_published === true || pathway.is_published === false, `${context}: is_published يجب أن يكون قيمة منطقية.`);
    assert(Array.isArray(pathway.levels) && pathway.levels.length === cefrLevels.length, `${context}: يجب تضمين مستويات A1 إلى C2.`);
    pathway.levels.forEach((level, index) => {
      const levelContext = `${context} ${level.id || index + 1}`;
      assert(level.id === cefrLevels[index], `${levelContext}: ترتيب المستويات المطلوب A1 ثم A2 ثم B1 ثم B2 ثم C1 ثم C2.`);
      requireText(level.label, "label", levelContext);
      ["learningOutcomes", "grammar", "lexicalThemes", "assessmentCriteria"].forEach((field) => {
        assert(Array.isArray(level[field]) && level[field].length > 0, `${levelContext}: ${field} يجب أن تكون مصفوفة غير فارغة.`);
      });
      requireText(level.realWorldTask, "realWorldTask", levelContext);
      if (level.lessons !== undefined) {
        assert(Array.isArray(level.lessons), `${levelContext}: lessons يجب أن تكون مصفوفة.`);
      }
    });
  });

  const foundationIds = new Set();
  batch.foundations.forEach((foundation) => {
    const context = `التأسيس ${foundation.id || ""}`;
    requireText(foundation.id, "id", context);
    assert(!foundationIds.has(foundation.id), `${context}: معرّف مكرر.`);
    foundationIds.add(foundation.id);
    assert(languages.has(foundation.languageId), `${context}: languageId غير مدعوم.`);
    assert(languages.has(foundation.instructionLanguageId), `${context}: instructionLanguageId غير مدعوم.`);
    assert(audiences.has(foundation.audience), `${context}: audience غير مدعوم.`);
    requireText(foundation.title, "title", context);
    assert(Array.isArray(foundation.letters) && foundation.letters.length > 0, `${context}: أضيفي الحروف.`);
    assert(Array.isArray(foundation.numbers) && foundation.numbers.length > 0, `${context}: أضيفي الأعداد.`);
    if (foundation.wordGroups === undefined) {
      assert(Array.isArray(foundation.lessons) && foundation.lessons.length > 0, `${context}: أضيفي درسًا تأسيسيًا واحدًا على الأقل.`);
    }
    const letters = new Set();
    foundation.letters.forEach((letter, index) => {
      const letterContext = `${context}، الحرف ${index + 1}`;
      ["letter", "name", "sound"].forEach((field) =>
        requireText(letter[field], field, letterContext)
      );
      if (letter.ipa !== undefined) requireText(letter.ipa, "ipa", letterContext);
      if (foundation.wordGroups === undefined) {
        ["word", "meaning", "sentence", "audioText"].forEach((field) =>
          requireText(letter[field], field, letterContext)
        );
      }
      assert(!letters.has(letter.letter), `${letterContext}: الحرف مكرر.`);
      letters.add(letter.letter);
    });
    validateFoundationWordGroups(foundation, context, letters);
    const digits = new Set();
    foundation.numbers.forEach((number, index) => {
      const numberContext = `${context}، العدد ${index + 1}`;
      assert(Number.isInteger(number.digit) && number.digit >= 0 && number.digit <= 999, `${numberContext}: digit غير صالح.`);
      assert(!digits.has(number.digit), `${numberContext}: العدد مكرر.`);
      digits.add(number.digit);
      ["word", "pronunciation", "example", "sentence"].forEach((field) =>
        requireText(number[field], field, numberContext)
      );
    });
  });

  const itemIds = new Set();
  batch.items.forEach((item) => {
    const context = `المحتوى ${item.id || ""}`;
    requireText(item.id, "id", context);
    assert(/^[a-z0-9][a-z0-9-]{2,127}$/.test(item.id), `${context}: id يجب أن يكون ثابتًا ولاتينيًا.`);
    assert(!itemIds.has(item.id), `${context}: id مكرر.`);
    itemIds.add(item.id);
    assert(["story", "novel"].includes(item.contentType), `${context}: contentType يجب أن يكون story أو novel.`);
    assert(languages.has(item.languageId), `${context}: languageId غير مدعوم.`);
    assert(audiences.has(item.audience), `${context}: audience غير مدعوم.`);
    ["title", "summary", "author", "origin"].forEach((field) => requireText(item[field], field, context));
    validatePublishedRights(item, context);
    validateChapters(item, context);
  });

  const totalChapters = batch.items.reduce((total, item) =>
    total + item.parts.reduce((partTotal, part) => partTotal + part.chapters.length, 0), 0);
  return Object.freeze({
    batchId: batch.batch.id,
    pathways: batch.pathways.length,
    foundations: batch.foundations.length,
    items: batch.items.length,
    chapters: totalChapters
  });
}

module.exports = { validateBatch };
