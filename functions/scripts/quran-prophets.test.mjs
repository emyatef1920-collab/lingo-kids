import assert from "node:assert/strict";
import test from "node:test";
import {
  prophetStories,
  prophetStoryFilters,
  prophetStoryCount,
  filterProphetStories,
  getProphetStoryById,
  getProphetStoryText
} from "../../data/prophets.js";
import {
  quranReciters,
  tafsirEditions,
  quranRepeatPresets,
  clampRepeatCount,
  groupAyahsByPage,
  stripLeadingBasmala,
  surahShowsBasmalaHeader,
  getReciterLabel,
  formatAyahNumber
} from "../../data/quran-meta.js";

test("publishes twelve prophet and messenger stories with complete content", () => {
  assert.equal(prophetStoryCount, 12);
  assert.equal(prophetStories.length, 12);
  const ids = new Set();
  for (const story of prophetStories) {
    assert.ok(story.id && !ids.has(story.id), `duplicate or empty id: ${story.id}`);
    ids.add(story.id);
    assert.ok(story.name && story.title && story.summary && story.cover && story.era && story.place);
    assert.ok(["prophet", "messenger"].includes(story.kind));
    assert.equal(story.kindLabel, story.kind === "prophet" ? "نبي" : "رسول");
    assert.equal(typeof story.ululAzm, "boolean");
    assert.ok(story.sections.length >= 4, `${story.id} needs at least four sections`);
    for (const section of story.sections) {
      assert.ok(section.heading && section.text);
      assert.ok(section.text.length >= 80, `${story.id} section "${section.heading}" is too short`);
    }
    assert.ok(story.verses.length >= 2, `${story.id} needs at least two verses`);
    for (const verse of story.verses) {
      assert.match(verse.ref, /^[\u0600-\u06FF ]+: \d+$/u);
      assert.ok(verse.text.length >= 10);
    }
    assert.ok(story.lessons.length >= 3, `${story.id} needs at least three lessons`);
    assert.ok(getProphetStoryText(story).includes(story.name));
  }
  assert.equal(getProphetStoryById("yusuf").name, "يوسف عليه السلام");
  assert.equal(getProphetStoryById("unknown"), null);
});

test("filters stories by prophets, messengers, and ulul azm", () => {
  assert.deepEqual(prophetStoryFilters.map((filter) => filter.id), ["all", "prophets", "messengers", "ululazm"]);
  assert.equal(filterProphetStories("all").length, 12);
  const prophets = filterProphetStories("prophets");
  const messengers = filterProphetStories("messengers");
  const ululAzm = filterProphetStories("ululazm");
  assert.equal(prophets.length + messengers.length, 12);
  assert.ok(prophets.every((story) => story.kind === "prophet"));
  assert.ok(messengers.every((story) => story.kind === "messenger"));
  assert.equal(ululAzm.length, 5);
  assert.deepEqual(ululAzm.map((story) => story.id), ["nuh", "ibrahim", "musa", "isa", "muhammad"]);
  assert.ok(ululAzm.every((story) => story.ululAzm && story.kind === "messenger"));
});

test("exposes multiple verified reciters and tafsir editions", () => {
  assert.ok(quranReciters.length >= 12);
  const ids = new Set(quranReciters.map((reciter) => reciter.id));
  assert.equal(ids.size, quranReciters.length);
  for (const reciter of quranReciters) {
    assert.match(reciter.id, /^ar\.[a-z0-9]+$/);
    assert.ok(reciter.name && reciter.style && reciter.country);
    assert.ok(getReciterLabel(reciter).includes(reciter.name));
  }
  assert.ok(ids.has("ar.alafasy") && ids.has("ar.husary") && ids.has("ar.husarymujawwad") && ids.has("ar.abdulbasitmurattal"));
  assert.deepEqual(tafsirEditions.map((edition) => edition.id), ["ar.muyassar", "ar.jalalayn", "ar.qurtubi", "ar.baghawi"]);
  for (const edition of tafsirEditions) {
    assert.ok(edition.name && edition.short && edition.author);
  }
});

test("clamps repeated ayah and tafsir counts between 1 and 50", () => {
  assert.deepEqual(quranRepeatPresets, [1, 3, 5, 7, 10]);
  assert.equal(clampRepeatCount("7"), 7);
  assert.equal(clampRepeatCount(0), 1);
  assert.equal(clampRepeatCount(999), 50);
  assert.equal(clampRepeatCount("abc"), 3);
  assert.equal(clampRepeatCount(3.9), 3);
});

test("groups ayahs into ordered mushaf pages and keeps consecutive page numbers", () => {
  const ayahs = [
    { numberInSurah: 1, page: 2 },
    { numberInSurah: 2, page: 2 },
    { numberInSurah: 3, page: 3 },
    { numberInSurah: 4, page: 4 },
    { numberInSurah: 5, page: 4 },
    { numberInSurah: 6, page: 4 }
  ];
  const pages = groupAyahsByPage(ayahs);
  assert.deepEqual(pages.map((page) => page.page), [2, 3, 4]);
  assert.deepEqual(pages.map((page) => page.ayahs.length), [2, 1, 3]);
  assert.deepEqual(pages.flatMap((page) => page.ayahs.map((ayah) => ayah.numberInSurah)), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(groupAyahsByPage([]), []);
  const fallback = groupAyahsByPage([{ numberInSurah: 1 }, { numberInSurah: 2 }]);
  assert.equal(fallback.length, 1);
  assert.equal(fallback[0].ayahs.length, 2);
});

test("strips the leading basmala from the first ayah of a surah only", () => {
  assert.equal(stripLeadingBasmala("بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ الٓمٓ"), "الٓمٓ");
  assert.equal(stripLeadingBasmala("بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ"), "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ");
  assert.equal(stripLeadingBasmala("الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ"), "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ");
  assert.equal(surahShowsBasmalaHeader(1), false);
  assert.equal(surahShowsBasmalaHeader(9), false);
  assert.equal(surahShowsBasmalaHeader(2), true);
  assert.equal(surahShowsBasmalaHeader(112), true);
});

test("formats ayah numbers with Arabic-Indic digits", () => {
  assert.equal(formatAyahNumber(1), "١");
  assert.equal(formatAyahNumber(255), "٢٥٥");
  assert.equal(formatAyahNumber(286), "٢٨٦");
});
