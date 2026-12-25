import assert from "node:assert/strict";
import test from "node:test";
import { buildStoryFileName, buildStoryText } from "../../data/story-download.mjs";

test("builds a readable document for a single-text story", () => {
  const content = buildStoryText({
    title: "حديقة القمر",
    languageId: "ar",
    audience: "children",
    ageLabel: "6–9 سنوات",
    level: "المستوى الأول",
    summary: "تكتشف ليان حديقة صغيرة تضيء كلما زرعت فيها بذرة طيبة.",
    text: "في ليلة هادئة، وجدت ليان بذرة فضية.",
    source_name: "محتوى أصلي لمنصة نبض"
  }, { languageLabel: "العربية" });

  assert.match(content, /^حديقة القمر\n={40}/u);
  assert.match(content, /نبذة: تكتشف ليان/u);
  assert.match(content, /اللغة: العربية · الفئة: للأطفال · العمر: 6–9 سنوات · المستوى: المستوى الأول/u);
  assert.match(content, /في ليلة هادئة، وجدت ليان بذرة فضية\./u);
  assert.match(content, /المصدر: محتوى أصلي لمنصة نبض/u);
});

test("includes every part and chapter of a novel in order", () => {
  const content = buildStoryText({
    title: "الفانوس الصغير",
    languageId: "ar",
    audience: "children",
    ageRange: "8–12",
    author: "نص أصلي",
    level: "قراءة ممتعة",
    summary: "حكاية قصيرة.",
    parts: [
      { title: "الجزء الأول: الورق الملون", chapters: [
        { title: "الفكرة", text: "جمع ياسر أوراقًا ملونة." },
        { title: "التلوين", text: "لوّن الفانوس بألوان الشمس." }
      ] },
      { title: "الجزء الثاني: ضوء للجميع", chapters: [
        { title: "المساء", text: "حين أضاء الفانوس، ابتسم الجيران." }
      ] }
    ]
  }, { kind: "novel" });

  const order = ["الجزء الأول: الورق الملون", "الفكرة", "جمع ياسر أوراقًا ملونة.", "التلوين", "الجزء الثاني: ضوء للجميع", "المساء", "حين أضاء الفانوس، ابتسم الجيران."];
  let cursor = 0;
  for (const fragment of order) {
    const index = content.indexOf(fragment, cursor);
    assert.ok(index >= cursor, `missing or out of order: ${fragment}`);
    cursor = index + fragment.length;
  }
  assert.match(content, /المؤلف: نص أصلي/u);
});

test("prefers chapter parts over the plain text and keeps page paragraphs", () => {
  const content = buildStoryText({
    title: "رواية",
    languageId: "ar",
    text: "نص مختصر يجب ألا يظهر",
    parts: [
      { title: "الجزء الأول", chapters: [
        { title: "صفحة 1", text: "الفقرة الأولى.\n\nالفقرة الثانية." }
      ] }
    ]
  }, { kind: "novel" });

  assert.match(content, /الفقرة الأولى\.\n\nالفقرة الثانية\./u);
  assert.ok(!content.includes("نص مختصر يجب ألا يظهر"));
});

test("uses the built-in language label map when none is passed", () => {
  const content = buildStoryText({ title: "Bonjour", languageId: "fr", text: "Bonjour tout le monde." });
  assert.match(content, /اللغة: الفرنسية/u);
  assert.match(content, /Bonjour tout le monde\./u);
});

test("rejects content without any readable text", () => {
  assert.throws(() => buildStoryText({ title: "فارغة", text: "   " }), /لا يوجد نص لتحميله/u);
  assert.throws(() => buildStoryText({ title: "فارغة", parts: [{ title: "جزء", chapters: [{ title: "فصل", text: "" }] }] }), /لا يوجد نص لتحميله/u);
});

test("builds safe file names that keep Arabic titles", () => {
  assert.equal(buildStoryFileName({ title: "حديقة القمر" }), "حديقة القمر.txt");
  assert.equal(buildStoryFileName({ title: "  الفانوس / الصغير: نسخة*  " }), "الفانوس الصغير نسخة.txt");
  assert.equal(buildStoryFileName({ title: "   " }), "قصة.txt");
  assert.equal(buildStoryFileName({}), "قصة.txt");
  assert.ok(buildStoryFileName({ title: "عنوان".repeat(40) }).length <= 84);
});
