import { RAMADAN_STORIES_PART_1 } from "./part-1.js";
import { RAMADAN_STORIES_PART_2 } from "./part-2.js";
import { RAMADAN_STORIES_PART_3 } from "./part-3.js";
import { RAMADAN_STORIES_PART_4 } from "./part-4.js";
import { RAMADAN_STORIES_PART_5 } from "./part-5.js";
import { RAMADAN_STORIES_PART_6 } from "./part-6.js";

const ALL_STORIES = [
  ...RAMADAN_STORIES_PART_1,
  ...RAMADAN_STORIES_PART_2,
  ...RAMADAN_STORIES_PART_3,
  ...RAMADAN_STORIES_PART_4,
  ...RAMADAN_STORIES_PART_5,
  ...RAMADAN_STORIES_PART_6,
];

function buildIntro(story) {
  return `مساء الخير يا صغيري، أهلاً بك في ليلة جديدة من ليالي رمضان المباركة. الليلة أهديك حكاية «${story.title}»، وهي الحكاية رقم ${story.night} من حكاياتنا الرمضانية قبل النوم. اضطجع على وسادتك، واهدأ، وأغمض عينيك، ودعني أحكي لك بهدوء. خذ نفسًا عميقًا، وابتسم، واترك هموم اليوم خلفك؛ فالحكاية لن تذهب بعيدًا، وكل ما عليك أن تسمع وتستريح. تخيّل معي العائلة والأصدقاء، والفانوس الصغير، ورائحة الإفطار، ونجوم السماء. حكايتنا الليلة هادئة وجميلة، فيها خير كثير ومعنى كبير. أسمعها الآن بقلبك، ولا تستعجل النوم؛ دعه يأتي إليك مثل فراشة هادئة. هيا بنا نبدأ.`;
}

function buildOutro(story) {
  return `وهكذا تنتهي حكايتنا الليلة، حكاية «${story.title}». آمل أن تكون قد سرّتك، وأن تكون قد تركت في قلبك شيئًا جميلًا. تذكّر دائمًا أن الخير يبدأ من أشياء صغيرة، وأن الحكايات الطيبة ترافقنا حتى في منامنا. تصبح على خير يا صغيري، وليكن ليلك هادئًا، ونومك هنيئًا، وأحلامك جميلة. غدًا ليلة جديدة، وحكاية جديدة تنتظرك. تصبح على خير.`;
}

export const RAMADAN_BEDTIME_STORIES = Object.freeze(
  ALL_STORIES.slice()
    .sort((a, b) => a.night - b.night)
    .map((story) =>
      Object.freeze({
        id: `ramadan-bedtime-${String(story.night).padStart(2, "0")}`,
        night: story.night,
        title: story.title,
        summary: story.summary,
        age: story.age,
        segments: Object.freeze([
          buildIntro(story),
          ...story.paragraphs,
          buildOutro(story),
        ]),
      })
    )
);
