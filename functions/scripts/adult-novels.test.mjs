import assert from "node:assert/strict";
import test from "node:test";
import {
  ADULT_NOVEL_COUNT,
  ADULT_NOVEL_PAGE_COUNT,
  ADULT_NOVEL_SENTENCES_PER_PAGE,
  adultNovelGenres,
  adultNovels,
  getAdultNovelPages,
  getAdultNovelParts
} from "../../data/adult-novels.js";
import { buildStoryText } from "../../data/story-download.mjs";

test("exposes the four adult genres in the requested order", () => {
  assert.deepEqual(
    adultNovelGenres.map((genre) => [genre.id, genre.label]),
    [
      ["romance", "رومانسي"],
      ["drama", "درامي"],
      ["adventure", "مغامرات"],
      ["mystery", "غموض"]
    ]
  );
});

test("publishes 24 adult novels, six per genre, with complete metadata", () => {
  assert.equal(ADULT_NOVEL_COUNT, 24);
  assert.equal(adultNovels.length, 24);
  const ids = new Set();
  const genreCounts = new Map();
  for (const novel of adultNovels) {
    ids.add(novel.id);
    genreCounts.set(novel.genre, (genreCounts.get(novel.genre) || 0) + 1);
    assert.equal(novel.contentType, "novel");
    assert.equal(novel.audience, "adults");
    assert.equal(novel.languageId, "ar");
    assert.equal(novel.is_published, true);
    assert.ok(novel.license_proof);
    assert.ok(novel.reviewed_at);
    assert.equal(novel.generatedNovel, true);
    assert.equal(novel.pageCount, ADULT_NOVEL_PAGE_COUNT);
    assert.equal(novel.sentencesPerPage, ADULT_NOVEL_SENTENCES_PER_PAGE);
    assert.equal(novel.totalSentences, ADULT_NOVEL_PAGE_COUNT * ADULT_NOVEL_SENTENCES_PER_PAGE);
    assert.ok(novel.title && novel.summary && novel.cover);
    assert.ok(novel.genreLabel);
    assert.ok(novel.searchKeywords.includes(novel.genreLabel));
    assert.deepEqual(novel.parts, []);
  }
  assert.equal(ids.size, 24);
  for (const genre of adultNovelGenres) {
    assert.equal(genreCounts.get(genre.id), 6);
  }
});

test("generates four parts of four pages for every adult novel", () => {
  assert.equal(ADULT_NOVEL_PAGE_COUNT, 16);
  assert.equal(ADULT_NOVEL_SENTENCES_PER_PAGE, 12);
  let totalPages = 0;
  for (const novel of adultNovels) {
    const parts = getAdultNovelParts(novel.id);
    assert.equal(parts.length, 4);
    parts.forEach((part, partIndex) => {
      assert.match(part.title, new RegExp(`^الجزء ${["الأول", "الثاني", "الثالث", "الرابع"][partIndex]} · `, "u"));
      assert.equal(part.chapters.length, 4);
      part.chapters.forEach((chapter, chapterIndex) => {
        const pageNumber = partIndex * 4 + chapterIndex + 1;
        assert.equal(chapter.id, `${novel.id}-page-${String(pageNumber).padStart(3, "0")}`);
        assert.match(chapter.title, new RegExp(`^صفحة ${pageNumber} · `, "u"));
        assert.equal(chapter.sentences.length, 12);
        assert.equal(new Set(chapter.sentences).size, 12);
        assert.equal(chapter.text.replace(/\n\n/g, " "), chapter.sentences.join(" "));
        const paragraphs = chapter.text.split("\n\n");
        assert.equal(paragraphs.length, 4);
        paragraphs.forEach((paragraph, paragraphIndex) => {
          assert.equal(paragraph, chapter.sentences.slice(paragraphIndex * 3, paragraphIndex * 3 + 3).join(" "));
        });
        for (const sentence of chapter.sentences) {
          assert.ok(sentence.length > 0);
          assert.doesNotMatch(sentence, /[{}]/u);
        }
        assert.doesNotMatch(chapter.text, / في في /u);
      });
    });
    assert.equal(getAdultNovelPages(novel.id).length, 16);
    totalPages += getAdultNovelPages(novel.id).length;
  }
  assert.equal(totalPages, 24 * 16);
});

test("generation is deterministic and unknown ids return no parts", () => {
  const first = getAdultNovelPages("adult-novel-mystery-03");
  const second = getAdultNovelPages("adult-novel-mystery-03");
  assert.deepEqual(first, second);
  assert.equal(getAdultNovelParts("adult-novel-unknown").length, 0);
  assert.equal(getAdultNovelPages("adult-novel-unknown").length, 0);
});

test("each genre follows its own stage arc", () => {
  const expected = {
    romance: ["اللقاء", "التقارب", "العاصفة", "الاختيار"],
    drama: ["البداية", "التصاعد", "الانكشاف", "المواجهة"],
    adventure: ["النداء", "الرحلة", "الاختبار", "الكنز"],
    mystery: ["الغموض", "الخيوط", "الشك", "الحقيقة"]
  };
  for (const genre of adultNovelGenres) {
    const novel = adultNovels.find((item) => item.genre === genre.id);
    const pages = getAdultNovelPages(novel.id);
    [0, 4, 8, 12].forEach((pageIndex, stageIndex) => {
      assert.equal(pages[pageIndex].title, `صفحة ${pageIndex + 1} · ${expected[genre.id][stageIndex]}`);
    });
    assert.ok(pages.every((page) => page.text.length > 0));
  }
  const adventure = adultNovels.find((novel) => novel.id === "adult-novel-adventure-01");
  const allText = getAdultNovelPages(adventure.id).map((page) => page.text).join("\n");
  assert.match(allText, /الجزيرة المهجورة/u);
});

test("download text includes audience, genre, parts and pages", () => {
  const novel = adultNovels.find((item) => item.id === "adult-novel-romance-01");
  const content = buildStoryText({ ...novel, parts: getAdultNovelParts(novel.id) }, { kind: "novel", languageLabel: "العربية" });
  assert.match(content, /^مقهى على الرصيف المقابل\n={40}/u);
  assert.match(content, /اللغة: العربية · الفئة: للكبار · العمر: 16\+ · المؤلف: نصوص أصلية لمنصة نبض · النوع: رومانسي · المستوى: متوسط B1/u);
  assert.match(content, /الجزء الأول · اللقاء/u);
  assert.match(content, /صفحة 1 · اللقاء/u);
  assert.match(content, /الجزء الرابع · الاختيار/u);
  assert.match(content, /صفحة 16 · الاختيار/u);
  assert.match(content, /المصدر: محتوى أصلي لمنصة نبض/u);
});
