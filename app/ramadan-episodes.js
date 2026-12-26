import { RAMADAN_BEDTIME_STORIES } from "./ramadan-stories/index.js";

export const RAMADAN_EPISODES_STORAGE_KEY = "nabd.admin.ramadan.v1";
export const RAMADAN_PROGRESS_STORAGE_KEY = "nabd.ramadanProgress.v1";
export const MAX_RAMADAN_EPISODES = 100;
export const MAX_RAMADAN_SEGMENTS = 80;
export const MAX_RAMADAN_SEGMENT_CHARS = 3000;
export const MAX_RAMADAN_CHOICES = 8;
export const MAX_RAMADAN_CHILD_NAME = 80;
export const RAMADAN_CHILD_OFFER_PRICE = "20 ج";
export const RAMADAN_EID_SONG_PRICE = "20 ج";
export const RAMADAN_SEASON_START = "2027-02-08";
export const RAMADAN_SEASON_DAYS = 30;
export const RAMADAN_NARRATION_RATE = 0.52;
export const RAMADAN_NARRATION_BASE_WPM = 130;
export const RAMADAN_SEGMENT_PAUSE_MS = 2500;

export const RAMADAN_SUPPORT_CONTACTS = Object.freeze([
  Object.freeze({ display: "01141754681", international: "201141754681" }),
  Object.freeze({ display: "01011998109", international: "201011998109" })
]);

const LEGACY_DEFAULT_RAMADAN_IDS = new Set([
  "ramadan-noor-fanoos",
  "ramadan-sahoor-khair",
  "ramadan-eid-hilal",
  "ramadan-fanoos-karam",
  "ramadan-sabr-madfa",
  "ramadan-laylat-qadr",
  "ramadan-eid-hakeeba",
  "ramadan-hasanat-daftar"
]);

export function buildRamadanChildOfferMessage({ childName = "", episodeTitle = "" } = {}) {
  const child = cleanLine(childName, MAX_RAMADAN_CHILD_NAME) || "طفلي";
  const episode = cleanLine(episodeTitle, 200) || `الحلقة القادمة باسم ${child}`;
  return `مرحبًا فريق نبض، أرغب في تفعيل باقة «حلقة باسم طفلك» (${RAMADAN_CHILD_OFFER_PRICE}). اسم الطفل: ${child} — عنوان الحلقة: ${episode}.`;
}

export function buildRamadanChildOfferHref(international, details = {}) {
  const digits = String(international ?? "").replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(buildRamadanChildOfferMessage(details))}`;
}

export function buildRamadanEidSongMessage({ childName = "" } = {}) {
  const child = cleanLine(childName, MAX_RAMADAN_CHILD_NAME) || "طفلي";
  return `مرحبًا فريق نبض، أرغب في حجز اسم طفلي في أغنية العيد مقابل سعر رمزي ${RAMADAN_EID_SONG_PRICE} فقط. اسم الطفل: ${child}.`;
}

export function buildRamadanEidSongHref(international, details = {}) {
  const digits = String(international ?? "").replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(buildRamadanEidSongMessage(details))}`;
}

function cleanLine(value, maxLength = 4000) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, maxLength);
}

function cleanId(value, maxLength = 160) {
  return cleanLine(value, maxLength).replace(/\s+/g, "-");
}

function normalizeTimestamp(value) {
  return typeof value === "string" && value.trim() ? value.trim() : new Date().toISOString();
}

export function countRamadanWords(text) {
  return String(text ?? "").trim().split(/\s+/u).filter(Boolean).length;
}

function episodeSegments(episodeOrSegments) {
  if (Array.isArray(episodeOrSegments)) return episodeOrSegments.map((segment) => String(segment ?? "")).filter(Boolean);
  if (episodeOrSegments && Array.isArray(episodeOrSegments.segments)) {
    return episodeOrSegments.segments.map((segment) => String(segment ?? "")).filter(Boolean);
  }
  return [];
}

export function estimateRamadanEpisodeSeconds(episodeOrSegments) {
  const segments = episodeSegments(episodeOrSegments);
  if (!segments.length) return 0;
  const wordsPerMinute = RAMADAN_NARRATION_BASE_WPM * RAMADAN_NARRATION_RATE;
  const words = segments.reduce((total, segment) => total + countRamadanWords(segment), 0);
  const speechSeconds = (words / wordsPerMinute) * 60;
  const pauseSeconds = Math.max(0, segments.length - 1) * (RAMADAN_SEGMENT_PAUSE_MS / 1000);
  return Math.round(speechSeconds + pauseSeconds);
}

export function estimateRamadanEpisodeMinutes(episodeOrSegments) {
  return estimateRamadanEpisodeSeconds(episodeOrSegments) / 60;
}

export function formatRamadanDuration(episodeOrSegments) {
  const minutes = Math.max(1, Math.round(estimateRamadanEpisodeMinutes(episodeOrSegments)));
  return `≈ ${minutes} دقيقة`;
}

export function parseRamadanStory(text) {
  const lines = String(text ?? "").split(/\r?\n/).map((line) => line.replace(/\s+/g, " ").trim()).filter(Boolean);
  if (!lines.length) throw new Error("اكتب نص الحكاية أولًا: مقطع واحد أو أكثر، كل مقطع في سطر منفصل.");
  if (lines.length > MAX_RAMADAN_SEGMENTS) throw new Error(`الحد الأقصى ${MAX_RAMADAN_SEGMENTS} مقطعًا للحكاية الواحدة.`);
  return lines.map((line, index) => {
    if (line.length > MAX_RAMADAN_SEGMENT_CHARS) throw new Error(`المقطع ${index + 1} أطول من ${MAX_RAMADAN_SEGMENT_CHARS} حرف. اجعله أقصر.`);
    return line;
  });
}

export function formatRamadanStory(segments) {
  return episodeSegments(segments).join("\n");
}

export function normalizeRamadanSeasonStart(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value ?? "").trim());
  if (!match) return "";
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const stamp = Date.UTC(year, month - 1, day);
  const date = new Date(stamp);
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return "";
  return `${match[1]}-${match[2]}-${match[3]}`;
}

function ramadanDateStamp(value) {
  const normalized = normalizeRamadanSeasonStart(value) || RAMADAN_SEASON_START;
  const [year, month, day] = normalized.split("-").map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / 86400000);
}

function localDateStamp(now) {
  const date = now instanceof Date ? now : new Date(now);
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}

export function getRamadanDayNumber(now = new Date(), seasonStart = RAMADAN_SEASON_START) {
  return localDateStamp(now) - ramadanDateStamp(seasonStart) + 1;
}

export function getRamadanEpisodeReleaseDate(episode, seasonStart = RAMADAN_SEASON_START) {
  const releaseDay = Number(episode?.releaseDay) || 0;
  if (releaseDay < 1) return null;
  return new Date((ramadanDateStamp(seasonStart) + releaseDay - 1) * 86400000);
}

export function isRamadanEpisodeUnlocked(episode, { now = new Date(), seasonStart = RAMADAN_SEASON_START } = {}) {
  const releaseDay = Number(episode?.releaseDay) || 0;
  if (releaseDay < 1) return true;
  return getRamadanDayNumber(now, seasonStart) >= releaseDay;
}

export function getRamadanSeasonStatus({ now = new Date(), seasonStart = RAMADAN_SEASON_START } = {}) {
  const day = getRamadanDayNumber(now, seasonStart);
  const startStamp = ramadanDateStamp(seasonStart);
  return {
    day,
    beforeStart: day < 1,
    finished: day > RAMADAN_SEASON_DAYS,
    episodeDay: Math.min(Math.max(day, 1), RAMADAN_SEASON_DAYS),
    startDate: new Date(startStamp * 86400000)
  };
}

export function sortRamadanEpisodesByRelease(episodes) {
  return (Array.isArray(episodes) ? episodes : []).slice().sort((a, b) => {
    const dayA = Number(a?.releaseDay) || 0;
    const dayB = Number(b?.releaseDay) || 0;
    if (dayA !== dayB) return dayA - dayB;
    return String(a?.title ?? "").localeCompare(String(b?.title ?? ""), "ar");
  });
}

function defaultEpisodeFromStory(story) {
  const segments = Object.freeze(story.segments.map((segment) => cleanLine(segment, MAX_RAMADAN_SEGMENT_CHARS)));
  return Object.freeze({
    id: `ramadan-bedtime-${String(story.night).padStart(2, "0")}`,
    title: story.title,
    summary: story.summary,
    childName: "",
    age: story.age,
    duration: formatRamadanDuration({ segments }),
    releaseDay: story.night,
    segments,
    quiz: null,
    hidden: false,
    updatedAt: "2026-12-25T00:00:00.000Z",
    updatedBy: "إدارة نبض"
  });
}

export const DEFAULT_RAMADAN_EPISODES = Object.freeze(
  RAMADAN_BEDTIME_STORIES.map(defaultEpisodeFromStory)
);

export function parseRamadanQuiz({ question, choicesText } = {}) {
  const prompt = String(question ?? "").trim();
  const rawChoices = String(choicesText ?? "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (!prompt && !rawChoices.length) return null;
  if (!prompt) throw new Error("أدخل نص السؤال أو اترك السؤال والخيارات فارغة تمامًا.");
  if (rawChoices.length < 2) throw new Error("أضف خيارين على الأقل لسؤال النهاية.");
  if (rawChoices.length > MAX_RAMADAN_CHOICES) throw new Error(`الحد الأقصى ${MAX_RAMADAN_CHOICES} خيارات للسؤال الواحد.`);
  const choices = [];
  let answerIndex = -1;
  rawChoices.forEach((line, index) => {
    const isCorrect = line.startsWith("*");
    const text = (isCorrect ? line.slice(1) : line).trim();
    if (!text) throw new Error(`الخيار ${index + 1} فارغ.`);
    if (text.length > 300) throw new Error(`الخيار ${index + 1} أطول من 300 حرف.`);
    if (isCorrect) {
      if (answerIndex >= 0) throw new Error("ضع نجمة (*) قبل إجابة صحيحة واحدة فقط.");
      answerIndex = choices.length;
    }
    choices.push(text);
  });
  if (answerIndex < 0) throw new Error("ضع نجمة (*) قبل الإجابة الصحيحة.");
  return { prompt, choices, answerIndex };
}

export function formatRamadanQuizChoices(quiz) {
  if (!quiz || !Array.isArray(quiz.choices)) return "";
  return quiz.choices
    .map((choice, index) => `${index === quiz.answerIndex ? "*" : ""}${choice}`)
    .join("\n");
}

function normalizeRamadanQuiz(raw) {
  if (!raw || typeof raw !== "object") return null;
  const prompt = cleanLine(raw.prompt ?? raw.question, 400);
  if (!prompt) return null;
  const choices = (Array.isArray(raw.choices) ? raw.choices : [])
    .map((choice) => cleanLine(choice, 300))
    .filter(Boolean)
    .slice(0, MAX_RAMADAN_CHOICES);
  const answerIndex = Number(raw.answerIndex);
  if (choices.length < 2 || !Number.isInteger(answerIndex) || answerIndex < 0 || answerIndex >= choices.length) return null;
  return { prompt, choices, answerIndex };
}

function normalizeReleaseDay(raw) {
  const candidate = raw.releaseDay ?? raw.night ?? raw.day;
  const day = Number(candidate);
  if (!Number.isFinite(day)) return 0;
  const rounded = Math.trunc(day);
  return rounded >= 1 && rounded <= RAMADAN_SEASON_DAYS ? rounded : 0;
}

function normalizeSegments(raw) {
  let source = Array.isArray(raw.segments) ? raw.segments : null;
  if (!source && Array.isArray(raw.scenes)) {
    source = raw.scenes.map((scene) => scene?.dialogue || scene?.visual || "");
  }
  if (!source) return [];
  return source
    .map((segment) => cleanLine(typeof segment === "string" ? segment : segment?.text ?? segment?.content ?? "", MAX_RAMADAN_SEGMENT_CHARS))
    .filter(Boolean)
    .slice(0, MAX_RAMADAN_SEGMENTS);
}

export function normalizeRamadanEpisode(raw) {
  if (!raw || typeof raw !== "object") return null;
  const id = cleanId(raw.id, 120);
  const title = cleanLine(raw.title, 200);
  if (!id || !title) return null;
  const segments = normalizeSegments(raw);
  if (!segments.length) return null;
  return {
    id,
    title,
    summary: cleanLine(raw.summary, 400),
    childName: cleanLine(raw.childName, MAX_RAMADAN_CHILD_NAME),
    age: cleanLine(raw.age, 80) || "لكل الأعمار",
    duration: formatRamadanDuration({ segments }),
    releaseDay: normalizeReleaseDay(raw),
    segments,
    quiz: normalizeRamadanQuiz(raw.quiz),
    hidden: raw.hidden === true,
    updatedAt: normalizeTimestamp(raw.updatedAt),
    updatedBy: cleanLine(raw.updatedBy, 200)
  };
}

function normalizeEpisodeList(list) {
  const seen = new Set();
  const result = [];
  for (const item of list) {
    const episode = normalizeRamadanEpisode(item);
    if (!episode || seen.has(episode.id)) continue;
    seen.add(episode.id);
    result.push(episode);
    if (result.length >= MAX_RAMADAN_EPISODES) break;
  }
  return result;
}

export function normalizeRamadanEpisodes(raw) {
  if (!Array.isArray(raw)) return [];
  if (!raw.length) return [];
  const keptRaw = [];
  let sawLegacy = false;
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const id = cleanId(item.id, 120);
    if (LEGACY_DEFAULT_RAMADAN_IDS.has(id)) {
      sawLegacy = true;
      continue;
    }
    if (!Array.isArray(item.segments) && (Array.isArray(item.scenes) || item.youtubeId || item.youtubeUrl || item.youtube)) {
      sawLegacy = true;
    }
    keptRaw.push(item);
  }
  const kept = normalizeEpisodeList(keptRaw);
  if (!sawLegacy) return kept;
  const defaults = DEFAULT_RAMADAN_EPISODES.map((episode) => normalizeRamadanEpisode(episode));
  const defaultIds = new Set(defaults.map((episode) => episode.id));
  const merged = defaults.concat(kept.filter((episode) => !defaultIds.has(episode.id)));
  return merged.slice(0, MAX_RAMADAN_EPISODES);
}

export function normalizeRamadanSetting(raw) {
  if (!raw) return null;
  if (Array.isArray(raw)) return normalizeRamadanEpisodes(raw);
  if (typeof raw === "object" && Array.isArray(raw.episodes)) return normalizeRamadanEpisodes(raw.episodes);
  return null;
}

export function readStoredRamadanEpisodes() {
  try {
    const raw = globalThis.localStorage?.getItem(RAMADAN_EPISODES_STORAGE_KEY);
    if (raw === null || raw === undefined) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return normalizeRamadanEpisodes(parsed);
  } catch (error) {
    return null;
  }
}

export function readRamadanEpisodes() {
  const stored = readStoredRamadanEpisodes();
  return stored === null ? normalizeRamadanEpisodes(DEFAULT_RAMADAN_EPISODES) : stored;
}

export function writeRamadanEpisodes(list) {
  const normalized = normalizeRamadanEpisodes(list);
  try {
    globalThis.localStorage?.setItem(RAMADAN_EPISODES_STORAGE_KEY, JSON.stringify(normalized));
  } catch (error) {
    // تبقى القائمة فعّالة في الجلسة الحالية إذا تعذّر الحفظ المحلي.
  }
  return normalized;
}

export function getVisibleRamadanEpisodes(episodes) {
  return (Array.isArray(episodes) ? episodes : []).filter((episode) => episode && episode.hidden !== true);
}
