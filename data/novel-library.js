const storageKey = "nabd:managed-novels:v1";
const supportedLanguages = new Set(["ar", "en", "fr", "de"]);
const supportedAudiences = new Set(["children", "adults"]);
const licenseUrl = "https://creativecommons.org/publicdomain/zero/1.0/";

export const demoNovels = [
  {
    id: "demo-ar-children",
    title: "الفانوس الصغير",
    languageId: "ar",
    audience: "children",
    ageRange: "8–12",
    author: "نص أصلي تجريبي",
    summary: "حكاية قصيرة عن طفل يصنع فانوسًا من الورق ويشاركه مع جيرانه.",
    licenseType: "CC0 1.0",
    licenseUrl,
    sourceName: "نص تجريبي أصلي من منصة نبض",
    sourceUrl: "",
    translator: "غير منطبق — نص أصلي",
    licenseStatus: "verified",
    publicationStatus: "published",
    parts: [
      {
        id: "part-one",
        title: "الجزء الأول: الورق الملون",
        chapters: [{
          id: "chapter-one",
          title: "الفكرة",
          text: "جمع ياسر أوراقًا ملونة وصنع منها فانوسًا صغيرًا. أراد أن يعلقه قرب نافذة جدته."
        }]
      },
      {
        id: "part-two",
        title: "الجزء الثاني: ضوء للجميع",
        chapters: [{
          id: "chapter-two",
          title: "المساء",
          text: "حين أضاء الفانوس، ابتسم الجيران. دعاهم ياسر إلى الساحة، فتحول المساء إلى حكاية مشتركة."
        }]
      }
    ]
  },
  {
    id: "demo-ar-adults",
    title: "محطة آخر المطر",
    languageId: "ar",
    audience: "adults",
    ageRange: "16+",
    author: "نص أصلي تجريبي",
    summary: "نص قصير عن لقاء عابر يغيّر طريقة النظر إلى مدينة مألوفة.",
    licenseType: "CC0 1.0",
    licenseUrl,
    sourceName: "نص تجريبي أصلي من منصة نبض",
    sourceUrl: "",
    translator: "غير منطبق — نص أصلي",
    licenseStatus: "verified",
    publicationStatus: "published",
    parts: [
      {
        id: "part-one",
        title: "الجزء الأول: الرصيف",
        chapters: [{
          id: "chapter-one",
          title: "موعد متأخر",
          text: "تأخرت الحافلة، فوقف سامر يراقب المطر وهو يرسم خطوطًا على زجاج المحطة. لم يكن مستعجلًا هذه المرة."
        }]
      },
      {
        id: "part-two",
        title: "الجزء الثاني: الطريق",
        chapters: [{
          id: "chapter-two",
          title: "العودة",
          text: "شاركه غريب مظلة واسعة، وتحدثا عن الشوارع التي يمران بها كل يوم دون أن يلاحظاها. عاد سامر إلى بيته بطريق أطول وأهدأ."
        }]
      }
    ]
  },
  {
    id: "demo-en-children",
    title: "The Paper Kite",
    languageId: "en",
    audience: "children",
    ageRange: "8–12",
    author: "Original demo text",
    summary: "A short story about two friends building a kite and learning to share.",
    licenseType: "CC0 1.0",
    licenseUrl,
    sourceName: "Original demo text created for Nabd",
    sourceUrl: "",
    translator: "Not applicable — original text",
    licenseStatus: "verified",
    publicationStatus: "published",
    parts: [
      {
        id: "part-one",
        title: "Part One: Bright Paper",
        chapters: [{
          id: "chapter-one",
          title: "A New Plan",
          text: "Mina and Leo found bright paper in a box. They folded it carefully and made a kite with a long blue tail."
        }]
      },
      {
        id: "part-two",
        title: "Part Two: The Wind",
        chapters: [{
          id: "chapter-two",
          title: "High in the Sky",
          text: "The wind lifted the kite above the park. The friends took turns holding the string, smiling whenever it danced."
        }]
      }
    ]
  },
  {
    id: "demo-en-adults",
    title: "A Quiet Platform",
    languageId: "en",
    audience: "adults",
    ageRange: "16+",
    author: "Original demo text",
    summary: "A brief reflection on small conversations during an ordinary commute.",
    licenseType: "CC0 1.0",
    licenseUrl,
    sourceName: "Original demo text created for Nabd",
    sourceUrl: "",
    translator: "Not applicable — original text",
    licenseStatus: "verified",
    publicationStatus: "published",
    parts: [
      {
        id: "part-one",
        title: "Part One: The Delay",
        chapters: [{
          id: "chapter-one",
          title: "A Longer Wait",
          text: "The train was late, and Nora put her phone away. Across the platform, a baker was carrying a box of warm rolls."
        }]
      },
      {
        id: "part-two",
        title: "Part Two: The Ride",
        chapters: [{
          id: "chapter-two",
          title: "A Small Exchange",
          text: "They shared a quiet joke about the weather. When the train arrived, the morning felt less hurried than before."
        }]
      }
    ]
  },
  {
    id: "demo-fr-children",
    title: "Le cerf-volant de papier",
    languageId: "fr",
    audience: "children",
    ageRange: "8–12",
    author: "Texte original de démonstration",
    summary: "Une courte histoire sur un cerf-volant fabriqué par deux amis.",
    licenseType: "CC0 1.0",
    licenseUrl,
    sourceName: "Texte original créé pour Nabd",
    sourceUrl: "",
    translator: "Sans objet — texte original",
    licenseStatus: "verified",
    publicationStatus: "published",
    parts: [
      {
        id: "part-one",
        title: "Première partie : Le papier",
        chapters: [{
          id: "chapter-one",
          title: "Une idée",
          text: "Lina et Sami ont trouvé du papier coloré. Ensemble, ils ont fabriqué un cerf-volant bleu."
        }]
      },
      {
        id: "part-two",
        title: "Deuxième partie : Le vent",
        chapters: [{
          id: "chapter-two",
          title: "Dans le ciel",
          text: "Le vent a porté le cerf-volant au-dessus du jardin. Les deux amis ont tenu la ficelle chacun leur tour."
        }]
      }
    ]
  },
  {
    id: "demo-fr-adults",
    title: "La lumière du quai",
    languageId: "fr",
    audience: "adults",
    ageRange: "16+",
    author: "Texte original de démonstration",
    summary: "Un bref récit sur une rencontre inattendue au bord de l'eau.",
    licenseType: "CC0 1.0",
    licenseUrl,
    sourceName: "Texte original créé pour Nabd",
    sourceUrl: "",
    translator: "Sans objet — texte original",
    licenseStatus: "verified",
    publicationStatus: "published",
    parts: [
      {
        id: "part-one",
        title: "Première partie : Le quai",
        chapters: [{
          id: "chapter-one",
          title: "Après le travail",
          text: "Émile s'est arrêté près du quai en rentrant chez lui. Une petite lumière tremblait sur l'eau calme."
        }]
      },
      {
        id: "part-two",
        title: "Deuxième partie : Le retour",
        chapters: [{
          id: "chapter-two",
          title: "Un autre chemin",
          text: "Une passante lui a indiqué un chemin plus tranquille. Il a choisi de rentrer à pied et de regarder la ville autrement."
        }]
      }
    ]
  },
  {
    id: "demo-de-children",
    title: "Der Papierdrachen",
    languageId: "de",
    audience: "children",
    ageRange: "8–12",
    author: "Originaler Demotext",
    summary: "Eine kurze Geschichte über zwei Kinder und einen selbst gebauten Drachen.",
    licenseType: "CC0 1.0",
    licenseUrl,
    sourceName: "Originaler Demotext für Nabd",
    sourceUrl: "",
    translator: "Nicht zutreffend — Originaltext",
    licenseStatus: "verified",
    publicationStatus: "published",
    parts: [
      {
        id: "part-one",
        title: "Teil Eins: Das Papier",
        chapters: [{
          id: "chapter-one",
          title: "Ein neuer Plan",
          text: "Mira und Paul fanden buntes Papier. Zusammen bauten sie einen Drachen mit einem langen blauen Schwanz."
        }]
      },
      {
        id: "part-two",
        title: "Teil Zwei: Der Wind",
        chapters: [{
          id: "chapter-two",
          title: "Hoch am Himmel",
          text: "Der Wind hob den Drachen über den Park. Die Kinder hielten abwechselnd die Schnur und lachten."
        }]
      }
    ]
  },
  {
    id: "demo-de-adults",
    title: "Ein Platz am Fenster",
    languageId: "de",
    audience: "adults",
    ageRange: "16+",
    author: "Originaler Demotext",
    summary: "Eine kurze Erzählung über einen ruhigen Morgen und eine neue Bekanntschaft.",
    licenseType: "CC0 1.0",
    licenseUrl,
    sourceName: "Originaler Demotext für Nabd",
    sourceUrl: "",
    translator: "Nicht zutreffend — Originaltext",
    licenseStatus: "verified",
    publicationStatus: "published",
    parts: [
      {
        id: "part-one",
        title: "Teil Eins: Der Morgen",
        chapters: [{
          id: "chapter-one",
          title: "Eine Pause",
          text: "Anja setzte sich ans Fenster des kleinen Cafés. Draußen fuhr die Stadt langsam in den Tag."
        }]
      },
      {
        id: "part-two",
        title: "Teil Zwei: Das Gespräch",
        chapters: [{
          id: "chapter-two",
          title: "Ein gemeinsamer Weg",
          text: "Ein Fremder fragte nach dem Weg zum Fluss. Anja zeigte ihm die Richtung und ging später selbst dort entlang."
        }]
      }
    ]
  }
].map((novel) => ({
  ...novel,
  contentType: "novel",
  origin: "ai_original",
  license_proof: "original_platform_content",
  source_name: novel.sourceName,
  source_url: novel.sourceUrl,
  reviewed_at: "2026-12-24",
  is_published: true
}));

function createId(languageId, index) {
  const uniquePart = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  return `import-${languageId}-${index}-${uniquePart}`;
}

function parseMarkdown(content) {
  const lines = content.replace(/^\uFEFF/, "").split(/\r?\n/);
  if (lines[0]?.trim() !== "---") {
    throw new Error("يجب أن يبدأ ملف Markdown بكتلة بيانات بين ---.");
  }

  const closingIndex = lines.indexOf("---", 1);
  if (closingIndex < 0) {
    throw new Error("كتلة البيانات في Markdown غير مكتملة؛ أغلقيها بسطر ---.");
  }

  const metadata = {};
  lines.slice(1, closingIndex).forEach((line) => {
    if (!line.trim()) return;
    const match = line.match(/^([A-Za-z][A-Za-z0-9_]*)\s*:\s*(.*)$/);
    if (!match) throw new Error(`سطر بيانات Markdown غير مفهوم: ${line}`);
    const [, key, rawValue] = match;
    const value = rawValue.trim();
    metadata[key] = value === "true"
      ? true
      : value === "false"
        ? false
        : value.startsWith('"') && value.endsWith('"')
          ? JSON.parse(value)
          : value.replace(/^'(.*)'$/, "$1");
  });

  const parts = [];
  let currentPart;
  let currentChapter;
  const chapterText = [];
  const commitChapter = () => {
    if (!currentChapter) return;
    currentChapter.text = chapterText.join("\n").trim();
    if (currentChapter.text) currentPart.chapters.push(currentChapter);
    currentChapter = null;
    chapterText.length = 0;
  };
  const commitPart = () => {
    commitChapter();
    if (currentPart?.chapters.length) parts.push(currentPart);
    currentPart = null;
  };

  lines.slice(closingIndex + 1).forEach((line) => {
    const partHeading = line.match(/^#\s*(?:Part|الجزء)\s*:\s*(.+)$/i);
    if (partHeading) {
      commitPart();
      currentPart = { title: partHeading[1].trim(), chapters: [] };
      return;
    }

    const chapterHeading = line.match(/^##\s*(?:Chapter|الفصل)\s*:\s*(.+)$/i);
    if (chapterHeading) {
      if (!currentPart) currentPart = { title: "Part 1", chapters: [] };
      commitChapter();
      currentChapter = { title: chapterHeading[1].trim() };
      return;
    }

    if (!currentPart) currentPart = { title: "Part 1", chapters: [] };
    if (!currentChapter) currentChapter = { title: "Chapter 1" };
    chapterText.push(line);
  });
  commitPart();

  return { ...metadata, parts };
}

function normalizeNovel(rawNovel, { index = 0 } = {}) {
  if (!rawNovel || typeof rawNovel !== "object" || Array.isArray(rawNovel)) {
    throw new Error("كل عنصر في المكتبة يجب أن يكون كائن بيانات.");
  }
  const contentType = String(rawNovel.contentType || rawNovel.type || "novel");
  const languageId = String(rawNovel.languageId || rawNovel.language || "");
  const audience = String(rawNovel.audience || "");
  const title = String(rawNovel.title || "").trim();
  if (!title || title.length > 160) throw new Error("العنوان مطلوب وبحد أقصى 160 حرفًا.");
  if (!["novel", "story"].includes(contentType)) throw new Error("نوع المحتوى يجب أن يكون novel أو story.");
  if (!supportedLanguages.has(languageId)) throw new Error(`لغة الرواية غير مدعومة: ${languageId || "فارغة"}.`);
  if (!supportedAudiences.has(audience)) throw new Error("حدد الفئة audience بقيمة children أو adults.");
  const rawParts = Array.isArray(rawNovel.parts)
    ? rawNovel.parts
    : Array.isArray(rawNovel.chapters)
      ? [{ title: "الفصول", chapters: rawNovel.chapters }]
      : [];
  if (rawParts.length === 0 || rawParts.length > 100) {
    throw new Error("أضيفي جزءًا واحدًا على الأقل وبحد أقصى 100 جزء.");
  }

  const parts = rawParts.map((part, partIndex) => {
    if (!part || typeof part !== "object" || !Array.isArray(part.chapters) || part.chapters.length === 0) {
      throw new Error(`الجزء ${partIndex + 1} يجب أن يحتوي على فصل واحد على الأقل.`);
    }
    return {
      id: String(part.id || `part-${partIndex + 1}`),
      title: String(part.title || `الجزء ${partIndex + 1}`).trim(),
      chapters: part.chapters.map((chapter, chapterIndex) => {
        const text = String(chapter?.text || "").trim();
        if (!text || text.length > 200000) {
          throw new Error(`نص الفصل ${chapterIndex + 1} في الجزء ${partIndex + 1} فارغ أو أطول من الحد المسموح.`);
        }
        return {
          id: String(chapter.id || `chapter-${chapterIndex + 1}`),
          title: String(chapter.title || `الفصل ${chapterIndex + 1}`).trim(),
          text
        };
      })
    };
  });

  const proofValue = Object.prototype.hasOwnProperty.call(rawNovel, "license_proof")
    ? rawNovel.license_proof
    : rawNovel.licenseProof;
  const licenseProof = String(proofValue || "").trim();
  const reviewedAt = normalizeReviewDate(rawNovel.reviewed_at || rawNovel.reviewedAt || "");
  const isPublished = rawNovel.is_published === true || rawNovel.isPublished === true;
  if (isPublished && (!licenseProof || !reviewedAt)) {
    throw new Error("لا يمكن نشر المحتوى دون license_proof وتاريخ reviewed_at صالح.");
  }
  const sourceNameValue = Object.prototype.hasOwnProperty.call(rawNovel, "source_name")
    ? rawNovel.source_name
    : rawNovel.sourceName;
  const sourceUrlValue = Object.prototype.hasOwnProperty.call(rawNovel, "source_url")
    ? rawNovel.source_url
    : rawNovel.sourceUrl;
  const sourceName = String(sourceNameValue || "").trim();
  const sourceUrl = String(sourceUrlValue || "").trim();
  return {
    id: String(rawNovel.id || createId(languageId, index)),
    contentType,
    title,
    languageId,
    audience,
    ageRange: String(rawNovel.ageRange || "").trim(),
    author: String(rawNovel.author || "").trim(),
    summary: String(rawNovel.summary || "").trim(),
    origin: String(rawNovel.origin || "unverified"),
    license_proof: licenseProof,
    source_name: sourceName,
    source_url: sourceUrl,
    reviewed_at: reviewedAt || null,
    is_published: isPublished,
    licenseType: String(rawNovel.licenseType || "").trim(),
    licenseUrl: String(rawNovel.licenseUrl || "").trim(),
    sourceName,
    sourceUrl,
    translator: String(rawNovel.translator || "").trim(),
    parts
  };
}

function validateNovelArray(records) {
  if (!Array.isArray(records)) throw new Error("بيانات المكتبة المحفوظة يجب أن تكون مصفوفة.");
  const ids = new Set();
  return records.map((record, index) => {
    const novel = normalizeNovel(record, { index });
    if (ids.has(novel.id)) throw new Error(`معرّف المحتوى مكرر: ${novel.id}.`);
    ids.add(novel.id);
    return novel;
  });
}

export function parseNovelImport(content, fileName) {
  if (typeof content !== "string" || !content.trim()) throw new Error("الملف فارغ.");
  let records;
  if (/\.json$/i.test(fileName)) {
    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch (error) {
      throw new Error(`ملف JSON غير صالح: ${error.message}`);
    }
    records = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === "object" && (
        Array.isArray(parsed.novels) || Array.isArray(parsed.stories) || Array.isArray(parsed.content)
      )
        ? parsed.novels || parsed.stories || parsed.content
        : [parsed];
  } else if (/\.(md|markdown)$/i.test(fileName)) {
    records = [parseMarkdown(content)];
  } else {
    throw new Error("امتداد الملف غير مدعوم؛ اختاري JSON أو Markdown.");
  }

  if (records.length === 0) throw new Error("لم يتم العثور على محتوى في الملف.");
  if (records.length > 100) throw new Error("يمكن استيراد 100 عنصر كحد أقصى في كل ملف.");
  return records.map((record, index) => normalizeNovel(record, { index }));
}

export function readManagedNovels() {
  const stored = localStorage.getItem(storageKey);
  if (!stored) return [];
  let parsed;
  try {
    parsed = JSON.parse(stored);
  } catch (error) {
    throw new Error(`تعذّر قراءة بيانات الروايات المحفوظة: ${error.message}`);
  }
  return validateNovelArray(parsed);
}

export function saveManagedNovels(records) {
  const validated = validateNovelArray(records);
  localStorage.setItem(storageKey, JSON.stringify(validated));
}

export function clearManagedNovels() {
  localStorage.removeItem(storageKey);
}

export function isNovelPublic(novel) {
  return Boolean(novel?.is_published && novel.license_proof && novel.reviewed_at);
}

export function publishVerifiedNovel(novel) {
  if (!novel.ageRange) throw new Error("أدخلي الفئة العمرية قبل النشر.");
  if (!novel.license_proof?.trim()) throw new Error("أضيفي إثبات الترخيص قبل النشر.");
  const reviewedAt = normalizeReviewDate(novel.reviewed_at);
  if (!reviewedAt) throw new Error("أدخلي تاريخ المراجعة قبل النشر.");
  if (!novel.source_name?.trim()) throw new Error("أدخلي اسم المصدر قبل النشر.");
  return {
    ...novel,
    license_proof: novel.license_proof.trim(),
    reviewed_at: reviewedAt,
    is_published: true,
    licenseStatus: "verified",
    publicationStatus: "published",
  };
}

export function makeNovelUnpublished(novel) {
  return {
    ...novel,
    is_published: false,
    reviewed_at: null,
    licenseStatus: "unverified",
    publicationStatus: "draft",
    licenseVerifiedAt: null
  };
}

function normalizeReviewDate(value) {
  const reviewedAt = String(value || "").trim();
  if (!reviewedAt) return "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(reviewedAt)) {
    throw new Error("يجب أن يكون reviewed_at تاريخًا بصيغة YYYY-MM-DD.");
  }
  const parsedDate = new Date(`${reviewedAt}T00:00:00Z`);
  if (!Number.isFinite(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== reviewedAt) {
    throw new Error("تاريخ reviewed_at غير صالح.");
  }
  if (reviewedAt > new Date().toISOString().slice(0, 10)) {
    throw new Error("تاريخ المراجعة لا يمكن أن يكون في المستقبل.");
  }
  return reviewedAt;
}
