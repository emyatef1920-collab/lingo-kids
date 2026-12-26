const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UID_PATTERN = /^[A-Za-z0-9_-]{6,128}$/;
const STATIC_ADMIN_EMAILS = ["emyatef208523@gmail.com"];

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

function normalizeUid(value) {
  return String(value || "").trim();
}

function splitList(value) {
  if (Array.isArray(value)) return value.flatMap((entry) => splitList(entry));
  return String(value || "").split(/[\s,;]+/).filter(Boolean);
}

function parseAllowlistEnv(env = process.env) {
  const emails = [...new Set([
    ...STATIC_ADMIN_EMAILS,
    ...splitList(env.ADMIN_EMAILS),
    ...splitList(env.NABD_ADMIN_EMAILS)
  ].map(normalizeEmail).filter((email) => EMAIL_PATTERN.test(email) && email.length <= 254))];
  const uids = [...new Set([
    ...splitList(env.ADMIN_UIDS),
    ...splitList(env.NABD_ADMIN_UIDS)
  ].map(normalizeUid).filter((uid) => UID_PATTERN.test(uid)))];
  return { emails, uids };
}

function normalizeAllowlist(raw) {
  return {
    emails: [...new Set(splitList(raw?.emails).map(normalizeEmail).filter((email) => EMAIL_PATTERN.test(email) && email.length <= 254))],
    uids: [...new Set(splitList(raw?.uids).map(normalizeUid).filter((uid) => UID_PATTERN.test(uid)))]
  };
}

function mergeAllowlists(...lists) {
  const merged = { emails: [], uids: [] };
  for (const list of lists) {
    const normalized = normalizeAllowlist(list);
    merged.emails.push(...normalized.emails);
    merged.uids.push(...normalized.uids);
  }
  return normalizeAllowlist(merged);
}

function isAdminIdentity({ uid, email, emailVerified, token, allowlist } = {}) {
  if (token?.firebase?.sign_in_provider === "anonymous") {
    return { isAdmin: false, source: "none" };
  }
  if (token?.admin === true) {
    return { isAdmin: true, source: "claim" };
  }
  const normalizedUid = normalizeUid(uid || token?.uid);
  const lists = normalizeAllowlist(allowlist);
  if (normalizedUid && lists.uids.includes(normalizedUid)) {
    return { isAdmin: true, source: "uid" };
  }
  const normalizedEmail = normalizeEmail(email ?? token?.email);
  const verified = emailVerified === true || token?.email_verified === true;
  if (normalizedEmail && verified && lists.emails.includes(normalizedEmail)) {
    return { isAdmin: true, source: "email" };
  }
  return { isAdmin: false, source: "none" };
}

module.exports = {
  EMAIL_PATTERN,
  UID_PATTERN,
  normalizeEmail,
  normalizeUid,
  splitList,
  parseAllowlistEnv,
  normalizeAllowlist,
  mergeAllowlists,
  isAdminIdentity
};
