import React, { useMemo, useState } from 'react';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const PERIOD_COUNT = 10;

// Period n starts at 07:30 + (n - 1) hours and lasts 50 minutes.
const fmt = (mins) => `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
const periodStart = (p) => 450 + (p - 1) * 60;
const periodEnd = (p) => periodStart(p) + 50;

const MODULES = [
  { code: 'COS 132', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af', swatch: '#3b82f6', room: 'IT 2-26' },
  { code: 'WTW 114', bg: '#f0fdf4', border: '#bbf7d0', text: '#166534', swatch: '#22c55e', room: 'Centenary 4-15' },
  { code: 'STK 110', bg: '#fffbeb', border: '#fde68a', text: '#92400e', swatch: '#f59e0b', room: 'Aldoel 2-14' },
  { code: 'INF 154', bg: '#faf5ff', border: '#e9d5ff', text: '#6b21a8', swatch: '#a855f7', room: 'IT 4-40' },
];
const TYPES = { L: 'Lecture', P: 'Practical', T: 'Tutorial' };
const SHORT_TYPES = { L: 'Lec', P: 'Prac', T: 'Tut' };

// One string per weekday (Mon to Fri). Token = module index, type, period or period-range.
// Every option has the same 17 periods of teaching so the comparison is fair.
const RAW = {
  morning: [
    ['0L1 1L2 2L3', '3L1 1L2 0P3-4', '0L1 2P2-3 1T4', '1L1 3L2 2L3', '0L1 3P2-3'],
    ['3L1 0L2 1L3 2L4', '0L1 1L2 3P3-4', '2P1-2 1T3', '1L1 0L2 2L3', '3L1 0P2-3'],
    ['0L1 1L2 3L3 0P4-5', '1L1 2L2 3P3-4', '0L1 2P2-3 1T4', '1L1 0L2 2L3', '3L1'],
  ],
  afternoon: [
    ['0L5 1L6 2L7 0P8-9', '3L5 1L6 2P7-8', '0L5 3P6-7 1T9', '1L5 3L6 2L7', '0L5'],
    ['3L5 0L6 1L7 2L8', '0L6 1L7 0P8-9', '2P6-7 1T8', '1L6 0L7 2L8', '3L6 3P7-8'],
    ['0L5 1L6 2L7', '3L5 0L6 1L7 0P9-10', '2P5-6 1T7', '1L6 2L7 3L8', '0L6 3P7-8'],
  ],
  freeday: [
    ['0L2 1L3 2L4 3L6 0P7-8', '0L2 1L3 2P5-6 3P7-8', '', '0L3 1L4 2L5 3L6 1T7', ''],
    ['', '0L3 1L4 2L5 0P7-8', '3L2 0L3 1L4 2P6-7 1T8', '0L3 1L4 2L5 3L6 3P7-8', ''],
    ['0L2 1L3 2L4 3L5 0P7-8', '', '0L2 1L3 2P5-6 3P7-8', '', '0L2 1L3 2L4 3L5 1T6'],
  ],
  earlyfriday: [
    ['0L2 1L3 2L5 0P7-8', '3L3 1L4 2P6-7', '0L2 3P4-5 1T7', '0L3 1L4 3L6', '2L1'],
    ['0L2 1L3 0P5-6', '0L3 1L4 2P6-7', '1L3 3P5-6 1T8', '0L2 3L4 2L5', '3L1 2L2'],
    ['2L3 3L4 0P6-7', '0L2 1L3 3P5-6', '0L3 2L4 2P6-7 1T9', '1L3 3L5', '0L1 1L2'],
  ],
};

const parse = (week) =>
  week.flatMap((day, d) =>
    day
      .split(' ')
      .filter(Boolean)
      .map((tok) => {
        const [, m, t, a, b] = tok.match(/^(\d)([LPT])(\d+)(?:-(\d+))?$/);
        const start = Number(a);
        const end = b ? Number(b) : start;
        return { day: d, start, end, mod: MODULES[Number(m)], type: t };
      })
  );

export const PREFERENCES = [
  { id: 'morning', label: 'Morning', blurb: 'Everything starts at 07:30 and wraps up before lunch, so your afternoons are yours.' },
  { id: 'afternoon', label: 'Afternoon', blurb: 'Nothing before 11:30. Sleep in, then work through a compact afternoon block.' },
  { id: 'freeday', label: 'Free Day', blurb: 'Classes are packed into three days, which frees up two whole weekdays.' },
  { id: 'earlyfriday', label: 'Early Friday', blurb: 'Mondays to Thursdays carry the load so Friday is done by mid-morning.' },
];

function summarise(sessions) {
  const days = DAYS.map((_, d) => sessions.filter((s) => s.day === d));
  const free = days.map((s, d) => (s.length === 0 ? d : -1)).filter((d) => d >= 0);
  const first = Math.min(...sessions.map((s) => s.start));
  const last = Math.max(...sessions.map((s) => s.end));
  const fri = days[4];
  return {
    free,
    starts: fmt(periodStart(first)),
    ends: fmt(periodEnd(last)),
    friday: fri.length ? fmt(periodEnd(Math.max(...fri.map((s) => s.end)))) : null,
  };
}

export function TimetableDemo({ onLaunchGenerator, preference, onPreferenceChange }) {
  const [localPref, setLocalPref] = useState('morning');
  const pref = preference ?? localPref;
  const [option, setOption] = useState(0);

  const setPref = (id) => {
    setOption(0);
    onPreferenceChange ? onPreferenceChange(id) : setLocalPref(id);
  };

  const options = useMemo(() => Object.fromEntries(Object.entries(RAW).map(([k, v]) => [k, v.map(parse)])), []);
  const current = PREFERENCES.find((p) => p.id === pref) ?? PREFERENCES[0];
  const sessions = options[current.id][option] ?? options[current.id][0];
  const stats = summarise(sessions);
  const total = options[current.id].length;

  const statItems = [
    { label: 'Days off', value: stats.free.length ? stats.free.map((d) => DAYS[d]).join(' + ') : 'None' },
    { label: 'Earliest start', value: stats.starts },
    { label: 'Latest finish', value: stats.ends },
    { label: 'Friday ends', value: stats.friday ?? 'Day off' },
  ];

  return (
    <div className="td-root">
      <style>{`
        .td-root { max-width: 980px; margin: 0 auto; background: #fff; border: 1px solid var(--ss-line, #e2e7ef); border-radius: 16px; overflow: hidden; font-family: var(--ss-font-body, 'Plus Jakarta Sans', sans-serif); }
        .td-top { padding: 20px 20px 0; display: flex; flex-direction: column; gap: 14px; }
        .td-tabs { display: flex; flex-wrap: wrap; gap: 4px; background: var(--ss-subtle, #eff3f8); padding: 4px; border: 1px solid var(--ss-line, #e2e7ef); border-radius: 10px; }
        .td-tab { flex: 1 1 110px; font: inherit; font-size: 13.5px; font-weight: 600; color: var(--ss-ink-secondary, #43536b); background: transparent; border: none; border-radius: 7px; padding: 9px 12px; cursor: pointer; transition: background .14s ease, color .14s ease; }
        .td-tab:hover { color: var(--ss-navy, #0d3460); }
        .td-tab[aria-selected="true"] { background: var(--ss-navy, #0d3460); color: #fff; }
        .td-blurb { font-size: 14px; color: var(--ss-ink-secondary, #43536b); margin: 0; min-height: 22px; line-height: 1.5; }
        .td-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; }
        .td-stat { background: var(--ss-canvas, #f6f8fb); border: 1px solid var(--ss-line, #e2e7ef); border-radius: 10px; padding: 11px 14px; }
        .td-stat-label { font-family: var(--ss-font-mono, 'JetBrains Mono', monospace); font-size: 10.5px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--ss-ink-muted, #64748b); }
        .td-stat-value { font-family: var(--ss-font-display, 'Bricolage Grotesque', sans-serif); font-size: 17px; font-weight: 700; color: var(--ss-navy, #0d3460); margin-top: 2px; font-variant-numeric: tabular-nums; }
        .td-legend { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 18px; padding: 14px 20px 0; font-size: 12px; color: #475569; }
        .td-legend-modules { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; }
        .td-legend-item { display: inline-flex; align-items: center; gap: 6px; font-family: var(--ss-font-mono, 'JetBrains Mono', monospace); font-size: 11.5px; font-weight: 600; color: #334155; }
        .td-legend-swatch { width: 10px; height: 10px; border-radius: 3px; border: 1px solid; flex-shrink: 0; }
        .td-legend-key { color: #64748b; font-size: 11.5px; }
        .td-scroll { overflow-x: auto; -webkit-overflow-scrolling: touch; padding: 12px 20px 6px; }
        .td-grid { display: grid; grid-template-columns: 56px repeat(5, minmax(128px, 1fr)); grid-template-rows: 34px repeat(${PERIOD_COUNT}, minmax(54px, auto)); min-width: 720px; border-top: 1px solid #e2e7ef; border-left: 1px solid #e2e7ef; border-radius: 10px; overflow: hidden; background: #fff; }
        .td-head, .td-time, .td-cell { border-right: 1px solid #e2e7ef; border-bottom: 1px solid #e2e7ef; }
        .td-head { display: flex; align-items: center; justify-content: center; font-family: var(--ss-font-mono, 'JetBrains Mono', monospace); font-size: 11px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: #43536b; background: #f8fafc; }
        .td-head.is-off { color: #94a3b8; }
        .td-head.is-friday-hl { color: #1d5cd1; background: #eff6ff; border-bottom-color: #bfdbfe; }
        .td-time { font-family: var(--ss-font-mono, 'JetBrains Mono', monospace); font-size: 10.5px; font-variant-numeric: tabular-nums; line-height: 1.2; color: #64748b; display: flex; align-items: center; justify-content: center; text-align: center; background: #fafbfd; position: sticky; left: 0; z-index: 3; }
        .td-cell { background: #fff; }
        .td-off { grid-row: 2 / span ${PERIOD_COUNT}; display: flex; align-items: center; justify-content: center; font-size: 12.5px; font-weight: 600; color: #94a3b8; background: repeating-linear-gradient(45deg, #f8fafc, #f8fafc 8px, #f1f5f9 8px, #f1f5f9 16px); border-right: 1px solid #e2e7ef; border-bottom: 1px solid #e2e7ef; z-index: 1; }
        .td-session { z-index: 2; margin: 3px; border-radius: 7px; padding: 6px 8px; border: 1px solid; display: flex; flex-direction: column; justify-content: center; gap: 2px; min-width: 0; animation: td-in .2s ease both; }
        .td-session.is-multi { justify-content: space-between; padding: 7px 8px; }
        .td-session-top { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; min-width: 0; }
        .td-session-code { font-family: var(--ss-font-mono, 'JetBrains Mono', monospace); font-size: 11.5px; font-weight: 700; line-height: 1.2; letter-spacing: -0.01em; white-space: nowrap; }
        .td-session-type { font-size: 10px; font-weight: 600; line-height: 1.2; opacity: 0.78; white-space: nowrap; }
        .td-session-room { font-size: 11px; font-weight: 500; color: #334155; line-height: 1.25; white-space: normal; overflow-wrap: break-word; }
        .td-session-time { font-family: var(--ss-font-mono, 'JetBrains Mono', monospace); font-size: 10px; color: #64748b; line-height: 1.2; font-variant-numeric: tabular-nums; margin-top: 2px; }
        @keyframes td-in { from { opacity: 0; transform: scale(.98); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: reduce) { .td-session { animation: none; } }
        .td-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 20px 20px; }
        .td-nav { display: inline-flex; align-items: center; gap: 10px; }
        .td-nav button { font: inherit; width: 36px; height: 36px; border-radius: 9px; border: 1px solid var(--ss-line-strong, #cbd3e1); background: #fff; color: var(--ss-navy, #0d3460); cursor: pointer; font-size: 17px; }
        .td-nav button:hover { border-color: var(--ss-navy, #0d3460); background: var(--ss-subtle, #eff3f8); }
        .td-nav span { font-family: var(--ss-font-mono, 'JetBrains Mono', monospace); font-size: 12.5px; font-weight: 600; color: var(--ss-ink-secondary, #43536b); min-width: 96px; text-align: center; font-variant-numeric: tabular-nums; }
        .td-cta { font: inherit; font-size: 13.5px; font-weight: 600; background: var(--ss-navy, #0d3460); color: #fff; border: none; border-radius: 10px; padding: 11px 20px; cursor: pointer; transition: background .14s ease; }
        .td-cta:hover { background: var(--ss-navy-hover, #144985); }
        .td-note { font-size: 12px; color: var(--ss-ink-muted, #64748b); padding: 0 20px 16px; margin: 0; }
        .td-root button:focus-visible { outline: 2px solid var(--ss-cobalt, #1d5cd1); outline-offset: 2px; }
        @media (max-width: 640px) {
          .td-root { border-radius: 14px; }
          .td-top { padding: 14px 14px 0; gap: 12px; }
          .td-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
          .td-tab { min-height: 44px; font-size: 13px; padding: 8px 10px; }
          .td-blurb { font-size: 13px; min-height: 0; }
          .td-stats { grid-template-columns: 1fr 1fr; gap: 8px; }
          .td-stat { padding: 9px 11px; }
          .td-stat-value { font-size: 15px; }
          .td-legend { padding: 12px 14px 0; gap: 6px 12px; }
          .td-legend-key { display: none; }
          .td-scroll { padding: 10px 14px 6px; }
          .td-grid { min-width: 680px; grid-template-columns: 50px repeat(5, minmax(124px, 1fr)); }
          .td-foot { flex-direction: column; align-items: stretch; padding: 12px 14px 16px; gap: 10px; }
          .td-nav { justify-content: center; }
          .td-nav button { width: 44px; height: 44px; }
          .td-cta { width: 100%; min-height: 46px; }
          .td-note { padding: 0 14px 14px; }
        }
      `}</style>

      <div className="td-top">
        <div className="td-tabs" role="tablist" aria-label="Schedule preference">
          {PREFERENCES.map((p) => (
            <button key={p.id} role="tab" aria-selected={p.id === current.id} className="td-tab" onClick={() => setPref(p.id)}>
              {p.label}
            </button>
          ))}
        </div>
        <p className="td-blurb" aria-live="polite">{current.blurb}</p>
        <div className="td-stats">
          {statItems.map((s) => (
            <div key={s.label} className="td-stat">
              <div className="td-stat-label">{s.label}</div>
              <div className="td-stat-value">{s.value}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="td-legend" aria-label="Module legend">
        <div className="td-legend-modules">
          {MODULES.map((m) => (
            <span key={m.code} className="td-legend-item">
              <span className="td-legend-swatch" style={{ background: m.bg, borderColor: m.border }} aria-hidden="true" />
              {m.code}
            </span>
          ))}
        </div>
        <span className="td-legend-key">Lec = Lecture · Prac = Practical · Tut = Tutorial</span>
      </div>

      <div className="td-scroll">
        <div className="td-grid" key={`${current.id}-${option}`}>
          <div className="td-head" style={{ gridColumn: 1, gridRow: 1 }} />
          {DAYS.map((d, i) => (
            <div
              key={d}
              className={`td-head${stats.free.includes(i) ? ' is-off' : ''}${current.id === 'earlyfriday' && i === 4 ? ' is-friday-hl' : ''}`}
              style={{ gridColumn: i + 2, gridRow: 1 }}
            >
              {d}
            </div>
          ))}
          {Array.from({ length: PERIOD_COUNT }, (_, p) => (
            <React.Fragment key={p}>
              <div className="td-time" style={{ gridColumn: 1, gridRow: p + 2 }}>{fmt(periodStart(p + 1))}</div>
              {DAYS.map((d, i) => (
                <div key={d} className="td-cell" style={{ gridColumn: i + 2, gridRow: p + 2 }} />
              ))}
            </React.Fragment>
          ))}
          {stats.free.map((d) => (
            <div key={d} className="td-off" style={{ gridColumn: d + 2 }}>Free day</div>
          ))}
          {sessions.map((s, i) => {
            const isMulti = s.end > s.start;
            const timeRange = `${fmt(periodStart(s.start))}–${fmt(periodEnd(s.end))}`;
            return (
              <div
                key={i}
                className={`td-session${isMulti ? ' is-multi' : ''}`}
                title={`${s.mod.code} ${TYPES[s.type]} · ${s.mod.room} · ${timeRange}`}
                style={{
                  gridColumn: s.day + 2,
                  gridRow: `${s.start + 1} / ${s.end + 2}`,
                  background: s.mod.bg,
                  borderColor: s.mod.border,
                  color: s.mod.text,
                }}
              >
                <div>
                  <div className="td-session-top">
                    <span className="td-session-code">{s.mod.code}</span>
                    <span className="td-session-type">{SHORT_TYPES[s.type]}</span>
                  </div>
                  <div className="td-session-room">{s.mod.room}</div>
                </div>
                {isMulti && <div className="td-session-time">{timeRange}</div>}
              </div>
            );
          })}
        </div>
      </div>

      <div className="td-foot">
        <div className="td-nav">
          <button type="button" aria-label="Previous option" onClick={() => setOption((option - 1 + total) % total)}>‹</button>
          <span>Option {option + 1} of {total}</span>
          <button type="button" aria-label="Next option" onClick={() => setOption((option + 1) % total)}>›</button>
        </div>
        <button type="button" className="td-cta" onClick={onLaunchGenerator}>Generate yours from your PDF →</button>
      </div>
      <p className="td-note">Sample modules and venues for illustration. Your real timetable comes from your own PDF.</p>
    </div>
  );
}

export default TimetableDemo;
