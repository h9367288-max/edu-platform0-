/* Lightweight session / student identity stub */

window.Auth = (() => {
  const KEY = "learnhub_student";

  function getStudent() {
    try {
      return JSON.parse(localStorage.getItem(KEY) || "null");
    } catch {
      return null;
    }
  }

  function ensureStudent() {
    let s = getStudent();
    if (!s) {
      s = {
        id: "STU-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
        name: "Guest Learner",
        joinedAt: Date.now(),
      };
      localStorage.setItem(KEY, JSON.stringify(s));
    }
    return s;
  }

  function sessionId() {
    return "CLS-" + Math.random().toString(36).slice(2, 8).toUpperCase();
  }

  return { getStudent, ensureStudent, sessionId };
})();
