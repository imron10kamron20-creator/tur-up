// Demo akkaunt — ataylab ochiq: login sahifasida ko'rsatiladi. Bu haqiqiy xavfsizlik emas, taqdimot uchun.
export const DEMO_ACCOUNT = { username: 'demo', password: 'turup2026' };

const KEY = 'turup.session';

export function loadSession() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (!s?.user) return null;
    if (s.exp && s.exp < Date.now()) return null;
    return s;
  } catch {
    return null;
  }
}

export function saveSession(s) {
  try {
    if (s) localStorage.setItem(KEY, JSON.stringify(s));
    else localStorage.removeItem(KEY);
  } catch {}
}

// Ilova asosan frontendda ishlaydi. Server (Node.js) faqat ixtiyoriy AI uchun:
// u bor-yo'qligi bir marta tekshiriladi, yo'q bo'lsa boshqa /api so'rovi yuborilmaydi.
let serverCheck = null;
export function hasServer() {
  if (!serverCheck) {
    serverCheck = (async () => {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 3000);
        const res = await fetch('/api/health', { signal: ctrl.signal });
        clearTimeout(timer);
        if (!res.ok || !(res.headers.get('content-type') || '').includes('json')) return false;
        return (await res.json())?.ok === true;
      } catch {
        return false;
      }
    })();
  }
  return serverCheck;
}

/**
 * Server bo'lsa, undan token so'raydi (AI uchun). Server yo'q bo'lsa (masalan, GitHub Pages — faqat statik sayt),
 * demo akkauntni brauzerning o'zida tekshiradi: ilova AI'siz, tayyor mashqlar bilan ishlaydi.
 * Natija: { ok: true, session } yoki { ok: false, error: 'wrong' }
 */
export async function login(username, password) {
  const u = username.trim();
  if (await hasServer()) try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: u, password }),
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    if (res.status === 401) return { ok: false, error: 'wrong' };
    if (res.ok && (res.headers.get('content-type') || '').includes('json')) {
      const d = await res.json();
      if (d.token) return { ok: true, session: { user: d.user, token: d.token, exp: d.exp } };
    }
  } catch {
    /* server topilmadi — pastdagi oflayn tekshiruvga o'tamiz */
  }
  if (u === DEMO_ACCOUNT.username && password === DEMO_ACCOUNT.password) {
    return { ok: true, session: { user: u, token: null, offline: true } };
  }
  return { ok: false, error: 'wrong' };
}
