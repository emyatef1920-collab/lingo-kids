import { getFirebaseModule } from "../auth/firebase-app.js";

let databasePromise;
let foundationBatchPromise;
let localItemsPromise;

async function getCurriculumDatabase() {
  if (!databasePromise) {
    databasePromise = getFirebaseModule("firebase-firestore")
      .then(({ app, sdk }) => ({ database: sdk.getFirestore(app), sdk }));
  }
  return databasePromise;
}

export async function listPublishedCurriculumItems() {
  const { database, sdk } = await getCurriculumDatabase();
  const items = await sdk.getDocs(sdk.query(
    sdk.collection(database, "curriculumItems"),
    sdk.where("is_published", "==", true),
    sdk.limit(100)
  ));
  return items.docs.map((document) => ({ id: document.id, ...document.data() }));
}

export async function listLocalCurriculumItems() {
  if (!localItemsPromise) {
    const curriculumRoot = new URL("./curriculum/", import.meta.url);
    localItemsPromise = fetch(new URL("stories-manifest.json", curriculumRoot))
      .then(async (response) => {
        if (!response.ok) throw new Error(`تعذّر تحميل فهرس القصص المحلية (HTTP ${response.status}).`);
        const manifest = await response.json();
        if (!Array.isArray(manifest.files) || manifest.files.some((file) => !/^[a-z0-9][a-z0-9-]{2,63}\.json$/.test(file))) {
          throw new Error("فهرس القصص المحلية يحتوي أسماء ملفات غير صالحة.");
        }
        return Promise.all(manifest.files.map(async (file) => {
          const batchResponse = await fetch(new URL(file, curriculumRoot));
          if (!batchResponse.ok) throw new Error(`تعذّر تحميل ملف القصة ${file} (HTTP ${batchResponse.status}).`);
          const batch = await batchResponse.json();
          if (!Array.isArray(batch.items)) throw new Error(`ملف القصة ${file} لا يحتوي قائمة صالحة.`);
          return batch.items;
        }));
      })
      .then((itemGroups) => {
        const items = itemGroups.flat();
        const ids = new Set();
        for (const item of items) {
          if (ids.has(item.id)) throw new Error(`معرّف قصة محلي مكرر: ${item.id}.`);
          ids.add(item.id);
        }
        return items;
      });
  }
  return localItemsPromise;
}

export async function getPublishedCurriculumItemParts(itemId) {
  const { database, sdk } = await getCurriculumDatabase();
  const parent = await sdk.getDoc(sdk.doc(database, "curriculumItems", itemId));
  if (!parent.exists() || parent.data().is_published !== true) {
    throw new Error("المحتوى المطلوب غير منشور أو غير متاح.");
  }

  const chaptersSnapshot = await sdk.getDocs(
    sdk.collection(database, "curriculumItems", itemId, "chapters")
  );
  const chapters = chaptersSnapshot.docs
    .map((document) => document.data())
    .sort((first, second) =>
      first.partOrder - second.partOrder || first.chapterOrder - second.chapterOrder
    );
  const parts = new Map();
  chapters.forEach((chapter) => {
    if (!parts.has(chapter.partId)) {
      parts.set(chapter.partId, {
        id: chapter.partId,
        title: chapter.partTitle,
        chapters: []
      });
    }
    parts.get(chapter.partId).chapters.push({
      id: `${chapter.partId}-${chapter.chapterOrder}`,
      title: chapter.title,
      text: chapter.text
    });
  });
  if (parts.size === 0) throw new Error("لا توجد فصول منشورة لهذا المحتوى.");
  return [...parts.values()];
}

export async function getPublishedCurriculumFoundation(foundationId) {
  if (!foundationBatchPromise) {
    foundationBatchPromise = fetch(new URL("./data/curriculum/foundation-languages-001.json", document.baseURI).toString())
      .then(async (response) => {
        if (!response.ok) throw new Error(`تعذّر تحميل ملف التأسيس المحلي (HTTP ${response.status}).`);
        const batch = await response.json();
        return new Map((batch.foundations || []).map((foundation) => [foundation.id, foundation]));
      });
  }

  let localError;
  try {
    const localFoundations = await foundationBatchPromise;
    const localFoundation = localFoundations.get(foundationId);
    if (localFoundation) return localFoundation;
  } catch (error) {
    localError = error;
  }

  try {
    const { database, sdk } = await getCurriculumDatabase();
    const foundation = await sdk.getDoc(sdk.doc(database, "curriculumFoundations", foundationId));
    if (foundation.exists() && foundation.data().is_published === true) {
      return { id: foundation.id, ...foundation.data() };
    }
  } catch (error) {
    const localMessage = localError ? ` تعذّر تحميل الملف المحلي: ${localError.message}` : "";
    throw new Error(`تعذّر تحميل التأسيس من قاعدة البيانات: ${error.message}.${localMessage}`);
  }
  if (localError) throw localError;
  throw new Error("المسار التأسيسي المطلوب غير متاح دون اتصال. تعذّر تحميل نسخة التأسيس المحلية.");
}

export async function getPublishedCurriculumPathway(languageId) {
  const { database, sdk } = await getCurriculumDatabase();
  const pathway = await sdk.getDoc(sdk.doc(database, "curriculumPathways", languageId));
  if (!pathway.exists() || pathway.data().is_published !== true) {
    throw new Error("المسار التعليمي لهذه اللغة غير منشور أو غير متاح.");
  }
  return { id: pathway.id, ...pathway.data() };
}
