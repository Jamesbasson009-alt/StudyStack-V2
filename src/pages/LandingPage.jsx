import React, { Suspense, lazy, useEffect, useState } from 'react';
import { PortalGuideModal } from '../components/PortalGuideModal.jsx';
import { NavLink } from '../components/NavLink.jsx';
import { useSeo } from '../lib/useSeo.js';

const TimetableDemo = lazy(() => import('../components/TimetableDemo.jsx'));

const IconZap = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
  </svg>
);

const IconCheck = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);

const IconSunrise = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 18a5 5 0 0 0-10 0"></path>
    <line x1="12" y1="2" x2="12" y2="9"></line>
    <line x1="4.22" y1="10.22" x2="5.64" y2="11.64"></line>
    <line x1="1" y1="18" x2="3" y2="18"></line>
    <line x1="21" y1="18" x2="23" y2="18"></line>
    <line x1="18.36" y1="11.64" x2="19.78" y2="10.22"></line>
    <line x1="23" y1="22" x2="1" y2="22"></line>
    <polyline points="8 6 12 2 16 6"></polyline>
  </svg>
);

const IconSunset = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 18a5 5 0 0 0-10 0"></path>
    <line x1="12" y1="9" x2="12" y2="2"></line>
    <line x1="4.22" y1="10.22" x2="5.64" y2="11.64"></line>
    <line x1="1" y1="18" x2="3" y2="18"></line>
    <line x1="21" y1="18" x2="23" y2="18"></line>
    <line x1="18.36" y1="11.64" x2="19.78" y2="10.22"></line>
    <line x1="23" y1="22" x2="1" y2="22"></line>
    <polyline points="16 5 12 9 8 5"></polyline>
  </svg>
);

const IconCalendar = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
    <line x1="16" y1="2" x2="16" y2="6"></line>
    <line x1="8" y1="2" x2="8" y2="6"></line>
    <line x1="3" y1="10" x2="21" y2="10"></line>
  </svg>
);

const IconFastForward = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="13 19 22 12 13 5 13 19"></polygon>
    <polygon points="2 19 11 12 2 5 2 19"></polygon>
  </svg>
);

const IconUpload = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
    <polyline points="17 8 12 3 7 8"></polyline>
    <line x1="12" y1="3" x2="12" y2="15"></line>
  </svg>
);

const IconCpu = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect>
    <rect x="9" y="9" width="6" height="6"></rect>
    <line x1="9" y1="1" x2="9" y2="4"></line>
    <line x1="15" y1="1" x2="15" y2="4"></line>
    <line x1="9" y1="20" x2="9" y2="23"></line>
    <line x1="15" y1="20" x2="15" y2="23"></line>
    <line x1="20" y1="9" x2="23" y2="9"></line>
    <line x1="20" y1="14" x2="23" y2="14"></line>
    <line x1="1" y1="9" x2="4" y2="9"></line>
    <line x1="1" y1="14" x2="4" y2="14"></line>
  </svg>
);

const IconLock = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
  </svg>
);

const IconBook = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
  </svg>
);
const IconShuffle = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="16 3 21 3 21 8"></polyline>
    <line x1="4" y1="20" x2="21" y2="3"></line>
    <polyline points="21 16 21 21 16 21"></polyline>
    <line x1="15" y1="15" x2="21" y2="21"></line>
    <line x1="4" y1="4" x2="9" y2="9"></line>
  </svg>
);

const IconMail = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="2"></rect>
    <polyline points="22 6 12 13 2 6"></polyline>
  </svg>
);

const IconPrinter = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 6 2 18 2 18 9"></polyline>
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
    <rect x="6" y="14" width="12" height="8"></rect>
  </svg>
);

const IconSearch = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"></circle>
    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
  </svg>
);

const IconUsers = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
    <circle cx="9" cy="7" r="4"></circle>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
  </svg>
);

export function LandingPage({ onLaunchGenerator, onNavigate }) {
  useSeo({
    title: 'UP Timetable Generator – Clash-Free Schedules | StudyStack',
    description: 'Upload your UP module timetable PDF and get clash-free lecture, practical and tutorial schedules in seconds. Runs in your browser, built for Tuks students.',
    path: '/',
  });

  const [activeFaq, setActiveFaq] = useState(null);
  const [showPortalGuide, setShowPortalGuide] = useState(false);
  const [demoPref, setDemoPref] = useState('morning');
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile menu on Escape, or if the window grows past the mobile breakpoint.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    const onResize = () => { if (window.innerWidth > 768) setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [menuOpen]);

  const NAV_OFFSET = 84; // sticky nav height plus a little breathing room

  // Custom eased scroll, independent of the browser's native smooth-scroll (which some
  // browsers/OS "reduce motion" settings silently turn into an instant jump). Duration
  // scales a bit with distance so short hops and long jumps both feel natural.
  const scrollToY = (targetY, duration = 700) => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      window.scrollTo({ top: targetY, behavior: 'instant' });
      return;
    }
    const startY = window.pageYOffset;
    const distance = targetY - startY;
    const startTime = performance.now();

    const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      window.scrollTo({ top: startY + distance * easeInOutCubic(progress), behavior: 'instant' });
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };

    requestAnimationFrame(step);
  };

  const handleNavClick = (sectionId) => (e) => {
    e.preventDefault();
    setMenuOpen(false);
    const target = document.getElementById(sectionId);
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.pageYOffset - NAV_OFFSET;
    const distance = Math.abs(top - window.pageYOffset);
    // Cap so a very long scroll doesn't drag on forever, floor so short hops still animate.
    const duration = Math.min(1100, Math.max(450, distance * 0.5));
    scrollToY(top, duration);
  };

  const openDemoFor = (id) => {
    setDemoPref(id);
    handleNavClick('demo')({ preventDefault() {} });
  };

  const faqs = [
    {
      q: "Do I need to sign up or log in to use StudyStack?",
      a: "Yes, with a quick one-time sign up using your UP student email: the letter u, your 8-digit student number, then @tuks.co.za (for example u12345678@tuks.co.za). Other email addresses can't be used. Once you're in, upload your UP module timetable PDF and produce conflict-free schedules in seconds."
    },
    {
      q: "Is my personal student schedule data private?",
      a: "Your raw PDF is parsed right inside your browser using client-side JavaScript — the PDF file itself is never uploaded. When you're signed in, your parsed timetable data, module choices, selected groups, and preferences are saved privately to your account in Supabase so your schedule stays synced across sessions. If you turn on Friends sharing, your display name, semester, and class time slots are shared with friends who have your link. If you use the textbook marketplace, your listings and approved contact details are stored too. See our Privacy Policy for the details."
    },
    {
      q: "How does the textbook marketplace work?",
      a: "Sellers list a book with its module code, condition and price. Buyers browse and search by module code, then request the seller's contact details. The seller sees who is asking and decides whether to approve. Only after approval does the buyer see how to reach them (email or WhatsApp), so your number is never public. Browsing needs no account; listing a book or requesting contact needs your UP student email."
    },
    {
      q: "Does StudyStack handle payment or delivery for textbooks?",
      a: "No. StudyStack only connects students. You agree the price and hand-over yourselves, so meet somewhere public on campus and check the book before you pay."
    },
    {
      q: "Where do I get the timetable PDF from?",
      a: (
        <>
          Download your module timetable export directly from the University of Pretoria Student Portal
          (my.up.ac.za). The official exported file name usually starts with UP_MOD_XLS (for example:
          UP_MOD_XLS_2026.pdf).{' '}
          <NavLink
            view="guide"
            onNavigate={onNavigate}
            style={{
              fontWeight: 600,
              color: '#2563eb',
              textDecoration: 'none',
            }}
          >
            See the step-by-step guide →
          </NavLink>
        </>
      )
    },
    {
      q: "What schedule optimization preferences are available?",
      a: "You can choose between Morning (prioritizes earlier class slots), Afternoon (pushes sessions later for late risers), Free Day (maximizes days with zero classes), and Early Friday (finishes your Friday sessions as early as possible so your weekend starts sooner)."
    },
    {
      q: "Can I mix different groups for lectures, practicals, and tutorials?",
      a: "Yes! StudyStack allows you to manually adjust or lock specific groups for each activity (Lecture, Practical, Tutorial) and will recalculate any clashes immediately."
    },
    {
      q: "How does the Friends sharing feature work?",
      a: "Once your timetable is generated, open the Friends menu to create a personal share link with your name. When your friends add your link, StudyStack instantly calculates mutual free windows (e.g. 1-hour or 2-hour lunch gaps), displays a weekly availability heatmap, and shows classes you attend together. You can pause sharing at any time, and friends can never edit your timetable."
    }
  ];

  return (
    <div className="landing-root">
      <PortalGuideModal open={showPortalGuide} onClose={() => setShowPortalGuide(false)} />
      <style>{`
        .landing-root,
        .landing-root *,
        .landing-root *::before,
        .landing-root *::after { box-sizing: border-box; }

        .landing-root {
          font-family: var(--ss-font-body, 'Plus Jakarta Sans', sans-serif);
          color: #0d1b2e;
          background: #ffffff;
          min-height: 100vh;
          min-height: 100dvh;
          display: flex;
          flex-direction: column;
          line-height: 1.6;
          overflow-x: hidden;
          -webkit-text-size-adjust: 100%;
          text-size-adjust: 100%;
        }
        .landing-root button, .landing-root a { -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
        .landing-root img { max-width: 100%; }
        :where(.landing-root) :where(h1, h2, h3, p) { margin: 0; }
        .landing-root button { font-family: inherit; }
        .landing-root :focus-visible { outline: 2px solid #1d5cd1; outline-offset: 3px; border-radius: 6px; }
        .landing-root code {
          font-family: var(--ss-font-mono, 'JetBrains Mono', monospace);
          font-size: 0.88em;
          background: #eff3f8;
          color: #0d3460;
          padding: 2px 6px;
          border-radius: 5px;
        }

        /* 3-zone sticky top bar */
        .landing-nav {
          position: sticky;
          top: 0;
          z-index: 50;
          background: rgba(255, 255, 255, 0.92);
          -webkit-backdrop-filter: blur(12px);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid #e2e7ef;
          height: 64px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 32px;
          padding: 0 clamp(20px, 4vw, 56px);
        }

        .landing-nav-brand {
          background: none;
          border: none;
          padding: 0;
          display: inline-flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .landing-nav-logo {
          height: 28px;
          width: 28px;
          object-fit: contain;
          display: block;
        }
        .landing-nav-title {
          font-family: var(--ss-font-display, 'Bricolage Grotesque', sans-serif);
          font-size: 19px;
          font-weight: 700;
          color: #0d3460;
          letter-spacing: -0.03em;
          white-space: nowrap;
        }

        .landing-nav-links {
          display: flex;
          align-items: center;
          gap: 28px;
        }
        .landing-nav-link {
          color: #43536b;
          font-size: 14px;
          font-weight: 500;
          text-decoration: none;
          white-space: nowrap;
          flex-shrink: 0;
          padding: 4px 0;
          border-bottom: 1.5px solid transparent;
          transition: color 0.15s ease, border-color 0.15s ease;
        }
        .landing-nav-link:hover {
          color: #0d3460;
          border-bottom-color: #0d3460;
        }
        .landing-nav-link-btn {
          background: none;
          border: none;
          border-bottom: 1.5px solid transparent;
          font-family: inherit;
          cursor: pointer;
        }

        .landing-nav-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }
        .landing-nav-cta-short { display: none; }
        .landing-nav-cta {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: #0d3460;
          color: #ffffff;
          font-size: 13.5px;
          font-weight: 600;
          padding: 9px 18px;
          border-radius: 8px;
          border: none;
          cursor: pointer;
          white-space: nowrap;
          flex-shrink: 0;
          transition: background 0.15s ease, transform 0.15s ease;
        }
        .landing-nav-cta:hover { background: #144985; transform: translateY(-1px); }

        .landing-nav-menu-btn {
          display: none;
          background: #ffffff;
          border: 1px solid #cbd3e1;
          border-radius: 8px;
          width: 44px;
          height: 44px;
          flex-shrink: 0;
          align-items: center;
          justify-content: center;
          color: #0d3460;
          cursor: pointer;
        }
        .landing-mobile-menu {
          position: fixed;
          top: 64px;
          left: 0;
          right: 0;
          z-index: 49;
          max-height: calc(100dvh - 64px);
          overflow-y: auto;
          overscroll-behavior: contain;
          background: #ffffff;
          border-bottom: 1px solid #e2e7ef;
          box-shadow: 0 18px 36px rgba(13, 27, 46, 0.12);
          padding: 6px clamp(16px, 4vw, 48px) calc(16px + env(safe-area-inset-bottom, 0px));
          display: flex;
          flex-direction: column;
        }
        .landing-menu-backdrop {
          position: fixed;
          inset: 64px 0 0 0;
          z-index: 48;
          background: rgba(13, 27, 46, 0.35);
        }
        .landing-mobile-menu a,
        .landing-mobile-menu button {
          display: flex;
          align-items: center;
          width: 100%;
          min-height: 48px;
          background: none;
          border: none;
          border-bottom: 1px solid #eff3f8;
          text-align: left;
          padding: 12px 0;
          font-size: 15.5px;
          font-weight: 600;
          color: #0d1b2e;
          text-decoration: none;
          cursor: pointer;
        }
        .landing-mobile-menu a:last-child,
        .landing-mobile-menu button:last-child { border-bottom: none; }

        /* Hero: asymmetric 2-column split + full-width preference strip */
        .landing-hero {
          background: #f6f8fb;
          border-bottom: 1px solid #e2e7ef;
          padding: 56px clamp(20px, 4vw, 56px) 0;
        }
        .hero-inner {
          max-width: 1220px;
          margin: 0 auto;
        }
        .hero-split {
          display: grid;
          grid-template-columns: minmax(0, 0.94fr) minmax(0, 1.06fr);
          gap: clamp(28px, 4vw, 52px);
          align-items: stretch;
          padding-bottom: 52px;
        }
        .hero-copy-col {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: flex-start;
        }
        .hero-kicker {
          font-size: 13.5px;
          font-weight: 600;
          color: #1d5cd1;
          margin-bottom: 18px;
        }
        .hero-headline {
          font-family: var(--ss-font-display, 'Bricolage Grotesque', sans-serif);
          font-size: clamp(2.4rem, 4.5vw, 3.65rem);
          font-weight: 700;
          line-height: 1.06;
          letter-spacing: -0.035em;
          color: #0d1b2e;
          margin-bottom: 20px;
          text-wrap: balance;
        }
        .hero-subhead {
          font-size: clamp(15.5px, 1.5vw, 17.5px);
          color: #43536b;
          max-width: 52ch;
          line-height: 1.62;
          margin-bottom: 32px;
          text-wrap: pretty;
        }
        .hero-cta-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 14px 20px;
          margin-bottom: 28px;
        }
        .hero-primary-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          background: #0d3460;
          color: #ffffff;
          font-size: 15.5px;
          font-weight: 600;
          padding: 14px 28px;
          border-radius: 10px;
          border: none;
          cursor: pointer;
          white-space: nowrap;
          transition: background 0.16s ease, transform 0.16s ease;
        }
        .hero-primary-btn:hover { background: #144985; transform: translateY(-1px); }
        .hero-btn-arrow { transition: transform 0.16s ease; }
        .hero-primary-btn:hover .hero-btn-arrow { transform: translateX(3px); }

        .hero-secondary-link {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background: #ffffff;
          color: #0d3460;
          font-size: 15px;
          font-weight: 600;
          text-decoration: none;
          padding: 13px 22px;
          border-radius: 10px;
          border: 1px solid #cbd3e1;
          white-space: nowrap;
          transition: border-color 0.15s ease, background 0.15s ease, color 0.15s ease;
        }
        .hero-secondary-link:hover {
          background: #f6f8fb;
          border-color: #0d3460;
          color: #0d3460;
        }

        .hero-trust-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 6px 12px;
          font-size: 13px;
          color: #64748b;
        }
        .hero-trust-sep { color: #cbd3e1; }

        .hero-media-col {
          display: flex;
          align-items: stretch;
        }
        .hero-preview-card {
          width: 100%;
          border-radius: 16px;
          background: #ffffff;
          border: 1px solid #d7dfe9;
          box-shadow: 0 1px 2px rgba(13, 27, 46, 0.04), 0 10px 28px rgba(13, 27, 46, 0.04);
          padding: 18px 18px 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .hero-preview-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding-bottom: 10px;
          border-bottom: 1px solid #e2e7ef;
        }
        .hero-preview-title {
          font-family: var(--ss-font-display, 'Bricolage Grotesque', sans-serif);
          font-size: 14.5px;
          font-weight: 700;
          color: #0d1b2e;
          letter-spacing: -0.015em;
        }
        .hero-preview-meta {
          font-family: var(--ss-font-mono, 'JetBrains Mono', monospace);
          font-size: 11px;
          font-weight: 600;
          color: #166534;
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          padding: 3px 8px;
          border-radius: 6px;
          white-space: nowrap;
        }
        .hero-preview-scroll {
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          margin: 0 -2px;
          padding: 0 2px 2px;
        }
        .hero-preview-board {
          min-width: 500px;
          border: 1px solid #e2e7ef;
          border-radius: 10px;
          overflow: hidden;
          background: #ffffff;
        }
        .hero-preview-days {
          display: grid;
          grid-template-columns: 44px repeat(5, minmax(0, 1fr));
          background: #f8fafc;
          border-bottom: 1px solid #e2e7ef;
          font-family: var(--ss-font-mono, 'JetBrains Mono', monospace);
          font-size: 10.5px;
          font-weight: 700;
          color: #43536b;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          text-align: center;
        }
        .hero-preview-days span {
          padding: 7px 4px;
          border-right: 1px solid #e2e7ef;
        }
        .hero-preview-days span:last-child {
          border-right: none;
          color: #1d5cd1;
          background: #eff6ff;
        }
        .hero-preview-grid {
          display: grid;
          grid-template-columns: 44px repeat(5, minmax(0, 1fr));
          grid-template-rows: repeat(6, minmax(52px, auto));
          align-items: stretch;
        }
        .hero-preview-time {
          font-family: var(--ss-font-mono, 'JetBrains Mono', monospace);
          font-size: 10px;
          color: #64748b;
          background: #fafbfd;
          border-right: 1px solid #e2e7ef;
          border-bottom: 1px solid #eef2f6;
          display: flex;
          align-items: center;
          justify-content: center;
          font-variant-numeric: tabular-nums;
          position: sticky;
          left: 0;
          z-index: 2;
        }
        .hero-preview-time.is-last-row { border-bottom: none; }
        .hero-preview-bg-cell {
          border-right: 1px solid #eef2f6;
          border-bottom: 1px solid #eef2f6;
          background: #ffffff;
        }
        .hero-preview-bg-cell.is-last-col { border-right: none; }
        .hero-preview-bg-cell.is-last-row { border-bottom: none; }
        .hero-preview-slot {
          z-index: 1;
          margin: 3px;
          border-radius: 7px;
          padding: 6px 7px;
          border: 1px solid transparent;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 2px;
          min-width: 0;
        }
        .hero-preview-slot.is-multi {
          justify-content: space-between;
          padding: 7px 7px;
        }
        .hero-preview-slot-top {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 4px;
          min-width: 0;
        }
        .hero-preview-slot-code {
          font-family: var(--ss-font-mono, 'JetBrains Mono', monospace);
          font-size: 10.5px;
          font-weight: 700;
          line-height: 1.2;
          letter-spacing: -0.015em;
          white-space: nowrap;
        }
        .hero-preview-slot-type {
          font-family: var(--ss-font-mono, 'JetBrains Mono', monospace);
          font-size: 9.5px;
          font-weight: 600;
          line-height: 1.2;
          opacity: 0.72;
          white-space: nowrap;
        }
        .hero-preview-slot-sub {
          font-size: 10.5px;
          font-weight: 500;
          color: #334155;
          line-height: 1.22;
          white-space: normal;
          overflow-wrap: break-word;
        }
        .hero-preview-slot-time {
          font-family: var(--ss-font-mono, 'JetBrains Mono', monospace);
          font-size: 9.5px;
          color: #64748b;
          line-height: 1.2;
          font-variant-numeric: tabular-nums;
          margin-top: 2px;
        }
        .hero-preview-free {
          z-index: 1;
          background: repeating-linear-gradient(45deg, #f8fafc, #f8fafc 7px, #f1f5f9 7px, #f1f5f9 14px);
          border-left: 1px solid #eef2f6;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 600;
          color: #64748b;
          text-align: center;
          padding: 8px 6px;
        }
        .hero-preview-foot {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding-top: 8px;
          border-top: 1px solid #e2e7ef;
          font-size: 12px;
          color: #64748b;
        }

        /* Full-width 4-column preference strip sitting below the split */
        .hero-preference-strip {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          border-top: 1px solid #e2e7ef;
          background: #ffffff;
          margin: 0 calc(-1 * clamp(20px, 4vw, 56px));
          padding: 0 clamp(20px, 4vw, 56px);
        }
        .pref-preview-card {
          font: inherit;
          color: inherit;
          text-align: left;
          cursor: pointer;
          background: transparent;
          border: none;
          border-right: 1px solid #e2e7ef;
          padding: 24px 24px 26px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          transition: background 0.15s ease;
        }
        .pref-preview-card:first-child { padding-left: 0; }
        .pref-preview-card:last-child { border-right: none; padding-right: 0; }
        .pref-preview-card:hover { background: #f6f8fb; }
        .pref-icon-row {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #0d3460;
        }
        .pref-title {
          font-family: var(--ss-font-display, 'Bricolage Grotesque', sans-serif);
          font-size: 16px;
          font-weight: 700;
          color: #0d1b2e;
          letter-spacing: -0.015em;
        }
        .pref-desc {
          font-size: 13.5px;
          color: #43536b;
          line-height: 1.5;
        }
        .pref-link {
          margin-top: auto;
          padding-top: 4px;
          font-size: 12.5px;
          font-weight: 600;
          color: #1d5cd1;
        }

        /* Sections */
        .landing-section {
          padding: 84px clamp(20px, 4vw, 56px);
          max-width: 1220px;
          margin: 0 auto;
          width: 100%;
          scroll-margin-top: 76px;
        }
        .section-band-subtle {
          background: #f6f8fb;
          border-top: 1px solid #e2e7ef;
          border-bottom: 1px solid #e2e7ef;
        }
        .section-head {
          max-width: 640px;
          margin-bottom: 44px;
        }
        .section-head-center {
          text-align: center;
          max-width: 640px;
          margin: 0 auto 44px;
        }
        .section-kicker {
          display: block;
          font-size: 13px;
          font-weight: 600;
          color: #1d5cd1;
          margin-bottom: 10px;
        }
        .section-title {
          font-family: var(--ss-font-display, 'Bricolage Grotesque', sans-serif);
          font-size: clamp(28px, 3.4vw, 40px);
          font-weight: 700;
          color: #0d1b2e;
          letter-spacing: -0.03em;
          line-height: 1.12;
          margin-bottom: 12px;
          text-wrap: balance;
        }
        .section-desc {
          font-size: 16px;
          color: #43536b;
          line-height: 1.6;
        }

        /* Hairline numbered steps (no nested boxed cards) */
        .steps-row {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          border-top: 1px solid #e2e7ef;
        }
        .step-item {
          padding: 32px 32px 12px 0;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .step-item + .step-item {
          padding-left: 32px;
          border-left: 1px solid #e2e7ef;
        }
        .step-item:last-child { padding-right: 0; }
        .step-num {
          font-family: var(--ss-font-mono, 'JetBrains Mono', monospace);
          font-variant-numeric: tabular-nums;
          font-size: 13px;
          font-weight: 700;
          color: #1d5cd1;
        }
        .step-heading {
          font-family: var(--ss-font-display, 'Bricolage Grotesque', sans-serif);
          font-size: 20px;
          font-weight: 700;
          color: #0d1b2e;
          letter-spacing: -0.02em;
        }
        .step-text {
          font-size: 14.5px;
          color: #43536b;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        /* Asymmetric Bento Grid for capabilities */
        .bento-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
        }
        .bento-card {
          background: #ffffff;
          border: 1px solid #e2e7ef;
          border-radius: 14px;
          padding: 28px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .bento-span-2 { grid-column: span 2; }
        .bento-card-dark {
          background: #0d3460;
          border-color: #0d3460;
          color: #ffffff;
        }
        .bento-card-dark .feature-title { color: #ffffff; }
        .bento-card-dark .feature-desc { color: rgba(255, 255, 255, 0.82); }
        .bento-card-dark .feature-icon-wrap {
          background: rgba(255, 255, 255, 0.12);
          color: #ffffff;
          border-color: rgba(255, 255, 255, 0.18);
        }
        .feature-icon-wrap {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          background: #eff3f8;
          border: 1px solid #e2e7ef;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #0d3460;
          margin-bottom: 4px;
        }
        .feature-title {
          font-family: var(--ss-font-display, 'Bricolage Grotesque', sans-serif);
          font-size: 19px;
          font-weight: 700;
          color: #0d1b2e;
          letter-spacing: -0.02em;
        }
        .feature-desc {
          font-size: 14.5px;
          color: #43536b;
          line-height: 1.6;
          max-width: 56ch;
        }

        /* Friends showcase band */
        .friends-panel {
          background: #0d1b2e;
          color: #ffffff;
          border-radius: 18px;
          padding: clamp(32px, 5vw, 56px);
          display: flex;
          flex-direction: column;
          gap: 36px;
        }
        .friends-panel-head {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 24px;
          flex-wrap: wrap;
        }
        .friends-panel .section-kicker { color: #7db4ff; }
        .friends-panel .section-title { color: #ffffff; margin-bottom: 10px; }
        .friends-panel .section-desc { color: rgba(255, 255, 255, 0.78); max-width: 56ch; }
        .friends-cta-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: #ffffff;
          color: #0d1b2e;
          font-size: 14.5px;
          font-weight: 700;
          padding: 13px 24px;
          border-radius: 9px;
          border: none;
          cursor: pointer;
          white-space: nowrap;
          transition: background 0.15s ease, transform 0.15s ease;
        }
        .friends-cta-btn:hover { background: #eff6ff; transform: translateY(-1px); }
        .friends-pillars {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 28px;
          padding-top: 28px;
          border-top: 1px solid rgba(255, 255, 255, 0.14);
        }
        .friends-pillar h3 {
          font-family: var(--ss-font-display, 'Bricolage Grotesque', sans-serif);
          font-size: 18px;
          font-weight: 700;
          color: #ffffff;
          margin-bottom: 8px;
          letter-spacing: -0.015em;
        }
        .friends-pillar p {
          font-size: 14px;
          color: rgba(255, 255, 255, 0.76);
          line-height: 1.6;
        }

        /* Textbook Marketplace split */
        .market-split {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
          gap: clamp(32px, 5vw, 64px);
          align-items: stretch;
        }
        .market-preview-card {
          border-radius: 16px;
          border: 1px solid #d7dfe9;
          background: #ffffff;
          padding: 22px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 16px;
        }
        .market-preview-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding-bottom: 12px;
          border-bottom: 1px solid #e2e7ef;
        }
        .market-preview-title {
          font-family: var(--ss-font-display, 'Bricolage Grotesque', sans-serif);
          font-size: 15px;
          font-weight: 700;
          color: #0d1b2e;
        }
        .market-preview-tag {
          font-family: var(--ss-font-mono, 'JetBrains Mono', monospace);
          font-size: 11px;
          font-weight: 600;
          color: #43536b;
          background: #eff3f8;
          border: 1px solid #e2e7ef;
          padding: 3px 8px;
          border-radius: 6px;
          white-space: nowrap;
        }
        .market-preview-rows {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .market-preview-row {
          display: grid;
          grid-template-columns: 76px minmax(0, 1fr) auto;
          align-items: center;
          gap: 14px;
          padding: 14px 16px;
          border-radius: 10px;
          border: 1px solid #e2e7ef;
          background: #f8fafc;
        }
        .market-preview-code {
          font-family: var(--ss-font-mono, 'JetBrains Mono', monospace);
          font-size: 12.5px;
          font-weight: 700;
          color: #0d3460;
          background: #eff6ff;
          border: 1px solid #bfdbfe;
          border-radius: 6px;
          padding: 5px 8px;
          text-align: center;
          white-space: nowrap;
        }
        .market-preview-info {
          min-width: 0;
        }
        .market-preview-book {
          font-size: 14px;
          font-weight: 600;
          color: #0d1b2e;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .market-preview-meta {
          font-size: 12.5px;
          color: #64748b;
          margin-top: 2px;
        }
        .market-preview-price {
          font-family: var(--ss-font-mono, 'JetBrains Mono', monospace);
          font-size: 14px;
          font-weight: 700;
          color: #0d1b2e;
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
        }
        .market-preview-foot {
          font-size: 12.5px;
          color: #64748b;
          padding-top: 10px;
          border-top: 1px solid #e2e7ef;
          display: flex;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: wrap;
        }
        .market-copy {
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 20px;
        }
        .market-list {
          display: flex;
          flex-direction: column;
          border-top: 1px solid #e2e7ef;
          margin-top: 4px;
        }
        .market-list-item {
          padding: 16px 0;
          border-bottom: 1px solid #e2e7ef;
          display: grid;
          grid-template-columns: 32px 1fr;
          gap: 12px;
          align-items: flex-start;
        }
        .market-list-num {
          font-family: var(--ss-font-mono, 'JetBrains Mono', monospace);
          font-size: 12px;
          font-weight: 700;
          color: #1d5cd1;
          padding-top: 3px;
        }
        .market-list-item h3 {
          font-family: var(--ss-font-display, 'Bricolage Grotesque', sans-serif);
          font-size: 16.5px;
          font-weight: 700;
          color: #0d1b2e;
          margin-bottom: 3px;
        }
        .market-list-item p {
          font-size: 14px;
          color: #43536b;
          line-height: 1.55;
        }
        .market-cta-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 14px 22px;
          margin-top: 4px;
        }
        .market-cta-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: #0d3460;
          color: #ffffff;
          font-size: 14.5px;
          font-weight: 600;
          padding: 13px 24px;
          border-radius: 9px;
          border: none;
          text-decoration: none;
          cursor: pointer;
          transition: background 0.15s ease;
        }
        .market-cta-btn:hover { background: #144985; }
        .market-cta-link {
          font-size: 14px;
          font-weight: 600;
          color: #1d5cd1;
          text-decoration: none;
        }
        .market-cta-link:hover { text-decoration: underline; }

        /* FAQ Accordion (clean hairline list) */
        .faq-accordion {
          max-width: 820px;
          margin: 0 auto;
          border-top: 1px solid #e2e7ef;
        }
        .faq-item {
          border-bottom: 1px solid #e2e7ef;
        }
        .faq-question-btn {
          width: 100%;
          padding: 20px 0;
          background: transparent;
          border: none;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          font-family: var(--ss-font-display, 'Bricolage Grotesque', sans-serif);
          font-size: 17.5px;
          font-weight: 600;
          color: #0d1b2e;
          text-align: left;
          cursor: pointer;
          transition: color 0.15s ease;
        }
        .faq-question-btn:hover { color: #0d3460; }
        .faq-chevron {
          flex-shrink: 0;
          color: #64748b;
          transition: transform 0.2s ease;
        }
        .faq-chevron.is-open { transform: rotate(180deg); color: #0d3460; }
        .faq-answer {
          padding: 0 0 22px;
          font-size: 15px;
          color: #43536b;
          line-height: 1.65;
          max-width: 68ch;
          overflow-wrap: anywhere;
        }

        /* Closing CTA banner */
        .banner-cta-container {
          background: #0d3460;
          color: #ffffff;
          padding: 76px clamp(20px, 4vw, 56px);
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 18px;
        }
        .banner-headline {
          font-family: var(--ss-font-display, 'Bricolage Grotesque', sans-serif);
          font-size: clamp(28px, 3.6vw, 40px);
          font-weight: 700;
          letter-spacing: -0.03em;
          line-height: 1.12;
          max-width: 18ch;
          text-wrap: balance;
        }
        .banner-subhead {
          font-size: 16px;
          color: rgba(255, 255, 255, 0.8);
          max-width: 50ch;
          line-height: 1.6;
        }
        .banner-btn-row {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 12px;
          margin-top: 6px;
        }
        .banner-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background: #ffffff;
          color: #0d3460;
          font-size: 15px;
          font-weight: 700;
          padding: 13px 26px;
          border-radius: 9px;
          border: 1px solid #ffffff;
          text-decoration: none;
          cursor: pointer;
          transition: background 0.15s ease, transform 0.15s ease;
        }
        .banner-btn:hover { background: #eff6ff; transform: translateY(-1px); }
        .banner-btn-outline {
          background: transparent;
          color: #ffffff;
          border-color: rgba(255, 255, 255, 0.4);
        }
        .banner-btn-outline:hover { background: rgba(255, 255, 255, 0.1); }

        /* Quiet Footer */
        .landing-footer {
          background: #0d1b2e;
          color: rgba(255, 255, 255, 0.65);
          padding: 52px clamp(20px, 4vw, 56px) calc(40px + env(safe-area-inset-bottom, 0px));
        }
        .footer-content {
          max-width: 1220px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 32px;
        }
        .footer-top-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          flex-wrap: wrap;
          gap: 28px;
        }
        .footer-brand-block {
          display: flex;
          flex-direction: column;
          gap: 10px;
          max-width: 340px;
        }
        .footer-logo-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .footer-logo-img { height: 28px; width: auto; object-fit: contain; }
        .footer-brand-title {
          font-family: var(--ss-font-display, 'Bricolage Grotesque', sans-serif);
          font-size: 18px;
          font-weight: 700;
          color: #ffffff;
          letter-spacing: -0.02em;
        }
        .footer-brand-desc {
          font-size: 13.5px;
          color: rgba(255, 255, 255, 0.58);
          line-height: 1.55;
        }
        .footer-links-row {
          display: flex;
          gap: 14px 28px;
          flex-wrap: wrap;
          align-items: center;
        }
        .footer-link-item {
          color: rgba(255, 255, 255, 0.78);
          font-size: 14px;
          text-decoration: none;
          transition: color 0.15s ease;
        }
        .footer-link-item:hover { color: #ffffff; }
        .footer-action-btn {
          background: transparent;
          border: none;
          padding: 0;
          color: #7db4ff;
          cursor: pointer;
          font-size: 14px;
          font-weight: 600;
          text-decoration: none;
        }
        .footer-action-btn:hover { color: #b2d3ff; }
        .footer-legal-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .footer-legal-link {
          background: none;
          border: none;
          padding: 0;
          font: inherit;
          font-size: 12.5px;
          color: rgba(255, 255, 255, 0.6);
          cursor: pointer;
          text-decoration: none;
        }
        .footer-legal-link:hover { color: #ffffff; text-decoration: underline; }
        .footer-disclaimer-card {
          padding-top: 24px;
          border-top: 1px solid rgba(255, 255, 255, 0.12);
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          font-size: 12.5px;
          color: rgba(255, 255, 255, 0.5);
        }

        /* Responsive */
        @media (min-width: 769px) {
          .landing-mobile-menu, .landing-menu-backdrop { display: none; }
        }
        @media (max-width: 980px) {
          .hero-split { grid-template-columns: 1fr; padding-bottom: 40px; }
          .hero-preview-card { padding: 14px; }
          .hero-preference-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .pref-preview-card { padding: 20px; border-bottom: 1px solid #e2e7ef; }
          .pref-preview-card:nth-child(2n) { border-right: none; }
          .pref-preview-card:first-child { padding-left: 20px; }
          .pref-preview-card:last-child { padding-right: 20px; }
          .bento-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .bento-span-2 { grid-column: span 2; }
          .friends-pillars { grid-template-columns: 1fr; gap: 20px; }
          .market-split { grid-template-columns: 1fr; }
          .market-preview-card { padding: 16px; }
        }
        @media (max-width: 768px) {
          .landing-nav { gap: 12px; padding: 0 16px; }
          .landing-nav-links { display: none; }
          .landing-nav-menu-btn { display: inline-flex; }
          .landing-nav-cta { min-height: 44px; padding: 8px 14px; }
          .landing-nav-cta-full { display: none; }
          .landing-nav-cta-short { display: inline; }

          .landing-hero { padding: 36px 16px 0; }
          .hero-split { padding-bottom: 32px; gap: 0; }
          .hero-media-col { display: none; }
          .hero-preference-strip { margin: 0 -16px; padding: 0; }
          .hero-cta-row { width: 100%; }
          .hero-primary-btn { width: 100%; min-height: 50px; }
          .hero-secondary-link { min-height: 44px; }

          .landing-section { padding: 56px 16px; }
          .section-head, .section-head-center { margin-bottom: 32px; }
          .steps-row { grid-template-columns: 1fr; }
          .step-item { padding: 24px 0; border-left: none !important; border-bottom: 1px solid #e2e7ef; }
          .step-item:last-child { border-bottom: none; }
          .step-item + .step-item { padding-left: 0; }

          .bento-grid { grid-template-columns: 1fr; }
          .bento-span-2 { grid-column: span 1; }
          .bento-card { padding: 22px 20px; }

          .friends-panel { padding: 28px 20px; border-radius: 14px; }
          .friends-cta-btn { width: 100%; justify-content: center; min-height: 48px; }

          .market-cta-btn { width: 100%; justify-content: center; min-height: 48px; }
          .market-cta-link { min-height: 44px; display: inline-flex; align-items: center; }

          .faq-question-btn { font-size: 16px; min-height: 52px; padding: 16px 0; }

          .banner-cta-container { padding: 56px 16px; }
          .banner-btn-row { flex-direction: column; width: 100%; max-width: 360px; }
          .banner-btn { width: 100%; min-height: 48px; }

          .footer-top-row { flex-direction: column; }
          .footer-link-item, .footer-action-btn, .footer-legal-link { min-height: 40px; display: inline-flex; align-items: center; }
          .footer-disclaimer-card { flex-direction: column; align-items: flex-start; }
        }
        @media (max-width: 520px) {
          .hero-preference-strip { grid-template-columns: 1fr; }
          .pref-preview-card { border-right: none; padding: 18px 16px !important; }
          .hero-preview-card { padding: 14px 12px 12px; }
          .hero-preview-board { min-width: 490px; }
          .market-preview-row { grid-template-columns: 68px minmax(0, 1fr); gap: 8px 10px; padding: 12px; }
          .market-preview-price { grid-column: 2; }
        }
        @media (hover: none) {
          .landing-nav-cta:hover, .hero-primary-btn:hover, .friends-cta-btn:hover, .banner-btn:hover { transform: none; }
        }
        @media (prefers-reduced-motion: reduce) {
          .landing-root *, .landing-root *::before, .landing-root *::after { transition: none !important; }
        }
      `}</style>

      {/* 3-Zone Top Bar */}
      <nav className="landing-nav">
        <button type="button" className="landing-nav-brand" onClick={() => scrollToY(0)} aria-label="StudyStack home">
          <img src="/studystack-mark.png" alt="" className="landing-nav-logo" />
          <span className="landing-nav-title">StudyStack</span>
        </button>

        <div className="landing-nav-links">
          <a href="#demo" className="landing-nav-link" onClick={handleNavClick('demo')}>Demo</a>
          <NavLink view="books" className="landing-nav-link landing-nav-link-btn" onNavigate={onNavigate}>
            Textbooks
          </NavLink>
          <a href="#how-it-works" className="landing-nav-link" onClick={handleNavClick('how-it-works')}>How it works</a>
          <a href="#features" className="landing-nav-link" onClick={handleNavClick('features')}>Features</a>
          <a href="#friends" className="landing-nav-link" onClick={handleNavClick('friends')}>Friends</a>
        </div>

        <div className="landing-nav-actions">
          <button type="button" className="landing-nav-cta" onClick={onLaunchGenerator}>
            <span className="landing-nav-cta-full">Open generator</span>
            <span className="landing-nav-cta-short">Start</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </button>

          <button
            type="button"
            className="landing-nav-menu-btn"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="landing-mobile-menu"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              {menuOpen
                ? (<><line x1="6" y1="6" x2="18" y2="18" /><line x1="18" y1="6" x2="6" y2="18" /></>)
                : (<><line x1="4" y1="7" x2="20" y2="7" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="17" x2="20" y2="17" /></>)}
            </svg>
          </button>
        </div>
      </nav>

      {menuOpen && <div className="landing-menu-backdrop" onClick={() => setMenuOpen(false)} aria-hidden="true" />}
      {menuOpen && (
        <div className="landing-mobile-menu" id="landing-mobile-menu">
          <a href="#demo" onClick={handleNavClick('demo')}>Demo</a>
          <NavLink view="books" onNavigate={(v) => { setMenuOpen(false); onNavigate?.(v); }}>Textbooks</NavLink>
          <a href="#how-it-works" onClick={handleNavClick('how-it-works')}>How it works</a>
          <a href="#features" onClick={handleNavClick('features')}>Features</a>
          <a href="#friends" onClick={handleNavClick('friends')}>Friends</a>
          <a href="#faq" onClick={handleNavClick('faq')}>FAQ</a>
        </div>
      )}

      {/* Hero Section */}
      <section className="landing-hero">
        <div className="hero-inner">
          <div className="hero-split">
            <div className="hero-copy-col">
              <span className="hero-kicker">University of Pretoria (Tuks) timetable &amp; textbook hub</span>
              <h1 className="hero-headline">
                Build a clash-free UP timetable in seconds.
              </h1>
              <p className="hero-subhead">
                Upload your official <code>UP_MOD_XLS</code> PDF from the student portal to generate clean, clash-free schedules — then buy or sell prescribed UP textbooks directly with other students.
              </p>

              <div className="hero-cta-row">
                <button type="button" className="hero-primary-btn" onClick={onLaunchGenerator}>
                  <span>Generate timetable</span>
                  <svg className="hero-btn-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </button>
                <NavLink view="books" className="hero-secondary-link" onNavigate={onNavigate}>
                  <IconBook size={17} />
                  <span>Browse textbooks</span>
                </NavLink>
              </div>

              <div className="hero-trust-row">
                <span>UP student email sign-in</span>
                <span className="hero-trust-sep" aria-hidden="true">·</span>
                <span>Raw PDF parsed locally</span>
                <span className="hero-trust-sep" aria-hidden="true">·</span>
                <span>Second-hand textbook marketplace</span>
              </div>
            </div>

            <div className="hero-media-col">
              <div className="hero-preview-card" aria-label="Sample clash-free weekly timetable">
                <div className="hero-preview-top">
                  <span className="hero-preview-title">Semester 1 · Sample Week</span>
                  <span className="hero-preview-meta">0 clashes</span>
                </div>
                <div className="hero-preview-scroll">
                  <div className="hero-preview-board">
                    <div className="hero-preview-days">
                      <span />
                      <span>Mon</span>
                      <span>Tue</span>
                      <span>Wed</span>
                      <span>Thu</span>
                      <span>Fri</span>
                    </div>
                    <div className="hero-preview-grid">
                      {['07:30', '08:30', '09:30', '10:30', '11:30', '12:30'].map((time, rowIdx) => (
                        <React.Fragment key={time}>
                          <span
                            className={`hero-preview-time${rowIdx === 5 ? ' is-last-row' : ''}`}
                            style={{ gridColumn: 1, gridRow: rowIdx + 1 }}
                          >
                            {time}
                          </span>
                          {[0, 1, 2, 3, 4].map((colIdx) => (
                            <span
                              key={colIdx}
                              aria-hidden="true"
                              className={`hero-preview-bg-cell${colIdx === 4 ? ' is-last-col' : ''}${rowIdx === 5 ? ' is-last-row' : ''}`}
                              style={{ gridColumn: colIdx + 2, gridRow: rowIdx + 1 }}
                            />
                          ))}
                        </React.Fragment>
                      ))}

                      <div className="hero-preview-slot is-multi" style={{ gridColumn: 2, gridRow: '1 / span 2', background: '#eff6ff', borderColor: '#bfdbfe', color: '#1e40af' }}>
                        <div>
                          <div className="hero-preview-slot-top">
                            <span className="hero-preview-slot-code">COS 132</span>
                            <span className="hero-preview-slot-type">L1</span>
                          </div>
                          <div className="hero-preview-slot-sub">Roosmaryn</div>
                        </div>
                        <div className="hero-preview-slot-time">07:30–09:20</div>
                      </div>
                      <div className="hero-preview-slot is-multi" style={{ gridColumn: 2, gridRow: '4 / span 2', background: '#f0fdf4', borderColor: '#bbf7d0', color: '#166534' }}>
                        <div>
                          <div className="hero-preview-slot-top">
                            <span className="hero-preview-slot-code">WTW 114</span>
                            <span className="hero-preview-slot-type">T2</span>
                          </div>
                          <div className="hero-preview-slot-sub">Eng 3-1</div>
                        </div>
                        <div className="hero-preview-slot-time">10:30–12:20</div>
                      </div>

                      <div className="hero-preview-slot is-multi" style={{ gridColumn: 3, gridRow: '2 / span 2', background: '#fffbeb', borderColor: '#fde68a', color: '#92400e' }}>
                        <div>
                          <div className="hero-preview-slot-top">
                            <span className="hero-preview-slot-code">STK 110</span>
                            <span className="hero-preview-slot-type">L1</span>
                          </div>
                          <div className="hero-preview-slot-sub">Thuto 3-2</div>
                        </div>
                        <div className="hero-preview-slot-time">08:30–10:20</div>
                      </div>
                      <div className="hero-preview-slot" style={{ gridColumn: 3, gridRow: '5 / span 1', background: '#faf5ff', borderColor: '#e9d5ff', color: '#6b21a8' }}>
                        <div className="hero-preview-slot-top">
                          <span className="hero-preview-slot-code">INF 154</span>
                          <span className="hero-preview-slot-type">L2</span>
                        </div>
                        <div className="hero-preview-slot-sub">IT 4-1</div>
                      </div>

                      <div className="hero-preview-slot" style={{ gridColumn: 4, gridRow: '1 / span 1', background: '#f0fdf4', borderColor: '#bbf7d0', color: '#166534' }}>
                        <div className="hero-preview-slot-top">
                          <span className="hero-preview-slot-code">WTW 114</span>
                          <span className="hero-preview-slot-type">L1</span>
                        </div>
                        <div className="hero-preview-slot-sub">Centenary</div>
                      </div>
                      <div className="hero-preview-slot is-multi" style={{ gridColumn: 4, gridRow: '3 / span 2', background: '#faf5ff', borderColor: '#e9d5ff', color: '#6b21a8' }}>
                        <div>
                          <div className="hero-preview-slot-top">
                            <span className="hero-preview-slot-code">INF 154</span>
                            <span className="hero-preview-slot-type">P1</span>
                          </div>
                          <div className="hero-preview-slot-sub">IT Lab 2</div>
                        </div>
                        <div className="hero-preview-slot-time">09:30–11:20</div>
                      </div>

                      <div className="hero-preview-slot is-multi" style={{ gridColumn: 5, gridRow: '2 / span 2', background: '#eff6ff', borderColor: '#bfdbfe', color: '#1e40af' }}>
                        <div>
                          <div className="hero-preview-slot-top">
                            <span className="hero-preview-slot-code">COS 132</span>
                            <span className="hero-preview-slot-type">P3</span>
                          </div>
                          <div className="hero-preview-slot-sub">Inform. 1</div>
                        </div>
                        <div className="hero-preview-slot-time">08:30–10:20</div>
                      </div>
                      <div className="hero-preview-slot" style={{ gridColumn: 5, gridRow: '5 / span 1', background: '#fffbeb', borderColor: '#fde68a', color: '#92400e' }}>
                        <div className="hero-preview-slot-top">
                          <span className="hero-preview-slot-code">STK 110</span>
                          <span className="hero-preview-slot-type">T1</span>
                        </div>
                        <div className="hero-preview-slot-sub">EMS 2-15</div>
                      </div>

                      <div className="hero-preview-slot is-multi" style={{ gridColumn: 6, gridRow: '1 / span 2', background: '#f1f5f9', borderColor: '#cbd5e1', color: '#334155' }}>
                        <div>
                          <div className="hero-preview-slot-top">
                            <span className="hero-preview-slot-code">AIM 111</span>
                            <span className="hero-preview-slot-type">P2</span>
                          </div>
                          <div className="hero-preview-slot-sub">IT Lab 4</div>
                        </div>
                        <div className="hero-preview-slot-time">07:30–09:20</div>
                      </div>
                      <div className="hero-preview-free" style={{ gridColumn: 6, gridRow: '3 / span 4' }}>
                        Free from 09:30
                      </div>
                    </div>
                  </div>
                </div>
                <div className="hero-preview-foot">
                  <span>Early Friday preference</span>
                  <span>5 modules · 9 sessions</span>
                </div>
              </div>
            </div>
          </div>

          <div id="preferences" className="hero-preference-strip">
            <button type="button" className="pref-preview-card" onClick={() => openDemoFor('morning')}>
              <div className="pref-icon-row">
                <IconSunrise size={17} />
                <h3 className="pref-title">Morning classes</h3>
              </div>
              <p className="pref-desc">Finish earlier each day and keep your afternoons wide open.</p>
              <span className="pref-link">Preview in demo →</span>
            </button>

            <button type="button" className="pref-preview-card" onClick={() => openDemoFor('afternoon')}>
              <div className="pref-icon-row">
                <IconSunset size={17} />
                <h3 className="pref-title">Afternoon start</h3>
              </div>
              <p className="pref-desc">Push sessions later for calmer mornings and easier commutes.</p>
              <span className="pref-link">Preview in demo →</span>
            </button>

            <button type="button" className="pref-preview-card" onClick={() => openDemoFor('freeday')}>
              <div className="pref-icon-row">
                <IconCalendar size={17} />
                <h3 className="pref-title">Free day</h3>
              </div>
              <p className="pref-desc">Pack classes together to open an entire weekday with zero lectures.</p>
              <span className="pref-link">Preview in demo →</span>
            </button>

            <button type="button" className="pref-preview-card" onClick={() => openDemoFor('earlyfriday')}>
              <div className="pref-icon-row">
                <IconFastForward size={17} />
                <h3 className="pref-title">Early Friday</h3>
              </div>
              <p className="pref-desc">Wrap up Friday sessions sooner so your weekend starts earlier.</p>
              <span className="pref-link">Preview in demo →</span>
            </button>
          </div>
        </div>
      </section>

      {/* Live Demo */}
      <section id="demo" className="landing-section">
        <div className="section-head-center">
          <span className="section-kicker">Interactive preview</span>
          <h2 className="section-title">See how each preference reshapes your week</h2>
          <p className="section-desc">
            Switch between Morning, Afternoon, Free day, and Early Friday on a real sample semester. Every option is clash-free.
          </p>
        </div>
        <Suspense fallback={<div style={{ minHeight: 380 }} />}>
          <TimetableDemo
            onLaunchGenerator={onLaunchGenerator}
            preference={demoPref}
            onPreferenceChange={setDemoPref}
          />
        </Suspense>
      </section>

      {/* Textbook Marketplace Split (promoted high right after the demo) */}
      <section id="textbooks" className="section-band-subtle">
        <div className="landing-section">
          <div className="market-split">
            <div className="market-preview-card" aria-label="Sample textbook marketplace listings">
              <div className="market-preview-head">
                <span className="market-preview-title">Second-hand listings</span>
                <span className="market-preview-tag">Sample listings</span>
              </div>
              <div className="market-preview-rows">
                <div className="market-preview-row">
                  <span className="market-preview-code" style={{ background: '#eff6ff', borderColor: '#bfdbfe', color: '#1e40af' }}>COS 132</span>
                  <div className="market-preview-info">
                    <div className="market-preview-book">Starting Out with C++ (9th ed.)</div>
                    <div className="market-preview-meta">Good condition · Hatfield pickup</div>
                  </div>
                  <span className="market-preview-price">R320</span>
                </div>
                <div className="market-preview-row">
                  <span className="market-preview-code" style={{ background: '#f0fdf4', borderColor: '#bbf7d0', color: '#166534' }}>WTW 114</span>
                  <div className="market-preview-info">
                    <div className="market-preview-book">Calculus: Early Transcendentals</div>
                    <div className="market-preview-meta">Like new · Engineering campus</div>
                  </div>
                  <span className="market-preview-price">R280</span>
                </div>
                <div className="market-preview-row">
                  <span className="market-preview-code" style={{ background: '#fffbeb', borderColor: '#fde68a', color: '#92400e' }}>STK 110</span>
                  <div className="market-preview-info">
                    <div className="market-preview-book">Statistics for Business & Econ</div>
                    <div className="market-preview-meta">Fair condition · EMS building</div>
                  </div>
                  <span className="market-preview-price">R190</span>
                </div>
              </div>
              <div className="market-preview-foot">
                <span>Direct student-to-student sales</span>
                <span>Contact stays private until approved</span>
              </div>
            </div>

            <div className="market-copy">
              <div>
                <span className="section-kicker">Textbook marketplace</span>
                <h2 className="section-title">Buy and sell textbooks with other UP students</h2>
                <p className="section-desc">
                  Once your timetable is set, pick up last semester’s prescribed books second-hand or pass yours on to another Tuks student.
                </p>
              </div>

              <div className="market-list">
                <div className="market-list-item">
                  <span className="market-list-num">01</span>
                  <div>
                    <h3>Search by module code</h3>
                    <p>Filter by codes like <code>COS 132</code> to compare editions, condition, and ZAR pricing.</p>
                  </div>
                </div>
                <div className="market-list-item">
                  <span className="market-list-num">02</span>
                  <div>
                    <h3>Request contact details</h3>
                    <p>Send a short request to the seller. Their email or WhatsApp stays private until they approve.</p>
                  </div>
                </div>
                <div className="market-list-item">
                  <span className="market-list-num">03</span>
                  <div>
                    <h3>Meet on campus</h3>
                    <p>Agree on a hand-over point around Hatfield or your faculty with zero middleman fees.</p>
                  </div>
                </div>
              </div>

              <div className="market-cta-row">
                <NavLink view="books" onNavigate={onNavigate} className="market-cta-btn">
                  <IconBook size={17} />
                  <span>Browse textbooks</span>
                </NavLink>
                <NavLink view="books" onNavigate={onNavigate} className="market-cta-link">
                  Sell a book in a minute →
                </NavLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="landing-section">
        <div className="section-head">
          <span className="section-kicker">How it works</span>
          <h2 className="section-title">From portal PDF to printed schedule in three steps</h2>
          <p className="section-desc">
            No manual data entry or cross-referencing overlapping tables in a spreadsheet.
          </p>
        </div>

        <div className="steps-row">
          <div className="step-item">
            <span className="step-num">01</span>
            <h3 className="step-heading">Export from the UP Portal</h3>
            <p className="step-text">
              Download your official module timetable PDF from Student Centre (filename starts with <code>UP_MOD_XLS</code>).
            </p>
          </div>

          <div className="step-item">
            <span className="step-num">02</span>
            <h3 className="step-heading">Choose modules and style</h3>
            <p className="step-text">
              Select your Semester 1 or 2 modules, allow group mixing where needed, and pick your preferred schedule goal.
            </p>
          </div>

          <div className="step-item">
            <span className="step-num">03</span>
            <h3 className="step-heading">Export or share with friends</h3>
            <p className="step-text">
              Download a crisp landscape A4 PDF, export raw CSV data, or send a link or QR code to line up free gaps with friends.
            </p>
          </div>
        </div>
      </section>

      {/* Asymmetric Bento Features */}
      <section id="features" className="section-band-subtle">
        <div className="landing-section">
          <div className="section-head">
            <span className="section-kicker">Built for UP registration</span>
            <h2 className="section-title">Every detail tailored to Tuks timetables</h2>
            <p className="section-desc">
              Designed specifically around the official UP module timetable layout, multi-lab practicals, and group rules.
            </p>
          </div>

          <div className="bento-grid">
            <div className="bento-card bento-span-2 bento-card-dark">
              <div className="feature-icon-wrap"><IconCpu size={19} /></div>
              <h3 className="feature-title">Smart clash-free solver</h3>
              <p className="feature-desc">
                Tests lecture, practical, and tutorial combinations across your modules to find schedules with zero overlapping minutes — and ranks them around your preferred mornings, afternoons, free days, or early Fridays.
              </p>
            </div>

            <div className="bento-card">
              <div className="feature-icon-wrap"><IconLock size={19} /></div>
              <h3 className="feature-title">Private in your browser</h3>
              <p className="feature-desc">
                Your raw PDF is read locally on your device and never uploaded. No ad networks or analytics trackers.
              </p>
            </div>

            <div className="bento-card">
              <div className="feature-icon-wrap"><IconShuffle size={19} /></div>
              <h3 className="feature-title">Lock or mix groups</h3>
              <p className="feature-desc">
                Want to attend a specific practical with a friend? Switch any group manually and see clashes recalculate instantly.
              </p>
            </div>

            <div className="bento-card">
              <div className="feature-icon-wrap"><IconUpload size={19} /></div>
              <h3 className="feature-title">Direct PDF reading</h3>
              <p className="feature-desc">
                Merges parallel lab venues automatically and recognizes year, semester, and quarter module codes.
              </p>
            </div>

            <div className="bento-card">
              <div className="feature-icon-wrap"><IconPrinter size={19} /></div>
              <h3 className="feature-title">Sharp vector PDF & CSV</h3>
              <p className="feature-desc">
                Generates a clean, printable landscape A4 PDF straight from your schedule data so nothing ever gets cut off.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Friends & Free Time Showcase */}
      <section id="friends" className="landing-section">
        <div className="friends-panel">
          <div className="friends-panel-head">
            <div>
              <span className="section-kicker">Friends & free time</span>
              <h2 className="section-title">Line up lunch breaks and classes with friends</h2>
              <p className="section-desc">
                Share a link or scannable QR code. StudyStack highlights mutual free windows, shared classes, and quick WhatsApp meetup invites.
              </p>
            </div>
            <button type="button" className="friends-cta-btn" onClick={onLaunchGenerator}>
              <IconUsers size={17} />
              <span>Open Friends in generator</span>
            </button>
          </div>

          <div className="friends-pillars">
            <div className="friends-pillar">
              <h3>Shared free windows</h3>
              <p>Filter by day and minimum gap length to immediately see when everyone in your group is free on campus.</p>
            </div>
            <div className="friends-pillar">
              <h3>Weekly overlap grid</h3>
              <p>Scan Monday to Friday at a glance, tap any slot to see who is free or in class, and save favourite friend groups.</p>
            </div>
            <div className="friends-pillar">
              <h3>Same modules & swaps</h3>
              <p>Spot lectures you share right now, and see which group switch puts you and a friend in the same class.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="section-band-subtle">
        <div className="landing-section">
          <div className="section-head-center">
            <span className="section-kicker">FAQ</span>
            <h2 className="section-title">Common questions</h2>
            <p className="section-desc">
              Quick answers on exporting your PDF, privacy, and sharing schedules.
            </p>
          </div>

          <div className="faq-accordion">
            {faqs.map((faq, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div key={idx} className="faq-item">
                  <button
                    type="button"
                    id={`faq-q-${idx}`}
                    className="faq-question-btn"
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${idx}`}
                    onClick={() => setActiveFaq(isOpen ? null : idx)}
                  >
                    <span>{faq.q}</span>
                    <svg className={`faq-chevron${isOpen ? ' is-open' : ''}`} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                  </button>
                  <div id={`faq-a-${idx}`} role="region" aria-labelledby={`faq-q-${idx}`} className="faq-answer" hidden={!isOpen}>
                    {faq.a}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Closing CTA Banner */}
      <div className="banner-cta-container">
        <h2 className="banner-headline">Ready to sort out your semester?</h2>
        <p className="banner-subhead">
          Upload your UP timetable PDF and get a clash-free weekly schedule in seconds.
        </p>
        <div className="banner-btn-row">
          <button type="button" className="banner-btn" onClick={onLaunchGenerator}>
            <span>Open generator</span>
          </button>
          <NavLink view="books" onNavigate={onNavigate} className="banner-btn banner-btn-outline">
            <span>Browse textbooks</span>
          </NavLink>
        </div>
      </div>

      {/* Quiet Footer */}
      <footer className="landing-footer">
        <div className="footer-content">
          <div className="footer-top-row">
            <div className="footer-brand-block">
              <div className="footer-logo-row">
                <img src="/studystack-mark.png" alt="" className="footer-logo-img" loading="lazy" decoding="async" />
                <span className="footer-brand-title">StudyStack</span>
              </div>
              <p className="footer-brand-desc">
                Clash-free timetable generator and second-hand textbook marketplace for University of Pretoria students.
              </p>
            </div>

            <div className="footer-links-row">
              <a href="#demo" className="footer-link-item" onClick={handleNavClick('demo')}>Demo</a>
              <NavLink view="books" onNavigate={onNavigate} className="footer-action-btn">
                Textbooks →
              </NavLink>
              <a href="#how-it-works" className="footer-link-item" onClick={handleNavClick('how-it-works')}>How it works</a>
              <a href="#features" className="footer-link-item" onClick={handleNavClick('features')}>Features</a>
              <a href="#friends" className="footer-link-item" onClick={handleNavClick('friends')}>Friends</a>
              <a href="#faq" className="footer-link-item" onClick={handleNavClick('faq')}>FAQ</a>
              <button type="button" className="footer-action-btn" onClick={onLaunchGenerator}>
                Open generator →
              </button>
            </div>
          </div>

          <div className="footer-legal-row">
            <NavLink view="terms" onNavigate={onNavigate} className="footer-legal-link">
              Terms of Service
            </NavLink>
            <span aria-hidden="true">·</span>
            <NavLink view="privacy" onNavigate={onNavigate} className="footer-legal-link">
              Privacy Policy
            </NavLink>
          </div>

          <div className="footer-disclaimer-card">
            <span>© {new Date().getFullYear()} StudyStack. All rights reserved.</span>
            <span>Independent student project. Not affiliated with or endorsed by the University of Pretoria.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
