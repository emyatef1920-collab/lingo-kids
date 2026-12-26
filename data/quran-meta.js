// بيانات القارئين والتفسير وأدوات تنظيم أوجه المصحف (واجهة القرآن والأذكار).

export const quranReciters = [
  { id: "ar.alafasy", name: "مشاري راشد العفاسي", style: "مرتّل", country: "الكويت" },
  { id: "ar.husary", name: "محمود خليل الحصري", style: "مرتّل", country: "مصر" },
  { id: "ar.husarymujawwad", name: "محمود خليل الحصري", style: "مجوّد", country: "مصر" },
  { id: "ar.abdulbasitmurattal", name: "عبد الباسط عبد الصمد", style: "مرتّل", country: "مصر" },
  { id: "ar.abdulsamad", name: "عبد الباسط عبد الصمد", style: "تلاوة", country: "مصر" },
  { id: "ar.abdurrahmaansudais", name: "عبد الرحمن السديس", style: "مرتّل", country: "السعودية" },
  { id: "ar.shaatree", name: "أبو بكر الشاطري", style: "مرتّل", country: "السعودية" },
  { id: "ar.ahmedajamy", name: "أحمد بن علي العجمي", style: "مرتّل", country: "السعودية" },
  { id: "ar.hanirifai", name: "هاني الرفاعي", style: "مرتّل", country: "السعودية" },
  { id: "ar.hudhaify", name: "علي بن عبد الرحمن الحذيفي", style: "مرتّل", country: "السعودية" },
  { id: "ar.mahermuaiqly", name: "ماهر المعيقلي", style: "مرتّل", country: "السعودية" },
  { id: "ar.minshawi", name: "محمد صديق المنشاوي", style: "مرتّل", country: "مصر" },
  { id: "ar.minshawimujawwad", name: "محمد صديق المنشاوي", style: "مجوّد", country: "مصر" },
  { id: "ar.muhammadayyoub", name: "محمد أيوب", style: "مرتّل", country: "السعودية" },
  { id: "ar.muhammadjibreel", name: "محمد جبريل", style: "مرتّل", country: "مصر" },
  { id: "ar.saoodshuraym", name: "سعود الشريم", style: "مرتّل", country: "السعودية" },
  { id: "ar.abdullahbasfar", name: "عبد الله بصفر", style: "مرتّل", country: "السعودية" }
];

export const tafsirEditions = [
  { id: "ar.muyassar", name: "تفسير الميسر", short: "الميسر", author: "مجمع الملك فهد لطباعة المصحف الشريف" },
  { id: "ar.jalalayn", name: "تفسير الجلالين", short: "الجلالين", author: "جلال الدين المحلي وجلال الدين السيوطي" },
  { id: "ar.qurtubi", name: "تفسير القرطبي", short: "القرطبي", author: "أبو عبد الله محمد بن أحمد القرطبي" },
  { id: "ar.baghawi", name: "تفسير البغوي", short: "البغوي", author: "أبو محمد الحسين بن مسعود البغوي" }
];

export const quranRepeatPresets = [1, 3, 5, 7, 10];
export const quranRepeatMin = 1;
export const quranRepeatMax = 50;

export function clampRepeatCount(value, min = quranRepeatMin, max = quranRepeatMax) {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed)) return Math.min(Math.max(3, min), max);
  return Math.min(Math.max(parsed, min), max);
}

export function groupAyahsByPage(ayahs = []) {
  const pages = [];
  for (const ayah of ayahs) {
    const pageNumber = Number.isInteger(ayah?.page) && ayah.page > 0 ? ayah.page : null;
    const lastPage = pages[pages.length - 1];
    if (lastPage && (pageNumber === null || lastPage.page === pageNumber)) {
      lastPage.ayahs.push(ayah);
    } else {
      pages.push({ page: pageNumber ?? 1, ayahs: [ayah] });
    }
  }
  return pages;
}

const basmalaLetters = "بسم الله الرحمن الرحيم ";
const ignorableMark = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u200C-\u200F]/u;

function normalizeBasmalaChar(character) {
  if (character === "ٱ" || character === "أ" || character === "إ" || character === "آ") return "ا";
  if (character === "ى") return "ي";
  if (character === "\u00A0" || /\s/u.test(character)) return " ";
  return character;
}

export function stripLeadingBasmala(text) {
  const value = String(text ?? "");
  let consumed = 0;
  let matched = "";
  while (consumed < value.length && matched.length < basmalaLetters.length) {
    const character = value[consumed];
    if (ignorableMark.test(character)) {
      consumed += 1;
      continue;
    }
    const normalized = normalizeBasmalaChar(character);
    if (normalized !== basmalaLetters[matched.length]) return value;
    matched += normalized;
    consumed += 1;
  }
  if (matched !== basmalaLetters) return value;
  return value.slice(consumed).trim();
}

export function surahShowsBasmalaHeader(surahNumber) {
  return surahNumber !== 1 && surahNumber !== 9;
}

export function getReciterLabel(reciter) {
  return `${reciter.name} — ${reciter.style}`;
}

export function formatAyahNumber(ayahNumber) {
  const digits = "٠١٢٣٤٥٦٧٨٩";
  return String(ayahNumber).replace(/\d/g, (digit) => digits[Number(digit)]);
}
