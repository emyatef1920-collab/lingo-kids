import {
  askStudyTutor,
  createStudyTutorLiveToken,
  deleteStudyTutorSession,
  loadStudyTutorTurns,
  saveStudyTutorLiveTurn
} from "./study-tutor-service.js";
import { startStudyTutorLive } from "./study-tutor-live.js";
import { speakText, stopSpeaking } from "./speech-synthesis.mjs";

function getSessionId(profileUid, lessonKey) {
  const storageKey = `nabd-tutor-session:${profileUid}:${lessonKey}`;
  try {
    const existing = sessionStorage.getItem(storageKey);
    if (existing && /^[A-Za-z0-9_-]{10,80}$/.test(existing)) return existing;
    const sessionId = crypto.randomUUID().replace(/-/g, "");
    sessionStorage.setItem(storageKey, sessionId);
    return sessionId;
  } catch {
    return crypto.randomUUID().replace(/-/g, "");
  }
}

function appendMessage(log, role, text, speechCode, onSpeechError = () => {}) {
  const article = document.createElement("article");
  article.className = `study-tutor-message study-tutor-message-${role}`;
  const label = document.createElement("strong");
  label.textContent = role === "assistant" ? "مدرس المذاكرة" : "أنت";
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  article.append(label, paragraph);
  if (role === "assistant") {
    const speak = document.createElement("button");
    speak.className = "text-action";
    speak.type = "button";
    speak.textContent = "استمع إلى الرد";
    speak.setAttribute("aria-pressed", "false");
    let speaking = false;
    const setIdle = () => {
      speaking = false;
      speak.textContent = "استمع إلى الرد";
      speak.setAttribute("aria-pressed", "false");
      speak.classList.remove("is-speaking");
    };
    speak.addEventListener("click", () => {
      if (speaking) {
        stopSpeaking();
        setIdle();
        return;
      }
      speaking = true;
      speak.textContent = "إيقاف الاستماع";
      speak.setAttribute("aria-pressed", "true");
      speak.classList.add("is-speaking");
      void speakText(text, speechCode, {
        onEnd: setIdle,
        onError: (message) => {
          setIdle();
          onSpeechError(message);
        }
      }).catch((error) => {
        setIdle();
        onSpeechError(error.message);
      });
    });
    article.append(speak);
  }
  log.append(article);
  log.scrollTop = log.scrollHeight;
}

function encodeAudioBlob(blob) {
  return blob.arrayBuffer().then((buffer) => {
    const bytes = new Uint8Array(buffer);
    let binary = "";
    for (let index = 0; index < bytes.length; index += 1) binary += String.fromCharCode(bytes[index]);
    return btoa(binary);
  });
}

export function mountStudyTutor(container, {
  lesson,
  audience,
  languageId,
  levelId,
  speechCode,
  getProfile
}) {
  const lessonKey = `${audience}-${languageId}-${levelId}-${lesson.id}`;
  let sessionId;
  let busy = false;
  let recording = null;
  let liveConnection = null;
  let liveAbortController = null;
  let pendingLiveStream = null;
  let pendingLiveAudioContext = null;
  let recordingTimeout = null;
  let disposed = false;

  container.innerHTML = `
    <section class="study-tutor" aria-labelledby="studyTutorTitle">
      <div class="study-tutor-heading">
        <div><span class="view-kicker">مساعد ذكي مرتبط بالدرس</span><h3 id="studyTutorTitle">مدرس المذاكرة</h3></div>
        <span class="study-tutor-mark" aria-hidden="true">✦</span>
      </div>
      <p class="study-tutor-intro">اسأل عن الدرس، اطلب شرحًا أو ابدأ اختبارًا قصيرًا. يمكنك الكتابة أو التحدث.</p>
      <label class="study-tutor-consent">
        <input type="checkbox" data-tutor-consent>
        <span>أوافق على معالجة النص أو الصوت بواسطة Gemini وحفظ نص المحادثة فقط في سجلي. لا تُحفظ التسجيلات الصوتية. للأطفال، يلزم إشراف ولي الأمر.</span>
      </label>
      <div class="study-tutor-log" data-tutor-log role="log" aria-live="polite" aria-relevant="additions text"></div>
      <p class="study-tutor-status" data-tutor-status role="status" aria-live="polite">يُحمّل سجل هذه الجلسة عند الموافقة على الاستخدام.</p>
      <form class="study-tutor-compose" data-tutor-form>
        <label for="studyTutorInput">رسالتك</label>
        <textarea id="studyTutorInput" data-tutor-input rows="3" maxlength="2000" placeholder="اكتب سؤالك عن الدرس..." required></textarea>
        <div class="study-tutor-actions">
          <button class="primary-btn" type="submit" data-tutor-send>إرسال السؤال</button>
          <button class="soft-action" type="button" data-tutor-quiz>اختبرني</button>
          <button class="soft-action" type="button" data-tutor-record>سجّل سؤالًا صوتيًا</button>
          <button class="soft-action" type="button" data-tutor-live>ابدأ محادثة Live</button>
          <button class="soft-action" type="button" data-tutor-stop hidden>إيقاف Live</button>
          <button class="text-action danger-action" type="button" data-tutor-delete>حذف سجل الجلسة</button>
        </div>
      </form>
    </section>`;

  const consent = container.querySelector("[data-tutor-consent]");
  const form = container.querySelector("[data-tutor-form]");
  const input = container.querySelector("[data-tutor-input]");
  const log = container.querySelector("[data-tutor-log]");
  const status = container.querySelector("[data-tutor-status]");
  const sendButton = container.querySelector("[data-tutor-send]");
  const quizButton = container.querySelector("[data-tutor-quiz]");
  const recordButton = container.querySelector("[data-tutor-record]");
  const liveButton = container.querySelector("[data-tutor-live]");
  const stopButton = container.querySelector("[data-tutor-stop]");
  const deleteButton = container.querySelector("[data-tutor-delete]");

  function getContext() {
    const profile = getProfile();
    if (!profile?.uid) throw new Error("سجّل الدخول أو تابع كضيف لاستخدام مدرس المذاكرة.");
    sessionId ||= getSessionId(profile.uid, lessonKey);
    return { profile, lessonData: { audience, languageId, levelId, lessonId: lesson.id, sessionId } };
  }

  function setStatus(message, isError = false) {
    status.textContent = message;
    status.classList.toggle("error", isError);
  }

  function updateControls() {
    const enabled = consent.checked && !busy && !disposed;
    const canAsk = enabled && !recording;
    sendButton.disabled = !canAsk;
    quizButton.disabled = !canAsk;
    deleteButton.disabled = !canAsk;
    recordButton.disabled = !enabled && !recording;
    liveButton.disabled = !enabled || Boolean(recording);
    input.disabled = !canAsk;
    if (liveConnection) {
      stopButton.hidden = false;
      liveButton.hidden = true;
      form.querySelectorAll("[data-tutor-send], [data-tutor-quiz], [data-tutor-record]").forEach((button) => {
        button.disabled = true;
      });
      input.disabled = true;
    } else {
      stopButton.hidden = true;
      liveButton.hidden = false;
    }
  }

  async function loadHistory() {
    if (!consent.checked) return;
    try {
      const { profile } = getContext();
      const turns = await loadStudyTutorTurns(profile, sessionId);
      if (disposed) return;
      log.replaceChildren();
      turns.forEach((turn) => {
        appendMessage(log, "user", turn.userText, speechCode);
        appendMessage(log, "assistant", turn.assistantText, speechCode, (message) => setStatus(message, true));
      });
      setStatus(turns.length ? "تم تحميل سجل المحادثة النصي." : "ابدأ بسؤال مرتبط بهذا الدرس.");
    } catch (error) {
      setStatus(`تعذّر تحميل سجل المحادثة: ${error.message}`, true);
    }
  }

  async function submitTurn({ text, mode = "text", audio } = {}) {
    if (!consent.checked) {
      setStatus("وافق على معالجة النص/الصوت وحفظ سجل النص أولًا.", true);
      return;
    }
    if (busy || disposed || recording) return;
    busy = true;
    updateControls();
    setStatus("يفكر المدرس في سؤالك...");
    try {
      const { profile, lessonData } = getContext();
      const result = await askStudyTutor(profile, {
        ...lessonData,
        consent: true,
        mode,
        text: text || "",
        ...(audio ? { audio } : {})
      });
      appendMessage(log, "user", result.studentTranscript, speechCode);
      appendMessage(log, "assistant", result.response, speechCode, (message) => setStatus(message, true));
      input.value = "";
      setStatus("تم حفظ نص المحادثة. لا يتم حفظ التسجيل الصوتي.");
    } catch (error) {
      setStatus(`تعذّر إرسال السؤال: ${error.message}`, true);
    } finally {
      busy = false;
      updateControls();
    }
  }

  async function startRecording() {
    if (!consent.checked || busy || recording || liveConnection) return;
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setStatus("تسجيل الصوت غير مدعوم في هذا المتصفح.", true);
      return;
    }
    let stream;
    busy = true;
    updateControls();
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (disposed || !consent.checked) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      const recorder = new MediaRecorder(stream);
      const chunks = [];
      recording = { recorder, stream, chunks };
      recorder.addEventListener("dataavailable", (event) => {
        if (event.data.size) chunks.push(event.data);
      });
      recorder.addEventListener("stop", async () => {
        clearTimeout(recordingTimeout);
        stream.getTracks().forEach((track) => track.stop());
        if (recording?.recorder === recorder) recording = null;
        recordButton.textContent = "سجّل سؤالًا صوتيًا";
        updateControls();
        if (disposed) return;
        const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
        const mimeType = blob.type.split(";")[0];
        if (!["audio/webm", "audio/mp4", "audio/mpeg", "audio/ogg", "audio/wav", "audio/x-wav"].includes(mimeType)) {
          setStatus("صيغة التسجيل غير مدعومة. جرّب متصفحًا آخر.", true);
          return;
        }
        if (blob.size > 4_500_000) {
          setStatus("التسجيل أكبر من الحد المسموح. سجّل سؤالًا أقصر.", true);
          return;
        }
        try {
          await submitTurn({
            mode: "audio",
            text: "استمع إلى سؤالي الصوتي وأجب عن الدرس.",
            audio: { data: await encodeAudioBlob(blob), mimeType }
          });
        } catch (error) {
          setStatus(`تعذّر تجهيز التسجيل الصوتي: ${error.message}`, true);
        }
      });
      recorder.start();
      busy = false;
      recordingTimeout = setTimeout(() => {
        if (recorder.state === "recording") recorder.stop();
      }, 30000);
      recordButton.textContent = "إيقاف التسجيل وإرساله";
      setStatus("جارٍ التسجيل؛ اضغط إيقاف التسجيل عند الانتهاء.");
      updateControls();
    } catch (error) {
      stream?.getTracks().forEach((track) => track.stop());
      setStatus(error.name === "NotAllowedError"
        ? "يلزم السماح باستخدام الميكروفون لتسجيل السؤال."
        : `تعذّر بدء التسجيل: ${error.message}`, true);
    } finally {
      busy = false;
      updateControls();
    }
  }

  async function startLive() {
    if (!consent.checked || busy || liveConnection || recording) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus("المحادثة الصوتية الحية غير مدعومة في هذا المتصفح.", true);
      return;
    }
    let streamPromise;
    let audioContext;
    let audioContextReady;
    try {
      audioContext = new AudioContext({ sampleRate: 16000 });
      pendingLiveAudioContext = audioContext;
      audioContextReady = audioContext.resume();
      audioContextReady.catch(() => {});
      streamPromise = navigator.mediaDevices.getUserMedia({ audio: true })
        .then((stream) => {
          if (disposed || !consent.checked) {
            stream.getTracks().forEach((track) => track.stop());
            return null;
          }
          pendingLiveStream = stream;
          return stream;
        }, () => null);
      busy = true;
      updateControls();
      setStatus("جارٍ تجهيز المحادثة الحية...");
      const { profile, lessonData } = getContext();
      const live = await createStudyTutorLiveToken(profile, { ...lessonData, consent: true });
      if (disposed || !consent.checked) throw new Error("تم إلغاء بدء المحادثة.");
      const stream = await streamPromise;
      if (!stream) throw new Error("لم يُسمح باستخدام الميكروفون.");
      await audioContextReady;
      if (disposed || !consent.checked) throw new Error("تم إلغاء بدء المحادثة.");
      liveAbortController = new AbortController();
      liveConnection = await startStudyTutorLive({
          ...live,
          stream,
          context: audioContext,
          signal: liveAbortController.signal,
          onStatus: (message) => {
            setStatus(message);
            if (message.includes("متصل")) {
              liveButton.classList.add("pulse");
            }
          },
          onError: (error) => {
            liveConnection = null;
            liveAbortController = null;
            liveButton.classList.remove("pulse");
            setStatus(error.message, true);
            updateControls();
          },

        onTurn: (turn) => {
          appendMessage(log, "user", turn.userText, speechCode);
          appendMessage(log, "assistant", turn.assistantText, speechCode, (message) => setStatus(message, true));
          const currentProfile = getProfile();
          const currentSessionId = sessionId;
          void saveStudyTutorLiveTurn(currentProfile, {
            ...lessonData,
            sessionId: currentSessionId,
            consent: true,
            ...turn
          }).then(() => {
            if (!disposed) setStatus("تم حفظ نص المحادثة الحية فقط.");
          }).catch((error) => {
            if (!disposed) {
              liveConnection?.stop();
              liveConnection = null;
              liveAbortController = null;
              updateControls();
              setStatus(`توقفت المحادثة لأن حفظ النص تعذّر: ${error.message}`, true);
            }
          });
        }
      });
      pendingLiveStream = null;
      pendingLiveAudioContext = null;
      liveAbortController = null;
      setStatus("المحادثة الحية جاهزة. تحدث الآن، وسيُقاطَع صوت المدرس عندما تتحدث.");
    } catch (error) {
      const pendingStream = await streamPromise;
      pendingStream?.getTracks().forEach((track) => track.stop());
      if (audioContext && audioContext.state !== "closed") await audioContext.close();
      pendingLiveStream = null;
      pendingLiveAudioContext = null;
      liveAbortController = null;
      if (!disposed) setStatus(`تعذّر بدء المحادثة الحية: ${error.message}`, true);
    } finally {
      busy = false;
      updateControls();
    }
  }

    function stopLive() {
    liveAbortController?.abort();
    liveAbortController = null;
    liveConnection?.stop();
    liveConnection = null;
    liveButton.classList.remove("pulse");
    setStatus("تم إيقاف المحادثة الحية.");
    updateControls();
  }


  form.addEventListener("submit", (event) => {
    event.preventDefault();
    void submitTurn({ text: input.value.trim() });
  });
  consent.addEventListener("change", () => {
    if (!consent.checked && recording?.recorder.state === "recording") recording.recorder.stop();
    if (!consent.checked) stopLive();
    updateControls();
    if (consent.checked) void loadHistory();
    else {
      log.replaceChildren();
      setStatus("وافق على معالجة النص/الصوت وحفظ سجل النص لعرض المحادثة.");
    }
  });
  quizButton.addEventListener("click", () => {
    void submitTurn({ text: "اختبرني في هذا الدرس بسؤال واحد، وانتظر إجابتي قبل التصحيح." });
  });
  recordButton.addEventListener("click", () => {
    if (recording) recording.recorder.stop();
    else void startRecording();
  });
  liveButton.addEventListener("click", () => void startLive());
  stopButton.addEventListener("click", stopLive);
  deleteButton.addEventListener("click", async () => {
    if (!consent.checked || busy || !window.confirm("هل تريد حذف سجل هذه الجلسة النصي نهائيًا؟")) return;
    busy = true;
    updateControls();
    try {
      const { profile } = getContext();
      await deleteStudyTutorSession(profile, sessionId);
      sessionId = crypto.randomUUID().replace(/-/g, "");
      log.replaceChildren();
      setStatus("تم حذف سجل الجلسة النصي.");
    } catch (error) {
      setStatus(`تعذّر حذف سجل الجلسة: ${error.message}`, true);
    } finally {
      busy = false;
      updateControls();
    }
  });

  setStatus("وافق على معالجة النص/الصوت وحفظ سجل النص لبدء الاستخدام.");
  updateControls();
  return () => {
    disposed = true;
    clearTimeout(recordingTimeout);
    liveAbortController?.abort();
    pendingLiveStream?.getTracks().forEach((track) => track.stop());
    if (pendingLiveAudioContext && pendingLiveAudioContext.state !== "closed") {
      void pendingLiveAudioContext.close();
    }
    if (recording?.recorder.state !== "inactive") recording?.recorder.stop();
    recording?.stream.getTracks().forEach((track) => track.stop());
    liveConnection?.stop();
  };
}
