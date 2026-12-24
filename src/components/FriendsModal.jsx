// src/components/FriendsModal.jsx
// Sleek, mobile-first Friends & Free Together workspace:
// - Desktop: two-pane modal (left Friends/Share/QR rail + right live comparison canvas)
// - Mobile: thumb-friendly bottom sheet with bottom tab bar, swipeable friend chips, and large scannable QR code
// - Features: live "Next Free Gap" card, color-coded Week Grid with "Now" line, one-tap Copy/WhatsApp invites,
//   scannable SVG QR code, Paste button, saved friend group presets, and instant Undo on friend removal.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  addFriendByCode,
  extractCode,
  loadFriends,
  loadMyShare,
  removeFriendByCode,
  rotateMyShare,
  setShareEnabled,
  shareUrl,
  upsertMyShare,
} from '../lib/shareStore.js';
import {
  DAY_END,
  DAY_START,
  FULL_DAY_NAMES,
  WEEKDAYS,
  availabilityGrid,
  bestWindows,
  describeWindow,
  fmtDuration,
  fmtTime,
  moduleOverlap,
  parseSlot,
  sharedClasses,
  toBusyEvents,
  windowsText,
} from '../lib/freeTime.js';

const PENDING_KEY = 'studystack_pending_friend';
const NAME_KEY = 'studystack_share_name';
const GROUPS_KEY = 'studystack_friend_groups';

/* ------------------------------------------------------------------ */
/* Inline SVG Icons (crisp 1.75px stroke, zero emojis)                */
/* ------------------------------------------------------------------ */
const FIcon = {
  Users: (p) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  Clock: (p) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  Calendar: (p) => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  Grid: (p) => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
    </svg>
  ),
  Book: (p) => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  ),
  QrCode: (p) => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <path d="M14 14h3v3h-3z" />
      <path d="M20 14h1v1h-1z" />
      <path d="M14 20h1v1h-1z" />
      <path d="M17 17h4v4h-4z" />
    </svg>
  ),
  Copy: (p) => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  ),
  Check: (p) => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Close: (p) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  Trash: (p) => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  ),
  Share: (p) => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
    </svg>
  ),
  Message: (p) => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  ),
  Plus: (p) => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  Clipboard: (p) => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <rect x="8" y="2" width="8" height="4" rx="1" />
    </svg>
  ),
  Edit: (p) => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  Alert: (p) => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
  Refresh: (p) => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </svg>
  ),
};

/* ------------------------------------------------------------------ */
/* Utility helpers                                                    */
/* ------------------------------------------------------------------ */
function friendlyError(e) {
  const msg = String(e?.message || e || '');
  if (msg.includes('No shared timetable found')) {
    return 'No timetable matches that link or code. Double-check it or ask your friend to resume sharing.';
  }
  if (msg.includes('your own link')) return "That's your own code. Send it to a friend instead.";
  if (e?.code === 'PGRST202' || e?.code === '42P01' || /does not exist|schema cache/i.test(msg)) {
    return "Friend sharing isn't configured on the database yet.";
  }
  return msg || 'Something went wrong. Please try again.';
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
}

function formatCode(code = '') {
  const c = String(code).trim().toUpperCase();
  return c.length === 8 ? `${c.slice(0, 4)} ${c.slice(4)}` : c;
}

function whatsappUrl(text) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

function timeAgo(iso) {
  if (!iso) return '';
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  return `${d}d ago`;
}

function getAvatarColor(name = '') {
  const safeName = String(name || '');
  const colors = [
    { bg: '#e0f2fe', text: '#0369a1' },
    { bg: '#dcfce7', text: '#166534' },
    { bg: '#fef3c7', text: '#92400e' },
    { bg: '#f3e8ff', text: '#6b21a8' },
    { bg: '#ffe4e6', text: '#9f1239' },
    { bg: '#e0e7ff', text: '#3730a3' },
    { bg: '#ccfbf1', text: '#115e59' },
  ];
  let hash = 0;
  for (let i = 0; i < safeName.length; i++) hash = safeName.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}

function getNowCampus() {
  const now = new Date();
  const jsDay = now.getDay(); // 0=Sun, 1=Mon..5=Fri, 6=Sat
  const day = jsDay >= 1 && jsDay <= 5 ? WEEKDAYS[jsDay - 1] : null;
  const minutes = now.getHours() * 60 + now.getMinutes();
  return { day, dayIndex: day ? jsDay - 1 : -1, minutes };
}

function findNextGap(windows, nowCampus) {
  if (!windows || windows.length === 0) return null;
  const { dayIndex, minutes } = nowCampus;

  // Prefer gaps where everyone is free if available, else best available list
  const pool = windows.some((w) => w.free === w._total)
    ? windows.filter((w) => w.free === w._total)
    : windows;

  // During a weekday, check if a gap is happening right now or upcoming this week
  if (dayIndex >= 0) {
    const active = pool.find((w) => WEEKDAYS.indexOf(w.day) === dayIndex && w.start <= minutes && w.end > minutes);
    if (active) return { ...active, relation: 'now', remaining: active.end - minutes };

    const upcoming = pool
      .filter((w) => {
        const wi = WEEKDAYS.indexOf(w.day);
        return wi > dayIndex || (wi === dayIndex && w.start > minutes);
      })
      .sort((a, b) => WEEKDAYS.indexOf(a.day) - WEEKDAYS.indexOf(b.day) || a.start - b.start)[0];
    if (upcoming) {
      const diffDays = WEEKDAYS.indexOf(upcoming.day) - dayIndex;
      const relation = diffDays === 0 ? 'today' : diffDays === 1 ? 'tomorrow' : 'this week';
      return { ...upcoming, relation, remaining: upcoming.minutes };
    }
  }

  // Weekend or past Friday classes: pick the longest window in the coming week
  const best = pool.slice().sort((a, b) => b.minutes - a.minutes || WEEKDAYS.indexOf(a.day) - WEEKDAYS.indexOf(b.day))[0];
  return best ? { ...best, relation: 'next week', remaining: best.minutes } : null;
}

function loadSavedGroups() {
  try {
    const raw = localStorage.getItem(GROUPS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((g) => g && g.name && Array.isArray(g.codes)) : [];
  } catch {
    return [];
  }
}

function saveGroupsToStorage(groups) {
  try {
    localStorage.setItem(GROUPS_KEY, JSON.stringify(groups.slice(0, 8)));
  } catch { /* ignore */ }
}

/* ------------------------------------------------------------------ */
/* State + syncing hook                                               */
/* ------------------------------------------------------------------ */
export function useFriendsShare({ userKey, events, semester, ready }) {
  const [open, setOpen] = useState(false);
  const [mine, setMine] = useState(null); // { code, name, semester, enabled } | null
  const [friends, setFriends] = useState([]);
  const [selected, setSelected] = useState([]); // friend codes included in comparison
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null); // { code, name, friend }

  const myBusy = useMemo(() => toBusyEvents(events), [events]);
  const mineRef = useRef(null);
  mineRef.current = mine;
  const lastSyncRef = useRef('');
  const deleteTimerRef = useRef(null);
  const pendingDeleteRef = useRef(null);
  pendingDeleteRef.current = pendingDelete;

  const commitDelete = useCallback(async (item) => {
    if (!item) return;
    try {
      await removeFriendByCode(item.code);
    } catch (e) {
      setFriends((prev) => (prev.some((x) => x.code === item.code) ? prev : [...prev, item.friend]));
      setError(friendlyError(e));
    }
  }, []);

  const flushPendingDelete = useCallback(() => {
    if (deleteTimerRef.current) {
      clearTimeout(deleteTimerRef.current);
      deleteTimerRef.current = null;
    }
    const current = pendingDeleteRef.current;
    if (current) {
      setPendingDelete(null);
      pendingDeleteRef.current = null;
      commitDelete(current);
    }
  }, [commitDelete]);

  // Flush any queued removal on unmount
  useEffect(() => () => flushPendingDelete(), [flushPendingDelete]);

  // Handle ?friend=CODE in URL query
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      const rawCode = url.searchParams.get('friend');
      if (rawCode) {
        const cleanCode = extractCode(rawCode);
        if (cleanCode) localStorage.setItem(PENDING_KEY, cleanCode);
        url.searchParams.delete('friend');
        window.history.replaceState({}, '', url.pathname + url.search + url.hash);
      }
    } catch { /* ignore */ }
  }, []);

  const addFriend = useCallback(async (input) => {
    const code = extractCode(input);
    if (!code) {
      setError("That doesn't look like a valid StudyStack friend link or 8-letter code.");
      return false;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const f = await addFriendByCode(code);
      setFriends((prev) => [...prev.filter((x) => x.code !== f.code), f]);
      setSelected((prev) => (prev.includes(f.code) ? prev : [...prev, f.code]));
      setNotice(
        mineRef.current?.enabled
          ? `Added ${f.name} to your friends.`
          : `Added ${f.name}. Create your link to share your free time back.`
      );
      return true;
    } catch (e) {
      setError(friendlyError(e));
      return false;
    } finally {
      setBusy(false);
    }
  }, []);

  // Load user share + friends on login
  useEffect(() => {
    if (!userKey) {
      setMine(null);
      setFriends([]);
      setSelected([]);
      return undefined;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const [m, f] = await Promise.all([loadMyShare(), loadFriends()]);
        if (cancelled) return;
        setMine(m);
        setFriends(f);
        setSelected(f.map((x) => x.code));
      } catch (e) {
        if (!cancelled) console.error('Could not load sharing data:', e);
      }
      let pending = null;
      try { pending = localStorage.getItem(PENDING_KEY); } catch { /* ignore */ }
      if (pending && !cancelled) {
        try { localStorage.removeItem(PENDING_KEY); } catch { /* ignore */ }
        await addFriend(pending);
        if (!cancelled) setOpen(true);
      }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [userKey, addFriend]);

  // Keep shared timetable synced
  useEffect(() => {
    if (!mine?.enabled || !ready || !semester || myBusy.length === 0) return undefined;
    const payload = JSON.stringify([semester, mine.name, myBusy]);
    if (payload === lastSyncRef.current) return undefined;
    const t = setTimeout(async () => {
      try {
        await upsertMyShare(mineRef.current, { name: mine.name, semester, events: myBusy, enabled: true });
        lastSyncRef.current = payload;
      } catch (e) {
        console.error('Could not update shared timetable:', e);
      }
    }, 2000);
    return () => clearTimeout(t);
  }, [mine, ready, semester, myBusy]);

  const refresh = useCallback(async () => {
    try {
      const list = await loadFriends();
      const hiddenCode = pendingDeleteRef.current?.code;
      setFriends(hiddenCode ? list.filter((x) => x.code !== hiddenCode) : list);
    } catch (e) {
      setError(friendlyError(e));
    }
  }, []);

  useEffect(() => {
    if (open && userKey) refresh();
  }, [open, userKey, refresh]);

  const enableSharing = async (name) => {
    const clean = String(name || '').trim().slice(0, 30);
    if (!clean) {
      setError('Enter your name so friends know whose timetable this is.');
      return false;
    }
    if (myBusy.length === 0 || !semester) {
      setError('Upload and generate your timetable first before creating a share link.');
      return false;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const row = await upsertMyShare(mineRef.current, { name: clean, semester, events: myBusy, enabled: true });
      try { localStorage.setItem(NAME_KEY, clean); } catch { /* ignore */ }
      lastSyncRef.current = JSON.stringify([semester, clean, myBusy]);
      setMine(row);
      setNotice(mineRef.current ? 'Display name updated.' : 'Share link ready. Copy it or let friends scan your QR code.');
      return true;
    } catch (e) {
      setError(friendlyError(e));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const setSharing = async (enabled) => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await setShareEnabled(enabled);
      lastSyncRef.current = '';
      setMine((m) => (m ? { ...m, enabled } : m));
      setNotice(enabled ? 'Sharing resumed.' : 'Sharing paused. Friends cannot view your timetable.');
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  const rotateLink = async () => {
    if (!mineRef.current?.code) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const row = await rotateMyShare(mineRef.current);
      setMine(row);
      setNotice('New link and QR code created. Your old link no longer works.');
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  const removeFriend = (code) => {
    const target = friends.find((f) => f.code === code);
    if (!target) return;
    setError('');
    setNotice('');
    // Commit any previous queued delete first so nothing is skipped
    flushPendingDelete();
    const item = { code: target.code, name: target.name, friend: target };
    setFriends((prev) => prev.filter((f) => f.code !== code));
    setSelected((prev) => prev.filter((c) => c !== code));
    setPendingDelete(item);
    deleteTimerRef.current = setTimeout(() => {
      deleteTimerRef.current = null;
      setPendingDelete(null);
      pendingDeleteRef.current = null;
      commitDelete(item);
    }, 5500);
  };

  const undoRemoveFriend = () => {
    if (deleteTimerRef.current) {
      clearTimeout(deleteTimerRef.current);
      deleteTimerRef.current = null;
    }
    const item = pendingDeleteRef.current;
    if (!item) return;
    setPendingDelete(null);
    pendingDeleteRef.current = null;
    setFriends((prev) => (prev.some((x) => x.code === item.code) ? prev : [...prev, item.friend]));
    setSelected((prev) => (prev.includes(item.code) ? prev : [...prev, item.code]));
  };

  const toggleSelected = (code) =>
    setSelected((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]));

  const selectAll = () => setSelected(friends.filter((f) => f.enabled && f.semester === semester).map((f) => f.code));
  const clearSelection = () => setSelected([]);
  const setSelection = (codes) => setSelected(codes);

  return {
    open,
    openModal: () => { setError(''); setNotice(''); setOpen(true); },
    closeModal: () => { flushPendingDelete(); setOpen(false); },
    mine, friends, selected, loading, busy, error, notice,
    myBusy, semester,
    hasTimetable: myBusy.length > 0 && !!semester,
    enableSharing,
    stopSharing: () => setSharing(false),
    resumeSharing: () => setSharing(true),
    rotateLink,
    addFriend, removeFriend, undoRemoveFriend, pendingDelete,
    toggleSelected, selectAll, clearSelection, setSelection, refresh,
  };
}

/* ------------------------------------------------------------------ */
/* UI Constants & Format Helpers                                      */
/* ------------------------------------------------------------------ */
const MIN_OPTIONS = [
  { label: '30m', value: 30 },
  { label: '1h', value: 60 },
  { label: '2h', value: 120 },
];

const VIEWS = [
  { id: 'best', label: 'Best Times', icon: 'Clock' },
  { id: 'heat', label: 'Week Grid', icon: 'Grid' },
  { id: 'class', label: 'Same Classes', icon: 'Book' },
];

const PX_PER_MIN = 0.78;
const GRID_H = Math.round((DAY_END - DAY_START) * PX_PER_MIN);
const SHOW_FIRST = 10;
const lower = (t) => (t ? String(t).toLowerCase() : '');

function joinNames(list) {
  if (list.length <= 1) return list[0] || '';
  return `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`;
}

function slotLabel(slot) {
  const { d, s, e } = parseSlot(slot);
  return `${d} ${fmtTime(s)}–${fmtTime(e)}`;
}

function busyText(busy) {
  return busy
    .map((b) => `${b.who} (${b.module}${b.activity ? ` ${lower(b.activity)}` : ''})`)
    .join(', ');
}

function uniqueNames(names) {
  const seen = new Map();
  return names.map((n) => {
    const count = (seen.get(n) || 0) + 1;
    seen.set(n, count);
    return count === 1 ? n : `${n} (${count})`;
  });
}

function formatInvite(w) {
  const when = w.wholeDay ? `${FULL_DAY_NAMES[w.day]} (all day)` : `${FULL_DAY_NAMES[w.day]} ${fmtTime(w.start)}–${fmtTime(w.end)} (${fmtDuration(w.minutes)})`;
  return `Hey, we're free ${when} — want to meet up on campus?`;
}

/* ------------------------------------------------------------------ */
/* Share & QR Card (Left Rail on desktop / Friends tab on mobile)     */
/* ------------------------------------------------------------------ */
function ShareCard({
  mine, link, semester, hasTimetable, busy,
  nameInput, setNameInput, isEditingName, setIsEditingName,
  showQr, setShowQr, confirmRotate, setConfirmRotate,
  copied, onCopyLink, onCopyCode, onNativeShare,
  enableSharing, stopSharing, resumeSharing, rotateLink,
}) {
  const waShareHref = link
    ? whatsappUrl(`Add my timetable on StudyStack so we can see when we're free (${semester}):\n${link}`)
    : '';

  return (
    <section className="fs2-card fs2-share-card" aria-label="Your share link">
      <div className="fs2-card-head">
        <h3 className="fs2-card-title">Your Share Link</h3>
        {mine && (
          <span className={`fs2-state-text ${mine.enabled ? 'is-active' : 'is-paused'}`}>
            {mine.enabled ? 'Active' : 'Paused'}
          </span>
        )}
      </div>

      {!mine ? (
        <div className="fs2-create-form">
          <p className="fs2-muted">Get a link, 8-letter code, and QR code friends can scan.</p>
          <div className="fs2-input-row">
            <input
              className="fs2-input"
              placeholder="Your first name"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              maxLength={30}
              onKeyDown={(e) => { if (e.key === 'Enter' && nameInput.trim() && hasTimetable) enableSharing(nameInput); }}
            />
            <button
              type="button"
              className="fs2-btn fs2-btn-primary"
              onClick={() => enableSharing(nameInput)}
              disabled={busy || !hasTimetable || !nameInput.trim()}
            >
              {busy ? 'Creating…' : 'Create'}
            </button>
          </div>
          {!hasTimetable && (
            <p className="fs2-inline-note">Upload and generate a timetable first to share it.</p>
          )}
        </div>
      ) : mine.enabled ? (
        <div className="fs2-share-active">
          <div className="fs2-code-row">
            <div>
              <div className="fs2-code-label">Share code</div>
              <div className="fs2-code-value">{formatCode(mine.code)}</div>
            </div>
            <button
              type="button"
              className={`fs2-btn fs2-btn-qr ${showQr ? 'is-open' : ''}`}
              onClick={() => setShowQr((v) => !v)}
              aria-expanded={showQr}
            >
              <FIcon.QrCode />
              <span>{showQr ? 'Hide QR' : 'QR'}</span>
            </button>
          </div>

          {showQr && (
            <div className="fs2-qr-panel">
              <div className="fs2-qr-frame">
                <QRCodeSVG
                  value={link}
                  size={172}
                  level="M"
                  fgColor="#0d3460"
                  bgColor="#ffffff"
                  marginSize={1}
                />
              </div>
              <p className="fs2-qr-caption">
                Ask a friend to scan with their phone camera to add <strong>{mine.name}</strong>.
              </p>
            </div>
          )}

          <div className="fs2-share-actions">
            <button type="button" className="fs2-btn fs2-btn-primary" onClick={onCopyLink}>
              {copied === 'link' ? <FIcon.Check /> : <FIcon.Copy />}
              <span>{copied === 'link' ? 'Copied' : 'Copy link'}</span>
            </button>
            <button type="button" className="fs2-btn fs2-btn-subtle" onClick={onCopyCode}>
              {copied === 'code' ? <FIcon.Check /> : <FIcon.Copy />}
              <span>{copied === 'code' ? 'Copied' : 'Code'}</span>
            </button>
            <a
              className="fs2-btn fs2-btn-whatsapp"
              href={waShareHref}
              target="_blank"
              rel="noopener noreferrer"
              title="Share on WhatsApp"
            >
              <FIcon.Message />
              <span>WhatsApp</span>
            </a>
            {typeof navigator !== 'undefined' && navigator.share && (
              <button type="button" className="fs2-btn fs2-btn-subtle fs2-btn-icon-only" onClick={onNativeShare} aria-label="More share options" title="More share options">
                <FIcon.Share />
              </button>
            )}
          </div>

          <div className="fs2-share-footer">
            {isEditingName ? (
              <div className="fs2-name-edit-row">
                <input
                  className="fs2-input fs2-input-compact"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  maxLength={30}
                  autoFocus
                  onKeyDown={async (e) => {
                    if (e.key === 'Enter' && nameInput.trim()) {
                      if (await enableSharing(nameInput)) setIsEditingName(false);
                    } else if (e.key === 'Escape') {
                      setIsEditingName(false);
                    }
                  }}
                />
                <button
                  type="button"
                  className="fs2-link-btn"
                  onClick={async () => { if (await enableSharing(nameInput)) setIsEditingName(false); }}
                  disabled={busy || !nameInput.trim()}
                >
                  Save
                </button>
                <button type="button" className="fs2-link-btn is-muted" onClick={() => setIsEditingName(false)}>
                  Cancel
                </button>
              </div>
            ) : (
              <div className="fs2-share-meta">
                <button type="button" className="fs2-link-btn is-dark" onClick={() => setIsEditingName(true)} title="Change display name">
                  <span>{mine.name}</span>
                  <FIcon.Edit />
                </button>
                <span className="fs2-sep" aria-hidden="true">·</span>
                <span>{mine.semester || semester}</span>
              </div>
            )}

            <div className="fs2-share-controls">
              <button type="button" className="fs2-link-btn is-muted" onClick={stopSharing} disabled={busy}>
                Pause
              </button>
              <span className="fs2-sep" aria-hidden="true">·</span>
              {confirmRotate ? (
                <>
                  <button
                    type="button"
                    className="fs2-link-btn is-danger"
                    onClick={() => { setConfirmRotate(false); rotateLink(); }}
                    disabled={busy}
                  >
                    Replace link
                  </button>
                  <button type="button" className="fs2-link-btn is-muted" onClick={() => setConfirmRotate(false)}>
                    Cancel
                  </button>
                </>
              ) : (
                <button type="button" className="fs2-link-btn is-danger" onClick={() => setConfirmRotate(true)} disabled={busy}>
                  <FIcon.Refresh />
                  <span>New link</span>
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="fs2-paused-box">
          <p className="fs2-muted">Sharing is paused. Friends cannot see your classes until you resume.</p>
          <button type="button" className="fs2-btn fs2-btn-primary" onClick={resumeSharing} disabled={busy}>
            Resume sharing
          </button>
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Add Friend + Presets + Friend List Rail                            */
/* ------------------------------------------------------------------ */
function FriendsRail({
  friends, selected, semester, loading, busy,
  linkInput, setLinkInput, onAdd, onPasteAdd,
  comparable, toggleSelected, selectAll, clearSelection, setSelection, removeFriend,
  groups, onSaveGroup, onDeleteGroup,
}) {
  const [groupDraft, setGroupDraft] = useState('');
  const [savingGroup, setSavingGroup] = useState(false);

  const validSelectedCount = friends.filter((f) => selected.includes(f.code) && comparable(f)).length;
  const eligibleCount = friends.filter((f) => comparable(f)).length;

  return (
    <div className="fs2-rail-stack">
      <section className="fs2-card" aria-label="Add a friend">
        <div className="fs2-card-head">
          <h3 className="fs2-card-title">Add a friend</h3>
        </div>
        <form className="fs2-add-form" onSubmit={onAdd}>
          <input
            className="fs2-input"
            placeholder="Paste link or 8-letter code"
            value={linkInput}
            onChange={(e) => setLinkInput(e.target.value)}
            aria-label="Friend share link or code"
          />
          <button
            type="button"
            className="fs2-btn fs2-btn-subtle fs2-btn-icon-only"
            onClick={onPasteAdd}
            disabled={busy}
            title="Paste from clipboard"
            aria-label="Paste from clipboard"
          >
            <FIcon.Clipboard />
          </button>
          <button
            type="submit"
            className="fs2-btn fs2-btn-primary"
            disabled={busy || !linkInput.trim()}
          >
            {busy ? '…' : 'Add'}
          </button>
        </form>
      </section>

      <section className="fs2-friends-list-section" aria-label="Your friends">
        <div className="fs2-list-header">
          <div className="fs2-list-title">
            <span>Friends</span>
            <span className="fs2-list-count">{friends.length}</span>
          </div>
          {eligibleCount > 0 && (
            <div className="fs2-list-quick-actions">
              <button
                type="button"
                className="fs2-link-btn"
                onClick={validSelectedCount === eligibleCount ? clearSelection : selectAll}
              >
                {validSelectedCount === eligibleCount ? 'Clear all' : 'Select all'}
              </button>
              {validSelectedCount >= 1 && !savingGroup && (
                <>
                  <span className="fs2-sep" aria-hidden="true">·</span>
                  <button type="button" className="fs2-link-btn is-muted" onClick={() => setSavingGroup(true)}>
                    Save group
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {savingGroup && (
          <form
            className="fs2-save-group-row"
            onSubmit={(e) => {
              e.preventDefault();
              if (groupDraft.trim()) {
                onSaveGroup(groupDraft.trim());
                setGroupDraft('');
                setSavingGroup(false);
              }
            }}
          >
            <input
              className="fs2-input fs2-input-compact"
              placeholder="e.g. Lunch crew"
              value={groupDraft}
              onChange={(e) => setGroupDraft(e.target.value)}
              maxLength={24}
              autoFocus
            />
            <button type="submit" className="fs2-link-btn" disabled={!groupDraft.trim()}>Save</button>
            <button type="button" className="fs2-link-btn is-muted" onClick={() => { setSavingGroup(false); setGroupDraft(''); }}>Cancel</button>
          </form>
        )}

        {groups.length > 0 && (
          <div className="fs2-group-row" aria-label="Saved groups">
            {groups.map((g) => (
              <div key={g.name} className="fs2-group-item">
                <button
                  type="button"
                  className="fs2-group-btn"
                  onClick={() => setSelection(g.codes.filter((c) => friends.some((f) => f.code === c && comparable(f))))}
                >
                  {g.name}
                </button>
                <button
                  type="button"
                  className="fs2-group-del"
                  onClick={() => onDeleteGroup(g.name)}
                  aria-label={`Delete group ${g.name}`}
                >
                  <FIcon.Close width="12" height="12" />
                </button>
              </div>
            ))}
          </div>
        )}

        {loading && friends.length === 0 ? (
          <div className="fs2-rail-empty">Loading friends…</div>
        ) : friends.length === 0 ? (
          <div className="fs2-rail-empty">
            <FIcon.Users width="22" height="22" />
            <p>Share your link or QR code above, or paste a friend's code to compare schedules.</p>
          </div>
        ) : (
          <div className="fs2-friend-items">
            {friends.map((f) => {
              const ok = comparable(f);
              const isSelected = selected.includes(f.code) && ok;
              const avatar = getAvatarColor(f.name);
              const meta = !f.enabled
                ? 'Sharing paused'
                : f.semester !== semester
                ? `${f.semester || 'Other'} timetable`
                : `Synced ${timeAgo(f.updatedAt)}`;

              return (
                <div key={f.code} className={`fs2-friend-row ${isSelected ? 'is-selected' : ''} ${!ok ? 'is-disabled' : ''}`}>
                  <button
                    type="button"
                    className="fs2-friend-main"
                    onClick={() => ok && toggleSelected(f.code)}
                    disabled={!ok}
                    aria-pressed={isSelected}
                  >
                    <span className="fs2-avatar" style={{ backgroundColor: avatar.bg, color: avatar.text }}>
                      {(f.name || '?').trim().charAt(0).toUpperCase() || '?'}
                    </span>
                    <span className="fs2-friend-text">
                      <span className="fs2-friend-name">{f.name}</span>
                      <span className="fs2-friend-meta">{meta}</span>
                    </span>
                    <span className={`fs2-check ${isSelected ? 'is-on' : ''}`} aria-hidden="true">
                      {isSelected && <FIcon.Check width="12" height="12" />}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="fs2-remove-btn"
                    onClick={() => removeFriend(f.code)}
                    aria-label={`Remove ${f.name}`}
                    title={`Remove ${f.name}`}
                  >
                    <FIcon.Trash />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Comparison Views                                                   */
/* ------------------------------------------------------------------ */
function BestTimesView({ windows, total, showAll, onShowAll, copiedSlot, onCopySlot }) {
  if (windows.length === 0) {
    return (
      <div className="fs2-empty-canvas">
        <FIcon.Clock width="26" height="26" />
        <h4>No free gaps match these filters</h4>
        <p>Try a shorter minimum gap, switch the day filter to All, or adjust how many friends need to be free.</p>
      </div>
    );
  }

  const list = showAll ? windows : windows.slice(0, SHOW_FIRST);

  return (
    <div className="fs2-windows">
      {list.map((w, idx) => {
        const isFull = w.free === total;
        const slotKey = `${w.day}-${w.start}-${w.end}`;
        const inviteText = formatInvite(w);
        return (
          <div key={`${slotKey}-${idx}`} className={`fs2-window-row ${isFull ? 'is-full' : ''}`}>
            <div className="fs2-window-daycol">
              <span className="fs2-window-day">{w.day}</span>
              <span className="fs2-window-dur">{fmtDuration(w.minutes)}</span>
            </div>
            <div className="fs2-window-body">
              <div className="fs2-window-top">
                <span className="fs2-window-time">
                  {w.wholeDay ? 'All day free' : `${fmtTime(w.start)} – ${fmtTime(w.end)}`}
                </span>
                <span className={`fs2-window-status ${isFull ? 'is-full' : ''}`}>
                  {isFull ? 'Everyone free' : `${w.free} of ${total} free`}
                </span>
              </div>
              <div className="fs2-window-reason">
                {isFull ? describeWindow(w) : `Busy: ${busyText(w.busy)}`}
              </div>
            </div>
            <div className="fs2-window-actions">
              <button
                type="button"
                className="fs2-mini-action"
                onClick={() => onCopySlot(slotKey, inviteText)}
                title="Copy invite message"
                aria-label={`Copy invite for ${w.day} ${fmtTime(w.start)}`}
              >
                {copiedSlot === slotKey ? <FIcon.Check /> : <FIcon.Copy />}
              </button>
              <a
                className="fs2-mini-action is-wa"
                href={whatsappUrl(inviteText)}
                target="_blank"
                rel="noopener noreferrer"
                title="Send on WhatsApp"
                aria-label={`Send ${w.day} ${fmtTime(w.start)} invite on WhatsApp`}
              >
                <FIcon.Message />
              </a>
            </div>
          </div>
        );
      })}

      {!showAll && windows.length > SHOW_FIRST && (
        <button type="button" className="fs2-show-more" onClick={onShowAll}>
          Show all {windows.length} free gaps
        </button>
      )}
    </div>
  );
}

function WeekGridView({ grid, shared, picked, onPick, nowCampus, onCopySlot, copiedSlot }) {
  const hours = [];
  for (let t = DAY_START; t < DAY_END; t += 60) hours.push(t);
  const top = (m) => (m - DAY_START) * PX_PER_MIN;

  const pickedSeg = picked ? grid.days[picked.day]?.segments.find((sg) => sg.start === picked.start) : null;
  const showNowLine = nowCampus.day && nowCampus.minutes >= DAY_START && nowCampus.minutes <= DAY_END;

  return (
    <div className="fs2-heat-wrap">
      <div className="fs2-heat-scroll">
        <div className="fs2-heat">
          <div className="fs2-heat-axis" style={{ height: GRID_H }} aria-hidden="true">
            {hours.map((t) => (
              <span key={t} style={{ top: top(t) }}>{fmtTime(t)}</span>
            ))}
          </div>
          {WEEKDAYS.map((day) => {
            const isToday = nowCampus.day === day;
            return (
              <div key={day} className={`fs2-heat-col ${isToday ? 'is-today' : ''}`}>
                <div className="fs2-heat-dayhead">
                  <span>{day}</span>
                </div>
                <div className="fs2-heat-track" style={{ height: GRID_H }}>
                  {hours.map((t) => (
                    <div key={t} className="fs2-hour-line" style={{ top: top(t) }} aria-hidden="true" />
                  ))}

                  {grid.days[day]?.segments.map((seg) => {
                    const ratio = seg.free / grid.total;
                    const tier = ratio === 1 ? 'all' : ratio >= 0.5 ? 'most' : seg.free > 0 ? 'some' : 'busy';
                    const isPicked = picked && picked.day === day && picked.start === seg.start;
                    const h = (seg.end - seg.start) * PX_PER_MIN;
                    return (
                      <button
                        key={seg.start}
                        type="button"
                        className={`fs2-seg tier-${tier} ${isPicked ? 'is-picked' : ''}`}
                        style={{ top: top(seg.start), height: h }}
                        onClick={() => onPick({ day, start: seg.start, end: seg.end })}
                        aria-label={`${FULL_DAY_NAMES[day]} ${fmtTime(seg.start)} to ${fmtTime(seg.end)}: ${seg.free} of ${grid.total} free`}
                      >
                        {tier === 'all' && h >= 28 ? 'All free' : tier === 'most' && h >= 28 ? `${seg.free}/${grid.total}` : ''}
                      </button>
                    );
                  })}

                  {shared
                    .filter((c) => c.d === day)
                    .map((c) => (
                      <div
                        key={`${c.s}-${c.m}-${c.g}`}
                        className="fs2-shared-chip"
                        style={{ top: top(c.s) + 2, height: Math.max(16, (c.e - c.s) * PX_PER_MIN - 4) }}
                        title={`Shared class: ${c.m} (${joinNames(c.who)})`}
                      >
                        {c.m}
                      </div>
                    ))}

                  {showNowLine && isToday && (
                    <div className="fs2-now-line" style={{ top: top(nowCampus.minutes) }} aria-hidden="true" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="fs2-legend" aria-hidden="true">
        <span className="fs2-leg"><i className="sw-all" />All free</span>
        <span className="fs2-leg"><i className="sw-most" />Most free</span>
        <span className="fs2-leg"><i className="sw-busy" />Mostly busy</span>
        <span className="fs2-leg"><i className="sw-class" />Shared class</span>
      </div>

      <div className="fs2-inspector" aria-live="polite">
        {pickedSeg ? (
          <div className="fs2-inspector-content">
            <div className="fs2-inspector-main">
              <div className="fs2-inspector-title">
                <strong>{FULL_DAY_NAMES[picked.day]}</strong>
                <span className="fs2-sep" aria-hidden="true">·</span>
                <span className="fs2-mono">{fmtTime(pickedSeg.start)} – {fmtTime(pickedSeg.end)}</span>
                <span className="fs2-sep" aria-hidden="true">·</span>
                <span className={pickedSeg.free === grid.total ? 'fs2-txt-green' : 'fs2-txt-muted'}>
                  {pickedSeg.free === grid.total ? 'Everyone free' : `${pickedSeg.free} of ${grid.total} free`}
                </span>
              </div>
              <div className="fs2-inspector-detail">
                {pickedSeg.freeNames.length > 0 && (
                  <span><strong>Free:</strong> {joinNames(pickedSeg.freeNames)}</span>
                )}
                {pickedSeg.busy.length > 0 && (
                  <span>
                    {pickedSeg.freeNames.length > 0 ? ' · ' : ''}
                    <strong>Busy:</strong> {busyText(pickedSeg.busy)}
                  </span>
                )}
              </div>
            </div>
            {pickedSeg.free >= 2 && (
              <button
                type="button"
                className="fs2-btn fs2-btn-subtle fs2-btn-sm"
                onClick={() => onCopySlot(
                  `${picked.day}-${pickedSeg.start}`,
                  formatInvite({ day: picked.day, start: pickedSeg.start, end: pickedSeg.end, minutes: pickedSeg.end - pickedSeg.start, wholeDay: false })
                )}
              >
                {copiedSlot === `${picked.day}-${pickedSeg.start}` ? <FIcon.Check /> : <FIcon.Copy />}
                <span>{copiedSlot === `${picked.day}-${pickedSeg.start}` ? 'Copied' : 'Invite'}</span>
              </button>
            )}
          </div>
        ) : (
          <span className="fs2-inspector-hint">Tap any block on the grid to inspect who is free and which classes overlap.</span>
        )}
      </div>
    </div>
  );
}

function SameClassView({ shared, overlap }) {
  const apart = overlap.filter((o) => !o.together);

  if (shared.length === 0 && apart.length === 0) {
    return (
      <div className="fs2-empty-canvas">
        <FIcon.Book width="26" height="26" />
        <h4>No shared modules yet</h4>
        <p>When you and your selected friends share a module, matching lectures and group-swap opportunities appear here.</p>
      </div>
    );
  }

  return (
    <div className="fs2-classes">
      {shared.length > 0 && (
        <div className="fs2-class-group">
          <h4 className="fs2-group-heading">In class together · {shared.length}</h4>
          <div className="fs2-class-list">
            {shared.map((c, i) => (
              <div key={`${c.d}-${c.s}-${c.m}-${i}`} className="fs2-class-row is-together">
                <div className="fs2-class-left">
                  <div className="fs2-class-title">
                    <span className="fs2-class-mod">{c.m}</span>
                    <span className="fs2-sep" aria-hidden="true">·</span>
                    <span className="fs2-class-act">{c.a || 'Lecture'}</span>
                    {c.g && (
                      <>
                        <span className="fs2-sep" aria-hidden="true">·</span>
                        <span className="fs2-class-grp">{c.g}</span>
                      </>
                    )}
                  </div>
                  <div className="fs2-class-sub">{joinNames(c.who)}</div>
                </div>
                <div className="fs2-class-when">
                  {c.d} {fmtTime(c.s)}–{fmtTime(c.e)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {apart.length > 0 && (
        <div className="fs2-class-group">
          <h4 className="fs2-group-heading">Same module, different groups · {apart.length}</h4>
          <p className="fs2-group-sub">Switch into the same group number in the generator sidebar to attend together.</p>
          <div className="fs2-class-list">
            {apart.map((o) => (
              <div key={`${o.m}-${o.a}`} className="fs2-class-row is-apart">
                <div className="fs2-class-title">
                  <span className="fs2-class-mod">{o.m}</span>
                  <span className="fs2-sep" aria-hidden="true">·</span>
                  <span className="fs2-class-act">{o.a || 'Lecture'}</span>
                </div>
                <div className="fs2-clusters">
                  {o.clusters.map((c, idx) => (
                    <div key={idx} className="fs2-cluster-line">
                      <strong>{joinNames(c.who)}</strong>
                      <span className="fs2-sep" aria-hidden="true">·</span>
                      <span className="fs2-mono">{c.g || 'Default'}</span>
                      <span className="fs2-sep" aria-hidden="true">·</span>
                      <span className="fs2-muted">{c.slots.map(slotLabel).join(', ')}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Main Modal Component                                               */
/* ------------------------------------------------------------------ */
export function FriendsModal({ share }) {
  const {
    open, closeModal, mine, friends, selected, loading, busy, error, notice,
    myBusy, semester, hasTimetable,
    enableSharing, stopSharing, resumeSharing, rotateLink,
    addFriend, removeFriend, undoRemoveFriend, pendingDelete,
    toggleSelected, selectAll, clearSelection, setSelection,
  } = share;

  const [mobileTab, setMobileTab] = useState('compare'); // 'compare' | 'friends'
  const [nameInput, setNameInput] = useState('');
  const [linkInput, setLinkInput] = useState('');
  const [minMinutes, setMinMinutes] = useState(60);
  const [dayFilter, setDayFilter] = useState('ALL');
  const [compareView, setCompareView] = useState('best'); // 'best' | 'heat' | 'class'
  const [needFree, setNeedFree] = useState(null);
  const [picked, setPicked] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [copied, setCopied] = useState('');
  const [isEditingName, setIsEditingName] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [confirmRotate, setConfirmRotate] = useState(false);
  const [groups, setGroups] = useState(() => loadSavedGroups());
  const wasOpenRef = useRef(false);

  const comparable = useCallback((f) => f.enabled && f.semester === semester, [semester]);

  // Smart default mobile tab when opening
  useEffect(() => {
    if (open && !wasOpenRef.current) {
      setConfirmRotate(false);
      const hasComparable = friends.some((f) => f.enabled && f.semester === semester);
      setMobileTab(hasTimetable && hasComparable ? 'compare' : 'friends');
    }
    wasOpenRef.current = open;
  }, [open, friends, semester, hasTimetable]);

  useEffect(() => {
    if (mine?.name) {
      setNameInput(mine.name);
    } else {
      try { setNameInput(localStorage.getItem(NAME_KEY) || ''); } catch { /* ignore */ }
    }
  }, [mine?.name]);

  // Escape closes modal
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') closeModal(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, closeModal]);

  const link = mine?.code ? shareUrl(mine.code) : '';

  const chosen = useMemo(
    () => friends.filter((f) => selected.includes(f.code) && comparable(f)),
    [friends, selected, comparable]
  );

  const people = useMemo(() => {
    if (!hasTimetable || chosen.length === 0) return null;
    const names = uniqueNames(['You', ...chosen.map((f) => f.name)]);
    return [
      { name: names[0], events: myBusy },
      ...chosen.map((f, i) => ({ name: names[i + 1], events: f.events || [] })),
    ];
  }, [hasTimetable, myBusy, chosen]);

  const total = people ? people.length : 0;
  const need = Math.min(needFree ?? total, total);

  const grid = useMemo(() => (people ? availabilityGrid(people) : null), [people]);
  const shared = useMemo(() => (people ? sharedClasses(people) : []), [people]);
  const overlap = useMemo(() => (people ? moduleOverlap(people) : []), [people]);
  const allWindows = useMemo(
    () => (grid ? bestWindows(grid, need, minMinutes).map((w) => ({ ...w, _total: total })) : []),
    [grid, need, minMinutes, total]
  );
  const windows = useMemo(
    () => (dayFilter === 'ALL' ? allWindows : allWindows.filter((w) => w.day === dayFilter)),
    [allWindows, dayFilter]
  );

  const totalMinutesShown = windows.reduce((sum, w) => sum + w.minutes, 0);
  const nowCampus = useMemo(() => getNowCampus(), [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const nextGap = useMemo(() => findNextGap(allWindows, nowCampus), [allWindows, nowCampus]);

  useEffect(() => { setPicked(null); }, [people]);
  useEffect(() => { setShowAll(false); }, [need, minMinutes, dayFilter, people]);

  const flashCopied = (key) => {
    setCopied(key);
    setTimeout(() => setCopied((cur) => (cur === key ? '' : cur)), 1800);
  };

  const onCopyLink = async () => { if (await copyText(link)) flashCopied('link'); };
  const onCopyCode = async () => { if (mine?.code && (await copyText(mine.code))) flashCopied('code'); };
  const onCopySlot = async (key, text) => { if (await copyText(text)) flashCopied(key); };
  const onCopyList = async () => {
    if (!people) return;
    const text = windowsText({ names: people.map((p) => p.name), semester, windows });
    if (await copyText(text)) flashCopied('list');
  };

  const onNativeShare = async () => {
    try {
      await navigator.share({
        title: 'My StudyStack Timetable',
        text: `Add my timetable on StudyStack so we can see when we're free (${semester}):`,
        url: link,
      });
    } catch { /* cancelled */ }
  };

  const onAdd = async (e) => {
    if (e) e.preventDefault();
    if (!linkInput.trim()) return;
    if (await addFriend(linkInput)) setLinkInput('');
  };

  const onPasteAdd = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text?.trim()) {
        setLinkInput(text.trim());
        if (extractCode(text)) {
          const ok = await addFriend(text.trim());
          if (ok) setLinkInput('');
        }
      }
    } catch {
      /* clipboard permission denied — user can paste manually */
    }
  };

  const handleSaveGroup = (name) => {
    const codes = chosen.map((f) => f.code);
    if (codes.length === 0) return;
    const next = [...groups.filter((g) => g.name.toLowerCase() !== name.toLowerCase()), { name, codes }];
    setGroups(next);
    saveGroupsToStorage(next);
  };

  const handleDeleteGroup = (name) => {
    const next = groups.filter((g) => g.name !== name);
    setGroups(next);
    saveGroupsToStorage(next);
  };

  if (!open) return null;

  const eligibleFriends = friends.filter((f) => comparable(f));

  return (
    <div
      className="fs2-overlay"
      onMouseDown={(e) => { if (e.target === e.currentTarget) closeModal(); }}
    >
      <style>{FS2_CSS}</style>
      <div className="fs2-shell" role="dialog" aria-modal="true" aria-labelledby="fs2-title">
        <div className="fs2-sheet-handle" aria-hidden="true" />

        {/* Header */}
        <header className="fs2-header">
          <div className="fs2-header-left">
            <h2 id="fs2-title" className="fs2-title">Friends &amp; Free Time</h2>
            <p className="fs2-subtitle">
              {semester ? `${semester} schedule` : 'Share your timetable'}
              {friends.length > 0 && ` · ${friends.length} friend${friends.length === 1 ? '' : 's'}`}
            </p>
          </div>
          <button type="button" className="fs2-close-btn" onClick={closeModal} aria-label="Close">
            <FIcon.Close />
          </button>
        </header>

        {/* Feedback banners */}
        {(error || notice || pendingDelete) && (
          <div className="fs2-banners">
            {error && (
              <div className="fs2-banner is-error" role="alert">
                <FIcon.Alert />
                <span>{error}</span>
              </div>
            )}
            {notice && !error && (
              <div className="fs2-banner is-success" role="status">
                <FIcon.Check />
                <span>{notice}</span>
              </div>
            )}
            {pendingDelete && (
              <div className="fs2-banner is-undo" role="status">
                <span>Removed <strong>{pendingDelete.name}</strong></span>
                <button type="button" className="fs2-undo-btn" onClick={undoRemoveFriend}>Undo</button>
              </div>
            )}
          </div>
        )}

        {/* Main responsive workspace: 2-pane on desktop, tabbed sheet on mobile */}
        <div className={`fs2-workspace tab-${mobileTab}`}>
          {/* Left Rail: Share Link / QR + Add Friend + Friend List */}
          <aside className="fs2-rail">
            <ShareCard
              mine={mine}
              link={link}
              semester={semester}
              hasTimetable={hasTimetable}
              busy={busy}
              nameInput={nameInput}
              setNameInput={setNameInput}
              isEditingName={isEditingName}
              setIsEditingName={setIsEditingName}
              showQr={showQr}
              setShowQr={setShowQr}
              confirmRotate={confirmRotate}
              setConfirmRotate={setConfirmRotate}
              copied={copied}
              onCopyLink={onCopyLink}
              onCopyCode={onCopyCode}
              onNativeShare={onNativeShare}
              enableSharing={enableSharing}
              stopSharing={stopSharing}
              resumeSharing={resumeSharing}
              rotateLink={rotateLink}
            />
            <FriendsRail
              friends={friends}
              selected={selected}
              semester={semester}
              loading={loading}
              busy={busy}
              linkInput={linkInput}
              setLinkInput={setLinkInput}
              onAdd={onAdd}
              onPasteAdd={onPasteAdd}
              comparable={comparable}
              toggleSelected={toggleSelected}
              selectAll={selectAll}
              clearSelection={clearSelection}
              setSelection={setSelection}
              removeFriend={removeFriend}
              groups={groups}
              onSaveGroup={handleSaveGroup}
              onDeleteGroup={handleDeleteGroup}
            />
          </aside>

          {/* Right Canvas: Live Free Together Workspace */}
          <main className="fs2-canvas">
            {!hasTimetable ? (
              <div className="fs2-empty-canvas fs2-empty-tall">
                <FIcon.Calendar width="28" height="28" />
                <h3>Generate your timetable first</h3>
                <p>Upload your UP module timetable PDF so StudyStack can match your free time with friends.</p>
              </div>
            ) : friends.length === 0 ? (
              <div className="fs2-empty-canvas fs2-empty-tall">
                <FIcon.Users width="28" height="28" />
                <h3>No friends added yet</h3>
                <p>Create your share link and show your QR code, or paste a friend's 8-letter code to instantly see when you're both free.</p>
                <button type="button" className="fs2-btn fs2-btn-primary fs2-mobile-only" onClick={() => setMobileTab('friends')}>
                  Share or add a friend
                </button>
              </div>
            ) : (
              <>
                {/* Quick live friend chip bar (toggle directly from Free Together view) */}
                {eligibleFriends.length > 0 && (
                  <div className="fs2-chips-bar" aria-label="Filter friends">
                    <div className="fs2-chips-scroll">
                      {eligibleFriends.map((f) => {
                        const isOn = selected.includes(f.code);
                        return (
                          <button
                            key={f.code}
                            type="button"
                            className={`fs2-chip ${isOn ? 'is-on' : ''}`}
                            onClick={() => toggleSelected(f.code)}
                            aria-pressed={isOn}
                          >
                            <span className="fs2-chip-dot" style={{ backgroundColor: getAvatarColor(f.name).text }} aria-hidden="true" />
                            <span>{f.name}</span>
                          </button>
                        );
                      })}
                    </div>
                    {eligibleFriends.length > 1 && (
                      <button
                        type="button"
                        className="fs2-link-btn fs2-chips-action"
                        onClick={chosen.length === eligibleFriends.length ? clearSelection : selectAll}
                      >
                        {chosen.length === eligibleFriends.length ? 'None' : 'All'}
                      </button>
                    )}
                  </div>
                )}

                {chosen.length === 0 ? (
                  <div className="fs2-empty-canvas fs2-empty-tall">
                    <FIcon.Users width="26" height="26" />
                    <h3>Select at least one friend</h3>
                    <p>
                      {eligibleFriends.length > 0
                        ? 'Tap a friend chip above to see when you can meet up.'
                        : `None of your friends are actively sharing a ${semester} timetable right now.`}
                    </p>
                  </div>
                ) : (
                  <div className="fs2-compare">
                    {/* Next Free Gap Hero Strip */}
                    {nextGap && (
                      <div className={`fs2-next-card ${nextGap.relation === 'now' ? 'is-now' : ''}`}>
                        <div className="fs2-next-main">
                          <span className="fs2-next-kicker">
                            {nextGap.relation === 'now'
                              ? 'Free together right now'
                              : nextGap.relation === 'today'
                              ? 'Next free gap today'
                              : nextGap.relation === 'tomorrow'
                              ? 'Next free gap tomorrow'
                              : 'Best upcoming free gap'}
                          </span>
                          <div className="fs2-next-time">
                            {nextGap.wholeDay
                              ? `${FULL_DAY_NAMES[nextGap.day]} · All day`
                              : `${FULL_DAY_NAMES[nextGap.day]}, ${fmtTime(nextGap.start)} – ${fmtTime(nextGap.end)}`}
                          </div>
                          <div className="fs2-next-sub">
                            {fmtDuration(nextGap.remaining)}{nextGap.relation === 'now' ? ' left' : ''}
                            <span className="fs2-sep" aria-hidden="true">·</span>
                            {nextGap.free === total ? 'Everyone free' : `${nextGap.free} of ${total} free`}
                          </div>
                        </div>
                        <div className="fs2-next-actions">
                          <button
                            type="button"
                            className="fs2-btn fs2-btn-next"
                            onClick={() => onCopySlot('next', formatInvite(nextGap))}
                          >
                            {copied === 'next' ? <FIcon.Check /> : <FIcon.Copy />}
                            <span>{copied === 'next' ? 'Copied' : 'Copy invite'}</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Summary & Export Line */}
                    <div className="fs2-summary-row">
                      <p className="fs2-summary-text">
                        Comparing <strong>{joinNames(people.map((p) => p.name))}</strong>
                        <span className="fs2-sep" aria-hidden="true">·</span>
                        {totalMinutesShown > 0
                          ? <><strong className="fs2-mono">{fmtDuration(totalMinutesShown)}</strong> across {windows.length} slot{windows.length === 1 ? '' : 's'}</>
                          : 'No matching gaps'}
                      </p>
                      {windows.length > 0 && (
                        <button type="button" className="fs2-link-btn" onClick={onCopyList}>
                          {copied === 'list' ? 'List copied' : 'Copy all'}
                        </button>
                      )}
                    </div>

                    {/* View Switcher */}
                    <div className="fs2-view-bar">
                      <div className="fs2-segmented" role="tablist" aria-label="Comparison view">
                        {VIEWS.map((v) => {
                          const IconComp = FIcon[v.icon];
                          return (
                            <button
                              key={v.id}
                              type="button"
                              role="tab"
                              aria-selected={compareView === v.id}
                              className={`fs2-seg-btn ${compareView === v.id ? 'is-active' : ''}`}
                              onClick={() => setCompareView(v.id)}
                            >
                              <IconComp />
                              <span>{v.label}</span>
                              {v.id === 'class' && shared.length > 0 && (
                                <span className="fs2-seg-count">{shared.length}</span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Filters (Best Times view) */}
                    {compareView === 'best' && (
                      <div className="fs2-filters">
                        <div className="fs2-day-pills" aria-label="Filter by day">
                          {['ALL', ...WEEKDAYS].map((d) => (
                            <button
                              key={d}
                              type="button"
                              className={`fs2-day-btn ${dayFilter === d ? 'is-active' : ''}`}
                              onClick={() => setDayFilter(d)}
                            >
                              {d === 'ALL' ? 'All' : d}
                            </button>
                          ))}
                        </div>
                        <div className="fs2-filter-right">
                          <div className="fs2-min-seg" aria-label="Minimum gap length">
                            {MIN_OPTIONS.map((o) => (
                              <button
                                key={o.value}
                                type="button"
                                className={`fs2-min-btn ${minMinutes === o.value ? 'is-active' : ''}`}
                                onClick={() => setMinMinutes(o.value)}
                              >
                                {o.label}
                              </button>
                            ))}
                          </div>
                          {total > 2 && (
                            <label className="fs2-slider">
                              <span>{need}/{total} free</span>
                              <input
                                type="range"
                                min={2}
                                max={total}
                                value={need}
                                onChange={(e) => {
                                  const v = Number(e.target.value);
                                  setNeedFree(v >= total ? null : v);
                                }}
                              />
                            </label>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Active comparison content */}
                    {compareView === 'best' && (
                      <BestTimesView
                        windows={windows}
                        total={total}
                        showAll={showAll}
                        onShowAll={() => setShowAll(true)}
                        copiedSlot={copied}
                        onCopySlot={onCopySlot}
                      />
                    )}
                    {compareView === 'heat' && (
                      <WeekGridView
                        grid={grid}
                        shared={shared}
                        picked={picked}
                        onPick={setPicked}
                        nowCampus={nowCampus}
                        onCopySlot={onCopySlot}
                        copiedSlot={copied}
                      />
                    )}
                    {compareView === 'class' && (
                      <SameClassView shared={shared} overlap={overlap} />
                    )}
                  </div>
                )}
              </>
            )}
          </main>
        </div>

        {/* Mobile bottom thumb-zone tab bar */}
        <nav className="fs2-mobile-tabs" aria-label="Friends navigation">
          <button
            type="button"
            className={`fs2-mobile-tab ${mobileTab === 'compare' ? 'is-active' : ''}`}
            onClick={() => setMobileTab('compare')}
          >
            <FIcon.Clock width="20" height="20" />
            <span>Free Time</span>
          </button>
          <button
            type="button"
            className={`fs2-mobile-tab ${mobileTab === 'friends' ? 'is-active' : ''}`}
            onClick={() => setMobileTab('friends')}
          >
            <FIcon.Users width="20" height="20" />
            <span>Friends &amp; QR{friends.length > 0 ? ` (${friends.length})` : ''}</span>
          </button>
        </nav>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Responsive Design System CSS (Desktop 2-pane + Mobile Bottom Sheet)*/
/* ------------------------------------------------------------------ */
const FS2_CSS = `
  .fs2-overlay {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: rgba(15, 23, 42, 0.52);
    backdrop-filter: blur(4px);
    animation: fs2Fade 0.16s ease-out;
  }
  @keyframes fs2Fade { from { opacity: 0; } to { opacity: 1; } }
  @keyframes fs2SlideUp { from { transform: translateY(24px); opacity: 0.9; } to { transform: translateY(0); opacity: 1; } }

  .fs2-shell {
    width: 100%;
    max-width: 1000px;
    height: min(760px, calc(100dvh - 40px));
    display: flex;
    flex-direction: column;
    background: var(--ss-canvas, #f6f8fb);
    border: 1px solid var(--ss-line, #e2e7ef);
    border-radius: 16px;
    box-shadow: 0 24px 60px -16px rgba(13, 27, 46, 0.28);
    overflow: hidden;
    font-family: var(--ss-font-body, 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif);
    color: var(--ss-ink, #0d1b2e);
  }
  .fs2-shell *, .fs2-shell *::before, .fs2-shell *::after { box-sizing: border-box; }
  .fs2-sheet-handle { display: none; }

  /* Header */
  .fs2-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 16px 22px;
    background: #ffffff;
    border-bottom: 1px solid var(--ss-line, #e2e7ef);
    flex-shrink: 0;
  }
  .fs2-title {
    margin: 0;
    font-family: var(--ss-font-display, 'Bricolage Grotesque', sans-serif);
    font-size: 19px;
    font-weight: 700;
    letter-spacing: -0.025em;
    color: var(--ss-ink, #0d1b2e);
  }
  .fs2-subtitle {
    margin: 2px 0 0;
    font-size: 12.5px;
    color: var(--ss-ink-muted, #64748b);
  }
  .fs2-close-btn {
    width: 36px;
    height: 36px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid transparent;
    border-radius: 9px;
    background: transparent;
    color: #64748b;
    cursor: pointer;
    transition: background 0.14s ease, color 0.14s ease;
  }
  .fs2-close-btn:hover { background: #f1f5f9; color: #0f172a; }

  /* Banners */
  .fs2-banners {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 10px 22px 0;
    flex-shrink: 0;
  }
  .fs2-banner {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 9px 12px;
    border-radius: 9px;
    font-size: 13px;
    line-height: 1.4;
  }
  .fs2-banner.is-error { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
  .fs2-banner.is-success { background: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; }
  .fs2-banner.is-undo {
    justify-content: space-between;
    background: #0f172a;
    color: #ffffff;
  }
  .fs2-undo-btn {
    background: rgba(255, 255, 255, 0.16);
    border: none;
    color: #ffffff;
    font: inherit;
    font-weight: 600;
    font-size: 12.5px;
    padding: 5px 12px;
    border-radius: 6px;
    cursor: pointer;
  }
  .fs2-undo-btn:hover { background: rgba(255, 255, 255, 0.28); }

  /* Workspace 2-pane desktop layout */
  .fs2-workspace {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: 308px minmax(0, 1fr);
    overflow: hidden;
  }

  .fs2-rail {
    background: #f8fafc;
    border-right: 1px solid #e2e8f0;
    padding: 16px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .fs2-rail-stack {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .fs2-canvas {
    background: #ffffff;
    padding: 18px 22px 22px;
    overflow-y: auto;
    min-width: 0;
  }

  /* Cards */
  .fs2-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 14px;
  }
  .fs2-card-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 10px;
  }
  .fs2-card-title {
    margin: 0;
    font-size: 13px;
    font-weight: 700;
    color: #0f172a;
  }
  .fs2-state-text { font-size: 12px; font-weight: 600; }
  .fs2-state-text.is-active { color: #166534; }
  .fs2-state-text.is-paused { color: #92400e; }
  .fs2-muted { margin: 0; font-size: 12.5px; color: #64748b; line-height: 1.45; }
  .fs2-inline-note { margin: 8px 0 0; font-size: 12px; color: #92400e; }
  .fs2-sep { color: #cbd5e1; margin: 0 6px; user-select: none; }
  .fs2-mono { font-family: 'JetBrains Mono', ui-monospace, monospace; font-variant-numeric: tabular-nums; }
  .fs2-txt-green { color: #166534; font-weight: 600; }
  .fs2-txt-muted { color: #64748b; font-weight: 500; }

  /* Inputs & Buttons */
  .fs2-input-row, .fs2-add-form {
    display: flex;
    gap: 6px;
    align-items: center;
  }
  .fs2-input {
    flex: 1;
    min-width: 0;
    height: 38px;
    padding: 0 11px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    background: #ffffff;
    color: #0f172a;
    font: inherit;
    font-size: 13px;
    outline: none;
    transition: border-color 0.14s ease, box-shadow 0.14s ease;
  }
  .fs2-input:focus { border-color: #0d3460; box-shadow: 0 0 0 3px rgba(14, 56, 104, 0.1); }
  .fs2-input-compact { height: 32px; font-size: 12.5px; padding: 0 8px; }

  .fs2-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 38px;
    padding: 0 13px;
    border-radius: 8px;
    border: 1px solid transparent;
    font: inherit;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
    text-decoration: none;
    transition: background 0.14s ease, border-color 0.14s ease, opacity 0.14s ease, transform 0.1s ease;
  }
  .fs2-btn:active:not(:disabled) { transform: scale(0.98); }
  .fs2-btn:disabled { opacity: 0.45; cursor: not-allowed; }
  .fs2-btn-sm { height: 32px; padding: 0 10px; font-size: 12px; }
  .fs2-btn-icon-only { width: 38px; padding: 0; flex-shrink: 0; }

  .fs2-btn-primary { background: #0d3460; color: #ffffff; }
  .fs2-btn-primary:hover:not(:disabled) { background: #144987; }
  .fs2-btn-subtle { background: #f1f5f9; color: #0f172a; border-color: #e2e8f0; }
  .fs2-btn-subtle:hover:not(:disabled) { background: #e2e8f0; }
  .fs2-btn-whatsapp { background: #f0fdf4; color: #166534; border-color: #bbf7d0; }
  .fs2-btn-whatsapp:hover { background: #dcfce7; }
  .fs2-btn-qr { height: 34px; background: #f8fafc; color: #0d3460; border-color: #cbd5e1; }
  .fs2-btn-qr:hover, .fs2-btn-qr.is-open { background: #0d3460; color: #ffffff; border-color: #0d3460; }

  .fs2-link-btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    background: none;
    border: none;
    padding: 2px 0;
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    color: #0d3460;
    cursor: pointer;
    white-space: nowrap;
  }
  .fs2-link-btn:hover:not(:disabled) { text-decoration: underline; }
  .fs2-link-btn.is-dark { color: #0f172a; }
  .fs2-link-btn.is-muted { color: #64748b; font-weight: 500; }
  .fs2-link-btn.is-danger { color: #b91c1c; font-weight: 500; }
  .fs2-link-btn:disabled { opacity: 0.45; cursor: not-allowed; }

  /* Share card & QR */
  .fs2-create-form { display: flex; flex-direction: column; gap: 10px; }
  .fs2-share-active { display: flex; flex-direction: column; gap: 12px; }
  .fs2-code-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
  .fs2-code-label { font-size: 11px; color: #64748b; margin-bottom: 2px; }
  .fs2-code-value {
    font-family: 'JetBrains Mono', ui-monospace, monospace;
    font-size: 18px;
    font-weight: 700;
    letter-spacing: 0.04em;
    color: #0d3460;
    font-variant-numeric: tabular-nums;
  }
  .fs2-qr-panel {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding: 14px;
    background: #f8fafc;
    border-radius: 10px;
    border: 1px solid #e2e8f0;
  }
  .fs2-qr-frame {
    padding: 10px;
    background: #ffffff;
    border-radius: 10px;
    border: 1px solid #e2e8f0;
    line-height: 0;
  }
  .fs2-qr-caption { margin: 0; font-size: 12px; color: #475569; text-align: center; line-height: 1.45; }

  .fs2-share-actions { display: flex; flex-wrap: wrap; gap: 6px; }
  .fs2-share-actions > .fs2-btn-primary { flex: 1 1 92px; }
  .fs2-share-actions > .fs2-btn-whatsapp { flex: 1 1 96px; }

  .fs2-share-footer {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding-top: 10px;
    border-top: 1px solid #f1f5f9;
    font-size: 12px;
    color: #64748b;
  }
  .fs2-share-meta, .fs2-share-controls { display: flex; align-items: center; flex-wrap: wrap; }
  .fs2-name-edit-row { display: flex; align-items: center; gap: 8px; }
  .fs2-paused-box { display: flex; flex-direction: column; gap: 10px; }

  /* Friend List */
  .fs2-friends-list-section { display: flex; flex-direction: column; gap: 8px; }
  .fs2-list-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 0 2px; }
  .fs2-list-title { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 700; color: #334155; }
  .fs2-list-count { color: #64748b; font-weight: 500; font-variant-numeric: tabular-nums; }
  .fs2-list-quick-actions { display: inline-flex; align-items: center; }

  .fs2-save-group-row { display: flex; align-items: center; gap: 6px; }
  .fs2-group-row { display: flex; flex-wrap: wrap; gap: 6px; }
  .fs2-group-item {
    display: inline-flex;
    align-items: center;
    background: #ffffff;
    border: 1px solid #cbd5e1;
    border-radius: 7px;
    overflow: hidden;
  }
  .fs2-group-btn {
    border: none;
    background: none;
    padding: 4px 8px;
    font: inherit;
    font-size: 11.5px;
    font-weight: 600;
    color: #0d3460;
    cursor: pointer;
  }
  .fs2-group-btn:hover { background: #eff6ff; }
  .fs2-group-del {
    border: none;
    border-left: 1px solid #e2e8f0;
    background: none;
    padding: 4px 5px;
    color: #94a3b8;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
  }
  .fs2-group-del:hover { color: #b91c1c; background: #fef2f2; }

  .fs2-rail-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    text-align: center;
    padding: 20px 14px;
    color: #64748b;
    font-size: 12.5px;
    line-height: 1.5;
    background: #ffffff;
    border: 1px dashed #cbd5e1;
    border-radius: 10px;
  }
  .fs2-rail-empty p { margin: 0; }

  .fs2-friend-items { display: flex; flex-direction: column; gap: 6px; }
  .fs2-friend-row {
    display: flex;
    align-items: center;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    overflow: hidden;
    transition: border-color 0.14s ease, background 0.14s ease;
  }
  .fs2-friend-row.is-selected { border-color: #93c5fd; background: #f8fbff; }
  .fs2-friend-row.is-disabled { opacity: 0.6; }
  .fs2-friend-main {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 10px;
    border: none;
    background: none;
    text-align: left;
    cursor: pointer;
    font: inherit;
  }
  .fs2-friend-main:disabled { cursor: not-allowed; }
  .fs2-avatar {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    font-weight: 700;
    flex-shrink: 0;
  }
  .fs2-friend-text { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .fs2-friend-name { font-size: 13px; font-weight: 600; color: #0f172a; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .fs2-friend-meta { font-size: 11.5px; color: #64748b; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .fs2-check {
    width: 20px;
    height: 20px;
    border-radius: 6px;
    border: 1.5px solid #cbd5e1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: #ffffff;
    flex-shrink: 0;
    transition: background 0.14s ease, border-color 0.14s ease;
  }
  .fs2-check.is-on { background: #0d3460; border-color: #0d3460; }
  .fs2-remove-btn {
    width: 34px;
    height: 46px;
    border: none;
    border-left: 1px solid #f1f5f9;
    background: none;
    color: #94a3b8;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: color 0.14s ease, background 0.14s ease;
  }
  .fs2-remove-btn:hover { color: #b91c1c; background: #fef2f2; }

  /* Live Friend Chips Strip */
  .fs2-chips-bar {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 14px;
  }
  .fs2-chips-scroll {
    flex: 1;
    min-width: 0;
    display: flex;
    gap: 6px;
    overflow-x: auto;
    padding-bottom: 2px;
    scrollbar-width: none;
  }
  .fs2-chips-scroll::-webkit-scrollbar { display: none; }
  .fs2-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 32px;
    padding: 0 11px;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
    background: #f8fafc;
    color: #475569;
    font: inherit;
    font-size: 12.5px;
    font-weight: 500;
    cursor: pointer;
    white-space: nowrap;
    flex-shrink: 0;
    transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease;
  }
  .fs2-chip:hover { border-color: #cbd5e1; color: #0f172a; }
  .fs2-chip.is-on { background: #eff6ff; border-color: #93c5fd; color: #0d3460; font-weight: 600; }
  .fs2-chip-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; opacity: 0.7; }
  .fs2-chip.is-on .fs2-chip-dot { opacity: 1; }
  .fs2-chips-action { flex-shrink: 0; }

  /* Next Free Gap Hero */
  .fs2-compare { display: flex; flex-direction: column; gap: 14px; }
  .fs2-next-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    padding: 18px 20px;
    border-radius: 14px;
    background: var(--ss-navy, #0d3460);
    color: #ffffff;
  }
  .fs2-next-card.is-now { background: #14532d; }
  .fs2-next-main { min-width: 0; }
  .fs2-next-kicker { display: block; font-family: var(--ss-font-mono, 'JetBrains Mono', monospace); font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: rgba(255, 255, 255, 0.72); margin-bottom: 4px; }
  .fs2-next-time {
    font-family: var(--ss-font-display, 'Bricolage Grotesque', sans-serif);
    font-size: 20px;
    font-weight: 700;
    letter-spacing: -0.025em;
    font-variant-numeric: tabular-nums;
  }
  .fs2-next-sub { margin-top: 3px; font-size: 12.5px; color: rgba(255, 255, 255, 0.85); }
  .fs2-next-sub .fs2-sep { color: rgba(255, 255, 255, 0.45); }
  .fs2-btn-next {
    background: rgba(255, 255, 255, 0.16);
    color: #ffffff;
    border-color: rgba(255, 255, 255, 0.25);
  }
  .fs2-btn-next:hover { background: rgba(255, 255, 255, 0.26); }

  /* Summary & controls */
  .fs2-summary-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
  }
  .fs2-summary-text { margin: 0; font-size: 13px; color: #475569; }
  .fs2-summary-text strong { color: #0f172a; }

  .fs2-view-bar { display: flex; align-items: center; }
  .fs2-segmented {
    display: inline-flex;
    background: #f1f5f9;
    padding: 3px;
    border-radius: 10px;
    gap: 2px;
    width: 100%;
  }
  .fs2-seg-btn {
    flex: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 36px;
    padding: 0 12px;
    border: none;
    border-radius: 7px;
    background: transparent;
    color: #475569;
    font: inherit;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
    transition: background 0.14s ease, color 0.14s ease, box-shadow 0.14s ease;
  }
  .fs2-seg-btn.is-active {
    background: #ffffff;
    color: #0d3460;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
  }
  .fs2-seg-count {
    font-size: 11px;
    font-weight: 700;
    color: #166534;
    font-variant-numeric: tabular-nums;
  }

  .fs2-filters {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
  }
  .fs2-day-pills { display: flex; gap: 4px; flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; }
  .fs2-day-pills::-webkit-scrollbar { display: none; }
  .fs2-day-btn {
    height: 32px;
    padding: 0 10px;
    border: 1px solid #e2e8f0;
    border-radius: 7px;
    background: #ffffff;
    color: #475569;
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
  }
  .fs2-day-btn.is-active { background: #0d3460; border-color: #0d3460; color: #ffffff; }

  .fs2-filter-right { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  .fs2-min-seg {
    display: inline-flex;
    background: #f1f5f9;
    padding: 2px;
    border-radius: 7px;
  }
  .fs2-min-btn {
    height: 28px;
    padding: 0 9px;
    border: none;
    border-radius: 5px;
    background: transparent;
    color: #475569;
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  .fs2-min-btn.is-active { background: #ffffff; color: #0d3460; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08); }

  .fs2-slider {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 600;
    color: #334155;
    font-variant-numeric: tabular-nums;
  }
  .fs2-slider input[type="range"] { width: 72px; accent-color: #0d3460; cursor: pointer; }

  /* Best Times Rows */
  .fs2-windows { display: flex; flex-direction: column; gap: 8px; }
  .fs2-window-row {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 12px 14px;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    background: #ffffff;
    transition: border-color 0.12s ease;
  }
  .fs2-window-row.is-full { border-color: #bbf7d0; background: #fbfefc; }
  .fs2-window-daycol {
    width: 56px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }
  .fs2-window-day { font-size: 13px; font-weight: 700; color: #0f172a; }
  .fs2-window-dur { font-size: 11.5px; color: #64748b; font-variant-numeric: tabular-nums; }
  .fs2-window-body { flex: 1; min-width: 0; }
  .fs2-window-top { display: flex; align-items: baseline; flex-wrap: wrap; gap: 8px; }
  .fs2-window-time {
    font-family: 'JetBrains Mono', ui-monospace, monospace;
    font-size: 13.5px;
    font-weight: 600;
    color: #0f172a;
    font-variant-numeric: tabular-nums;
  }
  .fs2-window-status { font-size: 12px; font-weight: 600; color: #64748b; }
  .fs2-window-status.is-full { color: #166534; }
  .fs2-window-reason { margin-top: 2px; font-size: 12px; color: #64748b; line-height: 1.4; }
  .fs2-window-actions { display: flex; gap: 5px; flex-shrink: 0; }
  .fs2-mini-action {
    width: 34px;
    height: 34px;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
    background: #f8fafc;
    color: #475569;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    text-decoration: none;
    transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease;
  }
  .fs2-mini-action:hover { background: #e2e8f0; color: #0f172a; }
  .fs2-mini-action.is-wa:hover { background: #dcfce7; border-color: #86efac; color: #166534; }
  .fs2-show-more {
    height: 38px;
    border-radius: 9px;
    border: 1px solid #e2e8f0;
    background: #f8fafc;
    color: #0d3460;
    font: inherit;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
  }
  .fs2-show-more:hover { background: #eff6ff; border-color: #bfdbfe; }

  /* Week Grid */
  .fs2-heat-wrap { display: flex; flex-direction: column; gap: 12px; }
  .fs2-heat-scroll { overflow-x: auto; padding-bottom: 4px; }
  .fs2-heat {
    display: grid;
    grid-template-columns: 44px repeat(5, minmax(92px, 1fr));
    gap: 6px;
    min-width: 520px;
  }
  .fs2-heat-axis { position: relative; margin-top: 26px; }
  .fs2-heat-axis span {
    position: absolute;
    right: 6px;
    transform: translateY(-50%);
    font-family: 'JetBrains Mono', ui-monospace, monospace;
    font-size: 10.5px;
    color: #64748b;
    font-variant-numeric: tabular-nums;
  }
  .fs2-heat-col { display: flex; flex-direction: column; gap: 4px; }
  .fs2-heat-dayhead {
    height: 22px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 700;
    color: #334155;
  }
  .fs2-heat-col.is-today .fs2-heat-dayhead { color: #0d3460; }
  .fs2-heat-track {
    position: relative;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
    background: #f8fafc;
    overflow: hidden;
  }
  .fs2-hour-line {
    position: absolute;
    left: 0;
    right: 0;
    height: 1px;
    background: rgba(15, 23, 42, 0.05);
    pointer-events: none;
  }
  .fs2-seg {
    position: absolute;
    left: 0;
    right: 0;
    border: none;
    border-bottom: 1px solid rgba(255, 255, 255, 0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    font: inherit;
    font-size: 10.5px;
    font-weight: 700;
    cursor: pointer;
    padding: 0 4px;
    transition: filter 0.1s ease;
  }
  .fs2-seg:hover { filter: brightness(0.95); }
  .fs2-seg.tier-all { background: #dcfce7; color: #166534; }
  .fs2-seg.tier-most { background: #e0f2fe; color: #075985; }
  .fs2-seg.tier-some { background: #f1f5f9; color: #475569; }
  .fs2-seg.tier-busy { background: #e2e8f0; color: #64748b; }
  .fs2-seg.is-picked { outline: 2px solid #0d3460; outline-offset: -2px; z-index: 2; }

  .fs2-shared-chip {
    position: absolute;
    left: 4px;
    right: 4px;
    border-radius: 5px;
    background: rgba(14, 56, 104, 0.88);
    color: #ffffff;
    font-size: 9.5px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 3px;
    pointer-events: none;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    z-index: 1;
  }
  .fs2-now-line {
    position: absolute;
    left: 0;
    right: 0;
    height: 2px;
    background: #dc2626;
    z-index: 3;
    pointer-events: none;
  }

  .fs2-legend { display: flex; flex-wrap: wrap; gap: 14px; font-size: 11.5px; color: #64748b; }
  .fs2-leg { display: inline-flex; align-items: center; gap: 6px; }
  .fs2-leg i { width: 12px; height: 12px; border-radius: 3px; display: inline-block; }
  .fs2-leg i.sw-all { background: #dcfce7; border: 1px solid #86efac; }
  .fs2-leg i.sw-most { background: #e0f2fe; border: 1px solid #7dd3fc; }
  .fs2-leg i.sw-busy { background: #e2e8f0; border: 1px solid #cbd5e1; }
  .fs2-leg i.sw-class { background: #0d3460; }

  .fs2-inspector {
    padding: 12px 14px;
    border-radius: 10px;
    border: 1px solid #e2e8f0;
    background: #f8fafc;
    min-height: 54px;
    display: flex;
    align-items: center;
  }
  .fs2-inspector-content {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }
  .fs2-inspector-main { min-width: 0; flex: 1; }
  .fs2-inspector-title { font-size: 13px; color: #0f172a; margin-bottom: 3px; }
  .fs2-inspector-detail { font-size: 12px; color: #475569; line-height: 1.45; }
  .fs2-inspector-hint { font-size: 12.5px; color: #64748b; }

  /* Same Classes */
  .fs2-classes { display: flex; flex-direction: column; gap: 18px; }
  .fs2-group-heading { margin: 0 0 8px; font-size: 13px; font-weight: 700; color: #0f172a; }
  .fs2-group-sub { margin: -4px 0 10px; font-size: 12.5px; color: #64748b; }
  .fs2-class-list { display: flex; flex-direction: column; gap: 8px; }
  .fs2-class-row {
    padding: 12px 14px;
    border-radius: 10px;
    border: 1px solid #e2e8f0;
    background: #ffffff;
  }
  .fs2-class-row.is-together {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    border-color: #bbf7d0;
    background: #fbfefc;
  }
  .fs2-class-row.is-apart { border-color: #fde68a; background: #fffdf5; }
  .fs2-class-title { font-size: 13px; color: #0f172a; display: flex; align-items: center; flex-wrap: wrap; }
  .fs2-class-mod { font-weight: 700; color: #0d3460; }
  .fs2-class-act, .fs2-class-grp { color: #475569; font-weight: 500; font-size: 12.5px; }
  .fs2-class-sub { margin-top: 3px; font-size: 12px; color: #475569; }
  .fs2-class-when {
    font-family: 'JetBrains Mono', ui-monospace, monospace;
    font-size: 12px;
    font-weight: 600;
    color: #166534;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
  .fs2-clusters { margin-top: 8px; display: flex; flex-direction: column; gap: 4px; }
  .fs2-cluster-line { font-size: 12px; color: #334155; line-height: 1.45; }

  /* Empty canvas */
  .fs2-empty-canvas {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: 10px;
    padding: 40px 24px;
    color: #64748b;
  }
  .fs2-empty-tall { min-height: 360px; }
  .fs2-empty-canvas h3, .fs2-empty-canvas h4 { margin: 0; font-size: 16px; font-weight: 700; color: #0f172a; }
  .fs2-empty-canvas p { margin: 0; font-size: 13px; max-width: 340px; line-height: 1.5; }

  .fs2-mobile-tabs, .fs2-mobile-only { display: none; }

  /* Mobile Bottom Sheet (< 860px) */
  @media (max-width: 860px) {
    .fs2-overlay {
      align-items: flex-end;
      padding: 0;
    }
    .fs2-shell {
      max-width: none;
      height: 92dvh;
      border-radius: 20px 20px 0 0;
      border-bottom: none;
      animation: fs2SlideUp 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .fs2-sheet-handle {
      display: block;
      width: 40px;
      height: 4px;
      border-radius: 999px;
      background: #cbd5e1;
      margin: 8px auto 0;
      flex-shrink: 0;
    }
    .fs2-header { padding: 10px 16px 12px; }
    .fs2-close-btn { width: 44px; height: 44px; }
    .fs2-banners { padding: 8px 16px 0; }

    .fs2-workspace {
      display: flex;
      flex-direction: column;
    }
    .fs2-workspace.tab-compare .fs2-rail { display: none; }
    .fs2-workspace.tab-friends .fs2-canvas { display: none; }

    .fs2-rail, .fs2-canvas {
      flex: 1;
      min-height: 0;
      border-right: none;
      padding: 14px 16px 20px;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
    }

    /* Generous >= 44px touch targets on mobile */
    .fs2-btn, .fs2-input, .fs2-seg-btn, .fs2-chip, .fs2-mini-action, .fs2-day-btn { min-height: 44px; }
    .fs2-btn-icon-only, .fs2-mini-action { min-width: 44px; }
    .fs2-min-btn { min-height: 36px; padding: 0 11px; }
    .fs2-remove-btn { width: 44px; height: 56px; }
    .fs2-friend-main { min-height: 56px; padding: 10px 12px; }

    .fs2-next-card { flex-direction: column; align-items: stretch; }
    .fs2-btn-next { width: 100%; }
    .fs2-window-row { flex-wrap: wrap; gap: 10px; }
    .fs2-window-daycol { flex-direction: row; width: 100%; gap: 8px; align-items: baseline; }
    .fs2-window-actions { width: 100%; justify-content: flex-end; }
    .fs2-class-row.is-together { flex-direction: column; align-items: flex-start; gap: 4px; }
    .fs2-empty-tall { min-height: 280px; }
    .fs2-mobile-only { display: inline-flex; margin-top: 6px; }

    /* Bottom thumb-zone tabs (compact <= 62px respecting 15% mobile cap) */
    .fs2-mobile-tabs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      flex-shrink: 0;
      background: #ffffff;
      border-top: 1px solid #e2e8f0;
      padding: 4px 8px calc(6px + env(safe-area-inset-bottom, 0px));
      gap: 6px;
    }
    .fs2-mobile-tab {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      min-height: 48px;
      border: none;
      border-radius: 10px;
      background: transparent;
      color: #64748b;
      font: inherit;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
    }
    .fs2-mobile-tab.is-active {
      background: #eff6ff;
      color: #0d3460;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .fs2-overlay, .fs2-shell { animation: none; }
    .fs2-btn, .fs2-chip, .fs2-seg-btn { transition: none; }
  }
`;
