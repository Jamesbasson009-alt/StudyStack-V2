import React, { useEffect, useRef, useState } from 'react';
import { getSession } from '../lib/auth.js';
import { useSeo } from '../lib/useSeo.js';

/**
 * Where the link in the confirmation email lands.
 *
 *   landing   { status: 'success' } | { status: 'error', message }  - from getAuthLanding()
 *   onContinue()  open the app (used when the person is already signed in)
 *   onSignIn()    go to the sign-in form (falls back to onContinue when omitted)
 *
 * On success, supabase-js has usually signed the person in already (the link carries the
 * tokens), so we check for a session and offer "Open StudyStack". If the link was opened on a
 * different device or browser there's no session, so we send them to sign in instead.
 */
export function EmailConfirmedPage({ landing, onContinue, onSignIn }) {
  useSeo({
    title: 'Email Confirmed | StudyStack',
    description: 'Your StudyStack account email has been confirmed.',
    path: '/',
    noindex: true,
  });

  const isError = landing?.status === 'error';
  const [signedIn, setSignedIn] = useState(isError ? false : null); // null = still checking
  const headingRef = useRef(null);

  useEffect(() => {
    if (isError) {
      setSignedIn(false);
      return undefined;
    }
    let live = true;
    // getSession() waits for supabase-js to finish reading the tokens out of the URL.
    getSession()
      .then((session) => live && setSignedIn(Boolean(session)))
      .catch(() => live && setSignedIn(false));
    return () => {
      live = false;
    };
  }, [isError]);

  useEffect(() => {
    if (signedIn !== null) headingRef.current?.focus();
  }, [signedIn]);

  const checking = signedIn === null;
  const goSignIn = onSignIn || onContinue;

  let tone = 'checking';
  let title = 'Confirming your email…';
  let body = 'One moment.';
  let action = null;

  if (!checking && isError) {
    tone = 'error';
    title = 'That link didn’t work';
    body = landing?.message || 'This confirmation link isn’t valid.';
    action = { label: 'Back to sign in', run: goSignIn };
  } else if (!checking && signedIn) {
    tone = 'success';
    title = 'Email confirmed';
    body = 'Your StudyStack account is ready and you’re signed in.';
    action = { label: 'Open StudyStack', run: onContinue };
  } else if (!checking) {
    tone = 'success';
    title = 'Email confirmed';
    body = 'Your account is ready. Sign in with your student number and password to continue.';
    action = { label: 'Sign in', run: goSignIn };
  }

  return (
    <div className="confirm-root">
      <style>{`
        .confirm-root {
          font-family: var(--ss-font-body, 'Plus Jakarta Sans', sans-serif);
          color: #0d1b2e;
          background: #f6f8fb;
          position: fixed;
          inset: 0;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
        }
        .confirm-bar {
          background: #0d3460;
          color: #ffffff;
          padding: 14px clamp(20px, 5vw, 56px);
          display: flex;
          align-items: center;
          gap: 11px;
        }
        .confirm-plate {
          width: 34px;
          height: 34px;
          background: #ffffff;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          flex-shrink: 0;
        }
        .confirm-plate img { width: 26px; height: 26px; object-fit: contain; display: block; }
        .confirm-name {
          font-family: var(--ss-font-display, 'Bricolage Grotesque', sans-serif);
          font-size: 18px;
          font-weight: 700;
          letter-spacing: -0.025em;
        }
        .confirm-main {
          flex: 1;
          display: flex;
          padding: 28px clamp(20px, 5vw, 72px) 48px;
        }
        .confirm-card {
          width: 100%;
          max-width: 440px;
          margin: auto;
          background: #ffffff;
          border: 1px solid #e2e7ef;
          border-radius: 16px;
          padding: 36px 32px;
        }
        .confirm-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 52px;
          height: 52px;
          border-radius: 12px;
          border: 1px solid;
          margin-bottom: 22px;
        }
        .confirm-icon[data-tone="checking"] { background: #eff6ff; border-color: #bfdbfe; color: #0d3460; }
        .confirm-icon[data-tone="success"] { background: #f0fdf4; border-color: #86efac; color: #15803d; }
        .confirm-icon[data-tone="error"] { background: #fef2f2; border-color: #fecaca; color: #b91c1c; }
        .confirm-tick {
          stroke-dasharray: 24;
          stroke-dashoffset: 0;
          animation: confirm-draw 0.45s ease-out 0.1s backwards;
        }
        @keyframes confirm-draw { from { stroke-dashoffset: 24; } }
        .confirm-title {
          font-family: var(--ss-font-display, 'Bricolage Grotesque', sans-serif);
          font-size: 28px;
          font-weight: 700;
          letter-spacing: -0.03em;
          line-height: 1.15;
          color: #0d1b2e;
          margin: 0 0 10px;
        }
        .confirm-title:focus { outline: none; }
        .confirm-sub {
          font-size: 15px;
          color: #43536b;
          line-height: 1.55;
          margin: 0 0 24px;
        }
        .confirm-hint {
          font-size: 13px;
          color: #64748b;
          line-height: 1.55;
          margin: -10px 0 24px;
        }
        .confirm-action {
          width: 100%;
          height: 46px;
          border: none;
          border-radius: 9px;
          background: #0d3460;
          color: #ffffff;
          font: inherit;
          font-size: 14.5px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.15s ease;
        }
        .confirm-action:hover { background: #144985; }
        .confirm-root button:focus-visible { outline: 2px solid #1d5cd1; outline-offset: 2px; }
        @media (max-width: 640px) {
          .confirm-bar { padding: 12px 16px; }
          .confirm-main { padding: 20px 16px calc(32px + env(safe-area-inset-bottom, 0px)); }
          .confirm-card { padding: 28px 22px; }
          .confirm-title { font-size: 24px; }
          .confirm-action { min-height: 48px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .confirm-tick { animation: none; }
          .confirm-root * { transition: none !important; }
        }
      `}</style>

      <header className="confirm-bar">
        <span className="confirm-plate">
          <img src="/studystack-mark.png" alt="" />
        </span>
        <span className="confirm-name">StudyStack</span>
      </header>

      <main className="confirm-main">
        <div className="confirm-card">
          <span className="confirm-icon" data-tone={tone} aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {tone === 'success' && <polyline className="confirm-tick" points="5 12.5 10 17.5 19 7.5"></polyline>}
              {tone === 'error' && (
                <>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                </>
              )}
              {tone === 'checking' && (
                <>
                  <rect x="3" y="5" width="18" height="14" rx="2"></rect>
                  <polyline points="3 7 12 13 21 7"></polyline>
                </>
              )}
            </svg>
          </span>

          <h1 className="confirm-title" ref={headingRef} tabIndex={-1}>
            {title}
          </h1>
          <p className="confirm-sub" role="status">
            {body}
          </p>
          {tone === 'error' && (
            <p className="confirm-hint">
              Sign in with your student number and password. If your email still needs confirming,
              we’ll offer to send a new link.
            </p>
          )}

          {action && (
            <button type="button" className="confirm-action" onClick={action.run}>
              {action.label}
            </button>
          )}
        </div>
      </main>
    </div>
  );
}

export default EmailConfirmedPage;
