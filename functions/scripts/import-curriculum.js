#!/usr/bin/env node
"use strict";

const fs = require("node:fs/promises");
const path = require("node:path");
const { validateBatch } = require("./curriculum-batch");

const projectRoot = path.resolve(__dirname, "..", "..");
const defaultBatchPath = path.resolve(projectRoot, "data", "curriculum", "ar-batch-001.json");
const maxBatchWrites = 300;

function parseArguments(args) {
  let file = defaultBatchPath;
  let write = false;
  for (let index = 0; index < args.length; index += 1) {
    if (args[index] === "--file") {
      if (!args[index + 1]) throw new Error("أضيفي مسار الملف بعد --file.");
      file = path.resolve(projectRoot, args[index + 1]);
      index += 1;
    } else if (args[index] === "--write") {
      write = true;
    } else if (args[index] === "--help" || args[index] === "-h") {
      return { help: true };
    } else {
      throw new Error(`خيار غير معروف: ${args[index]}`);
    }
  }
  return { file, write, help: false };
}

function printHelp() {
  console.log([
    "استيراد محتوى المنهج إلى Firestore.",
    "افتراضيًا يتحقق من JSON ويعرض ملخصًا فقط؛ أضيفي --write للتنفيذ.",
    "الاستخدام:",
    "  npm --prefix functions run curriculum:import",
    "  npm --prefix functions run curriculum:import -- --file data\\curriculum\\en-batch-001.json --write",
    "يتطلب --write تحديد FIREBASE_PROJECT_ID وتوفير بيانات اعتماد Firebase Admin."
  ].join("\n"));
}

function addWrite(state, reference, data) {
  state.batch.set(reference, data, { merge: true });
  state.count += 1;
}

async function commitWrites(state) {
  if (state.count === 0) return;
  await state.batch.commit();
  state.committed += state.count;
  state.batch = state.firestore.batch();
  state.count = 0;
}

async function addCurriculumBatch(firestore, batchData, batchId) {
  const state = {
    firestore,
    batch: firestore.batch(),
    count: 0,
    committed: 0
  };
  const timestamp = require("firebase-admin").firestore.FieldValue.serverTimestamp();
  const scheduleWrite = async (reference, data) => {
    addWrite(state, reference, { ...data, batchId, updatedAt: timestamp });
    if (state.count === maxBatchWrites) await commitWrites(state);
  };

  for (const pathway of batchData.pathways) {
    await scheduleWrite(
      firestore.collection("curriculumPathways").doc(pathway.languageId),
      { ...pathway, is_published: batchData.batch.status === "published" && pathway.is_published }
    );
  }

  for (const foundation of batchData.foundations) {
    await scheduleWrite(
      firestore.collection("curriculumFoundations").doc(foundation.id),
      { ...foundation, is_published: batchData.batch.status === "published" && foundation.is_published }
    );
  }

  for (const item of batchData.items) {
    const { parts, ...metadata } = item;
    const itemReference = firestore.collection("curriculumItems").doc(item.id);
    await scheduleWrite(itemReference, {
      ...metadata,
      is_published: batchData.batch.status === "published" && item.is_published === true,
      partCount: parts.length,
      chapterCount: parts.reduce((count, part) => count + part.chapters.length, 0)
    });
    for (let partIndex = 0; partIndex < parts.length; partIndex += 1) {
      const part = parts[partIndex];
      for (let chapterIndex = 0; chapterIndex < part.chapters.length; chapterIndex += 1) {
        const chapter = part.chapters[chapterIndex];
        await scheduleWrite(
          itemReference.collection("chapters").doc(`${part.id}-${chapter.id}`),
          {
            partId: part.id,
            partTitle: part.title,
            partOrder: partIndex,
            chapterOrder: chapterIndex,
            title: chapter.title,
            text: chapter.text
          }
        );
      }
    }
  }

  await scheduleWrite(
    firestore.collection("curriculumBatches").doc(batchId),
    {
      title: batchData.batch.title,
      status: batchData.batch.status,
      importedCounts: {
        pathways: batchData.pathways.length,
        foundations: batchData.foundations.length,
        items: batchData.items.length,
        chapters: batchData.items.reduce((count, item) =>
          count + item.parts.reduce((partCount, part) => partCount + part.chapters.length, 0), 0)
      }
    }
  );
  await commitWrites(state);
  return state.committed;
}

async function main() {
  const options = parseArguments(process.argv.slice(2));
  if (options.help) {
    printHelp();
    return;
  }

  const raw = await fs.readFile(options.file, "utf8");
  const batchData = JSON.parse(raw);
  const summary = validateBatch(batchData);
  console.log(`التحقق ناجح: ${summary.batchId}`);
  console.log(`المسارات: ${summary.pathways} · التأسيس: ${summary.foundations} · القصص/الروايات: ${summary.items} · الفصول: ${summary.chapters}`);
  if (!options.write) {
    console.log("وضع التحقق فقط؛ لم تُجرَ أي كتابة. أضيفي --write للرفع إلى Firestore.");
    return;
  }

  const admin = require("firebase-admin");
  const projectId = process.env.FIREBASE_PROJECT_ID;
  if (!projectId) {
    throw new Error("حددي FIREBASE_PROJECT_ID قبل الرفع للتأكد من استهداف مشروع Firebase الصحيح.");
  }
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
      projectId
    });
  }
  const committedWrites = await addCurriculumBatch(admin.firestore(), batchData, summary.batchId);
  console.log(`اكتمل الرفع إلى Firestore: ${committedWrites} عملية كتابة.`);
}

main().catch((error) => {
  console.error(`فشل استيراد المنهج: ${error.message}`);
  process.exitCode = 1;
});
