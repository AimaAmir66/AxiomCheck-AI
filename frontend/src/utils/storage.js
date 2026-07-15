// ─── Storage Keys ────────────────────────────────────────────
const USERS_KEY       = 'axiom_users';        // { email → role }
const SUPPLEMENTS_KEY = 'axiom_supplements';  // { assignmentId → { subject, deadline } }
const SUBMISSIONS_KEY = 'axiom_submissions';  // { "email_assignmentId" → result record }
const THEME_KEY       = 'axiom_theme';

const load = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key) ?? JSON.stringify(fallback)); }
  catch { return fallback; }
};
const save = (key, data) => localStorage.setItem(key, JSON.stringify(data));

// ─── User registry (one email = one role) ────────────────────
export const getRegisteredUsers = () => load(USERS_KEY, {});
export const getUserRole = (email) => getRegisteredUsers()[email.toLowerCase()] ?? null;
export const registerUser = (email, role) => {
  const users = getRegisteredUsers();
  users[email.toLowerCase()] = role;
  save(USERS_KEY, users);
};

// ─── Assignment supplements (subject + deadline) ─────────────
export const getSupplements = () => load(SUPPLEMENTS_KEY, {});
export const getSupplement  = (id) => getSupplements()[id] ?? {};
export const setSupplement  = (id, data) => {
  const all = getSupplements();
  all[id] = { ...all[id], ...data };
  save(SUPPLEMENTS_KEY, all);
};

// ─── Submission history ──────────────────────────────────────
export const getSubmissions = () => load(SUBMISSIONS_KEY, {});
export const getSubmission  = (email, assignmentId) =>
  getSubmissions()[`${email.toLowerCase()}_${assignmentId}`] ?? null;
export const recordSubmission = (email, assignmentId, result) => {
  const all = getSubmissions();
  all[`${email.toLowerCase()}_${assignmentId}`] = {
    score:       result.total_score,
    maxScore:    result.max_score,
    percent:     result.max_score > 0 ? Math.round((result.total_score / result.max_score) * 100) : 0,
    submittedAt: new Date().toISOString(),
  };
  save(SUBMISSIONS_KEY, all);
};

// ─── Theme ───────────────────────────────────────────────────
export const getStoredTheme = () => localStorage.getItem(THEME_KEY) || 'dark';
export const storeTheme     = (theme) => localStorage.setItem(THEME_KEY, theme);
