# نبض | منصة تعلّم اللغات

واجهة عربية مبنية بـ HTML وCSS وJavaScript modules، منظّمة إلى خدمات مستقلة:

- `auth/firebase-auth.js`: مصادقة Google والبريد والهاتف والضيف عبر Firebase، وتحويل المستخدم إلى ملف شخصي موحّد.
- `data/catalog.js`: واجهة قراءة موحدة لبيانات الكورسات والقصص، مع ربط الروايات التجريبية في `data/novel-library.js`.
- `state/app-store.js`: الحالة المشتركة للمستخدم والتنقل واللغة والمظهر، مع تسجيل الدورات والمواعيد ونتائج الاختبارات في الذاكرة.
- `app/section-controller.js`: مزامنة حالة التنقل مع الأقسام الظاهرة والعنصر النشط في القائمة.

`data/courses.js` يحوي مستويات اللغات ودروسها واختباراتها ومعرّفات قراءاتها المقترحة، بينما `data/stories.js` يحوي القصص وتصنيفات العمر. `data/novel-library.js` يحوي بنية المحتوى والتحقق من حقول التوثيق والاستيراد والتخزين المحلي. ملف `data/original-children-stories.json` يضم ثلاث قصص عربية أصلية قصيرة جاهزة للاستيراد. أزرار المستوى تفتح صفحات الدرس والاختبار والقصة أو الرواية وفصولها، مع إمكانية الرجوع.

يوفر قسم **الخلفيات** بطاقات كرتونية للأطفال وخيارات لونية هادئة للكبار؛ انقر على بطاقة لتطبيقها فورًا وحفظ الاختيار على الجهاز. تتوافق الخلفيات مع الوضعين النهاري والليلي.

تظهر القصص والروايات في المكتبة بعد وجود `license_proof` و`reviewed_at` صالحين وكون `is_published` مساويًا `true`. الحقل `is_published` افتراضيًا `false`؛ ويمكن لملف موثوق أن يطلب النشر صراحةً، لكن الاستيراد يرفضه إن غاب الإثبات أو كان تاريخ المراجعة غير صالح. سجلات القصص القديمة التي لم توثق حقوقها تبقى مخفية. بيانات الاستيراد تحفظ في `localStorage` على هذا المتصفح فقط، ولا يوجد حاليًا خادم أو صلاحيات إدارية أو تحقق قانوني آلي؛ لذلك لا تعتبري زر التأكيد بديلًا عن مراجعة الحقوق، ولا تعتمدي على هذا التخزين لنشر محتوى عام موثوق.

لاختبار العرض، استوردي `data/original-children-stories.json` من **إدارة القصص والروايات**؛ يحتوي كل نص على `origin: "ai_original"` وإثبات `original_platform_content` وتاريخ مراجعة، لذا يظهر بعد الاستيراد.

مثال JSON:

```json
{
  "novels": [{
    "contentType": "novel",
    "title": "عنوان الرواية",
    "languageId": "ar",
    "audience": "children",
    "ageRange": "8–12",
    "author": "اسم المؤلف",
    "summary": "ملخص قصير",
    "origin": "user_provided",
    "license_proof": "رابط أو ملاحظة الترخيص",
    "source_name": "اسم المصدر",
    "source_url": "https://example.org/source",
    "reviewed_at": "2026-12-24",
    "is_published": false,
    "parts": [{
      "title": "الجزء الأول",
      "chapters": [{ "title": "الفصل الأول", "text": "نص لديك صلاحية استخدامه." }]
    }]
  }]
}
```

Markdown المدعوم يستخدم حقولًا بسيطة بين `---`، ثم عناوين `# Part: ...` أو `# الجزء: ...` للأجزاء، و`## Chapter: ...` أو `## الفصل: ...` للفصول:

```markdown
---
title: عنوان الرواية
contentType: novel
languageId: ar
audience: children
ageRange: 8-12
author: اسم المؤلف
summary: ملخص قصير
origin: user_provided
license_proof: "رابط أو ملاحظة الترخيص"
source_name: اسم المصدر الرسمي
source_url: "https://example.org/source"
reviewed_at: "2026-12-24"
is_published: false
---
# الجزء: الجزء الأول
## الفصل: الفصل الأول
أضيفي هنا نصًا لديك صلاحية استخدامه.
```

`contentType` يقبل `novel` أو `story`، و`languageId` يقبل `ar`, `en`, `fr`, `de`، و`audience` يقبل `children` أو `adults`. عند غياب `is_published` تكون القيمة `false`. تعديل بيانات محتوى منشور يعيده إلى مسودة ويطلب مراجعة جديدة. الحد الأقصى لحجم الملف 2 ميغابايت، و100 عنصر في ملف JSON.

أقسام القائمة تعرض مستويات المستخدم المسجّلة، ومكتبة القصص والروايات، والاختبارات مع سجل النتائج، والجدول، والرسائل، وإعدادات الملف الشخصي والمظهر. الدورات والمواعيد والنتائج ما زالت في حالة الواجهة الحالية وتُفقد عند إعادة تحميل الصفحة. أما المحادثات وملفات المستخدمين وقائمة الحظر وصور الملفات الشخصية فتُخزّن في Firebase عند إعداد الخدمات ونشر قواعدها.

## القرآن والأذكار

يعرض قسم **القرآن والأذكار** نص السورة والتلاوة الصوتية للآيات من [Quran Cloud API](https://alquran.cloud/api)، مع اختيار السورة والقارئ ونطاق الآيات وعدد مرات تكرار كل آية. القراء المتاحون هنا هم مشاري راشد العفاسي والحصري (مرتّل ومجوّد) وفق إصدارات API؛ لا تُسمّى أي تلاوة «المعلّم» ما لم يوفرها المصدر بهذا الوصف. يحتاج جلب النص والتلاوات إلى اتصال بالإنترنت، ويعرض القسم حالة الاتصال وأخطاء التحميل.

الأذكار المختارة ومرجع كل ذكر موجودة في `data/adhkar.js`، وتضم أذكارًا للاستيقاظ والنوم والطعام والصلاة والمسجد وأحوال يومية. عدّاد التكرار يعمل داخل الصفحة ولا يُحفظ بين مرات التحميل.

## إعداد طرق المصادقة في Firebase

1. أنشئي Firebase project وأضيفي تطبيق Web من Firebase Console.
2. فعّلي مزوّدات **Google** و**Email/Password** و**Phone** و**Anonymous** التي تريدين إتاحتها من **Authentication → Sign-in method**.
3. أضيفي نطاق التشغيل أو النشر إلى **Authentication → Settings → Authorized domains**، مثل `localhost` و`127.0.0.1` أثناء التطوير.
4. انسخي قيم Web app config إلى `auth/firebase-config.js` (الحقول `apiKey`, `authDomain`, `projectId`, `appId`).
5. شغّلي الملفات عبر خادم محلي أو انشريها على HTTPS؛ فتح `index.html` مباشرةً عبر `file://` لا يدعم ES modules بشكل موثوق.

Firebase Hosting ينشر محتويات `public/` فقط؛ لذلك يجب أن تبقى نسخة الصفحة وملفاتها (`script.js`, `styles.css`, ومجلدات `app`, `auth`, `data`, `state`) محدثة هناك عند تغيير ملفات المصدر في جذر المشروع.

تسجيل البريد يتيح إنشاء حساب أو الدخول بكلمة المرور. تسجيل الهاتف يستخدم reCAPTCHA ورمز SMS بصيغة رقم دولي؛ فعّلي مناطق إرسال الرسائل واضبطي حدود الاستخدام في Firebase. استخدمي أرقام الاختبار من Firebase أثناء التطوير لتجنّب إرسال رسائل فعلية. الدخول المجهول يحتاج تفعيل Anonymous، وينشئ حسابًا ضيفًا لا يُربط تلقائيًا بحساب بريد لاحقًا.

إعدادات Firebase الخاصة بتطبيق الويب ليست مفاتيح خادم سرية، لكن لا تضعي service-account keys أو أسرارًا في المتصفح. حماية بيانات المستخدمين وكتابة التقدم تحتاج قواعد Firebase مناسبة. الدورات والقصص الموجودة حاليًا بيانات أولية محلية، والتسجيل الصوتي يُحفظ للتشغيل داخل الصفحة فقط ولا يُرفع إلى خادم.

## إعداد المحادثات والصلاحيات

المحادثة العامة والرسائل الخاصة وطلبات الصداقة والملفات العامة وقائمة الحظر تستخدم Cloud Firestore. صور الحسابات تُرفع إلى Firebase Storage. الحسابات المجهولة لا يمكنها استخدام المحادثات، كما تمنع قواعد Firebase المستخدمين المحظورين من الوصول. لا يُنشر رقم الهاتف تلقائيًا كاسم في الملف العام أو الرسائل؛ استخدمي الاسم الظاهر أو البريد، ويمكن تعديل الاسم من الإعدادات.

1. فعّلي **Firestore Database** و**Storage** في مشروع Firebase نفسه المستخدم للمصادقة.
2. ثبّتي Firebase CLI وسجّلي الدخول إليه، ثم اختاري المشروع الصحيح باستخدام `firebase use <project-id>`.
3. يتطلب Firebase CLI الحالي Node.js 22 أو أحدث، والوظائف مضبوطة على Node.js 22. إذا كان إصدار Node النشط مختلفًا، شغّلي أوامر Firebase عبر Node.js 22 بهذا الشكل:

   ```sh
   npx --yes --package=node@22 -- node --version
   ```

   يجب أن يعرض الأمر إصدارًا يبدأ بـ `v22`. ثبّتي اعتماديات الوظائف من مجلد المشروع:

   ```sh
   npx --yes --package=node@22 --package=npm@11 -- npm --prefix functions install
   ```

   إصدار Node.js المطلوب محدد في `firebase.json` و`functions/package.json`. تثبيت Firebase CLI عالميًا لا يثبّت اعتماديات الوظائف.
4. من مجلد المشروع، انشري القواعد والوظائف باستخدام:

   ```sh
   npx --yes --package=node@22 -- firebase deploy --only firestore:rules,storage,functions
   ```

   تتطلب الوظائف Node.js 22، وقد تتطلب خطة فوترة مفعّلة حسب إعدادات Firebase الحالية. يستخدم البحث عن صديق Callable Function حتى لا تُتاح قائمة عناوين البريد للمستخدمين.
5. يمكن تشغيل محاكيات Firebase بهذا الأمر بعد تثبيت اعتماديات `functions`. التطبيق لا يربط نفسه بالمحاكيات تلقائيًا حاليًا؛ يلزم إضافة إعدادات `connect*Emulator` قبل استخدامها، أو اختبري على مشروع Firebase منفصل غير إنتاجي. لا تُعدّل القواعد يدويًا في لوحة Firebase دون مزامنتها مع ملفات `firestore.rules` و`storage.rules`.

   ```sh
   npx --yes --package=node@22 -- firebase emulators:start --only auth,firestore,storage,functions
   ```

صلاحية الأدمن لا تُمنح من الواجهة ولا من ملف المستخدم؛ تعتمد الوظائف والقواعد على Firebase custom claim باسم `admin`. امنحيها فقط من بيئة خادم موثوقة تملك Firebase Admin SDK، بعد التحقق من هوية المستلم، مثل:

```js
const user = await admin.auth().getUser(uid);
await admin.auth().setCustomUserClaims(uid, {
  ...(user.customClaims || {}),
  admin: true
});
```

لا تشغّلي هذا المثال في المتصفح ولا تضعي مفتاح حساب خدمة في المستودع. بعد تغيير claim، يحتاج الحساب إلى رمز دخول مُحدّث (إعادة تسجيل الدخول تكفي عادةً). ظهور زر لوحة الإدارة في الواجهة ليس حاجز صلاحيات؛ الحماية الفعلية تطبقها قواعد Firestore وCloud Functions. لم تُنشر هذه الملفات تلقائيًا إلى مشروع Firebase.

## دفعات المناهج والقراءات

ملف `data/curriculum/ar-batch-001.json` هو الدفعة العربية الأولى بصيغة JSON ثابتة، وليس محتوى يُولّد أثناء فتح الموقع. يحتوي خارطة نواتج تعلم A1–C2 للغات الأربع، وتأسيس الحروف والأعداد العربية، وقصتين للأطفال وروايتين أصليتين للكبار. وتضيف `data/curriculum/foundation-languages-001.json` تأسيسًا ثابتًا للعربية والإنجليزية والفرنسية والألمانية: الحروف وأصواتها، وكلمتان على الأقل لكل حرف، وجملتان لكل كلمة، والأعداد من صفر إلى عشرة. لا تُحمّل هذه التفاصيل إلا عند فتح قسم التأسيس. تعرض الواجهة النطق عبر Speech Synthesis في المتصفح، وتتيح تسجيلًا محليًا وتمرين كتابة يقارن الإجابة بالنص ويعرض التصحيح والتشجيع؛ لا يُرسل التسجيل إلى قاعدة البيانات ولا يُصحّح النطق آليًا. تُكتب الدفعات اللاحقة كملفات JSON مستقلة بالصيغة نفسها؛ تبقى `id` ثابتة بين مرات الاستيراد.

تظهر القراءات المنشورة في **مكتبة القصص** و**المكتبة** بعد رفعها. يحمل الموقع بيانات البطاقات الوصفية فقط في بداية التشغيل، ثم يجلب فصول القراءة عند فتحها. يُحمّل التأسيس المختار عند الضغط على **التأسيس: الحروف والأعداد**، وخارطة CEFR عند طلبها من صفحة الكبار. لا تُرسل مفاتيح Admin إلى المتصفح.

يفحص المستورد الملف أولًا دون أي كتابة:

```powershell
npm --prefix functions run curriculum:import
npm --prefix functions run curriculum:import -- --file data\curriculum\foundation-languages-001.json
npm --prefix functions run test:curriculum
```

للنشر، انشري قواعد Firestore المحدثة ثم وفّري اعتماد Admin خارج المستودع. يمكن استخدام Application Default Credentials من حساب موثوق، أو ملف حساب خدمة محفوظ خارج مجلد المشروع:

```powershell
$env:FIREBASE_PROJECT_ID = "lingo-kids-e4c07"
$env:GOOGLE_APPLICATION_CREDENTIALS = "C:\secure\firebase-admin.json"
npm --prefix functions run curriculum:import -- --write
```

لا تضعي ملف حساب الخدمة في Git أو في `public/`. في PowerShell، يمكن اختيار ملف دفعة آخر بهذا الشكل:

```powershell
npm --prefix functions run curriculum:import -- --file data\curriculum\fr-batch-001.json
npm --prefix functions run curriculum:import -- --file data\curriculum\fr-batch-001.json --write
```

بعد نجاح التحقق، ارفعي دفعة التأسيس الموسعة باستخدام `--write` فقط عند اختيار مشروع Firebase الصحيح وتجهيز بيانات الاعتماد:

```powershell
npm --prefix functions run curriculum:import -- --file data\curriculum\foundation-languages-001.json --write
```

تحدّث هذه الدفعة سجلات التأسيس الأربعة في Firestore، بما فيها سجل العربية الحالي، ولا ترفعها تلقائيًا أو عند تشغيل الموقع.

من جذر المشروع، انشري قواعد القراءة العامة للمحتوى المنشور والكتابة الإدارية فقط:

```powershell
npx --yes --package=node@22 -- firebase deploy --only firestore:rules
```

يحفظ المستورد المسارات في `curriculumPathways/{languageId}`، والتأسيس في `curriculumFoundations/{id}`، وبيانات بطاقات القراءة في `curriculumItems/{id}`، بينما يحفظ النصوص في `curriculumItems/{id}/chapters/{chapterId}` كي لا تُحمّل الروايات كاملة مع قائمة المكتبة. سجل الدفعة في `curriculumBatches/{batchId}` خاص بالأدمن. المستورد يعمل بوضع التحقق افتراضيًا؛ يتطلب `--write` صراحةً لتغيير قاعدة البيانات.

تحتوي `data/curriculum/adult-tide-atlas-001.json` على قصة **أطلس المدّ** الأصلية للكبار، مع ترجمات إنجليزية وفرنسية وألمانية متقابلة. لكل نسخة 20 صفحة قراءة (فصولًا يختارها القارئ من قائمة الفصول). يحمّل الموقع هذه النسخ من ملفات `public/data/curriculum/` مباشرة، لذلك تظهر القصص حتى إن تعذر الاتصال بـFirestore. لإضافتها إلى قاعدة البيانات وتشغيل تحميل الفصول عن بُعد:

```powershell
npm --prefix functions run curriculum:import -- --file data\curriculum\adult-tide-atlas-001.json
npm --prefix functions run curriculum:import -- --file data\curriculum\adult-tide-atlas-001.json --write
```

## مدرس المذاكرة بالذكاء الاصطناعي

تحتوي صفحة كل درس على مدرس مرتبط بنصه ومستواه وفئة المتعلم. يدعم الأسئلة النصية، والاختبار القصير سؤالًا سؤالًا، وإرسال تسجيل صوتي قصير لتحويله إلى نص والرد عليه، ومحادثة Gemini Live الصوتية مع مقاطعة المدرس عند بدء الطالب الكلام. الرد على التسجيل القصير يُنطق عبر ميزة تحويل النص إلى كلام في المتصفح؛ أما Live فيعيد صوتًا من Gemini. يعمل للضيف والحساب المسجل، مع حصص يومية أقل للضيف.

قبل النشر، ثبّتي اعتماد الوظائف وحدّثي Secret Manager بمفتاح Gemini من Google AI Studio:

```powershell
npx --yes --package=node@22 --package=npm@11 -- npm --prefix functions install
npx --yes --package=node@22 -- firebase functions:secrets:set GEMINI_API_KEY
```

تُستخدم `GEMINI_TEXT_MODEL` و`GEMINI_LIVE_MODEL` اختياريًا لتغيير النموذجين؛ الافتراضي النصي `gemini-3.5-flash-lite` والافتراضي الصوتي `gemini-live-1` عبر Live API `v1beta`. يمكن ضبطهما في `functions/.env.<project-id>`؛ لا تضعي مفتاح Gemini في هذا الملف أو في ملفات المتصفح. تأكدي من إتاحة النموذجين لمشروعك في Google AI Studio. مفتاح API الدائم يبقى في Cloud Functions فقط، ويصدر الخادم رمز Live قصير العمر ومقيدًا بالدرس قبل اتصال المتصفح.

تُزامن الدروس التي يقرؤها الموقع من `data/courses.js` إلى مجموعة `curriculumLessons` على دفعات صغيرة. تحققي أولًا دون كتابة، ثم ارفعي بعد إعداد Application Default Credentials ومتغير المشروع:

```powershell
npm --prefix functions run lessons:sync
$env:FIREBASE_PROJECT_ID = "معرّف-مشروع-Firebase"
npm --prefix functions run lessons:sync -- --write
```

تُخزّن المحادثات نصيًا فقط في `tutorTranscripts/{uid}`، ولا تُرفع التسجيلات الصوتية أو تُحفظ في Firestore. يلزم تفعيل موافقة واضحة قبل الاستخدام؛ يرسل التسجيل إلى Gemini لمعالجته، ويستطيع صاحب الحساب حذف سجل الجلسة من واجهة الدرس. قواعد Firestore تمنع العميل من كتابة السجل، وتسمح له بقراءة سجلات UID الخاص به فقط. حذف الحساب من لوحة الإدارة يحذف سجلات المدرس وحدود الاستخدام أيضًا.

بعد إعداد السر ومزامنة الدروس، انشري القواعد والوظائف:

```powershell
npx --yes --package=node@22 -- firebase deploy --only firestore:rules,functions
```

يجب تشغيل الموقع عبر HTTPS (أو `localhost`) للسماح بالميكروفون. اختبري تسجيل الصوت وLive على مشروع تطوير، وتحققي من صلاحية النماذج والميزانية وحدود Gemini قبل إتاحتهما للمتعلمين. الاختبارات المحلية:

```powershell
npm --prefix functions run test:study-tutor
```

رفع صورة الحساب مقيد في Storage إلى JPG أو PNG أو WebP وبحد أقصى 5 ميغابايت. تغيير كلمة المرور متاح للحسابات التي تستخدم مزوّد البريد وكلمة المرور ويتطلب إعادة التحقق؛ تغيير كلمة مرور حساب Google أو الهاتف يتم عبر مزود الدخول نفسه.

## النشر التلقائي عبر GitHub وVercel

يتم نشر مجلد `public/` إلى Vercel عند ربط مستودع GitHub بالمشروع من لوحة Vercel واختيار الفرع `main`. ملف `vercel.json` يوجّه Vercel إلى مجلد الواجهة الثابتة ولا يحتاج خطوة بناء، لذلك يعمل أي push إلى `main` على تشغيل نشر جديد آليًا بعد تثبيت المشروع في Vercel.

فعّلي الدفع المحلي التلقائي بعد كل commit على فرع `main` مرة واحدة على هذا الجهاز:

```powershell
pwsh -NoProfile -File scripts\setup-auto-push.ps1
```

يسجّل السكربت Git hook في `.git/hooks/post-commit`، ويشغّل `git push origin main` بعد نجاح الـcommit. لا يُنشأ hook جديد داخل Git، ولا يُرفع إلى GitHub. عند استخدام جهاز أو نسخة مشروع جديدة، شغّلي السكربت مرة أخرى. لا يدفع Hook التغييرات غير المحفوظة أو غير المضافة؛ يلزم إنشاء commit أولًا.
