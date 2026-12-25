const languageLabels = {
  ar: "العربية",
  en: "الإنجليزية",
  de: "الألمانية",
  fr: "الفرنسية"
};

const titleDivider = "========================================";
const sectionDivider = "----------------------------------------";

function cleanText(value) {
  return String(value ?? "").replace(/\r\n?/g, "\n").trim();
}

export function buildStoryFileName(item) {
  const title = cleanText(item?.title)
    .replace(/[\\/:*?"<>|]+/g, " ")
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[.\s]+|[.\s]+$/g, "")
    .slice(0, 80)
    .trim();
  return `${title || "قصة"}.txt`;
}

export function buildStoryText(item, { kind = "story", languageLabel = "" } = {}) {
  const isNovel = kind === "novel";
  const title = cleanText(item?.title) || (isNovel ? "رواية" : "قصة");
  const lines = [title, titleDivider, ""];

  const summary = cleanText(item?.summary);
  if (summary) lines.push(`نبذة: ${summary}`, "");

  const meta = [];
  const language = languageLabel || languageLabels[item?.languageId] || cleanText(item?.language);
  if (language) meta.push(`اللغة: ${language}`);
  if (item?.audience) meta.push(`الفئة: ${item.audience === "children" ? "للأطفال" : "للكبار"}`);
  const ageLabel = cleanText(item?.ageLabel || item?.ageRange);
  if (ageLabel) meta.push(`العمر: ${ageLabel}`);
  if (isNovel && cleanText(item?.author)) meta.push(`المؤلف: ${cleanText(item.author)}`);
  if (isNovel && cleanText(item?.genreLabel)) meta.push(`النوع: ${cleanText(item.genreLabel)}`);
  const level = cleanText(item?.level);
  if (level) meta.push(`المستوى: ${level}`);
  if (meta.length) lines.push(meta.join(" · "), "");

  lines.push(titleDivider, "");

  let bodyWritten = false;
  const parts = Array.isArray(item?.parts) ? item.parts : [];
  for (const part of parts) {
    const chapters = (part?.chapters || []).filter((chapter) => cleanText(chapter?.text));
    if (!chapters.length) continue;
    const partTitle = cleanText(part?.title);
    if (partTitle) lines.push(partTitle, sectionDivider, "");
    for (const chapter of chapters) {
      const chapterTitle = cleanText(chapter.title);
      if (chapterTitle) lines.push(chapterTitle, "");
      lines.push(cleanText(chapter.text), "");
      bodyWritten = true;
    }
  }
  if (!bodyWritten) {
    const plainText = cleanText(item?.text);
    if (plainText) {
      lines.push(plainText, "");
      bodyWritten = true;
    }
  }
  if (!bodyWritten) throw new Error("لا يوجد نص لتحميله.");

  lines.push(titleDivider, "تم تجهيز هذا الملف من منصة نبض | منصة تعلّم اللغات للقراءة دون اتصال.");
  const sourceName = cleanText(item?.source_name);
  if (sourceName) lines.push(`المصدر: ${sourceName}`);
  return lines.join("\n");
}
