#!/usr/bin/env node
"use strict";

const path = require("node:path");
const { pathToFileURL } = require("node:url");
const maxBatchWrites = 300;
const projectRoot = path.resolve(__dirname, "..", "..");

function parseArguments(args) {
  let write = false;
  for (const argument of args) {
    if (argument === "--write") write = true;
    else if (argument !== "--help" && argument !== "-h") throw new Error(`خيار غير معروف: ${argument}`);
  }
  return { write };
}

async function loadCourses() {
  const coursesPath = path.resolve(projectRoot, "data", "courses.js");
  const { childrenCourses, adultCourses } = await import(pathToFileURL(coursesPath).href);
  return [...childrenCourses, ...adultCourses];
}

function createLessonDocuments(courses) {
  const documents = [];
  for (const course of courses) {
    for (const level of course.levels) {
      for (const lesson of level.lessons) {
        if (!lesson.id || !lesson.title || !lesson.content) {
          throw new Error(`بيانات درس غير مكتملة في ${course.audience}/${course.languageId}/${level.id}.`);
        }
        const id = `${course.audience}-${course.languageId}-${level.id}-${lesson.id}`;
        if (!/^[a-z0-9-]{1,200}$/.test(id)) throw new Error(`معرّف درس غير صالح: ${id}`);
        documents.push({
          id,
          audience: course.audience,
          languageId: course.languageId,
          language: course.language,
          levelId: level.id,
          levelLabel: level.label,
          lessonId: lesson.id,
          title: lesson.title,
          content: lesson.content,
          is_published: true
        });
      }
    }
  }
  if (!documents.length) throw new Error("لم يتم العثور على أي دروس للمزامنة.");
  if (new Set(documents.map((document) => document.id)).size !== documents.length) {
    throw new Error("توجد معرّفات دروس مكررة في مصدر المنهج.");
  }
  return documents;
}

async function writeDocuments(firestore, documents, admin) {
  let count = 0;
  let batch = firestore.batch();
  let batchCount = 0;
  for (const document of documents) {
    const { id, ...data } = document;
    batch.set(firestore.collection("curriculumLessons").doc(id), {
      ...data,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
    batchCount += 1;
    if (batchCount === maxBatchWrites) {
      await batch.commit();
      count += batchCount;
      batch = firestore.batch();
      batchCount = 0;
    }
  }
  if (batchCount) {
    await batch.commit();
    count += batchCount;
  }
  return count;
}

async function main() {
  const options = parseArguments(process.argv.slice(2));
  if (process.argv.includes("--help") || process.argv.includes("-h")) {
    console.log("مزامنة الدروس الثابتة إلى Firestore. افتراضيًا يعرض ملخصًا فقط؛ استخدمي --write للرفع.");
    console.log("الاستخدام: npm --prefix functions run lessons:sync -- [--write]");
    return;
  }
  const documents = createLessonDocuments(await loadCourses());
  console.log(`الدروس الصالحة للمزامنة: ${documents.length}.`);
  if (!options.write) {
    console.log("وضع التحقق فقط؛ لم تُجرَ أي كتابة. أضيفي --write للرفع.");
    return;
  }
  const projectId = process.env.FIREBASE_PROJECT_ID;
  if (!projectId) throw new Error("حددي FIREBASE_PROJECT_ID قبل الرفع.");
  const admin = require("firebase-admin");
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
      projectId
    });
  }
  const count = await writeDocuments(admin.firestore(), documents, admin);
  console.log(`اكتملت مزامنة ${count} درسًا إلى Firestore.`);
}

if (require.main === module) {
  main().catch((error) => {
    console.error(`فشلت مزامنة الدروس: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = { createLessonDocuments, parseArguments, writeDocuments };
