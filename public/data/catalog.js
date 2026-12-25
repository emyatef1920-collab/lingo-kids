import {
  adultCourses,
  childrenCourses,
  languages
} from "./courses.js";
import { stories } from "./stories.js";
import { demoNovels } from "./novel-library.js";
import { childrenNovels } from "./children-novels.js";
import { adultNovels } from "./adult-novels.js";

export const novels = [...demoNovels, ...childrenNovels, ...adultNovels];
export { adultCourses, childrenCourses, languages, stories };

export function getCourseLevel(audience, languageId, levelId) {
  const courses = audience === "children" ? childrenCourses : adultCourses;
  const course = courses.find((item) => item.languageId === languageId);
  const level = course?.levels.find((item) => item.id === levelId);
  if (!course || !level) {
    throw new Error(`تعذّر العثور على المسار ${languageId}/${levelId}.`);
  }
  return { course, level };
}

export function getStoryById(storyId, storyCollection = stories) {
  const story = storyCollection.find((item) => item.id === storyId);
  if (!story) throw new Error(`القصة غير موجودة في سجل البيانات: ${storyId}`);
  return story;
}

export function getNovelById(novelId, novelCollection = novels) {
  const novel = novelCollection.find((item) => item.id === novelId);
  if (!novel) throw new Error(`الرواية غير موجودة في سجل البيانات: ${novelId}`);
  return novel;
}

export function findStories({ language = "all", audience = "all" } = {}) {
  return stories.filter((story) =>
    story.is_published === true && Boolean(story.license_proof && story.reviewed_at) &&
    (language === "all" || story.languageId === language) &&
    (audience === "all" || story.audience === audience)
  );
}
