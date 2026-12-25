import { getFirebaseModule } from "../auth/firebase-app.js";

let databasePromise;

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
  const { database, sdk } = await getCurriculumDatabase();
  const foundation = await sdk.getDoc(sdk.doc(database, "curriculumFoundations", foundationId));
  if (!foundation.exists() || foundation.data().is_published !== true) {
    throw new Error("المسار التأسيسي المطلوب غير منشور أو غير متاح.");
  }
  return { id: foundation.id, ...foundation.data() };
}

export async function getPublishedCurriculumPathway(languageId) {
  const { database, sdk } = await getCurriculumDatabase();
  const pathway = await sdk.getDoc(sdk.doc(database, "curriculumPathways", languageId));
  if (!pathway.exists() || pathway.data().is_published !== true) {
    throw new Error("المسار التعليمي لهذه اللغة غير منشور أو غير متاح.");
  }
  return { id: pathway.id, ...pathway.data() };
}
