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
        body {
          margin: 0;
        }

        /* Without border-box, width:100% plus padding makes sections wider than the screen on
           phones, which pushes centred text off to the right. */
        .landing-root,
        .landing-root *,
        .landing-root *::before,
        .landing-root *::after { box-sizing: border-box; }
        .landing-root { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
        .landing-root button, .landing-root a { -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
        .landing-root img { max-width: 100%; }

        :where(.landing-root) :where(h1, h2, h3, p) { margin: 0; }
        .landing-root button { font-family: inherit; }
        .landing-root :focus-visible { outline: 2px solid #2563eb; outline-offset: 3px; border-radius: 4px; }
        .landing-root code { font-family: 'JetBrains Mono', monospace; font-size: 0.9em; background: #e2e8f0; color: #0e3868; padding: 1px 6px; border-radius: 4px; }

        .landing-root {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          color: #0f172a;
          background: #ffffff;
          min-height: 100vh;
          min-height: 100dvh;
          display: flex;
          flex-direction: column;
          line-height: 1.6;
          overflow-x: hidden;
        }

        /* Nav Bar */
        .landing-nav {
          position: sticky;
          top: 0;
          z-index: 50;
          background: rgba(255, 255, 255, 0.92);
          -webkit-backdrop-filter: blur(10px);
          backdrop-filter: blur(10px);
          border-bottom: 1px solid #e2e8f0;
          height: 68px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 0 clamp(16px, 4vw, 48px);
        }

        .landing-nav-brand {
          background: none;
          border: none;
          padding: 0;
          display: flex;
          align-items: center;
          gap: 12px;
          text-decoration: none;
          cursor: pointer;
        }

        .landing-nav-logo {
          height: 38px;
          width: auto;
          object-fit: contain;
        }

        .landing-nav-title {
          white-space: nowrap;
          font-size: 18px;
          font-weight: 800;
          color: #0e3868;
          letter-spacing: -0.02em;
        }

        .landing-nav-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }
        .landing-nav-cta-short { display: none; }

        .landing-nav-links {
          display: flex;
          align-items: center;
          gap: 28px;
        }

        .landing-nav-link {
          color: #475569;
          font-size: 14px;
          font-weight: 500;
          text-decoration: none;
          transition: color 0.15s ease;
        }

        .landing-nav-link:hover {
          color: #0e3868;
        }

        .landing-nav-link-btn {
          background: none;
          border: none;
          padding: 0;
          font-family: inherit;
          cursor: pointer;
        }

        .landing-nav-cta {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: #0e3868;
          color: #ffffff;
          font-size: 13px;
          font-weight: 600;
          padding: 8px 16px;
          border-radius: 6px;
          border: none;
          cursor: pointer;
          transition: all 0.15s ease;
          box-shadow: 0 1px 2px rgba(14, 56, 104, 0.15);
        }

        .landing-nav-cta:hover {
          background: #144e8c;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(14, 56, 104, 0.2);
        }

        /* Hero Section */
        .landing-hero {
          position: relative;
          padding: 72px 24px 80px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          background: radial-gradient(circle at 50% 20%, #eff6ff 0%, #ffffff 70%);
          border-bottom: 1px solid #e2e8f0;
        }

        .hero-pill-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          text-align: left;
          background: #e0f2fe;
          border: 1px solid #bae6fd;
          color: #0369a1;
          font-size: 12px;
          font-weight: 600;
          padding: 6px 14px;
          border-radius: 9999px;
          margin-bottom: 28px;
          max-width: 100%;
          line-height: 1.4;
          box-shadow: 0 1px 3px rgba(3, 105, 161, 0.08);
        }
        .hero-pill-badge svg { flex-shrink: 0; }

        .hero-logo-showcase {
          margin-bottom: 36px;
          display: flex;
          justify-content: center;
          max-width: 100%;
        }

        .hero-main-logo {
          max-width: min(320px, 100%);
          height: auto;
          filter: drop-shadow(0 10px 25px rgba(14, 56, 104, 0.12));
          transition: transform 0.3s ease;
        }

        .hero-main-logo:hover {
          transform: scale(1.02);
        }

        .hero-headline {
          font-size: clamp(32px, 5.5vw, 56px);
          font-weight: 800;
          line-height: 1.15;
          letter-spacing: -0.03em;
          color: #0e3868;
          max-width: 820px;
          margin: 0 0 24px;
          text-wrap: balance;
        }

        .hero-subhead {
          font-size: clamp(16px, 2vw, 19px);
          color: #475569;
          max-width: 680px;
          margin: 0 0 44px;
          line-height: 1.6;
          text-wrap: pretty;
        }

        /* Central Action Button */
        .hero-cta-box {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 18px;
          margin-bottom: 56px;
        }

        .hero-primary-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          background: #0e3868;
          color: #ffffff;
          font-size: 18px;
          font-weight: 700;
          padding: 18px 38px;
          border-radius: 10px;
          border: none;
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
          box-shadow: 0 10px 25px -3px rgba(14, 56, 104, 0.35), 0 4px 6px -2px rgba(14, 56, 104, 0.1);
        }

        .hero-primary-btn:hover {
          background: #144e8c;
          transform: translateY(-2px);
          box-shadow: 0 16px 32px -4px rgba(14, 56, 104, 0.45), 0 6px 10px -3px rgba(14, 56, 104, 0.15);
        }

        .hero-primary-btn:active {
          transform: translateY(0);
        }

        .hero-btn-arrow {
          transition: transform 0.2s ease;
        }

        .hero-primary-btn:hover .hero-btn-arrow {
          transform: translateX(4px);
        }

        .hero-secondary-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background: #ffffff;
          color: #0e3868;
          font-size: 15px;
          font-weight: 600;
          padding: 12px 26px;
          border-radius: 10px;
          border: 1px solid #cbd5e1;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .hero-secondary-btn:hover {
          border-color: #0e3868;
          background: #f8fafc;
        }

        .hero-trust-row {
          display: flex;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
          justify-content: center;
          font-size: 13px;
          color: #64748b;
        }

        .hero-trust-item {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        .hero-trust-check {
          color: #16a34a;
          display: inline-flex;
        }

        .hero-trust-dot {
          color: #cbd5e1;
        }

        /* Feature Cards (Preferences) */
        .hero-preference-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(min(210px, 100%), 1fr));
          gap: 16px;
          max-width: 960px;
          width: 100%;
          margin-top: 10px;
          text-align: left;
          scroll-margin-top: 84px;
        }

        .pref-preview-card {
          font: inherit;
          color: inherit;
          text-align: left;
          cursor: pointer;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 16px 18px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
          transition: all 0.2s ease;
        }

        .pref-preview-card:hover {
          border-color: #93c5fd;
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(14, 56, 104, 0.08);
        }

        .pref-icon-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 6px;
        }

        .pref-icon {
          color: #2563eb;
          display: inline-flex;
        }

        .pref-title {
          font-size: 14px;
          font-weight: 700;
          color: #0e3868;
        }

        .pref-desc {
          font-size: 13px;
          color: #64748b;
          line-height: 1.45;
        }

        .pref-link {
          display: inline-block;
          margin-top: 10px;
          font-size: 12px;
          font-weight: 600;
          color: #2563eb;
        }

        .landing-nav-menu-btn {
          display: none;
          background: none;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          width: 44px;
          height: 44px;
          flex-shrink: 0;
          align-items: center;
          justify-content: center;
          color: #0e3868;
          cursor: pointer;
        }

        /* Overlays the page instead of pushing it down. */
        .landing-mobile-menu {
          position: fixed;
          top: 68px;
          left: 0;
          right: 0;
          z-index: 49;
          max-height: calc(100vh - 68px);
          max-height: calc(100dvh - 68px);
          overflow-y: auto;
          overscroll-behavior: contain;
          background: #ffffff;
          border-bottom: 1px solid #e2e8f0;
          box-shadow: 0 12px 24px rgba(15, 23, 42, 0.12);
          padding: 4px clamp(16px, 4vw, 48px) 12px;
          display: flex;
          flex-direction: column;
        }
        .landing-menu-backdrop {
          position: fixed;
          inset: 68px 0 0 0;
          z-index: 48;
          background: rgba(15, 23, 42, 0.35);
        }
        .landing-mobile-menu a:last-child, .landing-mobile-menu button:last-child { border-bottom: none; }

        .landing-mobile-menu a, .landing-mobile-menu button {
          display: flex;
          align-items: center;
          width: 100%;
          min-height: 48px;
          background: none;
          border: none;
          text-align: left;
          padding: 12px 0;
          font-size: 15px;
          font-weight: 600;
          color: #0e3868;
          text-decoration: none;
          border-bottom: 1px solid #f1f5f9;
          cursor: pointer;
        }

        .faq-chevron {
          flex-shrink: 0;
          margin-left: 12px;
          color: #0e3868;
          transition: transform 0.2s ease;
        }
        .faq-chevron.is-open { transform: rotate(180deg); }

        .footer-action-btn {
          background: transparent;
          border: none;
          padding: 0;
          color: #60a5fa;
          cursor: pointer;
          font-size: 14px;
          font-weight: 600;
        }
        .footer-action-btn:hover { color: #93c5fd; }

        .features-panel { background: #f8fafc; border-radius: 20px; max-width: 1180px; }

        /* Section Container */
        .landing-section {
          padding: 80px 24px;
          max-width: 1100px;
          margin: 0 auto;
          width: 100%;
          scroll-margin-top: 84px;
        }

        .section-header-center {
          text-align: center;
          margin-bottom: 56px;
        }

        .section-tag {
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px;
          font-weight: 700;
          color: #2563eb;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          margin-bottom: 10px;
          display: inline-block;
        }

        .section-title {
          font-size: clamp(26px, 3.5vw, 36px);
          font-weight: 800;
          color: #0e3868;
          letter-spacing: -0.02em;
          margin-bottom: 14px;
        }

        .section-desc {
          font-size: 16px;
          color: #64748b;
          max-width: 600px;
          margin: 0 auto;
        }

        /* Steps Row */
        .steps-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr));
          gap: 28px;
        }

        .step-card {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 32px 24px;
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 14px;
          transition: border-color 0.2s ease;
        }

        .step-card:hover {
          border-color: #94a3b8;
          background: #ffffff;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
        }

        .step-num-pill {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          background: #0e3868;
          color: #ffffff;
          font-family: 'JetBrains Mono', monospace;
          font-size: 15px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .step-heading {
          font-size: 18px;
          font-weight: 700;
          color: #0f172a;
        }

        .step-text, .feature-desc, .faq-answer { overflow-wrap: anywhere; }
        .step-text {
          font-size: 14px;
          color: #64748b;
          line-height: 1.5;
        }

        /* Features Grid */
        .features-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }
        @media (max-width: 960px) {
          .features-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 620px) {
          .features-grid { grid-template-columns: 1fr; }
        }

        .feature-box {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 28px;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
          transition: all 0.2s ease;
        }

        .feature-box:hover {
          transform: translateY(-3px);
          border-color: #bfdbfe;
          box-shadow: 0 12px 28px rgba(14, 56, 104, 0.08);
        }

        .feature-icon-wrapper {
          width: 44px;
          height: 44px;
          border-radius: 10px;
          background: #eff6ff;
          border: 1px solid #dbeafe;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #2563eb;
          margin-bottom: 16px;
        }

        .feature-title {
          font-size: 17px;
          font-weight: 700;
          color: #0e3868;
          margin-bottom: 8px;
        }

        .feature-desc {
          font-size: 14px;
          color: #64748b;
          line-height: 1.55;
        }

        /* Banner CTA */
        .banner-cta-container {
          background: linear-gradient(135deg, #0e3868 0%, #172554 100%);
          border-radius: 0;
          padding: 72px clamp(20px, 4vw, 48px);
          text-align: center;
          color: #ffffff;
          margin: 0;
          width: 100%;
          max-width: none;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 20px;
        }

        .banner-logo-mark {
          height: 64px;
          width: auto;
          object-fit: contain;
          margin-bottom: 4px;
        }

        .banner-headline {
          font-size: clamp(24px, 3.5vw, 36px);
          font-weight: 800;
          letter-spacing: -0.02em;
          max-width: 600px;
        }

        .banner-subhead {
          font-size: 16px;
          color: #93c5fd;
          max-width: 520px;
          line-height: 1.5;
        }

        .banner-btn {
          background: #ffffff;
          color: #0e3868;
          font-size: 16px;
          font-weight: 700;
          padding: 14px 32px;
          border-radius: 8px;
          border: none;
          cursor: pointer;
          transition: all 0.15s ease;
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.2);
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }

        .banner-btn:hover {
          background: #eff6ff;
          transform: scale(1.03);
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.25);
        }

        .banner-btn-row {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 12px;
        }
        .banner-btn-outline {
          background: transparent;
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.5);
          box-shadow: none;
        }
        .banner-btn-outline:hover {
          background: rgba(255, 255, 255, 0.1);
          box-shadow: none;
        }

        /* Textbook marketplace section */
        .market-cta-row {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 14px;
          margin-top: 40px;
        }
        .market-cta-btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: #0e3868;
          color: #ffffff;
          font-size: 15px;
          font-weight: 700;
          padding: 14px 30px;
          border-radius: 10px;
          border: none;
          cursor: pointer;
          transition: background 0.15s ease;
        }
        .market-cta-btn:hover { background: #144e8c; }
        .market-cta-link {
          background: none;
          border: none;
          font-family: inherit;
          font-size: 14px;
          font-weight: 600;
          color: #2563eb;
          cursor: pointer;
        }
        .market-cta-link:hover { text-decoration: underline; }

        /* FAQ Accordion */
        .faq-accordion {
          display: flex;
          flex-direction: column;
          gap: 12px;
          max-width: 780px;
          margin: 0 auto;
        }

        .faq-item {
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          background: #ffffff;
          overflow: hidden;
          transition: border-color 0.15s ease;
        }

        .faq-item:hover {
          border-color: #cbd5e1;
        }

        .faq-question-btn {
          width: 100%;
          padding: 18px 20px;
          background: transparent;
          border: none;
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 15px;
          font-weight: 600;
          color: #0f172a;
          text-align: left;
          cursor: pointer;
          min-height: 48px;
          gap: 12px;
        }

        .faq-question-btn:hover {
          color: #0e3868;
        }

        .faq-answer {
          padding: 0 20px 18px;
          font-size: 14px;
          color: #64748b;
          line-height: 1.6;
        }

        /* Footer */
        .landing-footer {
          background: #0f172a;
          color: #94a3b8;
          padding: 48px clamp(16px, 4vw, 48px) 36px;
          border-top: 1px solid #1e293b;
        }

        .footer-content {
          max-width: 1100px;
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
          gap: 24px;
        }

        .footer-brand-block {
          display: flex;
          flex-direction: column;
          gap: 10px;
          max-width: 360px;
        }

        .footer-logo-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .footer-logo-img {
          height: 32px;
          width: auto;
          object-fit: contain;
        }

        .footer-brand-title {
          font-size: 18px;
          font-weight: 800;
          color: #ffffff;
        }

        .footer-brand-desc {
          font-size: 13px;
          color: #64748b;
          line-height: 1.5;
        }

        .footer-links-row {
          display: flex;
          gap: 32px;
          flex-wrap: wrap;
        }

        .footer-link-item {
          color: #cbd5e1;
          font-size: 14px;
          text-decoration: none;
          transition: color 0.15s ease;
        }

        .footer-link-item:hover {
          color: #ffffff;
        }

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
          font-size: 12px;
          color: #94a3b8;
          cursor: pointer;
          transition: color 0.15s ease;
        }

        .footer-legal-link:hover {
          color: #ffffff;
          text-decoration: underline;
        }

        .footer-legal-sep {
          color: #334155;
          font-size: 12px;
        }

        .footer-disclaimer-card {
          padding-top: 24px;
          border-top: 1px solid #1e293b;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 14px;
          font-size: 12px;
          color: #64748b;
        }

        @media (min-width: 769px) {
          .landing-mobile-menu, .landing-menu-backdrop { display: none; }
        }

        @media (max-width: 768px) {
          .landing-nav-links { display: none; }
          .landing-nav-menu-btn { display: inline-flex; min-width: 44px; min-height: 44px; }
          .landing-nav-cta { min-height: 44px; padding: 8px 14px; }
          .landing-nav-cta-full { display: none; }
          .landing-nav-cta-short { display: inline; }
          .landing-mobile-menu { padding-bottom: calc(16px + env(safe-area-inset-bottom, 0px)); }

          .landing-hero { padding: 36px 20px 56px; }
          .hero-pill-badge {
            justify-content: center;
            text-align: center;
            border-radius: 14px;
            padding: 8px 14px;
            margin-bottom: 22px;
          }
          .hero-logo-showcase { margin-bottom: 24px; }
          .hero-main-logo { max-width: min(260px, 100%); }
          .hero-headline { margin-bottom: 18px; }
          .hero-subhead { margin-bottom: 32px; }
          .hero-cta-box { width: 100%; max-width: 420px; margin-bottom: 40px; }
          .hero-primary-btn { width: 100%; padding: 16px 20px; font-size: 16px; min-height: 52px; }
          .hero-secondary-btn { width: 100%; min-height: 48px; }
          .hero-trust-row { flex-direction: column; gap: 8px; }
          .hero-trust-dot { display: none; }
          .hero-preference-grid { grid-template-columns: 1fr 1fr; }

          .landing-section { padding: 52px 18px; }
          .section-header-center { margin-bottom: 32px; }
          .features-panel { border-radius: 0; }
          .step-card { padding: 24px 18px; }
          .feature-box { padding: 22px 18px; }

          .market-cta-row { width: 100%; }
          .market-cta-btn { width: 100%; max-width: 360px; justify-content: center; min-height: 48px; }
          .market-cta-link { min-height: 44px; padding: 8px 12px; display: inline-flex; align-items: center; }
          .faq-question-btn { padding: 16px; min-height: 52px; }
          .faq-answer { padding: 0 16px 16px; }

          .banner-cta-container { padding: 52px 20px; }
          .banner-btn-row { flex-direction: column; width: 100%; max-width: 360px; }
          .banner-btn { width: 100%; justify-content: center; min-height: 48px; }

          .landing-footer { padding-top: 40px; padding-bottom: calc(36px + env(safe-area-inset-bottom, 0px)); }
          .footer-top-row { flex-direction: column; }
          .footer-links-row { gap: 8px 24px; }
          .footer-link-item, .footer-action-btn { min-height: 40px; display: inline-flex; align-items: center; padding: 4px 0; }
          .footer-legal-link { min-height: 40px; display: inline-flex; align-items: center; padding: 4px 2px; }
          .footer-disclaimer-card { flex-direction: column; align-items: flex-start; gap: 10px; }
        }

        @media (max-width: 520px) {
          .hero-preference-grid { grid-template-columns: 1fr; }
        }

        @media (max-width: 380px) {
          .landing-nav { gap: 8px; }
          .landing-nav-logo { height: 32px; }
          .landing-nav-title { font-size: 16px; }
          .landing-nav-cta svg { display: none; }
          .hero-primary-btn { font-size: 15px; padding: 15px 16px; gap: 8px; }
          .hero-btn-arrow { display: none; }
        }

        /* Hover lifts get "stuck" after a tap on touch screens. */
        @media (hover: none) {
          .pref-preview-card:hover, .feature-box:hover, .hero-primary-btn:hover,
          .landing-nav-cta:hover, .banner-btn:hover { transform: none; }
        }

        @media (prefers-reduced-motion: reduce) {
          .landing-root *, .landing-root *::before, .landing-root *::after { transition: none !important; }
        }
      `}</style>

      {/* Top Navbar */}
      <nav className="landing-nav">
        <button type="button" className="landing-nav-brand" onClick={() => scrollToY(0)} aria-label="Back to top">
          <img src="/studystack-mark.png" alt="" className="landing-nav-logo" />
          <span className="landing-nav-title">StudyStack</span>
        </button>

        <div className="landing-nav-links">
          <a href="#demo" className="landing-nav-link" onClick={handleNavClick('demo')}>Demo</a>
          <a href="#how-it-works" className="landing-nav-link" onClick={handleNavClick('how-it-works')}>How it works</a>
          <a href="#features" className="landing-nav-link" onClick={handleNavClick('features')}>Features</a>
          <a href="#friends" className="landing-nav-link" onClick={handleNavClick('friends')}>Friends</a>
          <a href="#faq" className="landing-nav-link" onClick={handleNavClick('faq')}>FAQ</a>
          <NavLink
            view="books"
            className="landing-nav-link landing-nav-link-btn"
            onNavigate={onNavigate}
          >
            Textbook Market
          </NavLink>
        </div>

        <div className="landing-nav-actions">
          <button className="landing-nav-cta" onClick={onLaunchGenerator}>
            <span className="landing-nav-cta-full">Open Generator</span>
            <span className="landing-nav-cta-short">Generate</span>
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
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              {menuOpen ? (<><line x1="6" y1="6" x2="18" y2="18" /><line x1="18" y1="6" x2="6" y2="18" /></>) : (<><line x1="4" y1="7" x2="20" y2="7" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="17" x2="20" y2="17" /></>)}
            </svg>
          </button>
        </div>
      </nav>

      {menuOpen && <div className="landing-menu-backdrop" onClick={() => setMenuOpen(false)} aria-hidden="true" />}
      {menuOpen && (
        <div className="landing-mobile-menu" id="landing-mobile-menu">
          <a href="#demo" onClick={handleNavClick('demo')}>Demo</a>
          <a href="#how-it-works" onClick={handleNavClick('how-it-works')}>How it works</a>
          <a href="#features" onClick={handleNavClick('features')}>Features</a>
          <a href="#friends" onClick={handleNavClick('friends')}>Friends</a>
          <a href="#faq" onClick={handleNavClick('faq')}>FAQ</a>
          <NavLink view="books" onNavigate={(v) => { setMenuOpen(false); onNavigate?.(v); }}>Textbook Market</NavLink>
        </div>
      )}

      {/* Hero Section */}
      <section className="landing-hero">
        <div className="hero-pill-badge">
          <IconZap size={14} />
          <span>Built for UP students · Your timetable stays in your browser</span>
        </div>

        <div className="hero-logo-showcase">
          <img
            src="/studystack-logo-cropped.png"
            decoding="async"
            fetchpriority="high"
            width="320"
            height="320"
            alt="StudyStack – UP timetable generator logo"
            className="hero-main-logo"
          />
        </div>

        <h1 className="hero-headline">
          UP Timetable Generator: <span style={{ whiteSpace: 'nowrap' }}>clash-free</span> schedules in seconds
        </h1>

        <p className="hero-subhead">
          Upload your official University of Pretoria (Tuks) module timetable PDF. StudyStack automatically tests lecture,
          practical, and tutorial combinations to find zero-clash schedules tailored to your lifestyle.
          Then pick up the textbooks for your modules from other UP students.
        </p>

        {/* Central Hero Call to Action Button */}
        <div className="hero-cta-box">
          <button
            className="hero-primary-btn"
            onClick={onLaunchGenerator}
          >
            <IconZap size={18} />
            <span>Generate Your Timetable</span>
            <svg className="hero-btn-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </button>

          <NavLink
            view="books"
            className="hero-secondary-btn"
            onNavigate={onNavigate}
          >
            <IconBook size={16} />
            <span>Browse UP Textbooks</span>
          </NavLink>

          <div className="hero-trust-row">
            <span className="hero-trust-item">
              <span className="hero-trust-check"><IconCheck /></span> Sign in with your UP student email
            </span>
            <span className="hero-trust-dot">•</span>
            <span className="hero-trust-item">
              <span className="hero-trust-check"><IconCheck /></span> Raw PDF parsed in your browser
            </span>
            <span className="hero-trust-dot">•</span>
            <span className="hero-trust-item">
              <span className="hero-trust-check"><IconCheck /></span> Instant UP_MOD_XLS parsing
            </span>
          </div>
        </div>

        {/* 4 Schedule Optimization Preferences Preview */}
        <div id="preferences" className="hero-preference-grid">
          <button type="button" className="pref-preview-card" onClick={() => openDemoFor('morning')}>
            <div className="pref-icon-header">
              <span className="pref-icon"><IconSunrise /></span>
              <h3 className="pref-title">Morning Schedule</h3>
            </div>
            <p className="pref-desc">Prioritizes earlier classes so you finish early and free up afternoons.</p>
            <span className="pref-link">See it in the demo →</span>
          </button>

          <button type="button" className="pref-preview-card" onClick={() => openDemoFor('afternoon')}>
            <div className="pref-icon-header">
              <span className="pref-icon"><IconSunset /></span>
              <h3 className="pref-title">Afternoon Schedule</h3>
            </div>
            <p className="pref-desc">Schedules classes later in the day for late risers and commuters.</p>
            <span className="pref-link">See it in the demo →</span>
          </button>

          <button type="button" className="pref-preview-card" onClick={() => openDemoFor('freeday')}>
            <div className="pref-icon-header">
              <span className="pref-icon"><IconCalendar /></span>
              <h3 className="pref-title">Free Day Maximizer</h3>
            </div>
            <p className="pref-desc">Concentrates sessions into fewer days to unlock entire weekdays with 0 classes.</p>
            <span className="pref-link">See it in the demo →</span>
          </button>

          <button type="button" className="pref-preview-card" onClick={() => openDemoFor('earlyfriday')}>
            <div className="pref-icon-header">
              <span className="pref-icon"><IconFastForward /></span>
              <h3 className="pref-title">Early Friday</h3>
            </div>
            <p className="pref-desc">Finishes your Friday schedule early so your weekend starts ahead of time.</p>
            <span className="pref-link">See it in the demo →</span>
          </button>
        </div>
      </section>

      {/* Live demo */}
      <section id="demo" className="landing-section" style={{ paddingTop: 40 }}>
        <div className="section-header-center">
          <span className="section-tag">Live Demo</span>
          <h2 className="section-title">See It Work</h2>
          <p className="section-desc">
            Pick a preference and flick through the options. Each one produces a genuinely different week, and every schedule is clash-free.
          </p>
        </div>
        <Suspense fallback={<div style={{ minHeight: 400 }} />}>
          <TimetableDemo
            onLaunchGenerator={onLaunchGenerator}
            preference={demoPref}
            onPreferenceChange={setDemoPref}
          />
        </Suspense>
      </section>

      {/* How it works Section */}
      <section id="how-it-works" className="landing-section">
        <div className="section-header-center">
          <span className="section-tag">Simple 3-Step Process</span>
          <h2 className="section-title">How StudyStack Works</h2>
          <p className="section-desc">
            Skip hours of cross-referencing conflicting PDF tables. Let our backtracking algorithm solve your schedule.
          </p>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <div className="step-num-pill">01</div>
            <h3 className="step-heading">Download your UP PDF</h3>
            <p className="step-text">
              Log into your UP student portal and export your official module timetable PDF (file name begins with <code>UP_MOD_XLS</code>).
            </p>
          </div>

          <div className="step-card">
            <div className="step-num-pill">02</div>
            <h3 className="step-heading">Pick Modules & Preference</h3>
            <p className="step-text">
              Pick your enrolled modules for Semester 1 or 2, and select your preferred schedule style (Morning, Afternoon, Free Day, Early Friday).
            </p>
          </div>

          <div className="step-card">
            <div className="step-num-pill">03</div>
            <h3 className="step-heading">Export Clash-Free Schedule</h3>
            <p className="step-text">
              View your clean interactive timetable grid, inspect room assignments, and export a high-resolution landscape PDF ready to print.
            </p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="landing-section features-panel">
        <div className="section-header-center">
          <span className="section-tag">Engineered for Students</span>
          <h2 className="section-title">Everything You Need to Ace Registration</h2>
          <p className="section-desc">
            Built specifically around the University of Pretoria's unique timetable format.
          </p>
        </div>

        <div className="features-grid">
          <div className="feature-box">
            <div className="feature-icon-wrapper"><IconUpload /></div>
            <h3 className="feature-title">100% Automated PDF Parsing</h3>
            <p className="feature-desc">
              No manual typing. Directly reads complex UP column layouts, merging multi-lab practicals and detecting period slots.
            </p>
          </div>

          <div className="feature-box">
            <div className="feature-icon-wrapper"><IconCpu /></div>
            <h3 className="feature-title">Constraint Satisfaction Solver</h3>
            <p className="feature-desc">
              Backtracking search tests hundreds of group arrangements across Lectures, Practicals, and Tutorials to ensure zero overlapping periods.
            </p>
          </div>

          <div className="feature-box">
            <div className="feature-icon-wrapper"><IconLock /></div>
            <h3 className="feature-title">Private by Design</h3>
            <p className="feature-desc">
              Your raw PDF is parsed directly in your browser and never uploaded. Saved schedules stay private to your account, and no advertising or analytics trackers are used.
            </p>
          </div>

          <div className="feature-box">
            <div className="feature-icon-wrapper"><IconShuffle /></div>
            <h3 className="feature-title">Custom Group Overrides</h3>
            <p className="feature-desc">
              Want a specific practical group with friends? Lock individual group codes for any activity and see updated clashes live.
            </p>
          </div>

          <div className="feature-box">
            <div className="feature-icon-wrapper"><IconPrinter /></div>
            <h3 className="feature-title">Crisp PDF & CSV Export</h3>
            <p className="feature-desc">
              Download your schedule formatted specifically for A4 landscape printing, or export raw CSV data to import into spreadsheets.
            </p>
          </div>

          <div className="feature-box">
            <div className="feature-icon-wrapper"><IconSearch /></div>
            <h3 className="feature-title">Session & Venue Inspector</h3>
            <p className="feature-desc">
              Click any class block in the grid to view venue details, campus locations, activity designations, and period numbers.
            </p>
          </div>
        </div>
      </section>

      {/* Friends & Free Time Section */}
      <section id="friends" className="landing-section">
        <div className="section-header-center">
          <span className="section-tag">Friends & Free Time</span>
          <h2 className="section-title">Compare Timetables & Sit Together in Class</h2>
          <p className="section-desc">
            Share your timetable with friends with a single link. StudyStack calculates when you're all free,
            finds shared lectures, and spots group swap opportunities.
          </p>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <div className="feature-icon-wrapper" style={{ marginBottom: 0 }}><IconZap size={20} /></div>
            <h3 className="step-heading">Instant Best Times Matching</h3>
            <p className="step-text">
              See automatically ranked free windows across the week. Filter by 30-minute, 1-hour, or 2-hour gaps so you can coordinate campus lunches and study sessions effortlessly.
            </p>
          </div>

          <div className="step-card">
            <div className="feature-icon-wrapper" style={{ marginBottom: 0 }}><IconCalendar size={20} /></div>
            <h3 className="step-heading">Interactive 5-Day Heatmap</h3>
            <p className="step-text">
              View a visual weekly heat track comparing everyone's busy blocks. Tap any period to inspect who is free, who is busy, and what module they are in.
            </p>
          </div>

          <div className="step-card">
            <div className="feature-icon-wrapper" style={{ marginBottom: 0 }}><IconUsers size={20} /></div>
            <h3 className="step-heading">Shared Classes & Group Swaps</h3>
            <p className="step-text">
              Spot mutual lectures, practicals, and tutorials you share. If you're enrolled in different groups for the same module, StudyStack recommends which group to switch into so you can attend together.
            </p>
          </div>
        </div>

        <div className="market-cta-row" style={{ marginTop: 36 }}>
          <button type="button" className="market-cta-btn" onClick={onLaunchGenerator}>
            <IconUsers size={18} />
            <span>Try Friends Sharing in Generator</span>
          </button>
        </div>
      </section>

      {/* Textbook Marketplace Section */}
      <section id="textbooks" className="landing-section">
        <div className="section-header-center">
          <span className="section-tag">Textbook Marketplace</span>
          <h2 className="section-title">Buy and Sell Textbooks with Other UP Students</h2>
          <p className="section-desc">
            Got your timetable sorted? Find last semester's prescribed books second-hand, or sell the ones
            you no longer need.
          </p>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <div className="feature-icon-wrapper" style={{ marginBottom: 0 }}><IconSearch /></div>
            <h3 className="step-heading">Search by module code</h3>
            <p className="step-text">
              Type a module like <code>COS 132</code> and see who is selling the prescribed book, with its
              edition, condition and price. Browsing is open to everyone.
            </p>
          </div>

          <div className="step-card">
            <div className="feature-icon-wrapper" style={{ marginBottom: 0 }}><IconMail /></div>
            <h3 className="step-heading">Request the seller's contact</h3>
            <p className="step-text">
              Found a match? Send a short request with your name and how to reach you. The seller reviews it
              and approves or declines.
            </p>
          </div>

          <div className="step-card">
            <div className="feature-icon-wrapper" style={{ marginBottom: 0 }}><IconLock /></div>
            <h3 className="step-heading">Contact shared only once approved</h3>
            <p className="step-text">
              Sellers' email or WhatsApp stays hidden until they say yes, so you choose who gets your details.
              Then arrange a hand-over on campus.
            </p>
          </div>
        </div>

        <div className="market-cta-row">
          <NavLink view="books" onNavigate={onNavigate} className="market-cta-btn">
            <IconBook size={18} />
            <span>Browse Textbooks</span>
          </NavLink>
          <NavLink view="books" onNavigate={onNavigate} className="market-cta-link">
            Have a book to sell? List it in a minute →
          </NavLink>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="landing-section">
        <div className="section-header-center">
          <span className="section-tag">Frequently Asked Questions</span>
          <h2 className="section-title">Got Questions? We've Got Answers</h2>
          <p className="section-desc">
            Quick answers about using StudyStack for your UP timetable.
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
                  <svg className={`faq-chevron${isOpen ? ' is-open' : ''}`} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
      </section>

      {/* Call to action Banner */}
      <div className="banner-cta-container">
        <img src="/studystack-mark.png" alt="" className="banner-logo-mark" loading="lazy" decoding="async" />
        <h2 className="banner-headline">Ready to generate your conflict-free timetable?</h2>
        <p className="banner-subhead">
          Join UP students who build their class schedules in seconds, then find the textbooks to match.
        </p>
        <div className="banner-btn-row">
          <button className="banner-btn" onClick={onLaunchGenerator}>
            <IconZap size={18} />
            <span>Launch Timetable Generator</span>
          </button>
          <NavLink view="books" onNavigate={onNavigate} className="banner-btn banner-btn-outline">
            <IconBook size={18} />
            <span>Browse Textbooks</span>
          </NavLink>
        </div>
      </div>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-content">
          <div className="footer-top-row">
            <div className="footer-brand-block">
              <div className="footer-logo-row">
                <img src="/studystack-mark.png" alt="" className="footer-logo-img" loading="lazy" decoding="async" />
                <span className="footer-brand-title">StudyStack</span>
              </div>
              <p className="footer-brand-desc">
                Fast, private, clash-free timetable generator and student textbook marketplace for University of Pretoria (Tuks) students.
              </p>
            </div>

            <div className="footer-links-row">
              <a href="#demo" className="footer-link-item" onClick={handleNavClick('demo')}>Demo</a>
              <a href="#how-it-works" className="footer-link-item" onClick={handleNavClick('how-it-works')}>How it works</a>
              <a href="#features" className="footer-link-item" onClick={handleNavClick('features')}>Features</a>
              <a href="#friends" className="footer-link-item" onClick={handleNavClick('friends')}>Friends</a>
              <a href="#textbooks" className="footer-link-item" onClick={handleNavClick('textbooks')}>Textbooks</a>
              <a href="#faq" className="footer-link-item" onClick={handleNavClick('faq')}>FAQ</a>
              <NavLink view="books" onNavigate={onNavigate} className="footer-action-btn">
                Browse Textbooks →
              </NavLink>
              <button type="button" className="footer-action-btn" onClick={onLaunchGenerator}>
                Open Generator →
              </button>
            </div>
          </div>

          <div className="footer-legal-row">
            <NavLink view="terms" onNavigate={onNavigate} className="footer-legal-link">
              Terms of Service
            </NavLink>
            <span className="footer-legal-sep" aria-hidden="true">·</span>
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
