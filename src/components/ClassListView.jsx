import React, { useEffect, useMemo, useRef, useState } from 'react';
import { DAYS } from '../lib/timetableEvents.js';
import { parseTimeRange } from '../lib/timetableGenerator.js';
import { Icons } from './Icons.jsx';

const FULL_DAY_NAMES = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
};

const JS_DAY_TO_SHORT = {
  1: 'Mon',
  2: 'Tue',
  3: 'Wed',
  4: 'Thu',
  5: 'Fri',
};

const DAY_BAR_START = 7 * 60 + 30; // 07:30
const DAY_BAR_END = 18 * 60 + 30; // 18:30
const DAY_BAR_SPAN = DAY_BAR_END - DAY_BAR_START;

const ACTIVITY_FILTERS = [
  { id: 'ALL', label: 'All' },
  { id: 'L', label: 'Lectures' },
  { id: 'P', label: 'Practicals' },
  { id: 'T', label: 'Tutorials' },
];

function pad2(n) {
  return String(n).padStart(2, '0');
}

function formatClock(minutes) {
  const clamped = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return `${pad2(Math.floor(clamped / 60))}:${pad2(clamped % 60)}`;
}

function formatDuration(minutes) {
  if (minutes <= 0) return '';
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (h === 0) return `${m} min`;
  if (m === 0) return h === 1 ? '1 hour' : `${h} hours`;
  return `${h}h ${m}m`;
}

function formatCountdown(minutes) {
  if (minutes <= 1) return '1 min';
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (m === 0) return h === 1 ? '1 hour' : `${h} hours`;
  return `${h}h ${m}m`;
}

function getEventTimes(event) {
  const range = parseTimeRange(event.fullTime || event.time);
  const startMin = range.startMinutes;
  const endMin = range.durationMinutes > 0
    ? range.endMinutes
    : startMin + (event.duration || 1) * 60;
  const durationMin = Math.max(30, endMin - startMin);
  return { startMin, endMin, durationMin };
}

function enrichAndSort(list) {
  return list
    .map((ev) => ({ ...ev, ...getEventTimes(ev) }))
    .sort((a, b) => a.startMin - b.startMin || a.title.localeCompare(b.title));
}

function getOrderedDays(todayShort) {
  const idx = DAYS.indexOf(todayShort);
  if (idx < 0) return [...DAYS];
  return [...DAYS.slice(idx), ...DAYS.slice(0, idx)];
}

function getDayHeading(dayShort, todayShort, orderedIndex) {
  const full = FULL_DAY_NAMES[dayShort] || dayShort;
  if (todayShort) {
    if (dayShort === todayShort) return `Today, ${full}`;
    if (orderedIndex === 1) return `Tomorrow, ${full}`;
  } else if (dayShort === 'Mon') {
    return `Next up, ${full}`;
  }
  return full;
}

export function ClassListView({
  allEvents,
  events,
  clashingEventIds,
  selectedModuleFilter,
  onSelectModuleFilter,
  onInspectEvent,
  selectedSemester,
}) {
  const [now, setNow] = useState(() => new Date());
  const [search, setSearch] = useState('');
  const [activityFilter, setActivityFilter] = useState('ALL');
  const [dayFilter, setDayFilter] = useState('ALL');
  const [expandedId, setExpandedId] = useState(null);
  const rowRefs = useRef({});

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  const todayShort = JS_DAY_TO_SHORT[now.getDay()] || null;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const orderedDays = useMemo(() => getOrderedDays(todayShort), [todayShort]);

  // Organize ALL events by day so the "Up Next" card always stays accurate even when filtering.
  const allByDay = useMemo(() => {
    const map = {};
    DAYS.forEach((d) => { map[d] = []; });
    allEvents.forEach((ev) => {
      if (map[ev.day]) map[ev.day].push(ev);
    });
    DAYS.forEach((d) => { map[d] = enrichAndSort(map[d]); });
    return map;
  }, [allEvents]);

  // Compute current / next class status for the header strip above the list.
  const upNext = useMemo(() => {
    if (!allEvents.length) return null;
    const todayClasses = todayShort ? allByDay[todayShort] || [] : [];

    // 1. Check if a class is running right now
    const current = todayClasses.find((ev) => ev.startMin <= nowMinutes && nowMinutes < ev.endMin);
    if (current) {
      const laterToday = todayClasses.find((ev) => ev.startMin >= current.endMin);
      return {
        kind: 'in_class',
        statusLabel: 'In class now',
        countdown: `${formatCountdown(current.endMin - nowMinutes)} left`,
        primary: current,
        primaryDay: todayShort,
        secondary: laterToday ? { ev: laterToday, day: todayShort, prefix: 'Then' } : null,
        todayClasses,
      };
    }

    // 2. Check for the next class later today
    const nextToday = todayClasses.find((ev) => ev.startMin > nowMinutes);
    if (nextToday) {
      const prevToday = [...todayClasses].reverse().find((ev) => ev.endMin <= nowMinutes);
      return {
        kind: 'upcoming_today',
        statusLabel: prevToday ? 'Free right now' : 'Next class today',
        countdown: `In ${formatCountdown(nextToday.startMin - nowMinutes)}`,
        primary: nextToday,
        primaryDay: todayShort,
        secondary: null,
        todayClasses,
      };
    }

    // 3. Done for today (or weekend) — find the next day in the week with classes
    const searchOrder = todayShort ? orderedDays.slice(1) : orderedDays;
    for (const d of searchOrder) {
      const dayList = allByDay[d] || [];
      if (dayList.length > 0) {
        const isTomorrow = todayShort && orderedDays[1] === d;
        return {
          kind: todayShort ? 'done_today' : 'weekend',
          statusLabel: todayShort
            ? (todayClasses.length > 0 ? 'Done for today' : 'No classes today')
            : 'Weekend',
          countdown: isTomorrow ? 'Tomorrow' : FULL_DAY_NAMES[d],
          primary: dayList[0],
          primaryDay: d,
          secondary: null,
          todayClasses,
        };
      }
    }

    return null;
  }, [allByDay, allEvents.length, nowMinutes, orderedDays, todayShort]);

  // Filter events for the main searchable feed.
  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
      if (activityFilter !== 'ALL' && (ev.activityCode || 'L') !== activityFilter) return false;
      if (dayFilter !== 'ALL' && ev.day !== dayFilter) return false;
      if (!q) return true;
      const dayFull = (FULL_DAY_NAMES[ev.day] || ev.day).toLowerCase();
      const venuesStr = (ev.venues || []).join(' ').toLowerCase();
      return (
        (ev.title || '').toLowerCase().includes(q) ||
        (ev.room || '').toLowerCase().includes(q) ||
        venuesStr.includes(q) ||
        (ev.activityLabel || '').toLowerCase().includes(q) ||
        (ev.group || '').toLowerCase().includes(q) ||
        (ev.campus || '').toLowerCase().includes(q) ||
        dayFull.includes(q) ||
        (ev.day || '').toLowerCase().includes(q)
      );
    });
  }, [events, activityFilter, dayFilter, search]);

  const countsByActivity = useMemo(() => {
    const c = { ALL: events.length, L: 0, P: 0, T: 0 };
    events.forEach((ev) => {
      const code = ev.activityCode || 'L';
      if (c[code] !== undefined) c[code]++;
    });
    return c;
  }, [events]);

  const groupedDays = useMemo(() => {
    const byDay = {};
    DAYS.forEach((d) => { byDay[d] = []; });
    filteredEvents.forEach((ev) => {
      if (byDay[ev.day]) byDay[ev.day].push(ev);
    });

    const daysToRender = dayFilter === 'ALL' ? orderedDays : [dayFilter];
    return daysToRender.map((dayShort, idx) => {
      const sorted = enrichAndSort(byDay[dayShort] || []);
      const rows = [];
      let runningEndMax = null;

      sorted.forEach((ev) => {
        if (runningEndMax !== null) {
          const gap = ev.startMin - runningEndMax;
          if (gap >= 15) {
            rows.push({ type: 'gap', key: `gap-${dayShort}-${ev.id}`, minutes: gap });
          }
        }
        rows.push({ type: 'event', key: ev.id, ev });
        runningEndMax = runningEndMax === null ? ev.endMin : Math.max(runningEndMax, ev.endMin);
      });

      return {
        dayShort,
        heading: getDayHeading(dayShort, todayShort, dayFilter === 'ALL' ? idx : orderedDays.indexOf(dayShort)),
        count: sorted.length,
        rows,
      };
    });
  }, [filteredEvents, dayFilter, orderedDays, todayShort]);

  const hasActiveFilters = search.trim() !== '' || activityFilter !== 'ALL' || dayFilter !== 'ALL' || selectedModuleFilter !== 'ALL';

  const clearAllFilters = () => {
    setSearch('');
    setActivityFilter('ALL');
    setDayFilter('ALL');
    if (selectedModuleFilter !== 'ALL') onSelectModuleFilter('ALL');
  };

  const jumpToEvent = (ev) => {
    if (!ev) return;
    setActivityFilter('ALL');
    setSearch('');
    if (dayFilter !== 'ALL' && dayFilter !== ev.day) setDayFilter('ALL');
    if (selectedModuleFilter !== 'ALL' && selectedModuleFilter !== ev.title) onSelectModuleFilter('ALL');
    setExpandedId(ev.id);
    requestAnimationFrame(() => {
      const el = rowRefs.current[ev.id];
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  };

  const visibleDaysWithClasses = dayFilter === 'ALL'
    ? groupedDays.filter((g) => g.count > 0)
    : groupedDays;

  const showNowMarker = todayShort && nowMinutes >= DAY_BAR_START && nowMinutes <= DAY_BAR_END;
  const nowPercent = showNowMarker ? ((nowMinutes - DAY_BAR_START) / DAY_BAR_SPAN) * 100 : 0;

  return (
    <div className="clv-root">
      <style>{`
        .clv-root {
          display: flex;
          flex-direction: column;
          gap: 18px;
          max-width: 960px;
          width: 100%;
          margin: 0 auto;
        }

        /* Up Next Header Card */
        .clv-next-card {
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: 14px;
          padding: 18px 20px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .clv-next-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 16px;
          flex-wrap: wrap;
        }
        .clv-next-info {
          display: flex;
          flex-direction: column;
          gap: 4px;
          min-width: 0;
          flex: 1 1 260px;
        }
        .clv-next-kicker {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px;
          font-size: 12.5px;
          color: var(--text-muted);
          font-weight: 500;
        }
        .clv-next-status {
          font-weight: 600;
          color: var(--action-primary);
        }
        .clv-next-status.is-now {
          color: var(--success);
        }
        .clv-next-time-now {
          font-family: var(--font-mono);
          font-variant-numeric: tabular-nums;
          font-size: 12px;
          color: var(--text-secondary);
        }
        .clv-next-headline {
          font-family: var(--font-display);
          font-size: 21px;
          font-weight: 700;
          letter-spacing: -0.025em;
          line-height: 1.2;
          color: var(--text-primary);
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 4px 10px;
        }
        .clv-next-meta {
          font-size: 13.5px;
          color: var(--text-secondary);
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 4px 8px;
          font-variant-numeric: tabular-nums;
        }
        .clv-next-right {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 8px;
          flex-shrink: 0;
        }
        .clv-next-countdown {
          font-family: var(--font-mono);
          font-variant-numeric: tabular-nums;
          font-size: 14px;
          font-weight: 700;
          color: var(--action-primary);
        }
        .clv-next-countdown.is-now {
          color: var(--success);
        }
        .clv-next-action {
          font-family: var(--font-sans);
          font-size: 12.5px;
          font-weight: 600;
          color: var(--action-primary);
          background: var(--bg-subtle);
          border: 1px solid var(--border-color);
          border-radius: 8px;
          padding: 7px 12px;
          cursor: pointer;
          white-space: nowrap;
          transition: background 0.14s ease, border-color 0.14s ease;
        }
        .clv-next-action:hover {
          background: #e3ebf5;
          border-color: var(--border-strong);
        }
        .clv-next-secondary {
          font-size: 12.5px;
          color: var(--text-muted);
          display: flex;
          align-items: center;
          gap: 6px;
        }

        /* Linear day timeline bar (replaces circular dial cleanly) */
        .clv-timeline-wrap {
          display: flex;
          flex-direction: column;
          gap: 6px;
          padding-top: 12px;
          border-top: 1px solid var(--border-subtle);
        }
        .clv-timeline-track {
          position: relative;
          height: 10px;
          background: var(--bg-subtle);
          border: 1px solid var(--border-color);
          border-radius: 6px;
          overflow: visible;
        }
        .clv-timeline-block {
          position: absolute;
          top: -1px;
          bottom: -1px;
          border-radius: 5px;
          border: 1px solid transparent;
          padding: 0;
          cursor: pointer;
          transition: opacity 0.14s ease, transform 0.14s ease;
        }
        .clv-timeline-block:hover {
          transform: scaleY(1.18);
          z-index: 2;
        }
        .clv-timeline-now {
          position: absolute;
          top: -4px;
          bottom: -4px;
          width: 2px;
          background: var(--action-primary);
          border-radius: 2px;
          pointer-events: none;
          z-index: 3;
        }
        .clv-timeline-axis {
          display: flex;
          justify-content: space-between;
          font-family: var(--font-mono);
          font-variant-numeric: tabular-nums;
          font-size: 11px;
          color: var(--text-muted);
        }

        /* Search + Filters header */
        .clv-controls {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .clv-head-row {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
        }
        .clv-title {
          font-family: var(--font-display);
          font-size: 26px;
          font-weight: 700;
          letter-spacing: -0.03em;
          color: var(--text-primary);
          line-height: 1.15;
        }
        .clv-subtitle {
          font-size: 13px;
          color: var(--text-muted);
          font-variant-numeric: tabular-nums;
        }
        .clv-search-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }
        .clv-search-icon {
          position: absolute;
          left: 14px;
          color: var(--text-muted);
          pointer-events: none;
          display: flex;
          align-items: center;
        }
        .clv-search-input {
          width: 100%;
          height: 44px;
          padding: 0 40px 0 40px;
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: 10px;
          font-family: var(--font-sans);
          font-size: 14px;
          color: var(--text-primary);
          transition: border-color 0.14s ease, box-shadow 0.14s ease;
        }
        .clv-search-input::placeholder {
          color: var(--text-muted);
        }
        .clv-search-input:focus {
          outline: none;
          border-color: var(--accent-blue);
          box-shadow: 0 0 0 3px rgba(29, 92, 209, 0.12);
        }
        .clv-search-clear {
          position: absolute;
          right: 6px;
          width: 32px;
          height: 32px;
          border: none;
          background: transparent;
          color: var(--text-muted);
          border-radius: 6px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .clv-search-clear:hover {
          background: var(--bg-subtle);
          color: var(--text-primary);
        }

        .clv-filter-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px 16px;
          flex-wrap: wrap;
        }
        .clv-filter-group {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
        }
        .clv-filter-btn {
          font-family: var(--font-sans);
          font-size: 13px;
          font-weight: 600;
          padding: 7px 14px;
          min-height: 36px;
          border-radius: 8px;
          border: 1px solid var(--border-color);
          background: var(--bg-surface);
          color: var(--text-secondary);
          cursor: pointer;
          white-space: nowrap;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
        }
        .clv-filter-btn:hover {
          background: var(--bg-subtle);
          color: var(--text-primary);
        }
        .clv-filter-btn.active {
          background: var(--action-primary);
          border-color: var(--action-primary);
          color: #ffffff;
        }
        .clv-filter-count {
          font-family: var(--font-mono);
          font-size: 11px;
          font-variant-numeric: tabular-nums;
          opacity: 0.72;
        }
        .clv-day-group {
          display: inline-flex;
          background: var(--bg-subtle);
          border: 1px solid var(--border-color);
          border-radius: 9px;
          padding: 3px;
          gap: 2px;
        }
        .clv-day-btn {
          font-family: var(--font-sans);
          font-size: 12.5px;
          font-weight: 600;
          padding: 5px 10px;
          border: none;
          background: transparent;
          color: var(--text-muted);
          border-radius: 6px;
          cursor: pointer;
          white-space: nowrap;
          transition: background 0.12s ease, color 0.12s ease;
        }
        .clv-day-btn:hover {
          color: var(--text-primary);
        }
        .clv-day-btn.active {
          background: var(--bg-surface);
          color: var(--action-primary);
          box-shadow: 0 1px 2px rgba(13, 27, 46, 0.08);
        }

        .clv-active-filter-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 9px 14px;
          background: var(--accent-blue-subtle);
          border: 1px solid #bfdbfe;
          border-radius: 10px;
          font-size: 13px;
          color: var(--action-primary);
        }
        .clv-text-btn {
          background: none;
          border: none;
          font: inherit;
          font-size: 13px;
          font-weight: 600;
          color: var(--accent-blue);
          cursor: pointer;
          white-space: nowrap;
          padding: 2px 4px;
        }
        .clv-text-btn:hover {
          text-decoration: underline;
        }

        /* Chronological Day Sections & Accordion Feed */
        .clv-feed {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .clv-day-section {
          display: flex;
          flex-direction: column;
        }
        .clv-day-header {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 12px;
          padding: 0 4px 8px;
        }
        .clv-day-heading {
          font-family: var(--font-display);
          font-size: 17px;
          font-weight: 700;
          letter-spacing: -0.02em;
          color: var(--action-primary);
        }
        .clv-day-heading.is-today {
          color: var(--accent-blue);
        }
        .clv-day-count {
          font-size: 12.5px;
          color: var(--text-muted);
          font-variant-numeric: tabular-nums;
        }

        .clv-day-list {
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: 14px;
          overflow: hidden;
        }
        .clv-item + .clv-item,
        .clv-gap + .clv-item,
        .clv-item + .clv-gap {
          border-top: 1px solid var(--border-subtle);
        }

        .clv-row-btn {
          width: 100%;
          display: grid;
          grid-template-columns: 74px minmax(0, 1fr) auto;
          align-items: center;
          gap: 14px;
          padding: 15px 18px;
          background: transparent;
          border: none;
          text-align: left;
          cursor: pointer;
          color: inherit;
          transition: background 0.14s ease;
        }
        .clv-row-btn:hover {
          background: #f9fbfd;
        }
        .clv-row-btn:focus-visible {
          outline: 2px solid var(--accent-blue);
          outline-offset: -2px;
        }
        .clv-item.is-now .clv-row-btn {
          background: #f4faf6;
        }
        .clv-item.is-clash .clv-row-btn {
          background: #fef8f8;
        }

        .clv-time-col {
          display: flex;
          flex-direction: column;
          gap: 2px;
          font-family: var(--font-mono);
          font-variant-numeric: tabular-nums;
        }
        .clv-time-start {
          font-size: 14.5px;
          font-weight: 700;
          color: var(--text-primary);
          line-height: 1.2;
        }
        .clv-time-dur {
          font-size: 11px;
          color: var(--text-muted);
        }

        .clv-main-col {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
        .clv-row-title-line {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .clv-swatch {
          width: 9px;
          height: 9px;
          border-radius: 3px;
          flex-shrink: 0;
          border: 1px solid transparent;
        }
        .clv-module-title {
          font-family: var(--font-display);
          font-size: 16px;
          font-weight: 700;
          color: var(--text-primary);
          letter-spacing: -0.015em;
          line-height: 1.25;
        }
        .clv-state-note {
          font-size: 12px;
          font-weight: 600;
          color: var(--success);
        }
        .clv-state-note.is-clash {
          color: var(--danger);
        }
        .clv-row-sub {
          font-size: 13.5px;
          color: var(--text-secondary);
          line-height: 1.4;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .clv-chevron {
          color: var(--text-muted);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.16s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .clv-item.is-open .clv-chevron {
          transform: rotate(180deg);
          color: var(--action-primary);
        }

        /* Expanded details panel */
        .clv-details {
          padding: 0 18px 16px 106px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          background: #fbfcfe;
        }
        .clv-item.is-now .clv-details {
          background: #f4faf6;
        }
        .clv-item.is-clash .clv-details {
          background: #fef8f8;
        }
        .clv-detail-lines {
          display: flex;
          flex-direction: column;
          gap: 4px;
          font-size: 13.5px;
          color: var(--text-secondary);
          line-height: 1.5;
        }
        .clv-detail-strong {
          font-family: var(--font-mono);
          font-variant-numeric: tabular-nums;
          font-size: 12.5px;
          color: var(--text-primary);
        }
        .clv-detail-actions {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
          padding-top: 2px;
        }
        .clv-module-btn {
          font-family: var(--font-sans);
          font-size: 13px;
          font-weight: 600;
          padding: 7px 14px;
          border-radius: 8px;
          background: var(--action-primary);
          border: 1px solid var(--action-primary);
          color: #ffffff;
          cursor: pointer;
          white-space: nowrap;
          transition: background 0.14s ease;
        }
        .clv-module-btn:hover {
          background: var(--action-primary-hover);
        }
        .clv-secondary-btn {
          font-family: var(--font-sans);
          font-size: 13px;
          font-weight: 600;
          padding: 7px 14px;
          border-radius: 8px;
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          color: var(--text-primary);
          cursor: pointer;
          white-space: nowrap;
          transition: background 0.14s ease, border-color 0.14s ease;
        }
        .clv-secondary-btn:hover {
          background: var(--bg-subtle);
          border-color: var(--border-strong);
        }

        /* Quiet Free-Time Gap Row */
        .clv-gap {
          padding: 10px 18px 10px 106px;
          font-size: 12.5px;
          font-weight: 500;
          color: var(--text-muted);
          background: #fafbfd;
          font-variant-numeric: tabular-nums;
        }

        /* Empty / Free Day State */
        .clv-empty {
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: 14px;
          padding: 36px 24px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
        }
        .clv-empty-title {
          font-family: var(--font-display);
          font-size: 17px;
          font-weight: 700;
          color: var(--text-primary);
        }
        .clv-empty-desc {
          font-size: 13.5px;
          color: var(--text-secondary);
          max-width: 360px;
          line-height: 1.5;
        }

        @media (max-width: 640px) {
          .clv-root { gap: 14px; }
          .clv-next-card { padding: 13px 14px; gap: 10px; }
          .clv-next-top {
            flex-direction: row;
            align-items: center;
            flex-wrap: nowrap;
            gap: 10px;
          }
          .clv-next-info { flex: 1 1 auto; min-width: 0; gap: 3px; }
          .clv-next-headline { font-size: 18px; }
          .clv-next-meta { font-size: 12.5px; }
          .clv-next-right {
            flex-direction: column;
            align-items: flex-end;
            justify-content: center;
            gap: 4px;
            flex-shrink: 0;
          }
          .clv-next-countdown { font-size: 12px; }
          .clv-next-action { min-height: 38px; padding: 6px 11px; font-size: 12px; }
          .clv-timeline-wrap { padding-top: 9px; gap: 4px; }
          .clv-title { font-size: 22px; }
          .clv-search-input { font-size: 16px; height: 46px; }
          .clv-filter-row { flex-direction: column; align-items: stretch; gap: 8px; }
          .clv-filter-group {
            display: grid;
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: 6px;
          }
          .clv-filter-btn {
            justify-content: center;
            padding: 8px 6px;
            min-height: 42px;
            font-size: 12.5px;
          }
          .clv-filter-count { display: none; }
          .clv-day-group {
            display: grid;
            grid-template-columns: repeat(6, minmax(0, 1fr));
            width: 100%;
          }
          .clv-day-btn {
            padding: 8px 2px;
            min-height: 40px;
            text-align: center;
            font-size: 12px;
          }
          .clv-row-btn {
            grid-template-columns: 58px minmax(0, 1fr) auto;
            gap: 10px;
            padding: 14px 12px;
            min-height: 62px;
          }
          .clv-time-start { font-size: 13.5px; }
          .clv-module-title { font-size: 15.5px; }
          .clv-row-sub {
            white-space: normal;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
          }
          .clv-details { padding: 0 14px 14px 14px; }
          .clv-detail-actions .clv-module-btn,
          .clv-detail-actions .clv-secondary-btn {
            flex: 1 1 auto;
            min-height: 44px;
            text-align: center;
          }
          .clv-gap { padding: 9px 14px 9px 80px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .clv-root * { transition: none !important; }
        }
      `}</style>

      {/* Up Next Summary Card */}
      {upNext && (
        <section className="clv-next-card" aria-label="Next class">
          <div className="clv-next-top">
            <div className="clv-next-info">
              <div className="clv-next-kicker">
                <span className={`clv-next-status ${upNext.kind === 'in_class' ? 'is-now' : ''}`}>
                  {upNext.statusLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span className="clv-next-time-now">{formatClock(nowMinutes)}</span>
                {selectedSemester && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{selectedSemester === 'S1' ? 'Semester 1' : 'Semester 2'}</span>
                  </>
                )}
              </div>

              <div className="clv-next-headline">
                <span
                  className="clv-swatch"
                  style={{
                    width: 11,
                    height: 11,
                    background: upNext.primary.theme.border,
                    borderColor: upNext.primary.theme.text,
                  }}
                  aria-hidden="true"
                />
                <span>{upNext.primary.title}</span>
                <span style={{ fontWeight: 500, fontSize: 15, color: 'var(--text-secondary)' }}>
                  {upNext.primary.activityLabel}
                </span>
              </div>

              <div className="clv-next-meta">
                <span className="font-mono">
                  {upNext.primaryDay !== todayShort ? `${upNext.primaryDay} ` : ''}
                  {formatClock(upNext.primary.startMin)}–{formatClock(upNext.primary.endMin)}
                </span>
                {upNext.primary.room && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{upNext.primary.room}</span>
                  </>
                )}
                {upNext.primary.group && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{upNext.primary.group}</span>
                  </>
                )}
              </div>

              {upNext.secondary && (
                <div className="clv-next-secondary">
                  <span>
                    {upNext.secondary.prefix}: {formatClock(upNext.secondary.ev.startMin)} {upNext.secondary.ev.title} ({upNext.secondary.ev.activityLabel})
                  </span>
                </div>
              )}
            </div>

            <div className="clv-next-right">
              <span className={`clv-next-countdown ${upNext.kind === 'in_class' ? 'is-now' : ''}`}>
                {upNext.countdown}
              </span>
              <button
                type="button"
                className="clv-next-action"
                onClick={() => jumpToEvent(upNext.primary)}
              >
                View
              </button>
            </div>
          </div>

          {todayShort && upNext.todayClasses.length > 0 && (
            <div className="clv-timeline-wrap" aria-label="Today timeline">
              <div className="clv-timeline-track">
                {upNext.todayClasses.map((ev) => {
                  const leftPct = Math.max(0, Math.min(100, ((ev.startMin - DAY_BAR_START) / DAY_BAR_SPAN) * 100));
                  const rightPct = Math.max(leftPct + 1.5, Math.min(100, ((ev.endMin - DAY_BAR_START) / DAY_BAR_SPAN) * 100));
                  return (
                    <button
                      key={`bar-${ev.id}`}
                      type="button"
                      className="clv-timeline-block"
                      title={`${ev.title} ${ev.activityLabel} · ${formatClock(ev.startMin)}–${formatClock(ev.endMin)}${ev.room ? ` · ${ev.room}` : ''}`}
                      aria-label={`Jump to ${ev.title} at ${formatClock(ev.startMin)}`}
                      onClick={() => jumpToEvent(ev)}
                      style={{
                        left: `${leftPct}%`,
                        width: `${rightPct - leftPct}%`,
                        background: ev.theme.bg,
                        borderColor: ev.theme.border,
                      }}
                    />
                  );
                })}
                {showNowMarker && (
                  <span
                    className="clv-timeline-now"
                    style={{ left: `${nowPercent}%` }}
                    aria-hidden="true"
                  />
                )}
              </div>
              <div className="clv-timeline-axis">
                <span>07:30</span>
                <span>10:30</span>
                <span>13:30</span>
                <span>16:30</span>
                <span>18:30</span>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Heading, Search & Filter Controls */}
      <div className="clv-controls">
        <div className="clv-head-row">
          <h2 className="clv-title">Your classes</h2>
          <span className="clv-subtitle">
            {filteredEvents.length === allEvents.length
              ? `${allEvents.length} session${allEvents.length === 1 ? '' : 's'} this week`
              : `Showing ${filteredEvents.length} of ${allEvents.length} sessions`}
          </span>
        </div>

        <div className="clv-search-wrap">
          <span className="clv-search-icon" aria-hidden="true">
            <Icons.Search />
          </span>
          <input
            type="text"
            className="clv-search-input"
            placeholder="Module, venue, group or day…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search classes by module, venue, group, or day"
          />
          {search && (
            <button
              type="button"
              className="clv-search-clear"
              onClick={() => setSearch('')}
              aria-label="Clear search"
            >
              <Icons.Close />
            </button>
          )}
        </div>

        <div className="clv-filter-row">
          <div className="clv-filter-group" role="group" aria-label="Filter by class type">
            {ACTIVITY_FILTERS.map((f) => {
              const active = activityFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  className={`clv-filter-btn ${active ? 'active' : ''}`}
                  aria-pressed={active}
                  onClick={() => setActivityFilter(f.id)}
                >
                  <span>{f.label}</span>
                  <span className="clv-filter-count">{countsByActivity[f.id]}</span>
                </button>
              );
            })}
          </div>

          <div className="clv-day-group" role="group" aria-label="Filter by day">
            <button
              type="button"
              className={`clv-day-btn ${dayFilter === 'ALL' ? 'active' : ''}`}
              aria-pressed={dayFilter === 'ALL'}
              onClick={() => setDayFilter('ALL')}
            >
              All
            </button>
            {DAYS.map((d) => (
              <button
                key={d}
                type="button"
                className={`clv-day-btn ${dayFilter === d ? 'active' : ''}`}
                aria-pressed={dayFilter === d}
                onClick={() => setDayFilter(d)}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {selectedModuleFilter !== 'ALL' && (
          <div className="clv-active-filter-bar">
            <span>Filtered to <strong>{selectedModuleFilter}</strong></span>
            <button
              type="button"
              className="clv-text-btn"
              onClick={() => onSelectModuleFilter('ALL')}
            >
              Show all modules
            </button>
          </div>
        )}
      </div>

      {/* Chronological Class Feed */}
      <div className="clv-feed">
        {visibleDaysWithClasses.length > 0 && (dayFilter !== 'ALL' || visibleDaysWithClasses.some((g) => g.count > 0)) ? (
          visibleDaysWithClasses.map((group) => (
            <section key={group.dayShort} className="clv-day-section">
              <div className="clv-day-header">
                <h3 className={`clv-day-heading ${group.dayShort === todayShort ? 'is-today' : ''}`}>
                  {group.heading}
                </h3>
                <span className="clv-day-count">
                  {group.count === 0 ? 'Free day' : `${group.count} class${group.count === 1 ? '' : 'es'}`}
                </span>
              </div>

              {group.count > 0 ? (
                <div className="clv-day-list">
                  {group.rows.map((row) => {
                    if (row.type === 'gap') {
                      return (
                        <div key={row.key} className="clv-gap">
                          Free for {formatDuration(row.minutes)}
                        </div>
                      );
                    }

                    const ev = row.ev;
                    const isOpen = expandedId === ev.id;
                    const isClash = clashingEventIds.has(ev.id);
                    const isNow = todayShort === ev.day && ev.startMin <= nowMinutes && nowMinutes < ev.endMin;
                    const panelId = `clv-panel-${ev.id.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
                    const isModuleFocused = selectedModuleFilter === ev.title;

                    return (
                      <div
                        key={row.key}
                        ref={(node) => { if (node) rowRefs.current[ev.id] = node; }}
                        className={`clv-item${isOpen ? ' is-open' : ''}${isNow ? ' is-now' : ''}${isClash ? ' is-clash' : ''}`}
                      >
                        <button
                          type="button"
                          className="clv-row-btn"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => setExpandedId(isOpen ? null : ev.id)}
                        >
                          <div className="clv-time-col">
                            <span className="clv-time-start">{formatClock(ev.startMin)}</span>
                            {ev.durationMin >= 90 && (
                              <span className="clv-time-dur">{formatDuration(ev.durationMin)}</span>
                            )}
                          </div>

                          <div className="clv-main-col">
                            <div className="clv-row-title-line">
                              <span
                                className="clv-swatch"
                                style={{
                                  background: ev.theme.bg,
                                  borderColor: ev.theme.text,
                                }}
                                aria-hidden="true"
                              />
                              <span className="clv-module-title">{ev.title}</span>
                              {isNow && <span className="clv-state-note">Now</span>}
                              {isClash && <span className="clv-state-note is-clash">Clash</span>}
                            </div>
                            <div className="clv-row-sub">
                              {ev.activityLabel}
                              {ev.room ? ` · ${ev.room}` : ''}
                            </div>
                          </div>

                          <span className="clv-chevron" aria-hidden="true">
                            <Icons.ChevronDown />
                          </span>
                        </button>

                        {isOpen && (
                          <div id={panelId} className="clv-details">
                            <div className="clv-detail-lines">
                              <div>
                                <span className="clv-detail-strong">
                                  {formatClock(ev.startMin)}–{formatClock(ev.endMin)}
                                </span>
                                {' · '}
                                <span>{formatDuration(ev.durationMin)}</span>
                                {ev.group && (
                                  <>
                                    {' · '}
                                    <span>Group {ev.group}</span>
                                  </>
                                )}
                                {ev.semester && (
                                  <>
                                    {' · '}
                                    <span>{ev.semester}</span>
                                  </>
                                )}
                              </div>
                              <div>
                                {[
                                  ev.venues && ev.venues.length > 0 ? ev.venues.join(', ') : null,
                                  ev.campus || null,
                                  ev.language || null,
                                ].filter(Boolean).join(' · ')}
                              </div>
                              {isClash && (
                                <div style={{ color: 'var(--danger)', fontWeight: 600 }}>
                                  Overlaps with another session at this time.
                                </div>
                              )}
                            </div>

                            <div className="clv-detail-actions">
                              <button
                                type="button"
                                className="clv-module-btn"
                                onClick={() => onSelectModuleFilter(isModuleFocused ? 'ALL' : ev.title)}
                              >
                                {isModuleFocused ? 'Show all modules' : `All ${ev.title}`}
                              </button>
                              <button
                                type="button"
                                className="clv-secondary-btn"
                                onClick={() => onInspectEvent(ev)}
                              >
                                Full details
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="clv-empty">
                  <div className="clv-empty-title">No classes on {FULL_DAY_NAMES[group.dayShort]}</div>
                  <div className="clv-empty-desc">
                    {hasActiveFilters
                      ? 'Nothing matches your current search or filters on this day.'
                      : 'Enjoy your free day — you have zero scheduled sessions.'}
                  </div>
                  {hasActiveFilters && (
                    <button type="button" className="btn btn-sm" onClick={clearAllFilters}>
                      Clear filters
                    </button>
                  )}
                </div>
              )}
            </section>
          ))
        ) : (
          <div className="clv-empty">
            <div className="clv-empty-title">No matching classes</div>
            <div className="clv-empty-desc">
              Try a different module code, venue, or clear your active filters to see your full week.
            </div>
            {hasActiveFilters && (
              <button type="button" className="btn btn-sm" onClick={clearAllFilters}>
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default ClassListView;
