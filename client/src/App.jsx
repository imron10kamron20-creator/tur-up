import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EXERCISES, localize, pickByRules, randomExercise } from './exercises.js';
import { T } from './i18n.js';
import Login from './Login.jsx';
import { loadSession, saveSession } from './auth.js';

const ICON = `${import.meta.env.BASE_URL}favicon.svg`;

const INTERVALS = [20, 30, 45, 60];
const GOALS = [4, 6, 8, 10];
const WATER_GOAL = 8;
const DEMO_SECONDS = 15 * 60; // demo rejimi: 15 daqiqa
const EXERCISE_SECONDS = 120;
const THEME_COLOR = { light: '#F4F8FA', dark: '#000000' };

// ---------- localStorage yordamchilari ----------
const todayKey = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD
const load = (k, fallback) => {
  try {
    const v = JSON.parse(localStorage.getItem(k));
    return v ?? fallback;
  } catch {
    return fallback;
  }
};
const save = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};

const fmt = (s) => {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
};

function detectLang() {
  const saved = load('turup.lang', null);
  return saved && T[saved] ? saved : 'uz'; 
}


const lastDays = (n) =>
  Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (n - 1 - i));
    return d.toLocaleDateString('en-CA');
  });

const LOCALE = { uz: 'uz-Latn-UZ', ru: 'ru-RU', en: 'en-GB' };
const UZ_DAYS = ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh']; // yakshanba..shanba
const weekday = (iso, lang) => {
  if (lang === 'uz') return UZ_DAYS[new Date(`${iso}T12:00:00`).getDay()];
  try {
    return new Intl.DateTimeFormat(LOCALE[lang], { weekday: 'short' }).format(new Date(`${iso}T12:00:00`)).slice(0, 3);
  } catch {
    return iso.slice(8);
  }
};

// ---------- Yumshoq ovoz (fayl kerak emas, WebAudio) ----------
let audioCtx = null;
function chime() {
  try {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    audioCtx ||= new C();
    audioCtx.resume?.();
    [660, 880, 1320].forEach((f, i) => {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      const t0 = audioCtx.currentTime + i * 0.16;
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.12, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.7);
      o.connect(g).connect(audioCtx.destination);
      o.start(t0);
      o.stop(t0 + 0.75);
    });
  } catch {}
}

// ---------- Yorug' / qorong'i mavzu ----------
const darkQuery = () => window.matchMedia?.('(prefers-color-scheme: dark)');
function useTheme() {
  const [pref, setPref] = useState(() => {
    const v = load('turup.theme', 'auto');
    return ['auto', 'light', 'dark'].includes(v) ? v : 'auto';
  });
  const [sys, setSys] = useState(() => (darkQuery()?.matches ? 'dark' : 'light'));
  useEffect(() => {
    const mq = darkQuery();
    if (!mq) return;
    const h = (e) => setSys(e.matches ? 'dark' : 'light');
    mq.addEventListener?.('change', h);
    return () => mq.removeEventListener?.('change', h);
  }, []);
  const resolved = pref === 'auto' ? sys : pref;
  useEffect(() => {
    document.documentElement.dataset.theme = resolved;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[resolved]);
    save('turup.theme', pref);
  }, [resolved, pref]);
  return { pref, setPref, resolved };
}

const SunIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="4.2" />
    <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
  </svg>
);
const MoonIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
  </svg>
);
const GearIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
  </svg>
);

function ThemeToggle({ t, resolved, onToggle }) {
  const label = resolved === 'dark' ? t.toLight : t.toDark;
  return (
    <button className="icon-btn head-btn" onClick={onToggle} aria-label={label} title={label}>
      {resolved === 'dark' ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}

// ---------- Logotip ----------
function Logo() {
  return (
    <div className="logo">
      <svg className="logo-mark" viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id="logo-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#004A6B" />
            <stop offset="0.55" stopColor="#00638E" />
            <stop offset="1" stopColor="#8CB9CC" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="20" />
        <circle cx="32" cy="17" r="6" />
        <path d="M32 26v14M32 40l-8 12M32 40l8 12M20 30l12-4 12-4" />
      </svg>
      <span className="logo-text">
        Tur<b>Up</b>
      </span>
    </div>
  );
}

// ---------- Doira taymer ----------
function Ring({ progress, size = 260, stroke = 14, children, className = '' }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className={`ring ${className}`} style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle className="ring-track" cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} />
        <circle
          className="ring-fill"
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.min(1, Math.max(0, progress)))}
        />
      </svg>
      <div className="ring-center">{children}</div>
    </div>
  );
}

// ---------- Modal (fokus va Esc bilan) ----------
function Modal({ onClose, labelledBy, children, className = '' }) {
  const ref = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const prev = document.activeElement;
    const el = ref.current;
    const focusables = () =>
      el.querySelectorAll('button:not([disabled]), [href], input, textarea, [tabindex]:not([tabindex="-1"])');
    (el.querySelector('[data-autofocus]') || el).focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeRef.current();
      } else if (e.key === 'Tab') {
        const f = [...focusables()];
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.classList.add('no-scroll');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('no-scroll');
      prev?.focus?.();
    };
  }, []);

  return (
    <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} tabIndex={-1} className={`modal ${className}`} role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
        {children}
      </div>
    </div>
  );
}

// ---------- CSS konfetti ----------
function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.4,
        dur: 1.6 + Math.random() * 1.2,
        hue: i % 4,
        rot: Math.random() * 360,
      })),
    []
  );
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          className={`c${p.hue}`}
          style={{ left: `${p.left}%`, animationDelay: `${p.delay}s`, animationDuration: `${p.dur}s`, '--r': `${p.rot}deg` }}
        />
      ))}
    </div>
  );
}

// ---------- Mashq ekrani ----------
function ExerciseView({ t, lang, item, onDone, onAnother, onClose, count, sound }) {
  const ex = item.lib ? localize(item.lib, lang) : item.ai;
  const [left, setLeft] = useState(EXERCISE_SECONDS);
  const [endAt, setEndAt] = useState(null); // null = to'xtagan
  const [finished, setFinished] = useState(false);
  const running = endAt !== null;
  const setRunning = (on) => {
    if (on) setEndAt(Date.now() + left * 1000);
    else {
      if (endAt) setLeft(Math.max(0, Math.ceil((endAt - Date.now()) / 1000)));
      setEndAt(null);
    }
  };

  useEffect(() => {
    setLeft(EXERCISE_SECONDS);
    setEndAt(null);
  }, [item]);

  useEffect(() => {
    if (left === 0 && sound) chime();
  }, [left, sound]);

  useEffect(() => {
    if (!endAt) return;
    const tick = () => {
      const l = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setLeft(l);
      if (l === 0) setEndAt(null);
    };
    tick();
    const id = setInterval(tick, 250);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [endAt]);

  const sourceLabel =
    item.source === 'gemini' ? t.sourceGemini : item.source === 'grok' ? t.sourceGrok : t.sourceReady;

  if (finished) {
    return (
      <Modal onClose={onClose} labelledBy="congrats-title" className="modal-congrats">
        <Confetti />
        <div className="congrats-badge" aria-hidden="true">
          🎉
        </div>
        <h2 id="congrats-title">{t.congrats}</h2>
        <p className="muted">{t.congratsText(count)}</p>
        <button className="btn btn-primary btn-lg" onClick={onClose} data-autofocus>
          {t.back}
        </button>
      </Modal>
    );
  }

  const elapsed = EXERCISE_SECONDS - left;
  return (
    <Modal onClose={onClose} labelledBy="ex-title" className="modal-exercise">
      <button className="icon-btn close" onClick={onClose} aria-label={t.close}>
        ✕
      </button>
      <span className={`badge ${item.source === 'rules' || item.source === 'library' ? '' : 'badge-ai'}`}>
        {sourceLabel}
      </span>
      <h2 id="ex-title" className="ex-title">
        <span className="ex-emoji" aria-hidden="true">
          {ex.emoji}
        </span>
        {ex.title}
      </h2>

      <div className="ex-body">
        <div className={`breathe ${running ? 'is-running' : ''}`}>
          <Ring progress={elapsed / EXERCISE_SECONDS} size={200} stroke={10}>
            <div className="breathe-blob" aria-hidden="true" />
            <div className="breathe-text">
              <span className="time" role="timer" aria-live="off">
                {fmt(left)}
              </span>
              <span className="breathe-cue" aria-hidden="true">
                <span className="cue-in">{t.breatheIn}</span>
                <span className="cue-out">{t.breatheOut}</span>
              </span>
            </div>
          </Ring>
        </div>

        <ol className="steps" aria-label={t.steps}>
          {ex.steps.map((s, i) => (
            <li key={i}>
              <span className="step-n" aria-hidden="true">
                {i + 1}
              </span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="ex-actions">
        <button className="btn btn-soft" onClick={() => setRunning(!running)} disabled={left === 0}>
          {running ? t.timerPause : left < EXERCISE_SECONDS ? t.timerResume : t.timerStart}
        </button>
        <button
          className="btn btn-primary btn-lg"
          onClick={() => {
            setRunning(false);
            setFinished(true);
            onDone();
          }}
        >
          {t.done}
        </button>
      </div>
      {item.lib && (
        <button className="link-btn" onClick={onAnother}>
          ↻ {t.another}
        </button>
      )}
    </Modal>
  );
}

// ---------- Profil: rasm va ism (brauzerda saqlanadi) ----------
const PROFILE_KEY = (user) => `turup.profile.${user}`;
const NAME_MAX = 30;

/** Rasmni markazdan kvadrat qilib kesadi va kichraytiradi — localStorage'ga sig'ishi uchun. */
function resizeImage(file, size = 192) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) return reject(new Error('type'));
    if (file.size > 15 * 1024 * 1024) return reject(new Error('size'));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const ctx = c.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('load'));
    };
    img.src = url;
  });
}

function Avatar({ name, photo, size = 26, className = '' }) {
  return (
    <span className={`avatar ${className}`} style={{ width: size, height: size, fontSize: size * 0.4 }} aria-hidden="true">
      {photo ? <img src={photo} alt="" /> : (name || '?').trim().slice(0, 1).toUpperCase()}
    </span>
  );
}

function ProfileSheet({ t, user, profile, onSave, onClose }) {
  const [name, setName] = useState(profile.name || user);
  const [photo, setPhoto] = useState(profile.photo || null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // o'sha faylni qayta tanlash mumkin bo'lsin
    if (!file) return;
    setError('');
    setBusy(true);
    try {
      setPhoto(await resizeImage(file));
    } catch {
      setError(t.photoError);
    } finally {
      setBusy(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    const clean = name.replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
    if (!clean) return setError(t.nameEmpty);
    if (!onSave({ name: clean, photo })) return setError(t.saveError);
    onClose();
  };

  return (
    <Modal onClose={onClose} labelledBy="profile-title" className="modal-sheet">
      <button type="button" className="icon-btn close" onClick={onClose} aria-label={t.close}>
        ✕
      </button>
      <h2 id="profile-title">{t.profile}</h2>
      <form className="sheet-body" onSubmit={submit} noValidate>
        <div className="profile-photo">
          <button type="button" className="avatar-edit" onClick={() => fileRef.current?.click()} aria-label={photo ? t.changePhoto : t.uploadPhoto} disabled={busy}>
            <Avatar name={name || user} photo={photo} size={112} />
            <span className="avatar-cam" aria-hidden="true">
              {busy ? <span className="spinner" /> : '📷'}
            </span>
          </button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={pick} />
          <div className="profile-photo-btns">
            <button type="button" className="btn btn-soft" onClick={() => fileRef.current?.click()} disabled={busy}>
              {photo ? t.changePhoto : t.uploadPhoto}
            </button>
            {photo && (
              <button type="button" className="btn btn-ghost" onClick={() => setPhoto(null)}>
                {t.removePhoto}
              </button>
            )}
          </div>
        </div>

        <div className="input-group">
          <label htmlFor="display-name">{t.displayName}</label>
          <div className="input-wrap">
            <span className="input-icon" aria-hidden="true">
              ✏️
            </span>
            <input
              id="display-name"
              value={name}
              maxLength={NAME_MAX}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              autoComplete="nickname"
              aria-invalid={Boolean(error)}
              aria-describedby="name-hint"
              data-autofocus
            />
          </div>
          <span id="name-hint" className="muted small-inline">
            {t.nameHint(user)} · {name.length}/{NAME_MAX}
          </span>
        </div>

        {error && (
          <p className="login-error" role="alert">
            {error}
          </p>
        )}

        <div className="ex-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            {t.cancel}
          </button>
          <button className="btn btn-primary" disabled={busy}>
            {t.save}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ---------- Sozlamalar oynasi ----------
function SettingsSheet({ t, lang, theme, langSwitch, sound, setSound, goal, setGoal, onReset, onClose, onProfile }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const id = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(id);
  }, [armed]);
  const themes = [
    ['auto', t.themeAuto, '◐'],
    ['light', t.themeLight, '☀'],
    ['dark', t.themeDark, '☾'],
  ];
  return (
    <Modal onClose={onClose} labelledBy="settings-title" className="modal-sheet">
      <button className="icon-btn close" onClick={onClose} aria-label={t.close} data-autofocus>
        ✕
      </button>
      <h2 id="settings-title">{t.settings}</h2>
      <div className="sheet-body">
        <div className="field">
          <span className="field-label" id="theme-label">
            {t.theme}
          </span>
          <div className="seg" role="radiogroup" aria-labelledby="theme-label">
            {themes.map(([v, label, icon]) => (
              <button key={v} role="radio" aria-checked={theme.pref === v} className={theme.pref === v ? 'on' : ''} onClick={() => theme.setPref(v)}>
                <span aria-hidden="true">{icon}</span> {label}
              </button>
            ))}
          </div>
        </div>

        {onProfile && (
          <button className="toggle-row" onClick={onProfile}>
            <span>👤 {t.editProfile}</span>
            <span aria-hidden="true">›</span>
          </button>
        )}

        <div className="field">
          <span className="field-label">{t.language}</span>
          {langSwitch}
        </div>

        <div className="field">
          <span className="field-label" id="goal-label">
            {t.dailyGoal}
          </span>
          <div className="chips" role="radiogroup" aria-labelledby="goal-label">
            {GOALS.map((g) => (
              <button key={g} role="radio" aria-checked={goal === g} className={`chip ${goal === g ? 'on' : ''}`} onClick={() => setGoal(g)}>
                {g}
              </button>
            ))}
          </div>
        </div>

        <button
          className={`toggle-row ${sound ? 'on' : ''}`}
          aria-pressed={sound}
          onClick={() => {
            if (!sound) chime();
            setSound(!sound);
          }}
        >
          <span>
            🔔 {t.sound}
            <span className="muted small-inline" style={{ display: 'block' }}>
              {t.soundHint}
            </span>
          </span>
          <span className="switch" aria-hidden="true" />
        </button>

        <button
          className={`btn btn-danger ${armed ? 'armed' : ''}`}
          onClick={() => {
            if (!armed) return setArmed(true);
            setArmed(false);
            onReset();
          }}
        >
          {armed ? t.resetConfirm : t.resetToday}
        </button>
      </div>
    </Modal>
  );
}

// ---------- Mashqlar kutubxonasi ----------
function LibrarySheet({ t, lang, onPick, onClose }) {
  return (
    <Modal onClose={onClose} labelledBy="lib-title" className="modal-sheet">
      <button className="icon-btn close" onClick={onClose} aria-label={t.close} data-autofocus>
        ✕
      </button>
      <h2 id="lib-title">{t.library}</h2>
      <p className="muted small">{t.libraryHint}</p>
      <ul className="lib-list">
        {EXERCISES.map((ex) => {
          const l = localize(ex, lang);
          return (
            <li key={ex.id}>
              <button onClick={() => onPick(ex)}>
                <span className="lib-emoji" aria-hidden="true">
                  {l.emoji}
                </span>
                {l.title}
              </button>
            </li>
          );
        })}
      </ul>
    </Modal>
  );
}

// ---------- Haftalik grafik (bitta qator, bitta rang) ----------
function WeekChart({ t, lang, history, goal }) {
  const days = lastDays(7);
  const today = days[6];
  const values = days.map((d) => history[d] || 0);
  const max = Math.max(goal, ...values, 1);
  const total = values.reduce((a, b) => a + b, 0);
  return (
    <section className="card" aria-labelledby="week-title">
      <span className="h3" id="week-title">
        📊 {t.week}
      </span>
      <div className="week" role="list">
        {days.map((d, i) => {
          const v = values[i];
          const day = weekday(d, lang);
          const h = (v / max) * 100;
          const peak = v > 0 && v === Math.max(...values);
          return (
            <div
              key={d}
              role="listitem"
              tabIndex={0}
              aria-label={`${day}: ${t.dayTip(v)}`}
              className={`week-col ${d === today ? 'today' : ''} ${v >= goal ? 'met' : ''}`}
            >
              <div className="week-bar-wrap">
                <div className="week-goal" style={{ bottom: `${(goal / max) * 100}%` }} aria-hidden="true" />
                <div className="week-bar" style={{ height: `${h}%` }} />
                {v > 0 && (d === today || peak) && (
                  <span className="week-val" style={{ bottom: `calc(${h}% + 2px)` }} aria-hidden="true">
                    {v}
                  </span>
                )}
                <span className="week-tip">{t.dayTip(v)}</span>
              </div>
              <span className="week-day">{day}</span>
            </div>
          );
        })}
      </div>
      <div className="week-legend">
        <span>{t.weekTotal(total)}</span>
        <span>┄ {t.weekGoalLine}</span>
      </div>
    </section>
  );
}

// ---------- Suv hisoblagich ----------
function WaterCard({ t, count, setCount }) {
  return (
    <section className="card water" aria-labelledby="water-title">
      <div className="water-info">
        <span className="stat-label" id="water-title">
          💧 {t.water}
        </span>
        <strong aria-live="polite">{t.waterText(count, WATER_GOAL)}</strong>
        <div className="water-cups" aria-hidden="true">
          {Array.from({ length: WATER_GOAL }, (_, i) => (
            <i key={i} className={i < count ? 'full' : ''} />
          ))}
        </div>
      </div>
      <div className="water-btns">
        <button className="icon-btn" onClick={() => setCount(Math.max(0, count - 1))} disabled={count === 0} aria-label={t.waterRemove}>
          −
        </button>
        <button className="icon-btn plus" onClick={() => setCount(Math.min(20, count + 1))} aria-label={t.waterAdd}>
          +
        </button>
      </div>
    </section>
  );
}

// ---------- Asosiy ilova ----------
function LangSwitch({ lang, setLang }) {
  return (
    <div className="lang" role="group" aria-label={T[lang].language}>
      {Object.keys(T).map((code) => (
        <button
          key={code}
          className={code === lang ? 'on' : ''}
          aria-pressed={code === lang}
          aria-label={T[code].langName}
          onClick={() => setLang(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useState(detectLang);
  const [session, setSession] = useState(loadSession);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    document.documentElement.lang = lang;
    save('turup.lang', lang);
  }, [lang]);

  const onLogin = (s) => {
    saveSession(s);
    setNotice('');
    setSession(s);
  };
  const onLogout = (expired) => {
    saveSession(null);
    setNotice(expired === true ? T[lang].sessionExpired : '');
    setSession(null);
  };

  const theme = useTheme();
  const toggleTheme = () => theme.setPref(theme.resolved === 'dark' ? 'light' : 'dark');
  const themeToggle = <ThemeToggle t={T[lang]} resolved={theme.resolved} onToggle={toggleTheme} />;

  const langSwitch = <LangSwitch lang={lang} setLang={setLang} />;
  if (!session) {
    document.title = 'TurUp — ' + T[lang].signIn;
    return <Login lang={lang} langSwitch={langSwitch} themeToggle={themeToggle} logo={<Logo />} notice={notice} onLogin={onLogin} />;
  }
  return (
    <TurUpApp
      lang={lang}
      session={session}
      langSwitch={langSwitch}
      theme={theme}
      themeToggle={themeToggle}
      toggleTheme={toggleTheme}
      onLogout={onLogout}
    />
  );
}

function TurUpApp({ lang, session, langSwitch, theme, themeToggle, toggleTheme, onLogout }) {
  const t = T[lang];

  const [minutes, setMinutes] = useState(() => {
    const m = load('turup.interval', 45);
    return INTERVALS.includes(m) ? m : 45;
  });
  const [goal, setGoal] = useState(() => {
    const g = load('turup.goal', 6);
    return GOALS.includes(g) ? g : 6;
  });
  const [sound, setSound] = useState(() => load('turup.sound', true) !== false);
  const [history, setHistory] = useState(() => load('turup.history', {}));
  const [water, setWater] = useState(() => {
    const w = load('turup.water', { date: todayKey(), count: 0 });
    return w.date === todayKey() ? w : { date: todayKey(), count: 0 };
  });
  const [panel, setPanel] = useState(null); // 'settings' | 'library' | 'profile' | null
  const [profile, setProfile] = useState(() => load(PROFILE_KEY(session.user), {}));
  const displayName = profile.name || session.user;
  const saveProfile = (p) => {
    try {
      localStorage.setItem(PROFILE_KEY(session.user), JSON.stringify(p));
    } catch {
      return false; // xotira to'lgan bo'lishi mumkin
    }
    setProfile(p);
    return true;
  };
  const [demo, setDemo] = useState(() => load('turup.demo', false) === true);
  const total = demo ? DEMO_SECONDS : minutes * 60;

  // Taymer holati localStorage'da: sahifa qayta yuklansa yoki telefon ekrani o'chib-yonsa ham davom etadi
  const [saved] = useState(() => {
    const v = load('turup.timer', null);
    if (!v || v.total !== total || typeof v.target !== 'number') return null;
    // eslatma ochiq turgan paytda yopilgan bo'lsa — eslatmani qayta ko'rsatamiz
    if (v.pausedLeft === 0) return { target: Date.now(), pausedLeft: null };
    return v;
  });
  const [target, setTarget] = useState(() => saved?.target ?? Date.now() + total * 1000);
  const [pausedLeft, setPausedLeft] = useState(() => saved?.pausedLeft ?? null); // null = ishlayapti
  const [now, setNow] = useState(Date.now());

  const [reminder, setReminder] = useState(null); // {lib}
  const [exercise, setExercise] = useState(null); // {source, lib?, ai?}

  const [stats, setStats] = useState(() => {
    const s = load('turup.stats', { date: todayKey(), count: 0, streak: 0 });
    return s.date === todayKey() ? s : { ...s, date: todayKey(), count: 0 };
  });

  const [complaint, setComplaint] = useState('');
  const [loading, setLoading] = useState(false);
  const [softError, setSoftError] = useState(false);
  const [ai, setAi] = useState(null);
  const [notif, setNotif] = useState(() => ('Notification' in window ? Notification.permission : 'unsupported'));

  useEffect(() => save('turup.interval', minutes), [minutes]);
  useEffect(() => save('turup.demo', demo), [demo]);
  useEffect(() => save('turup.timer', { target, pausedLeft, total }), [target, pausedLeft, total]);
  useEffect(() => save('turup.stats', stats), [stats]);
  useEffect(() => save('turup.goal', goal), [goal]);
  useEffect(() => save('turup.sound', sound), [sound]);
  useEffect(() => save('turup.water', water), [water]);
  useEffect(() => {
    // faqat oxirgi 30 kunni saqlaymiz
    const keep = new Set(lastDays(30));
    save('turup.history', Object.fromEntries(Object.entries(history).filter(([d]) => keep.has(d))));
  }, [history]);

  useEffect(() => {
    if (!session.token) return setAi(false); // oflayn demo (masalan, GitHub Pages) — server yo'q
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setAi(d.ai || false))
      .catch(() => setAi(false));
  }, []);

  const restart = useCallback((secs) => {
    setTarget(Date.now() + secs * 1000);
    setPausedLeft(null);
  }, []);

  // interval yoki demo o'zgarsa — taymerni qaytadan boshlaymiz (birinchi ochilishda saqlangan holat qoladi)
  const prevTotal = useRef(total);
  useEffect(() => {
    if (prevTotal.current === total) return;
    prevTotal.current = total;
    restart(total);
  }, [total, restart]);

  const busy = Boolean(reminder || exercise || panel);
  const left = pausedLeft ?? Math.max(0, Math.ceil((target - now) / 1000));

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const id = setInterval(tick, 250);
    // telefon ekrani yonganda yoki tab qaytganda darhol yangilaymiz
    document.addEventListener('visibilitychange', tick);
    window.addEventListener('pageshow', tick);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
      window.removeEventListener('pageshow', tick);
    };
  }, []);

  // Vaqt keldi — eslatma
  useEffect(() => {
    if (busy || pausedLeft !== null || left > 0) return;
    const lib = randomExercise();
    setReminder({ lib });
    setPausedLeft(0);
    if (sound) chime();
    if (notif === 'granted') {
      try {
        new Notification('TurUp', { body: t.notifBody, icon: ICON, tag: 'turup' });
      } catch {}
    }
  }, [left, busy, pausedLeft, notif, t, sound]);

  useEffect(() => {
    document.title = busy ? `🌿 ${t.reminderTitle} · TurUp` : `${fmt(left)} · TurUp`;
  }, [left, busy, t]);

  const askNotif = async () => {
    if (!('Notification' in window)) return;
    try {
      setNotif(await Notification.requestPermission());
    } catch {
      setNotif('denied');
    }
  };

  const openExercise = (item) => {
    setReminder(null);
    setExercise(item);
  };

  const finishCycle = () => {
    setExercise(null);
    restart(total);
  };

  const onDone = () => {
    setStats((s) => {
      const base = s.date === todayKey() ? s : { ...s, date: todayKey(), count: 0 };
      const streak = base.streak + 1;
      return { ...base, count: base.count + 1, streak, best: Math.max(base.best || 0, streak) };
    });
    setHistory((h) => ({ ...h, [todayKey()]: (h[todayKey()] || 0) + 1 }));
  };

  const resetToday = () => {
    setStats((s) => ({ ...s, date: todayKey(), count: 0 }));
    setHistory((h) => ({ ...h, [todayKey()]: 0 }));
    setWater({ date: todayKey(), count: 0 });
  };

  const setWaterCount = (count) => setWater({ date: todayKey(), count });

  // Klaviatura: P — pauza, S — cho'zilish, L — mashqlar, T — mavzu
  const keyRef = useRef(null);
  keyRef.current = { busy, running: pausedLeft === null, left, total, toggleTheme };
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const el = e.target;
      if (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
      const k = keyRef.current;
      if (e.code === 'KeyT') return k.toggleTheme();
      if (k.busy) return;
      if (e.code === 'KeyP') k.running ? setPausedLeft(k.left) : restart(k.left || k.total);
      else if (e.code === 'KeyS') openExercise({ source: 'library', lib: randomExercise() });
      else if (e.code === 'KeyL') setPanel('library');
      else return;
      e.preventDefault();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [restart]);

  const onLater = () => {
    setReminder(null);
    setStats((s) => ({ ...s, streak: 0 }));
    restart(total);
  };

  const tailor = async (e) => {
    e.preventDefault();
    const text = complaint.trim().slice(0, 200);
    if (!text || loading) return;
    setSoftError(false);
    if (!session.token) {
      // Server yo'q: tayyor mashqni brauzerning o'zi tanlaydi
      openExercise({ source: 'library', lib: pickByRules(text) });
      return;
    }
    setLoading(true);
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 12000);
      const res = await fetch('/api/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.token}` },
        body: JSON.stringify({ complaint: text, lang }),
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      if (res.status === 401) return onLogout(true);
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      if (data.source === 'rules') {
        const lib = EXERCISES.find((x) => x.id === data.exercise?.id) || pickByRules(text);
        openExercise({ source: 'rules', lib });
      } else {
        openExercise({ source: data.source, ai: data.exercise });
      }
    } catch {
      setSoftError(true);
      openExercise({ source: 'library', lib: pickByRules(text) });
    } finally {
      setLoading(false);
    }
  };

  const running = pausedLeft === null;
  const progress = 1 - left / total;

  return (
    <div className="app">
      <header className="top">
        <Logo />
        <div className="top-right">
          {themeToggle}
          <button className="icon-btn head-btn" onClick={() => setPanel('settings')} aria-label={t.settings} title={t.settings}>
            <GearIcon />
          </button>
          <button className="icon-btn head-btn logout" onClick={onLogout} aria-label={`${t.logout} (${displayName})`} title={t.logout}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H4" />
            </svg>
          </button>
        </div>
      </header>

      <main>
        <div className="hello">
          <p className="slogan">{t.slogan}</p>
          <button className="user-chip" onClick={() => setPanel('profile')} aria-label={`${t.editProfile}: ${displayName}`} title={t.editProfile}>
            <Avatar name={displayName} photo={profile.photo} size={30} />
            <span className="user-name">{displayName}</span>
            {session.offline && <em>· {t.offline}</em>}
            <span className="chip-edit" aria-hidden="true">
              ✏️
            </span>
          </button>
        </div>

        <section className="card timer-card" aria-label={t.nextBreak}>
          <Ring progress={progress} className={running ? '' : 'is-paused'}>
            <span className="time big" role="timer" aria-live="off">
              {fmt(left)}
            </span>
            <span className="ring-label">{running ? t.nextBreak : t.paused}</span>
          </Ring>

          <div className="row-actions">
            <button
              className="btn btn-soft"
              onClick={() => (running ? setPausedLeft(left) : restart(left || total))}
              disabled={busy}
            >
              {running ? t.pause : t.resume}
            </button>
            <button className="btn btn-primary" onClick={() => openExercise({ source: 'library', lib: randomExercise() })}>
              {t.stretchNow}
            </button>
          </div>

          <div className="field">
            <span className="field-label" id="interval-label">
              {t.interval}
            </span>
            <div className="chips" role="radiogroup" aria-labelledby="interval-label">
              {INTERVALS.map((m) => (
                <button
                  key={m}
                  role="radio"
                  aria-checked={!demo && minutes === m}
                  className={`chip ${!demo && minutes === m ? 'on' : ''}`}
                  onClick={() => {
                    setDemo(false);
                    setMinutes(m);
                  }}
                >
                  {m} {t.min}
                </button>
              ))}
            </div>
          </div>

          <button
            className={`demo-toggle ${demo ? 'on' : ''}`}
            aria-pressed={demo}
            onClick={() => setDemo((d) => !d)}
          >
            <span className="switch" aria-hidden="true" />
            <span>{demo ? t.demoOn : t.demo}</span>
          </button>
        </section>

        <section className="card goal-card" aria-labelledby="goal-title">
          <div className="goal-head">
            <span className="stat-label" id="goal-title">
              🎯 {t.today} · {t.dailyGoal}
            </span>
            <strong>{t.goalOf(stats.count, goal)}</strong>
          </div>
          <div
            className="goal-bar"
            role="progressbar"
            aria-labelledby="goal-title"
            aria-valuemin={0}
            aria-valuemax={goal}
            aria-valuenow={Math.min(stats.count, goal)}
          >
            <span style={{ width: `${Math.min(100, (stats.count / goal) * 100)}%` }} />
          </div>
          <p className="goal-done">{stats.count >= goal ? t.goalReached : t.goalLeft(goal - stats.count)}</p>
        </section>

        <section className="stats">
          <div className="card stat">
            <span className="stat-emoji" aria-hidden="true">
              🔥
            </span>
            <span className="stat-label">{t.streak}</span>
            <strong>
              {stats.streak} <small>{t.streakHint}</small>
            </strong>
          </div>
          <div className="card stat">
            <span className="stat-emoji" aria-hidden="true">
              🏆
            </span>
            <span className="stat-label">{t.best}</span>
            <strong>{Math.max(stats.best || 0, stats.streak)}</strong>
          </div>
        </section>

        <WaterCard t={t} count={water.count} setCount={setWaterCount} />

        <WeekChart t={t} lang={lang} history={history} goal={goal} />

        <div className="quick">
          <button className="btn btn-outline" onClick={() => setPanel('library')}>
            📚 {t.library}
          </button>
          <button className="btn btn-outline" onClick={() => setPanel('settings')}>
            ⚙️ {t.settings}
          </button>
        </div>

        <section className="card">
          <form onSubmit={tailor} className="complaint">
            <label htmlFor="complaint" className="h3">
              {t.complaintTitle}
            </label>
            <p className="muted small">{t.complaintHint}</p>
            <div className="complaint-row">
              <input
                id="complaint"
                value={complaint}
                maxLength={200}
                placeholder={t.complaintPh}
                onChange={(e) => setComplaint(e.target.value)}
                autoComplete="off"
              />
              <button className="btn btn-primary" disabled={!complaint.trim() || loading} aria-busy={loading}>
                {loading ? (
                  <>
                    <span className="spinner" aria-hidden="true" /> {t.tailoring}
                  </>
                ) : (
                  t.tailor
                )}
              </button>
            </div>
            {loading && (
              <div className="skeleton" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
            )}
            {softError && !loading && <p className="soft-error">{t.softError}</p>}
            {ai !== null && (
              <p className={`ai-status ${ai ? 'on' : ''}`}>
                <span className="dot" aria-hidden="true" /> {t.aiStatus(ai)}
              </p>
            )}
          </form>
        </section>

        {notif !== 'unsupported' && (
          <div className="notif">
            {notif === 'default' && (
              <button className="link-btn" onClick={askNotif}>
                🔔 {t.notifOn}
              </button>
            )}
            {notif === 'granted' && <span className="muted small">🔔 {t.notifReady}</span>}
            {notif === 'denied' && <span className="muted small">{t.notifBlocked}</span>}
          </div>
        )}
      </main>

      <footer className="foot">
        <p>{t.disclaimer}</p>
        <p className="kbd-hint">
          {t.shortcuts}: <kbd>P</kbd> {t.kbdPause} · <kbd>S</kbd> {t.kbdStretch} · <kbd>L</kbd> {t.kbdLibrary} · <kbd>T</kbd> {t.kbdTheme}
        </p>
      </footer>

      {panel === 'settings' && (
        <SettingsSheet
          t={t}
          lang={lang}
          theme={theme}
          langSwitch={langSwitch}
          sound={sound}
          setSound={setSound}
          goal={goal}
          setGoal={setGoal}
          onReset={resetToday}
          onProfile={() => setPanel('profile')}
          onClose={() => setPanel(null)}
        />
      )}

      {panel === 'profile' && (
        <ProfileSheet t={t} user={session.user} profile={profile} onSave={saveProfile} onClose={() => setPanel(null)} />
      )}

      {panel === 'library' && (
        <LibrarySheet
          t={t}
          lang={lang}
          onClose={() => setPanel(null)}
          onPick={(lib) => {
            setPanel(null);
            openExercise({ source: 'library', lib });
          }}
        />
      )}

      {reminder && (
        <Modal onClose={onLater} labelledBy="rem-title" className="modal-reminder">
          <div className="rem-emoji" aria-hidden="true">
            {reminder.lib.emoji}
          </div>
          <h2 id="rem-title">{t.reminderTitle}</h2>
          <p className="muted">{t.reminderText}</p>
          <div className="rem-preview">
            <span className="badge">{t.sourceReady}</span>
            <strong>{localize(reminder.lib, lang).title}</strong>
          </div>
          <div className="rem-actions">
            <button className="btn btn-primary btn-lg" data-autofocus onClick={() => openExercise({ source: 'library', lib: reminder.lib })}>
              {t.start}
            </button>
            <button className="btn btn-ghost" onClick={onLater}>
              {t.later}
            </button>
          </div>
        </Modal>
      )}

      {exercise && (
        <ExerciseView
          t={t}
          lang={lang}
          item={exercise}
          count={stats.count}
          sound={sound}
          onDone={onDone}
          onAnother={() => setExercise({ source: 'library', lib: randomExercise(exercise.lib?.id) })}
          onClose={finishCycle}
        />
      )}
    </div>
  );
}
