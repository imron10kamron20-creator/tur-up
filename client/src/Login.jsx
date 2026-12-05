import { useState } from 'react';
import { DEMO_ACCOUNT, login } from './auth.js';
import { T } from './i18n.js';

const FLOAT = ['🦒', '🔄', '✋', '🌀', '🦶', '👀', '🚶'];

export default function Login({ lang, langSwitch, themeToggle, logo, notice, onLogin }) {
  const t = T[lang];
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!username.trim() || !password) {
      setError(t.loginEmpty);
      return;
    }
    setBusy(true);
    setError('');
    const r = await login(username, password);
    setBusy(false);
    if (r.ok) onLogin(r.session);
    else setError(t.loginWrong);
  };

  const fillDemo = () => {
    setUsername(DEMO_ACCOUNT.username);
    setPassword(DEMO_ACCOUNT.password);
    setError('');
  };

  return (
    <div className="app login-page">
      <header className="top">
        {logo}
        <div className="top-right">
          {langSwitch}
          {themeToggle}
        </div>
      </header>

      <main className="login-main">
        <section className="login-hero" aria-hidden="true">
          <div className="hero-blob" />
          {FLOAT.map((e, i) => (
            <span key={i} className={`float f${i}`}>
              {e}
            </span>
          ))}
          <div className="hero-ring">
            <span>2:00</span>
          </div>
        </section>

        <div className="login-copy">
          <h1>{t.loginTitle}</h1>
          <p className="muted">{t.loginSub}</p>
        </div>

        <form className="card login-card" onSubmit={submit} noValidate>
          {notice && <p className="soft-error">{notice}</p>}

          <div className="input-group">
            <label htmlFor="username">{t.username}</label>
            <div className="input-wrap">
              <span className="input-icon" aria-hidden="true">
                👤
              </span>
              <input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                autoCapitalize="none"
                spellCheck="false"
                placeholder={t.username}
                aria-invalid={Boolean(error)}
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="password">{t.password}</label>
            <div className="input-wrap">
              <span className="input-icon" aria-hidden="true">
                🔒
              </span>
              <input
                id="password"
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="••••••••"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'login-error' : undefined}
              />
              <button
                type="button"
                className="peek"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? t.hidePassword : t.showPassword}
                aria-pressed={show}
              >
                {show ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          {error && (
            <p id="login-error" className="login-error" role="alert">
              {error}
            </p>
          )}

          <button className="btn btn-primary btn-lg btn-block" disabled={busy} aria-busy={busy}>
            {busy ? (
              <>
                <span className="spinner" aria-hidden="true" /> {t.signingIn}
              </>
            ) : (
              t.signIn
            )}
          </button>

          <div className="demo-box">
            <div className="demo-box-head">
              <span className="badge badge-ai">{t.demoAccount}</span>
              <span className="muted small-inline">{t.demoHint}</span>
            </div>
            <dl>
              <div>
                <dt>{t.username}</dt>
                <dd>
                  <code>{DEMO_ACCOUNT.username}</code>
                </dd>
              </div>
              <div>
                <dt>{t.password}</dt>
                <dd>
                  <code>{DEMO_ACCOUNT.password}</code>
                </dd>
              </div>
            </dl>
            <button type="button" className="btn btn-soft btn-block" onClick={fillDemo}>
              ✨ {t.demoFill}
            </button>
          </div>
        </form>
      </main>

      <footer className="foot">
        <p>{t.disclaimer}</p>
      </footer>
    </div>
  );
}
