// إعداد قائمة الأدمن: تُدمج المصادر الثابتة (window/meta) مع القائمة المخزّنة محليًا والمزامنة من الخادم.
export const ADMIN_ALLOWLIST_STORAGE_KEY = "nabd.adminAllowlist.v1";
export const ADMIN_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const ADMIN_UID_PATTERN = /^[A-Za-z0-9_-]{6,128}$/;

export function normalizeAdminEmail(value) {
  return String(value ?? "").trim().toLowerCase();
}

export function normalizeAdminUid(value) {
  return String(value ?? "").trim();
}

export function splitAdminList(value) {
  if (Array.isArray(value)) return value.flatMap((entry) => splitAdminList(entry));
  return String(value ?? "").split(/[\s,;]+/).filter(Boolean);
}

function uniqueList(values, normalizer, isValid) {
  const seen = new Set();
  const result = [];
  for (const value of values) {
    const normalized = normalizer(value);
    if (!normalized || seen.has(normalized)) continue;
    if (isValid && !isValid(normalized)) continue;
    seen.add(normalized);
    result.push(normalized);
  }
  return result;
}

const isValidAdminEmail = (email) => email.length <= 254 && ADMIN_EMAIL_PATTERN.test(email);
const isValidAdminUid = (uid) => ADMIN_UID_PATTERN.test(uid);

function uniqueEmails(values) {
  return uniqueList(values, normalizeAdminEmail, isValidAdminEmail);
}

function uniqueUids(values) {
  return uniqueList(values, normalizeAdminUid, isValidAdminUid);
}

export function readStaticAdminConfig() {
  const scope = typeof window !== "undefined" ? window : {};
  const doc = typeof document !== "undefined" ? document : null;
  const meta = (name) => doc?.querySelector(`meta[name="${name}"]`)?.getAttribute("content") || "";
  const inlineRaw = scope.NABD_ADMIN_CONFIG;
  const inline = inlineRaw && typeof inlineRaw === "object" && !Array.isArray(inlineRaw) ? inlineRaw : {};
  const inlineEmails = Array.isArray(inlineRaw) ? inlineRaw : [];
  const emails = uniqueEmails([
    ...splitAdminList(inlineEmails),
    ...splitAdminList(inline.emails),
    ...splitAdminList(inline.email),
    ...splitAdminList(scope.NABD_ADMIN_EMAILS),
    ...splitAdminList(meta("nabd-admin-emails"))
  ]);
  const uids = uniqueUids([
    ...splitAdminList(inline.uids),
    ...splitAdminList(inline.uid),
    ...splitAdminList(scope.NABD_ADMIN_UIDS),
    ...splitAdminList(meta("nabd-admin-uids"))
  ]);
  return { emails, uids };
}

export function readStoredAdminAllowlist() {
  const empty = { emails: [], uids: [], updatedAt: null, updatedBy: "" };
  try {
    const raw = globalThis.localStorage?.getItem(ADMIN_ALLOWLIST_STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    return {
      emails: uniqueEmails(splitAdminList(parsed?.emails)),
      uids: uniqueUids(splitAdminList(parsed?.uids)),
      updatedAt: typeof parsed?.updatedAt === "string" ? parsed.updatedAt : null,
      updatedBy: typeof parsed?.updatedBy === "string" ? parsed.updatedBy : ""
    };
  } catch (error) {
    return empty;
  }
}

export function writeStoredAdminAllowlist(allowlist) {
  const record = {
    emails: uniqueEmails(splitAdminList(allowlist?.emails)),
    uids: uniqueUids(splitAdminList(allowlist?.uids)),
    updatedAt: typeof allowlist?.updatedAt === "string" ? allowlist.updatedAt : new Date().toISOString(),
    updatedBy: typeof allowlist?.updatedBy === "string" ? allowlist.updatedBy : ""
  };
  try {
    globalThis.localStorage?.setItem(ADMIN_ALLOWLIST_STORAGE_KEY, JSON.stringify(record));
  } catch (error) {
    // تبقى القائمة فعّالة في الجلسة الحالية إذا تعذّر الحفظ المحلي.
  }
  return record;
}

export function clearStoredAdminAllowlist() {
  try {
    globalThis.localStorage?.removeItem(ADMIN_ALLOWLIST_STORAGE_KEY);
  } catch (error) {
    // تجاهل تعذّر الحذف المحلي.
  }
}

export function getAdminAllowlistDetails() {
  const staticConfig = readStaticAdminConfig();
  const stored = readStoredAdminAllowlist();
  return {
    emails: uniqueEmails([...stored.emails, ...staticConfig.emails]),
    uids: uniqueUids([...stored.uids, ...staticConfig.uids]),
    staticEmails: staticConfig.emails,
    staticUids: staticConfig.uids,
    storedEmails: stored.emails,
    storedUids: stored.uids,
    updatedAt: stored.updatedAt,
    updatedBy: stored.updatedBy
  };
}

export function getAdminAllowlist() {
  const details = getAdminAllowlistDetails();
  return { emails: details.emails, uids: details.uids };
}

export function resolveAdminStatus(profile) {
  if (!profile || profile.isAnonymous) {
    return Object.freeze({ isAdmin: false, adminSource: "none" });
  }
  if (profile.adminsCollectionChecked === true) {
    return profile.adminsCollectionAdmin === true
      ? Object.freeze({ isAdmin: true, adminSource: "admins" })
      : Object.freeze({ isAdmin: false, adminSource: "none" });
  }
  if (profile.serverAdmin === true) {
    return Object.freeze({ isAdmin: true, adminSource: "server" });
  }
  const allowlist = getAdminAllowlistDetails();
  const uid = normalizeAdminUid(profile.uid);
  if (uid && allowlist.uids.includes(uid)) {
    return Object.freeze({ isAdmin: true, adminSource: "uid" });
  }
  const email = normalizeAdminEmail(profile.email);
  if (email && profile.emailVerified === true && allowlist.emails.includes(email)) {
    return Object.freeze({ isAdmin: true, adminSource: "email" });
  }
  return Object.freeze({ isAdmin: false, adminSource: "none" });
}

export function withAdminStatus(profile) {
  if (!profile) return null;
  const status = resolveAdminStatus(profile);
  return Object.freeze({
    ...profile,
    isAdmin: status.isAdmin,
    adminSource: status.adminSource
  });
}

export function isAdminProfile(profile) {
  return resolveAdminStatus(profile).isAdmin;
}

export function markServerAdmin(profile, serverAdmin) {
  if (!profile) return null;
  return withAdminStatus({ ...profile, serverAdmin: serverAdmin === true });
}

export function markAdminsCollectionAdmin(profile, isAdmin, checked = true) {
  if (!profile) return null;
  return withAdminStatus({
    ...profile,
    serverAdmin: false,
    adminsCollectionChecked: checked === true,
    adminsCollectionAdmin: checked === true && isAdmin === true
  });
}

export function formatAdminSourceLabel(source) {
  switch (source) {
    case "admins": return "مجموعة admins في Firestore";
    case "server": return "تحقق الخادم";
    case "uid": return "قائمة معرّفات الأدمن";
    case "email": return "قائمة بريد الأدمن";
    default: return "غير أدمن";
  }
}
