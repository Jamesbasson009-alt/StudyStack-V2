import React from 'react';
import { STEPS } from '../components/PortalGuideModal.jsx';
import { NavLink } from '../components/NavLink.jsx';
import { useSeo } from '../lib/useSeo.js';

export function GuidePage({ onNavigate }) {
  useSeo({
    title: 'How to Download UP Timetable PDF (UP_MOD_XLS) | StudyStack Guide',
    description: 'Step-by-step instructions for University of Pretoria (Tuks) students on downloading your official UP_MOD_XLS module timetable PDF from my.up.ac.za.',
    path: '/guide/up-timetable-pdf',
  });

  return (
    <div className="guide-root">
      <style>{`
        .guide-root {
          font-family: var(--ss-font-body, 'Plus Jakarta Sans', sans-serif);
          color: #0d1b2e;
          background: #f6f8fb;
          min-height: 100vh;
          min-height: 100dvh;
          display: flex;
          flex-direction: column;
          line-height: 1.6;
          overflow-x: hidden;
          -webkit-text-size-adjust: 100%;
        }
        .guide-root, .guide-root *, .guide-root *::before, .guide-root *::after { box-sizing: border-box; }

        .guide-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px clamp(16px, 4vw, 48px);
          background: rgba(255, 255, 255, 0.92);
          -webkit-backdrop-filter: blur(10px);
          backdrop-filter: blur(10px);
          border-bottom: 1px solid #e2e7ef;
          position: sticky;
          top: 0;
          z-index: 10;
        }

        .guide-back {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: none;
          border: none;
          font: inherit;
          font-size: 13.5px;
          font-weight: 600;
          color: #43536b;
          padding: 8px 10px;
          margin-left: -10px;
          border-radius: 8px;
          text-decoration: none;
          cursor: pointer;
          transition: color 0.15s ease, background 0.15s ease;
        }
        .guide-back:hover { color: #0d3460; background: #eff3f8; }

        .guide-brand {
          display: flex;
          align-items: center;
          gap: 9px;
          font-family: var(--ss-font-display, 'Bricolage Grotesque', sans-serif);
          font-weight: 700;
          font-size: 17px;
          letter-spacing: -0.025em;
          color: #0d3460;
        }
        .guide-brand-logo {
          width: 24px;
          height: 24px;
          object-fit: contain;
        }

        .guide-content {
          max-width: 780px;
          margin: 0 auto;
          padding: 56px clamp(16px, 4vw, 48px) 72px;
          width: 100%;
        }

        .guide-kicker {
          display: block;
          font-size: 13px;
          font-weight: 600;
          color: #1d5cd1;
          margin-bottom: 12px;
        }

        .guide-title {
          font-family: var(--ss-font-display, 'Bricolage Grotesque', sans-serif);
          font-size: clamp(30px, 4.4vw, 42px);
          font-weight: 700;
          color: #0d1b2e;
          line-height: 1.12;
          margin: 0 0 14px;
          letter-spacing: -0.03em;
          text-wrap: balance;
        }

        .guide-subtitle {
          font-size: 16.5px;
          color: #43536b;
          margin: 0 0 40px;
          line-height: 1.6;
          max-width: 62ch;
        }

        .guide-steps-container {
          background: #ffffff;
          border: 1px solid #e2e7ef;
          border-radius: 14px;
          overflow: hidden;
          margin-bottom: 28px;
        }

        .guide-step-card {
          padding: 22px 26px;
          display: flex;
          gap: 18px;
          align-items: flex-start;
          border-bottom: 1px solid #e2e7ef;
        }
        .guide-step-card:last-child { border-bottom: none; }

        .guide-step-badge {
          font-family: var(--ss-font-mono, 'JetBrains Mono', monospace);
          font-variant-numeric: tabular-nums;
          font-size: 13px;
          font-weight: 700;
          color: #0d3460;
          background: #eff3f8;
          width: 34px;
          height: 34px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .guide-step-body { min-width: 0; }
        .guide-step-body h2 {
          font-family: var(--ss-font-display, 'Bricolage Grotesque', sans-serif);
          font-size: 18px;
          font-weight: 700;
          color: #0d1b2e;
          margin: 0 0 6px;
          letter-spacing: -0.015em;
        }

        .guide-step-body p,
        .guide-step-body div {
          font-size: 14.5px;
          color: #43536b;
          margin: 0;
          line-height: 1.65;
        }

        .guide-step-body code {
          font-family: var(--ss-font-mono, 'JetBrains Mono', monospace);
          font-size: 12.5px;
          background: #eff3f8;
          color: #0d3460;
          padding: 2px 6px;
          border-radius: 5px;
        }

        .guide-step-body a {
          color: #1d5cd1;
          font-weight: 600;
          text-decoration: underline;
          text-underline-offset: 2px;
        }

        .guide-note-box {
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          border-radius: 12px;
          padding: 16px 20px;
          font-size: 14px;
          color: #166534;
          margin-bottom: 36px;
          line-height: 1.6;
        }
        .guide-note-box code {
          font-family: var(--ss-font-mono, 'JetBrains Mono', monospace);
          font-size: 12.5px;
          background: rgba(255, 255, 255, 0.75);
          color: #14532d;
          padding: 1px 6px;
          border-radius: 4px;
        }

        .guide-cta-card {
          background: #0d3460;
          border-radius: 16px;
          padding: 40px clamp(24px, 4vw, 44px);
          color: #ffffff;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 14px;
        }

        .guide-cta-title {
          font-family: var(--ss-font-display, 'Bricolage Grotesque', sans-serif);
          font-size: clamp(22px, 3vw, 28px);
          font-weight: 700;
          letter-spacing: -0.025em;
          color: #ffffff;
          margin: 0;
        }

        .guide-cta-sub {
          font-size: 15px;
          color: rgba(255, 255, 255, 0.8);
          max-width: 48ch;
          margin: 0 0 6px;
        }

        .guide-cta-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: #ffffff;
          color: #0d3460;
          font-weight: 700;
          font-size: 14.5px;
          padding: 12px 24px;
          border-radius: 9px;
          cursor: pointer;
          text-decoration: none;
          transition: transform 0.15s ease, background 0.15s ease;
          border: none;
        }
        .guide-cta-btn:hover { background: #eff6ff; transform: translateY(-1px); }

        .guide-footer {
          padding: 24px clamp(16px, 4vw, 48px) calc(24px + env(safe-area-inset-bottom, 0px));
          text-align: center;
          font-size: 12.5px;
          color: #64748b;
          border-top: 1px solid #e2e7ef;
          background: #ffffff;
          margin-top: auto;
        }

        @media (max-width: 640px) {
          .guide-topbar { position: static; padding: 10px 16px; }
          .guide-back { min-height: 44px; padding: 0 6px; }
          .guide-content { padding: 32px 16px 48px; }
          .guide-subtitle { font-size: 15px; margin-bottom: 28px; }
          .guide-step-card { padding: 16px; gap: 12px; }
          .guide-step-badge { width: 30px; height: 30px; font-size: 12.5px; }
          .guide-step-body h2 { font-size: 16px; }
          .guide-step-body p, .guide-step-body div { font-size: 14px; overflow-wrap: anywhere; }
          .guide-cta-card { padding: 28px 18px; }
          .guide-cta-btn { width: 100%; justify-content: center; min-height: 48px; }
        }
      `}</style>

      <header className="guide-topbar">
        <NavLink view="landing" onNavigate={onNavigate} className="guide-back">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
          Back to home
        </NavLink>
        <div className="guide-brand">
          <img src="/studystack-mark.png" alt="" className="guide-brand-logo" />
          <span>StudyStack</span>
        </div>
      </header>

      <main className="guide-content">
        <span className="guide-kicker">University of Pretoria portal walkthrough</span>
        <h1 className="guide-title">How to download your UP timetable PDF</h1>
        <p className="guide-subtitle">
          To generate a clash-free schedule with StudyStack, export your official module timetable PDF from the UP Student Portal. It takes under a minute.
        </p>

        <div className="guide-steps-container">
          {STEPS.map((step, idx) => (
            <article className="guide-step-card" key={idx}>
              <div className="guide-step-badge">{idx + 1}</div>
              <div className="guide-step-body">
                <h2>{step.title}</h2>
                <div>{step.body}</div>
              </div>
            </article>
          ))}
        </div>

        <div className="guide-note-box">
          <strong>Tip:</strong> The exported PDF filename always begins with <code>UP_MOD_XLS</code> (for example: <code>UP_MOD_XLS_2026.pdf</code>). Do not rename this file, as StudyStack verifies the file format to ensure 100% parsing accuracy.
        </div>

        <div className="guide-cta-card">
          <h2 className="guide-cta-title">Got your UP_MOD_XLS PDF ready?</h2>
          <p className="guide-cta-sub">
            Upload it to StudyStack to automatically test all lecture, practical, and tutorial combinations and build your clash-free weekly schedule.
          </p>
          <NavLink view="generator" onNavigate={onNavigate} className="guide-cta-btn">
            Open Timetable Generator →
          </NavLink>
        </div>
      </main>

      <footer className="guide-footer">
        © {new Date().getFullYear()} StudyStack. Independent student project — not affiliated with or endorsed by the University of Pretoria.
      </footer>
    </div>
  );
}

export default GuidePage;
