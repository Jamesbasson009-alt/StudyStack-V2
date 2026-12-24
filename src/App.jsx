import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { generateTimetable, isMatchingSemester, parseTimeRange } from './lib/timetableGenerator.js';
import { exportTimetablePdf } from './lib/timetablePdf.js';
import { parsePdf } from './lib/pdfParser.js';
import { buildCsv } from './lib/pdfTableParser.js';
import { LandingPage } from './pages/LandingPage.jsx';
import { AuthPage } from './pages/AuthPage.jsx';
import { EmailConfirmedPage } from './pages/EmailConfirmedPage.jsx';
import { BooksPage } from './pages/BooksPage.jsx';
import { LegalPage } from './pages/LegalPage.jsx';
import { GuidePage } from './pages/GuidePage.jsx';
import { clearAuthLanding, getAuthLanding, getSession, onSessionChange, signOut } from './lib/auth.js';
import { loadTimetable, saveTimetable } from './lib/timetableStore.js';
import { DAYS, PERIODS, MODULE_THEMES, recordsToEvents } from './lib/timetableEvents.js';
import { useHashRoute } from './lib/useHashRoute.js';
import { useSeo } from './lib/useSeo.js';
import { Icons } from './components/Icons.jsx';
import { EventInspector } from './components/EventInspector.jsx';
import { GeneratingOverlay } from './components/GeneratingOverlay.jsx';
import { PortalGuideModal } from './components/PortalGuideModal.jsx';
import { FriendsModal, useFriendsShare } from './components/FriendsModal.jsx';
import { ClassListView } from './components/ClassListView.jsx';

function GeneratorSeo() {
  useSeo({
    title: 'Timetable Generator | StudyStack',
    description: 'Generate your clash-free University of Pretoria timetable.',
    path: '/generator',
    noindex: true,
  });
  return null;
}

function App() {
  const { currentView, navigateTo } = useHashRoute();

  // Auth: the signed-in student (or null), and whether the stored session has finished loading.
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  // Set when this visit came from the link in a confirmation email (see EmailConfirmedPage).
  const [authLanding, setAuthLanding] = useState(() => getAuthLanding());

  useEffect(() => {
    let live = true;
    getSession()
      .then((s) => {
        if (live) {
          setSession(s);
          setAuthReady(true);
        }
      })
      .catch(() => {
        if (live) setAuthReady(true);
      });
    const stop = onSessionChange((s) => {
      setSession(s);
      setAuthReady(true);
    });
    return () => {
      live = false;
      stop();
    };
  }, []);

  const [activeTab, setActiveTab] = useState('list'); // 'list' | 'grid' | 'table'
  const [uploadState, setUploadState] = useState('idle'); // 'idle' | 'processing' | 'done'
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [parsedData, setParsedData] = useState(null);
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedModuleFilter, setSelectedModuleFilter] = useState('ALL');
  const [selectedSemester, setSelectedSemester] = useState(null); // null | 'S1' | 'S2'

  // Student's active enrolled modules
  const [enrolledModules, setEnrolledModules] = useState([]);
  const [setupEnrolledModules, setSetupEnrolledModules] = useState([]);

  // Modules that allow mixing lecture groups across periods (e.g. L1 from G01, L2 from G02)
  const [mixableModules, setMixableModules] = useState([]);
  const [setupMixableModules, setSetupMixableModules] = useState([]);

  // Selected group allocations: { [unitKey]: groupCode }
  const [selectedGroups, setSelectedGroups] = useState({});

  // 4 Optimization Preferences: 'morning' | 'afternoon' | 'free_day' | 'early_friday'
  const [schedulePreference, setSchedulePreference] = useState('morning');
  const [setupSemester, setSetupSemester] = useState('S2');
  const [setupPreference, setSetupPreference] = useState('morning');
  const [generatorResult, setGeneratorResult] = useState(null);

  // Active solution index when multiple clash-free solutions are found
  const [solutionIndex, setSolutionIndex] = useState(0);

  const [guideOpen, setGuideOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [busyLabel, setBusyLabel] = useState('');
  const [hydrated, setHydrated] = useState(false); // saved timetable has been loaded (or there was none)

  const fileInputRef = useRef(null);
  const menuRef = useRef(null);
  const solverTimerRef = useRef(null);

  useEffect(() => () => {
    if (solverTimerRef.current) clearTimeout(solverTimerRef.current);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onPointerDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const records = parsedData?.records || [];

  // Semester distribution stats (matches isMatchingSemester: Y/J apply to both S1 and S2)
  const semesterStats = useMemo(() => {
    let s1 = 0;
    let s2 = 0;
    let other = 0;
    records.forEach((r) => {
      const s = (r.semester || '').toUpperCase().trim();
      const inS1 = isMatchingSemester(s, 'S1');
      const inS2 = isMatchingSemester(s, 'S2');
      if (inS1) s1++;
      if (inS2) s2++;
      if (!inS1 && !inS2) other++;
    });
    return { s1, s2, other, total: records.length };
  }, [records]);

  // All distinct modules in the dataset for the chosen setup semester
  const availableModulesForSemester = useMemo(() => {
    const targetSem = setupSemester || 'S2';
    const matching = records.filter(r => isMatchingSemester(r.semester, targetSem));
    return Array.from(new Set(matching.map(r => r.module))).sort();
  }, [records, setupSemester]);

  // Consistent module themes map
  const moduleThemesMap = useMemo(() => {
    const map = {};
    let idx = 0;
    records.forEach((r) => {
      if (!map[r.module]) {
        map[r.module] = MODULE_THEMES[idx % MODULE_THEMES.length];
        idx++;
      }
    });
    return map;
  }, [records]);

  // Modules and their breakdown of activities (L, P, T) and available groups (per period if mixed)
  const moduleActivityGroups = useMemo(() => {
    const semesterSubset = selectedSemester
      ? records.filter((r) => isMatchingSemester(r.semester, selectedSemester) && enrolledModules.includes(r.module))
      : records;

    const map = {};
    semesterSubset.forEach((r) => {
      if (!map[r.module]) {
        map[r.module] = { L: {}, P: new Set(), T: new Set(), other: new Set() };
      }
      const act = r.activity || 'L';
      const grp = r.group || 'G01';
      const period = r.period || (act + '1');
      if (act === 'L') {
        if (!map[r.module].L[period]) map[r.module].L[period] = new Set();
        map[r.module].L[period].add(grp);
      } else if (map[r.module][act]) {
        map[r.module][act].add(grp);
      } else {
        map[r.module].other.add(grp);
      }
    });

    return Object.keys(map).sort().map((mod) => {
      const isMixed = mixableModules.includes(mod);
      const lecturePeriods = {};
      Object.keys(map[mod].L || {}).sort().forEach(p => {
        lecturePeriods[p] = Array.from(map[mod].L[p]).sort();
      });

      const allLectureGroups = Array.from(
        new Set(Object.values(map[mod].L || {}).flatMap(s => Array.from(s)))
      ).sort();

      const activities = {};
      if (isMixed && Object.keys(lecturePeriods).length > 1) {
        Object.entries(lecturePeriods).forEach(([p, grps]) => {
          activities[p] = { label: `Lecture (${p})`, unitKey: `${mod}_L_${p}`, groups: grps, isPeriod: true };
        });
      } else if (allLectureGroups.length > 0) {
        activities.L = { label: 'Lecture', unitKey: `${mod}_L`, groups: allLectureGroups, isPeriod: false };
      }

      ['P', 'T'].forEach((act) => {
        const list = Array.from(map[mod][act] || []).sort();
        if (list.length > 0) {
          activities[act] = {
            label: act === 'P' ? 'Practical' : 'Tutorial',
            unitKey: `${mod}_${act}`,
            groups: list,
            isPeriod: false
          };
        }
      });

      const otherList = Array.from(map[mod].other || []).sort();
      if (otherList.length > 0) {
        activities.other = {
          label: 'Other',
          unitKey: `${mod}_other`,
          groups: otherList,
          isPeriod: false
        };
      }

      return {
        module: mod,
        isMixed,
        theme: moduleThemesMap[mod] || MODULE_THEMES[0],
        activities,
        hasMultipleLecturePeriods: Object.keys(lecturePeriods).length > 1
      };
    });
  }, [records, selectedSemester, enrolledModules, mixableModules, moduleThemesMap]);

  // Run solver for a specific module list, semester, preference, and mixable list
  const runSolverNow = (targetModules, targetSemester, targetPref, targetMixable) => {
    const mods = targetModules && targetModules.length > 0 ? targetModules : availableModulesForSemester;
    const sem = targetSemester || selectedSemester || 'S2';
    const pref = targetPref || schedulePreference || 'morning';
    const mixMods = targetMixable !== undefined ? targetMixable : mixableModules;

    const res = generateTimetable(records, mods, pref, sem, mixMods);
    setGeneratorResult(res);
    setSchedulePreference(pref);
    setSelectedSemester(sem);
    setEnrolledModules(mods);
    setMixableModules(mixMods);
    setSolutionIndex(0);

    if (res.selectedGroupsMap && Object.keys(res.selectedGroupsMap).length > 0) {
      setSelectedGroups(res.selectedGroupsMap);
    }
    return res;
  };

  // Shows the spinner, then runs the solver on the next tick so the overlay can paint first.
  const runSolver = (targetModules, targetSemester, targetPref, targetMixable, label = 'Updating timetable…') => {
    if (solverTimerRef.current) clearTimeout(solverTimerRef.current);
    setBusyLabel(label);
    solverTimerRef.current = setTimeout(() => {
      solverTimerRef.current = null;
      try {
        runSolverNow(targetModules, targetSemester, targetPref, targetMixable);
      } finally {
        setBusyLabel('');
      }
    }, 40);
  };

  // Auto-generate and populate timetable with chosen semester, preference, and mixable modules
  const handleApplySetup = () => {
    const sem = setupSemester || 'S2';
    const pref = setupPreference || 'morning';
    const mods = setupEnrolledModules.length > 0 ? setupEnrolledModules : availableModulesForSemester;
    const mixMods = setupMixableModules.filter(m => mods.includes(m));
    runSolver(mods, sem, pref, mixMods, 'Generating your timetable…');
  };

  // Switch between schedule preferences (Morning / Afternoon / Free Day / Early Fri)
  const handleTogglePreference = (newPref) => {
    if (!selectedSemester || !records.length) return;
    runSolver(enrolledModules, selectedSemester, newPref, mixableModules);
  };

  const handleSwitchSemester = (newSem) => {
    const matching = records.filter(r => isMatchingSemester(r.semester, newSem));
    const newMods = Array.from(new Set(matching.map(r => r.module))).sort();
    const newMix = mixableModules.filter(m => newMods.includes(m));
    setSelectedModuleFilter('ALL');
    runSolver(newMods, newSem, schedulePreference, newMix);
  };

  // Toggle mixable status for a module in active timetable
  const handleToggleMixableModule = (mod) => {
    let nextMix;
    if (mixableModules.includes(mod)) {
      nextMix = mixableModules.filter(m => m !== mod);
    } else {
      nextMix = [...mixableModules, mod].sort();
    }
    setMixableModules(nextMix);
    runSolver(enrolledModules, selectedSemester, schedulePreference, nextMix);
  };

  // Switch solution from the clash-free solution list
  const handleSelectSolution = (index) => {
    if (!generatorResult?.allSolutions || !generatorResult.allSolutions[index]) return;
    setSolutionIndex(index);
    const sol = generatorResult.allSolutions[index];
    if (sol.selectedGroupsMap) {
      setSelectedGroups(sol.selectedGroupsMap);
    }
  };

  // Toggle module on/off in the active timetable
  const handleToggleModule = (mod) => {
    let nextMods;
    if (enrolledModules.includes(mod)) {
      nextMods = enrolledModules.filter(m => m !== mod);
    } else {
      nextMods = [...enrolledModules, mod].sort();
    }
    const nextMix = mixableModules.filter(m => nextMods.includes(m));
    setEnrolledModules(nextMods);
    setMixableModules(nextMix);
    if (selectedModuleFilter === mod) {
      setSelectedModuleFilter('ALL');
    }
    if (nextMods.length === 0) {
      setSelectedGroups({});
      setGeneratorResult(null);
      setSolutionIndex(0);
      return;
    }
    runSolver(nextMods, selectedSemester, schedulePreference, nextMix);
  };

  // Manually override group for an activity or period unitKey
  const handleManualGroupChange = (unitKey, groupCode) => {
    setSelectedGroups(prev => ({
      ...prev,
      [unitKey]: groupCode
    }));
  };

  // Every session for the chosen modules and groups. This is what gets shared with friends,
  // so it ignores the "focus on one module" filter used by the grid.
  const baseEvents = useMemo(() => {
    if (!records.length || !selectedSemester || !enrolledModules.length) return [];

    let subset = records.filter((r) =>
      isMatchingSemester(r.semester, selectedSemester) &&
      enrolledModules.includes(r.module)
    );

    // STRICT SINGLE-GROUP FILTER:
    // If module is mixed and activity is 'L', check unitKey `${module}_L_${period}`
    // Otherwise check `${module}_${activity}`
    subset = subset.filter((r) => {
      const act = r.activity || 'L';
      const isMixed = mixableModules.includes(r.module) && act === 'L';
      const period = r.period || (act + '1');
      const unitKey = isMixed ? `${r.module}_${act}_${period}` : `${r.module}_${act}`;
      const chosenGroup = isMixed
        ? (selectedGroups[unitKey] || selectedGroups[`${r.module}_${act}`])
        : selectedGroups[unitKey];
      if (chosenGroup) {
        return r.group === chosenGroup;
      }
      return true;
    });

    return recordsToEvents(subset, moduleThemesMap);
  }, [records, selectedSemester, enrolledModules, selectedGroups, mixableModules, moduleThemesMap]);

  const events = useMemo(
    () => (selectedModuleFilter === 'ALL' ? baseEvents : baseEvents.filter((e) => e.title === selectedModuleFilter)),
    [baseEvents, selectedModuleFilter]
  );

  // Friends: sharing link, friend list, free-time comparison.
  const share = useFriendsShare({
    userKey: session?.email || null,
    events: baseEvents,
    semester: selectedSemester,
    ready: records.length > 0 && Boolean(selectedSemester),
  });

  // Restore the signed-in student's saved timetable.
  useEffect(() => {
    if (!session?.email) {
      setHydrated(false);
      return undefined;
    }
    let live = true;
    (async () => {
      try {
        const saved = await loadTimetable();
        if (!live || !saved?.parsedData?.records?.length) return;
        const s = saved.settings || {};
        setParsedData(saved.parsedData);
        setSelectedFileName(s.fileName || saved.parsedData.originalName || '');
        setUploadState('done');
        initSetup(saved.parsedData.records);
        if (s.semester) {
          setSelectedSemester(s.semester);
          setEnrolledModules(s.enrolledModules || []);
          setMixableModules(s.mixableModules || []);
          setSelectedGroups(s.selectedGroups || {});
          setSchedulePreference(s.preference || 'morning');
          setSetupPreference(s.preference || 'morning');
        }
      } catch (e) {
        console.error('Could not load saved timetable:', e);
      } finally {
        if (live) setHydrated(true);
      }
    })();
    return () => {
      live = false;
    };
  }, [session?.email]);

  // Save changes back (debounced). Waits for the restore above so it never overwrites it with nothing.
  useEffect(() => {
    if (!hydrated || !session?.email || !parsedData?.records?.length) return undefined;
    const t = setTimeout(() => {
      saveTimetable({
        parsedData,
        settings: {
          fileName: selectedFileName,
          semester: selectedSemester,
          preference: schedulePreference,
          enrolledModules,
          mixableModules,
          selectedGroups,
        },
      }).catch((e) => console.error('Could not save timetable:', e));
    }, 1200);
    return () => clearTimeout(t);
  }, [hydrated, session?.email, parsedData, selectedFileName, selectedSemester, schedulePreference, enrolledModules, mixableModules, selectedGroups]);

  const handleSignOut = async () => {
    if (solverTimerRef.current) {
      clearTimeout(solverTimerRef.current);
      solverTimerRef.current = null;
    }
    await signOut();
    setParsedData(null);
    setSelectedSemester(null);
    setEnrolledModules([]);
    setSetupEnrolledModules([]);
    setMixableModules([]);
    setSetupMixableModules([]);
    setSelectedGroups({});
    setGeneratorResult(null);
    setSolutionIndex(0);
    setSelectedFileName('');
    setSelectedEvent(null);
    setSelectedModuleFilter('ALL');
    setSearchFilter('');
    setUploadError('');
    setUploadState('idle');
    setBusyLabel('');
    setMenuOpen(false);
    setGuideOpen(false);
    setActiveTab('list');
    setHydrated(false);
    navigateTo('landing');
  };

  const schedule = useMemo(() => {
    const grid = Array.from({ length: PERIODS.length }, () =>
      Array.from({ length: DAYS.length }, () => [])
    );

    events.forEach((event) => {
      const dayIndex = DAYS.indexOf(event.day);
      const periodIndex = PERIODS.indexOf(event.time);
      if (dayIndex >= 0 && periodIndex >= 0) {
        grid[periodIndex][dayIndex].push(event);
      }
    });
    return grid;
  }, [events]);

  const { clashingEventIds, totalClashes } = useMemo(() => {
    const clashIds = new Set();
    let pairCount = 0;
    const byDay = {};
    events.forEach((ev) => {
      const range = parseTimeRange(ev.fullTime || ev.time);
      const start = range.startMinutes;
      const end = range.durationMinutes > 0 ? range.endMinutes : start + (ev.duration || 1) * 60;
      if (!byDay[ev.day]) byDay[ev.day] = [];
      byDay[ev.day].push({ ev, start, end });
    });
    Object.values(byDay).forEach((dayItems) => {
      for (let i = 0; i < dayItems.length; i++) {
        for (let j = i + 1; j < dayItems.length; j++) {
          const a = dayItems[i];
          const b = dayItems[j];
          if (a.ev.id === b.ev.id) continue;
          if (a.start < b.end && b.start < a.end) {
            clashIds.add(a.ev.id);
            clashIds.add(b.ev.id);
            pairCount++;
          }
        }
      }
    });
    return { clashingEventIds: clashIds, totalClashes: pairCount };
  }, [events]);

  // Picks the dominant semester and pre-selects its modules on the setup screen.
  const initSetup = (recs) => {
    let s1Count = 0, s2Count = 0;
    recs.forEach((r) => {
      const s = (r.semester || '').toUpperCase().trim();
      if (s.startsWith('S1') || s.startsWith('Q1') || s.startsWith('Q2')) s1Count++;
      if (s.startsWith('S2') || s.startsWith('Q3') || s.startsWith('Q4')) s2Count++;
    });
    const detectedSem = s2Count >= s1Count ? 'S2' : 'S1';
    setSetupSemester(detectedSem);
    const detectedMods = Array.from(
      new Set(recs.filter((r) => isMatchingSemester(r.semester, detectedSem)).map((r) => r.module))
    ).sort();
    setSetupEnrolledModules(detectedMods);
    // Mixing lecture groups is opt-in: nothing is selected until the student chooses modules.
    setSetupMixableModules([]);
    setMixableModules([]);
  };

  const handleFile = async (file) => {
    if (!file) return;
    const name = file.name || '';
    const isPdf = file.type === 'application/pdf' || name.toLowerCase().endsWith('.pdf');
    const startsWithRequired = name.toUpperCase().startsWith('UP_MOD_XLS');
    if (!isPdf || !startsWithRequired) {
      setUploadError('Filename must start with UP_MOD_XLS and have a .pdf extension.');
      return;
    }
    const previousFileName = selectedFileName;
    const previousState = uploadState;
    setUploadError('');

    try {
      setUploadState('processing');
      // Parse 100% in-browser before clearing any currently loaded timetable so a
      // corrupt replacement PDF never wipes out the student's working schedule.
      const data = await parsePdf(file);

      setSelectedFileName(file.name);
      setSelectedEvent(null);
      setSelectedSemester(null);
      setSelectedGroups({});
      setGeneratorResult(null);
      setSolutionIndex(0);
      setParsedData(data);
      setUploadState('done');
      setSelectedModuleFilter('ALL');

      initSetup(data.records);
    } catch (e) {
      console.error('Client-side PDF parse error:', e);
      setUploadError('Error parsing PDF: ' + (e.message || 'unknown error'));
      setSelectedFileName(previousFileName);
      setUploadState(previousState === 'processing' ? 'idle' : previousState);
    }
  };

  const onFileInputChange = (e) => {
    const f = e.target.files && e.target.files[0];
    handleFile(f);
    e.target.value = '';
  };

  const onDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    handleFile(f);
  };

  const onDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const downloadFile = (content, fileName, mimeType) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadPdf = async () => {
    if (!schedule || !selectedSemester) return;
    setIsExporting(true);
    try {
      // Yield one frame so the "Generating PDF…" label paints before building the document.
      await new Promise((resolve) => requestAnimationFrame(resolve));
      exportTimetablePdf({
        schedule,
        clashingEventIds,
        totalClashes,
        totalSessions: events.length,
        selectedSemester,
        schedulePreference,
        selectedModuleFilter,
      });
    } catch (err) {
      console.error('PDF export failed:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const filteredTableRecords = useMemo(() => {
    if (!searchFilter.trim()) return records;
    const q = searchFilter.toLowerCase();
    return records.filter(
      (r) =>
        r.module.toLowerCase().includes(q) ||
        r.venue.toLowerCase().includes(q) ||
        r.group.toLowerCase().includes(q) ||
        r.day.toLowerCase().includes(q) ||
        r.activity.toLowerCase().includes(q)
    );
  }, [records, searchFilter]);

  const curSolution = generatorResult?.allSolutions?.[solutionIndex] || generatorResult?.bestSolution;

  // The page the confirmation email links to. It comes first, even if the person is already signed in.
  if (authLanding) {
    const leaveLanding = (view) => {
      clearAuthLanding();
      setAuthLanding(null);
      navigateTo(view);
    };
    return (
      <EmailConfirmedPage
        landing={authLanding}
        onContinue={() => leaveLanding('generator')}
        onSignIn={() => leaveLanding('auth')}
      />
    );
  }

  // Public pages: they don't need to wait for the stored session.
  if (currentView === 'books') {
    return <BooksPage session={session} authChecked={authReady} onNavigate={navigateTo} />;
  }
  if (currentView === 'guide') {
    return <GuidePage onNavigate={navigateTo} />;
  }
  if (currentView === 'terms' || currentView === 'privacy') {
    return <LegalPage page={currentView} onNavigate={navigateTo} />;
  }

  // Wait for the stored session to load so a signed-in person never sees a flash of the sign-in form.
  if (!authReady && currentView !== 'landing') return null;

  // The generator needs an account; anyone who isn't signed in is sent to sign in first.
  if (!session && (currentView === 'auth' || currentView === 'generator')) {
    return (
      <AuthPage
        onAuthenticated={(s) => {
          setSession(s);
          navigateTo('generator');
        }}
        onBack={() => navigateTo('landing')}
        onNavigate={navigateTo}
      />
    );
  }

  if (currentView === 'landing') {
    return (
      <LandingPage
        onLaunchGenerator={() => navigateTo(session ? 'generator' : 'auth')}
        onNavigate={navigateTo}
      />
    );
  }

  return (
    <div className="app-shell">
      <GeneratorSeo />
      <style>{`
        :root {
          --font-sans: var(--ss-font-body, 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif);
          --font-display: var(--ss-font-display, 'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif);
          --font-mono: var(--ss-font-mono, 'JetBrains Mono', 'SFMono-Regular', Menlo, Monaco, Consolas, monospace);
          --bg-canvas: var(--ss-canvas, #f6f8fb);
          --bg-surface: var(--ss-surface, #ffffff);
          --bg-subtle: var(--ss-subtle, #eff3f8);
          --border-color: var(--ss-line, #e2e7ef);
          --border-subtle: #edf1f6;
          --border-strong: var(--ss-line-strong, #cbd3e1);
          --text-primary: var(--ss-ink, #0d1b2e);
          --text-secondary: var(--ss-ink-secondary, #43536b);
          --text-muted: var(--ss-ink-muted, #64748b);
          --accent-blue: var(--ss-cobalt, #1d5cd1);
          --accent-blue-subtle: #eff6ff;
          --success: var(--ss-ok, #15803d);
          --success-bg: var(--ss-ok-bg, #f0fdf4);
          --success-border: var(--ss-ok-line, #bbf7d0);
          --danger: var(--ss-err, #b91c1c);
          --danger-bg: var(--ss-err-bg, #fef2f2);
          --danger-border: var(--ss-err-line, #fecaca);
          --action-primary: var(--ss-navy, #0d3460);
          --action-primary-hover: var(--ss-navy-hover, #144985);
        }

        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        body {
          font-family: var(--font-sans);
          font-size: 14px;
          background: var(--bg-canvas);
          color: var(--text-primary);
          line-height: 1.5;
          -webkit-font-smoothing: antialiased;
        }

        .app-shell {
          display: flex;
          flex-direction: column;
          min-height: 100vh;
          min-height: 100dvh;
        }

        /* Top Header Bar */
        .header-bar {
          height: 60px;
          background: rgba(255, 255, 255, 0.94);
          backdrop-filter: blur(8px);
          border-bottom: 1px solid var(--border-color);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 20px;
          position: sticky;
          top: 0;
          z-index: 40;
          gap: 12px;
        }

        .header-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
        }

        .brand-logo-mark {
          width: 34px;
          height: 34px;
          background: #ffffff;
          border-radius: 9px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid var(--border-color);
          overflow: hidden;
          flex-shrink: 0;
        }

        .brand-text-block {
          display: flex;
          flex-direction: column;
          gap: 1px;
        }

        .brand-title-row {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .brand-title-main {
          font-family: var(--font-display);
          font-size: 18px;
          font-weight: 700;
          color: var(--action-primary);
          letter-spacing: -0.025em;
        }

        .brand-subtext {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--text-muted);
        }

        .header-left {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }

        .header-home-link {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-family: var(--font-sans);
          font-size: 13px;
          font-weight: 500;
          color: var(--text-secondary);
          background: transparent;
          border: none;
          border-left: 1px solid var(--border-color);
          padding: 4px 0 4px 12px;
          cursor: pointer;
          white-space: nowrap;
          transition: color 0.14s ease;
        }

        .header-home-link:hover {
          color: var(--action-primary);
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
          position: relative;
        }

        .header-center-tabs {
          display: inline-flex;
          align-items: center;
          gap: 2px;
          background: var(--bg-subtle);
          border: 1px solid var(--border-color);
          border-radius: 10px;
          padding: 3px;
        }

        .view-tab-btn {
          font-family: var(--font-sans);
          font-size: 13px;
          font-weight: 600;
          color: var(--text-secondary);
          background: transparent;
          border: none;
          border-radius: 7px;
          padding: 6px 12px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          white-space: nowrap;
          transition: background 0.12s ease, color 0.12s ease, box-shadow 0.12s ease;
        }

        .view-tab-btn:hover {
          color: var(--text-primary);
        }

        .view-tab-btn.active {
          background: var(--bg-surface);
          color: var(--action-primary);
          box-shadow: 0 1px 2px rgba(13, 27, 46, 0.08);
        }

        /* User / Controls Dropdown Menu */
        .user-menu-wrap {
          position: relative;
        }

        .user-menu-trigger {
          font-family: var(--font-sans);
          font-size: 13px;
          font-weight: 600;
          color: var(--text-primary);
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: 9px;
          padding: 6px 11px;
          min-height: 38px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          white-space: nowrap;
          transition: background 0.12s ease, border-color 0.12s ease;
        }

        .user-menu-trigger:hover,
        .user-menu-trigger[aria-expanded="true"] {
          background: var(--bg-subtle);
          border-color: var(--border-strong);
        }

        .user-menu-trigger:focus-visible {
          outline: 2px solid var(--accent-blue);
          outline-offset: 2px;
        }

        .user-menu-label-desktop {
          font-family: var(--font-mono);
          font-size: 12.5px;
          font-weight: 600;
          color: var(--action-primary);
        }

        .user-menu-label-mobile {
          display: none;
          font-size: 13px;
          font-weight: 600;
          color: var(--text-primary);
        }

        .user-menu-chevron {
          display: inline-flex;
          color: var(--text-muted);
          transition: transform 0.15s ease;
        }

        .user-menu-trigger[aria-expanded="true"] .user-menu-chevron {
          transform: rotate(180deg);
          color: var(--action-primary);
        }

        .user-menu-backdrop {
          display: none;
        }

        .user-menu-panel {
          position: absolute;
          top: calc(100% + 8px);
          right: 0;
          width: 304px;
          max-height: calc(100dvh - 76px);
          overflow-y: auto;
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: 14px;
          box-shadow: 0 12px 32px rgba(13, 27, 46, 0.14), 0 2px 6px rgba(13, 27, 46, 0.06);
          z-index: 60;
          padding: 6px;
          display: flex;
          flex-direction: column;
        }

        .menu-section {
          padding: 8px 10px;
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .menu-section + .menu-section {
          border-top: 1px solid var(--border-subtle);
        }

        .menu-section-mobile-only {
          display: none;
        }

        .menu-pref-mobile-only {
          display: none;
        }

        .sidebar-pref-section {
          display: block;
        }

        .sidebar-pref-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 6px;
        }

        .sidebar-pref-btn {
          font-family: var(--font-sans);
          font-size: 12.5px;
          font-weight: 600;
          color: var(--text-secondary);
          background: var(--bg-canvas);
          border: 1px solid var(--border-color);
          border-radius: 8px;
          padding: 8px 10px;
          min-height: 36px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          white-space: nowrap;
          transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease;
        }

        .sidebar-pref-btn:hover {
          background: var(--bg-subtle);
          border-color: var(--border-strong);
          color: var(--text-primary);
        }

        .sidebar-pref-btn.active {
          background: var(--accent-blue-subtle);
          border-color: var(--action-primary);
          color: var(--action-primary);
          box-shadow: 0 0 0 1px var(--action-primary);
        }

        .menu-account-email {
          font-family: var(--font-mono);
          font-size: 12px;
          color: var(--text-secondary);
          overflow-wrap: anywhere;
        }

        .menu-account-sub {
          font-size: 12px;
          color: var(--text-muted);
        }

        .menu-label {
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-muted);
        }

        .menu-item-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 9px 10px;
          min-height: 40px;
          background: transparent;
          border: none;
          border-radius: 8px;
          font-family: var(--font-sans);
          font-size: 13.5px;
          font-weight: 600;
          color: var(--text-primary);
          cursor: pointer;
          text-align: left;
          transition: background 0.12s ease, color 0.12s ease;
        }

        .menu-item-btn:hover:not(:disabled) {
          background: var(--bg-subtle);
        }

        .menu-item-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .menu-item-left {
          display: inline-flex;
          align-items: center;
          gap: 9px;
        }

        .menu-item-meta {
          font-family: var(--font-mono);
          font-size: 11.5px;
          font-weight: 600;
          color: var(--text-muted);
        }

        .menu-item-primary {
          color: var(--action-primary);
        }

        .menu-item-danger {
          color: var(--danger);
        }

        .menu-view-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 3px;
          background: var(--bg-subtle);
          border: 1px solid var(--border-color);
          border-radius: 9px;
          padding: 3px;
        }

        .menu-sem-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 3px;
          background: var(--bg-subtle);
          border: 1px solid var(--border-color);
          border-radius: 9px;
          padding: 3px;
        }

        .menu-pref-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 4px;
          background: var(--bg-subtle);
          border: 1px solid var(--border-color);
          border-radius: 9px;
          padding: 3px;
        }

        .menu-seg-btn {
          font-family: var(--font-sans);
          font-size: 12.5px;
          font-weight: 600;
          color: var(--text-secondary);
          background: transparent;
          border: none;
          border-radius: 6px;
          padding: 7px 6px;
          min-height: 36px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          white-space: nowrap;
          transition: background 0.12s ease, color 0.12s ease;
        }

        .menu-seg-btn:hover {
          color: var(--text-primary);
        }

        .menu-seg-btn.active {
          background: var(--bg-surface);
          color: var(--action-primary);
          box-shadow: 0 1px 2px rgba(13, 27, 46, 0.08);
        }

        /* Slim conditional notice bar (only when filtered or clashing) */
        .focus-notice-bar {
          margin: 12px 20px 0;
          padding: 9px 14px;
          background: var(--accent-blue-subtle);
          border: 1px solid #bfdbfe;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          font-size: 13px;
          color: var(--action-primary);
        }

        .table-back-mobile {
          display: none;
          align-self: flex-start;
        }

        /* Buttons & Segmented Controls */
        .btn {
          font-family: var(--font-sans);
          font-size: 13px;
          font-weight: 600;
          padding: 7px 13px;
          border-radius: 9px;
          border: 1px solid var(--border-color);
          background: var(--bg-surface);
          color: var(--text-primary);
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          white-space: nowrap;
          transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease;
        }

        .btn:hover {
          background: var(--bg-subtle);
          border-color: var(--border-strong);
        }

        .btn-primary {
          background: var(--action-primary);
          color: #ffffff;
          border-color: var(--action-primary);
        }

        .btn-primary:hover {
          background: var(--action-primary-hover);
          border-color: var(--action-primary-hover);
        }

        .btn-sm {
          font-size: 12px;
          padding: 5px 10px;
          border-radius: 7px;
        }

        .btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .segmented-group {
          display: inline-flex;
          background: var(--bg-subtle);
          border: 1px solid var(--border-color);
          border-radius: 9px;
          padding: 3px;
          gap: 2px;
        }

        .segmented-btn {
          font-family: var(--font-sans);
          font-size: 12px;
          font-weight: 600;
          padding: 5px 10px;
          border-radius: 6px;
          border: none;
          background: transparent;
          color: var(--text-muted);
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          transition: background 0.12s ease, color 0.12s ease;
        }

        .segmented-btn:hover {
          color: var(--text-primary);
        }

        .segmented-btn.active {
          background: var(--bg-surface);
          color: var(--action-primary);
          box-shadow: 0 1px 2px rgba(13, 27, 46, 0.08);
        }

        /* Workstation Layout */
        .workspace-grid {
          display: grid;
          grid-template-columns: 320px 1fr;
          flex: 1;
          min-height: calc(100vh - 58px);
          min-height: calc(100dvh - 58px);
        }

        .sidebar-rail {
          background: var(--bg-surface);
          border-right: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          overflow-y: auto;
          max-height: calc(100vh - 58px);
          max-height: calc(100dvh - 58px);
        }

        .sidebar-section {
          padding: 14px 16px;
          border-bottom: 1px solid var(--border-color);
        }

        .sidebar-heading {
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-muted);
          margin-bottom: 10px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        /* Dropzone Component */
        .dropzone {
          border: 1.5px dashed var(--border-strong);
          background: var(--bg-canvas);
          border-radius: 10px;
          padding: 16px 12px;
          text-align: center;
          cursor: pointer;
          transition: border-color 0.15s ease, background 0.15s ease;
        }

        .dropzone:hover {
          border-color: var(--accent-blue);
          background: #eff6ff;
        }

        .dropzone-label {
          font-size: 13px;
          font-weight: 600;
          color: var(--text-primary);
          margin-top: 6px;
        }

        .dropzone-hint {
          font-size: 11px;
          font-family: var(--font-mono);
          color: var(--text-muted);
          margin-top: 2px;
        }

        .file-status-card {
          margin-top: 10px;
          padding: 10px 12px;
          background: var(--bg-subtle);
          border: 1px solid var(--border-color);
          border-radius: 10px;
          font-size: 12px;
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .file-status-name {
          font-family: var(--font-mono);
          font-weight: 600;
          color: var(--text-primary);
          word-break: break-all;
        }

        .file-status-count {
          color: var(--text-secondary);
          display: flex;
          align-items: center;
          gap: 5px;
          font-variant-numeric: tabular-nums;
        }

        .alert-error {
          margin-top: 10px;
          padding: 10px 12px;
          background: var(--danger-bg);
          border: 1px solid var(--danger-border);
          color: var(--danger);
          font-size: 13px;
          border-radius: 10px;
          display: flex;
          align-items: flex-start;
          gap: 6px;
        }

        /* Schedule Status Banner in Sidebar */
        .schedule-status-banner {
          background: var(--success-bg);
          border: 1px solid var(--success-border);
          padding: 11px 13px;
          border-radius: 10px;
          font-size: 12px;
        }

        .schedule-status-banner.has-clash-banner {
          background: var(--danger-bg);
          border-color: var(--danger-border);
        }

        .schedule-status-title {
          font-weight: 600;
          color: var(--success);
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 3px;
        }

        .schedule-status-title.has-clash-title {
          color: var(--danger);
        }

        .schedule-status-meta {
          color: var(--text-secondary);
          font-family: var(--font-mono);
          font-size: 11.5px;
          line-height: 1.45;
          font-variant-numeric: tabular-nums;
        }

        /* Solution Carousel Navigator */
        .solution-navigator {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: 9px;
          padding: 6px 10px;
          margin-top: 10px;
          gap: 8px;
        }

        .solution-nav-info {
          font-size: 12px;
          font-family: var(--font-mono);
          font-weight: 600;
          color: var(--text-primary);
          text-align: center;
          font-variant-numeric: tabular-nums;
        }

        .enrolled-module-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .enrolled-module-card {
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: 10px;
          padding: 10px 12px;
          transition: border-color 0.12s ease, background 0.12s ease;
        }

        .enrolled-module-card.focused {
          border-color: var(--accent-blue);
          background: #eff6ff;
        }

        .enrolled-module-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 6px;
        }

        .module-swatch {
          width: 10px;
          height: 10px;
          border-radius: 2px;
          border: 1px solid rgba(0, 0, 0, 0.15);
        }

        .mix-toggle-pill {
          font-family: var(--font-mono);
          font-size: 11px;
          font-weight: 500;
          padding: 2px 6px;
          border-radius: 3px;
          border: 1px solid var(--border-color);
          background: var(--bg-subtle);
          color: var(--text-muted);
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          transition: all 0.1s ease;
        }

        .mix-toggle-pill:hover {
          color: var(--text-primary);
          border-color: #94a3b8;
        }

        .mix-toggle-pill.active {
          background: #eff6ff;
          border-color: #bfdbfe;
          color: #0284c7;
          font-weight: 600;
        }

        .activity-selectors-grid {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin-top: 6px;
          border-top: 1px solid var(--border-subtle);
          padding-top: 6px;
        }

        .activity-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          font-size: 12px;
        }

        .activity-label {
          font-family: var(--font-mono);
          font-size: 11px;
          font-weight: 600;
          color: var(--text-muted);
        }

        .group-select {
          font-family: var(--font-mono);
          font-size: 12px;
          padding: 3px 6px;
          border-radius: 3px;
          border: 1px solid var(--border-color);
          background: var(--bg-subtle);
          color: var(--text-primary);
          cursor: pointer;
        }

        /* Setup Workflow Screen (Module Selection + Mixing + Preference) */
        .setup-workflow-card {
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: 16px;
          padding: 36px 32px;
          max-width: 980px;
          margin: 28px auto;
        }

        .setup-workflow-header {
          text-align: center;
          margin-bottom: 26px;
        }

        .setup-workflow-title {
          font-family: var(--font-display);
          font-size: clamp(22px, 2.5vw, 28px);
          font-weight: 700;
          letter-spacing: -0.025em;
          color: var(--text-primary);
          margin-top: 8px;
          margin-bottom: 8px;
          text-wrap: balance;
        }

        .setup-workflow-desc {
          font-size: 14.5px;
          color: var(--text-secondary);
          line-height: 1.55;
          max-width: 58ch;
          margin: 0 auto;
        }

        .setup-steps-grid-3 {
          display: grid;
          grid-template-columns: 1.1fr 1fr 1.1fr;
          gap: 16px;
        }

        .setup-step-card {
          background: var(--bg-canvas);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          padding: 18px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .setup-step-number {
          font-family: var(--font-mono);
          font-size: 11px;
          font-weight: 700;
          color: var(--accent-blue);
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }

        .setup-step-label {
          font-family: var(--font-display);
          font-size: 15.5px;
          font-weight: 700;
          color: var(--text-primary);
        }

        .setup-step-subdesc {
          font-size: 12.5px;
          color: var(--text-muted);
          line-height: 1.45;
        }

        .module-checkbox-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
          gap: 6px;
          max-height: 200px;
          overflow-y: auto;
          padding: 8px;
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: 10px;
        }

        .module-checkbox-label {
          font-family: var(--font-mono);
          font-size: 12px;
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 8px;
          border-radius: 6px;
          cursor: pointer;
          border: 1px solid transparent;
        }

        .module-checkbox-label:hover {
          background: var(--bg-subtle);
        }

        .module-checkbox-label.selected {
          background: #eff6ff;
          border-color: #bfdbfe;
          color: var(--action-primary);
          font-weight: 600;
        }

        .setup-options-group {
          display: flex;
          gap: 8px;
        }

        .setup-options-grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
        }

        .setup-option-btn {
          border: 1px solid var(--border-color);
          background: var(--bg-surface);
          padding: 11px 13px;
          border-radius: 10px;
          cursor: pointer;
          text-align: left;
          transition: border-color 0.12s ease, background 0.12s ease;
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .setup-option-btn:hover {
          border-color: var(--border-strong);
        }

        .setup-option-btn.active {
          border-color: var(--action-primary);
          background: #eff6ff;
          box-shadow: 0 0 0 1px var(--action-primary);
        }

        /* Main Workspace Canvas */
        .main-canvas {
          background: var(--bg-canvas);
          display: flex;
          flex-direction: column;
          overflow-x: auto;
        }

        .canvas-toolbar {
          padding: 10px 20px;
          background: var(--bg-surface);
          border-bottom: 1px solid var(--border-color);
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
        }

        .canvas-meta {
          font-size: 13px;
          color: var(--text-secondary);
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
        }

        .status-chip {
          font-family: var(--font-mono);
          font-size: 11.5px;
          font-weight: 600;
          background: var(--bg-subtle);
          color: var(--action-primary);
          padding: 3px 9px;
          border-radius: 6px;
          border: 1px solid var(--border-color);
          font-variant-numeric: tabular-nums;
        }

        .clash-warning-box {
          margin: 14px 20px 0;
          padding: 12px 16px;
          background: #fef2f2;
          border: 1px solid #fecaca;
          border-radius: 6px;
          font-size: 13px;
          color: #991b1b;
        }

        .clash-warning-box strong {
          display: block;
          margin-bottom: 4px;
        }

        .clash-item-bullet {
          font-family: var(--font-mono);
          font-size: 12px;
          margin-left: 18px;
          margin-top: 3px;
        }

        /* Timetable Schedule Grid */
        .timetable-container {
          padding: 20px;
          flex: 1;
        }

        .timetable-board {
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: 14px;
          overflow-x: auto;
          overflow-y: hidden;
          -webkit-overflow-scrolling: touch;
        }

        .timetable-grid {
          display: grid;
          grid-template-columns: 74px repeat(5, minmax(150px, 1fr));
          border-collapse: collapse;
          width: 100%;
        }

        .grid-header-cell {
          background: var(--bg-subtle);
          color: var(--text-secondary);
          font-size: 11.5px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          padding: 11px 12px;
          border-bottom: 1px solid var(--border-color);
          border-right: 1px solid var(--border-color);
          text-align: center;
        }

        /* Keep the time column and header in view while the days scroll sideways. */
        .time-col-cell, .timetable-grid > .grid-header-cell:first-child {
          position: sticky;
          left: 0;
          z-index: 3;
          box-shadow: 2px 0 6px -2px rgba(13, 27, 46, 0.06);
        }
        .time-col-cell {
          font-family: var(--font-mono);
          font-size: 11.5px;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
          color: var(--text-muted);
          background: var(--bg-subtle);
          padding: 10px 8px;
          border-bottom: 1px solid var(--border-color);
          border-right: 1px solid var(--border-color);
          text-align: center;
          display: flex;
          align-items: flex-start;
          justify-content: center;
        }

        .slot-cell {
          border-bottom: 1px solid var(--border-subtle);
          border-right: 1px solid var(--border-subtle);
          padding: 6px;
          min-height: 94px;
          display: flex;
          flex-direction: column;
          gap: 5px;
          background: var(--bg-surface);
          position: relative;
        }

        .slot-cell.has-clash {
          background: #fff1f2 !important;
          outline: 2px solid #ef4444;
          outline-offset: -2px;
          z-index: 2;
        }

        .clash-indicator-badge {
          font-family: var(--font-mono);
          font-size: 11px;
          font-weight: 600;
          color: #dc2626;
          background: #fef2f2;
          border: 1px solid #fecaca;
          padding: 2px 6px;
          border-radius: 3px;
          margin-bottom: 2px;
          align-self: flex-start;
          line-height: 1.2;
        }

        .clash-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #ef4444;
          display: inline-block;
          flex-shrink: 0;
        }

        .clash-summary-chip {
          font-family: var(--font-mono);
          font-size: 12px;
          font-weight: 600;
          background: #fef2f2;
          color: #dc2626;
          padding: 3px 8px;
          border-radius: 3px;
          border: 1px solid #fecaca;
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }

        /* Class Block Cards */
        .class-block {
          border-radius: 8px;
          padding: 8px 10px;
          border: 1px solid transparent;
          cursor: pointer;
          transition: transform 0.06s ease, border-color 0.12s ease;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-height: 74px;
        }

        .class-block.class-block-clashing {
          border: 1.5px solid #ef4444 !important;
          background: #fff1f2 !important;
        }

        .class-block:hover {
          border-color: var(--border-strong) !important;
        }

        .class-block-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 6px;
        }

        .class-module-title {
          font-family: var(--font-mono);
          font-size: 13px;
          font-weight: 700;
          letter-spacing: -0.01em;
          line-height: 1.25;
        }

        .class-act-badge {
          font-family: var(--font-mono);
          font-size: 10px;
          font-weight: 600;
          opacity: 0.85;
          border: 1px solid currentColor;
          border-radius: 2px;
          padding: 0 4px;
          line-height: 1.2;
        }

        .class-block-body {
          margin-top: 5px;
        }

        .class-venue {
          font-size: 12px;
          font-weight: 500;
          line-height: 1.3;
          color: var(--text-primary);
        }

        .class-group {
          font-size: 11px;
          font-family: var(--font-mono);
          opacity: 0.85;
          margin-top: 2px;
        }

        /* Inspector Drawer / Modal */
        .inspector-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.4);
          backdrop-filter: blur(2px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 100;
          padding: 20px;
        }

        .inspector-panel {
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: 6px;
          width: min(480px, 100%);
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
          overflow: hidden;
        }

        .inspector-header {
          padding: 14px 18px;
          border-bottom: 1px solid var(--border-color);
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: var(--bg-subtle);
        }

        .inspector-title {
          font-family: var(--font-mono);
          font-size: 15px;
          font-weight: 700;
          color: var(--text-primary);
          margin: 0;
        }

        .inspector-close-btn {
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          padding: 4px;
          border-radius: 4px;
          display: flex;
        }

        .inspector-close-btn:hover {
          color: var(--text-primary);
          background: var(--border-color);
        }

        .inspector-grid {
          padding: 18px;
          display: grid;
          grid-template-columns: 110px 1fr;
          row-gap: 12px;
          font-size: 13px;
        }

        .inspector-key {
          color: var(--text-muted);
          font-weight: 500;
        }

        .inspector-val {
          color: var(--text-primary);
          font-weight: 500;
        }

        .inspector-val.mono {
          font-family: var(--font-mono);
        }

        .inspector-footer {
          padding: 12px 18px;
          border-top: 1px solid var(--border-color);
          background: var(--bg-subtle);
          display: flex;
          align-items: center;
          justify-content: flex-end;
        }

        /* Tabular View Page */
        .table-view-container {
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 14px;
          max-width: 1440px;
          width: 100%;
          margin: 0 auto;
        }

        .table-summary-bar {
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: 6px;
          padding: 14px 18px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
        }

        .summary-left {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 14px;
          color: var(--text-primary);
        }

        .summary-badge {
          font-family: var(--font-mono);
          font-size: 12px;
          font-weight: 600;
          color: var(--success);
          background: var(--success-bg);
          border: 1px solid var(--success-border);
          padding: 3px 8px;
          border-radius: 3px;
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }

        .search-control {
          position: relative;
          width: 100%;
        }

        .search-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-muted);
          display: flex;
        }

        .table-search-input {
          width: 100%;
          padding: 10px 14px 10px 36px;
          font-family: var(--font-sans);
          font-size: 13px;
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: 4px;
          color: var(--text-primary);
          outline: none;
        }

        .table-search-input:focus {
          border-color: #94a3b8;
        }

        .data-table-wrap {
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: 14px;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          max-height: calc(100vh - 240px);
        }

        .data-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
          font-variant-numeric: tabular-nums;
          text-align: left;
        }

        .data-table th {
          background: var(--bg-subtle);
          color: var(--text-secondary);
          font-size: 11.5px;
          font-weight: 700;
          letter-spacing: 0.03em;
          text-transform: uppercase;
          padding: 10px 14px;
          position: sticky;
          top: 0;
          border-bottom: 1px solid var(--border-color);
          white-space: nowrap;
          z-index: 10;
        }

        .data-table td {
          padding: 9px 14px;
          height: 40px;
          border-bottom: 1px solid var(--border-subtle);
          color: var(--text-primary);
          white-space: nowrap;
        }

        .data-table tr:hover td {
          background: var(--bg-subtle);
        }

        .badge-tag {
          display: inline-block;
          font-family: var(--font-mono);
          font-size: 11px;
          padding: 2px 6px;
          border-radius: 3px;
          border: 1px solid var(--border-color);
          background: var(--bg-subtle);
          color: var(--text-secondary);
        }

        .badge-l {
          background: #eff6ff;
          border-color: #bfdbfe;
          color: #1e40af;
        }

        .badge-p {
          background: #fffbeb;
          border-color: #fde68a;
          color: #92400e;
        }

        .badge-t {
          background: #faf5ff;
          border-color: #e9d5ff;
          color: #6b21a8;
        }

        .font-mono {
          font-family: var(--font-mono);
        }

        @media (max-width: 860px) {
          .workspace-grid {
            grid-template-columns: 1fr;
            min-height: 0;
          }
          .sidebar-rail {
            border-right: none;
            border-bottom: 1px solid var(--border-color);
            max-height: none;
            overflow-y: visible;
            padding-bottom: env(safe-area-inset-bottom, 0px);
          }
          .main-canvas {
            padding-bottom: env(safe-area-inset-bottom, 0px);
          }
          /* Once a timetable exists, show it first and the module controls underneath. */
          .workspace-grid.has-timetable .main-canvas { order: -1; }
          .workspace-grid.has-timetable .sidebar-rail {
            border-bottom: none;
            border-top: 1px solid var(--border-color);
          }
          .setup-steps-grid,
          .setup-steps-grid-3 {
            grid-template-columns: 1fr;
          }

          /* Header stays a single ultra-calm row; everything else lives in the menu dropdown. */
          .header-bar {
            height: 54px;
            min-height: 54px;
            flex-wrap: nowrap;
            gap: 8px;
            padding: 0 12px;
            position: sticky;
            top: 0;
          }
          .header-center-tabs { display: none; }
          .menu-section-mobile-only { display: flex; }
          .menu-pref-mobile-only { display: flex; flex-direction: column; gap: 7px; }
          .sidebar-pref-section { display: none; }
          .table-back-mobile { display: inline-flex; }
          .user-menu-trigger {
            min-height: 40px;
            padding: 6px 11px;
          }
          .user-menu-backdrop {
            display: block;
            position: fixed;
            inset: 0;
            background: rgba(13, 27, 46, 0.24);
            z-index: 55;
          }
          .user-menu-panel {
            position: fixed;
            top: 58px;
            right: 12px;
            left: 12px;
            width: auto;
            max-width: 380px;
            margin-left: auto;
            max-height: calc(100dvh - 76px);
          }
          .menu-item-btn { min-height: 44px; }
          .menu-seg-btn { min-height: 42px; }
          .focus-notice-bar { margin: 10px 12px 0; }

          .btn { min-height: 40px; }
          .btn-sm { min-height: 38px; }
          .module-checkbox-label { min-height: 40px; padding: 8px 10px; }
          .setup-option-btn { min-height: 48px; padding: 12px 14px; }
          .mix-toggle-pill { min-height: 34px; padding: 4px 8px; }

          .canvas-toolbar { padding: 10px 12px; }
          .timetable-container { padding: 12px; -webkit-overflow-scrolling: touch; }
          .table-view-container { padding: 12px; }
          .data-table-wrap { max-height: none; }
          .setup-workflow-card { padding: 20px 16px; margin: 12px; }
          .clash-warning-box { margin: 12px 12px 0; }

          /* 16px stops iOS Safari zooming the page when a field gets focus. */
          .table-search-input, .group-select { font-size: 16px; min-height: 40px; }
        }

        @media (max-width: 640px) {
          .header-home-link { display: none; }
          .account-chip { display: none; }
          .user-menu-label-desktop { display: none; }
          .user-menu-label-mobile { display: inline; }
          .timetable-grid { grid-template-columns: 52px repeat(5, minmax(132px, 1fr)); }
          .time-col-cell { padding: 10px 4px; font-size: 11px; }
          .setup-options-grid-2 { grid-template-columns: 1fr; }
          .canvas-toolbar {
            flex-direction: column;
            align-items: flex-start;
            gap: 8px;
          }
          .canvas-meta { font-size: 12.5px; }

          /* Class details open as a bottom sheet instead of a floating card. */
          .inspector-overlay { align-items: flex-end; padding: 0; }
          .inspector-panel {
            width: 100%;
            max-height: 85vh;
            max-height: 85dvh;
            overflow-y: auto;
            border-radius: 14px 14px 0 0;
            padding-bottom: env(safe-area-inset-bottom, 0px);
          }
          .inspector-close-btn {
            width: 44px;
            height: 44px;
            align-items: center;
            justify-content: center;
          }
          .inspector-grid { grid-template-columns: 96px 1fr; }
          .inspector-footer .btn { width: 100%; justify-content: center; min-height: 44px; }
        }

        .account-chip {
          font-family: var(--font-mono);
          font-size: 12px;
          color: var(--text-secondary);
          padding: 0 4px;
          white-space: nowrap;
        }
        .guide-link {
          background: none;
          border: none;
          padding: 0;
          margin-top: 8px;
          font: inherit;
          font-size: 12px;
          font-weight: 600;
          color: #2563eb;
          cursor: pointer;
        }
        .guide-link:hover { text-decoration: underline; }
      `}</style>

      {/* Top Utility Header — calm single row, zero horizontal scrolling */}
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        style={{ display: 'none' }}
        onChange={onFileInputChange}
      />
      <header className="header-bar">
        <div className="header-left">
          <div
            className="header-brand"
            onClick={() => navigateTo('landing')}
            style={{ cursor: 'pointer' }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') navigateTo('landing'); }}
            title="Back to StudyStack Landing Page"
          >
            <div className="brand-logo-mark" aria-hidden="true">
              <img src="/studystack-mark.png" alt="StudyStack" width="26" height="26" style={{ objectFit: 'contain', display: 'block' }} />
            </div>
            <div className="brand-text-block">
              <div className="brand-title-row">
                <span className="brand-title-main">StudyStack</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="header-home-link"
            onClick={() => navigateTo('landing')}
            title="Return to StudyStack Home"
          >
            ← Home
          </button>
        </div>

        {records.length > 0 && (
          <div className="header-center-tabs" role="tablist" aria-label="Workspace view">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'list'}
              className={`view-tab-btn ${activeTab === 'list' ? 'active' : ''}`}
              onClick={() => setActiveTab('list')}
            >
              <Icons.List />
              <span>List</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'grid'}
              className={`view-tab-btn ${activeTab === 'grid' ? 'active' : ''}`}
              onClick={() => setActiveTab('grid')}
            >
              <Icons.Calendar />
              <span>Grid</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'table'}
              className={`view-tab-btn ${activeTab === 'table' ? 'active' : ''}`}
              onClick={() => setActiveTab('table')}
            >
              <Icons.Table />
              <span>Records</span>
            </button>
          </div>
        )}

        <div className="header-actions">
          <div className="user-menu-wrap" ref={menuRef}>
            <button
              type="button"
              className="user-menu-trigger"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label="Open menu"
              onClick={() => setMenuOpen((o) => !o)}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
              <span className="user-menu-label-desktop">
                {session?.studentNumber ? `u${session.studentNumber}` : (session?.email || 'Menu')}
              </span>
              <span className="user-menu-label-mobile">Menu</span>
              <span className="user-menu-chevron" aria-hidden="true">
                <Icons.ChevronDown />
              </span>
            </button>

            {menuOpen && (
              <>
                <div
                  className="user-menu-backdrop"
                  onClick={() => setMenuOpen(false)}
                  aria-hidden="true"
                />
                <div className="user-menu-panel" role="menu" aria-label="Account and timetable options">
                  {session && (
                    <div className="menu-section">
                      <span className="menu-account-email">{session.email}</span>
                      {records.length > 0 && selectedSemester && (
                        <span className="menu-account-sub">
                          {selectedSemester === 'S1' ? 'Semester 1' : 'Semester 2'} · {events.length} session{events.length === 1 ? '' : 's'}
                        </span>
                      )}
                    </div>
                  )}

                  {records.length > 0 && (
                    <div className="menu-section menu-section-mobile-only">
                      <span className="menu-label">View</span>
                      <div className="menu-view-grid" role="group" aria-label="Workspace view">
                        <button
                          type="button"
                          className={`menu-seg-btn ${activeTab === 'list' ? 'active' : ''}`}
                          onClick={() => { setActiveTab('list'); setMenuOpen(false); }}
                        >
                          <Icons.List />
                          <span>List</span>
                        </button>
                        <button
                          type="button"
                          className={`menu-seg-btn ${activeTab === 'grid' ? 'active' : ''}`}
                          onClick={() => { setActiveTab('grid'); setMenuOpen(false); }}
                        >
                          <Icons.Calendar />
                          <span>Grid</span>
                        </button>
                        <button
                          type="button"
                          className={`menu-seg-btn ${activeTab === 'table' ? 'active' : ''}`}
                          onClick={() => { setActiveTab('table'); setMenuOpen(false); }}
                        >
                          <Icons.Table />
                          <span>Records</span>
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="menu-section">
                    <span className="menu-label">Actions</span>
                    <button
                      type="button"
                      role="menuitem"
                      className="menu-item-btn menu-item-primary"
                      onClick={() => { setMenuOpen(false); share.openModal(); }}
                    >
                      <span className="menu-item-left">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                          <circle cx="9" cy="7" r="4"></circle>
                          <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                          <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                        </svg>
                        <span>Friends</span>
                      </span>
                      <span className="menu-item-meta">
                        {share.friends.length > 0 ? share.friends.length : 'Free time'}
                      </span>
                    </button>

                    {records.length > 0 && selectedSemester && (
                      <button
                        type="button"
                        role="menuitem"
                        className="menu-item-btn"
                        disabled={isExporting}
                        onClick={() => { setMenuOpen(false); downloadPdf(); }}
                      >
                        <span className="menu-item-left">
                          <Icons.Download />
                          <span>{isExporting ? 'Exporting PDF…' : 'Export PDF'}</span>
                        </span>
                        <span className="menu-item-meta">A4</span>
                      </button>
                    )}
                  </div>

                  {records.length > 0 && selectedSemester && (
                    <div className="menu-section">
                      <span className="menu-label">Semester</span>
                      <div className="menu-sem-grid" role="group" aria-label="Semester">
                        <button
                          type="button"
                          className={`menu-seg-btn ${selectedSemester === 'S1' ? 'active' : ''}`}
                          onClick={() => handleSwitchSemester('S1')}
                        >
                          S1
                        </button>
                        <button
                          type="button"
                          className={`menu-seg-btn ${selectedSemester === 'S2' ? 'active' : ''}`}
                          onClick={() => handleSwitchSemester('S2')}
                        >
                          S2
                        </button>
                      </div>

                      <div className="menu-pref-mobile-only">
                        <span className="menu-label" style={{ marginTop: 4 }}>Schedule style</span>
                        <div className="menu-pref-grid" role="group" aria-label="Schedule style">
                          <button
                            type="button"
                            className={`menu-seg-btn ${schedulePreference === 'morning' ? 'active' : ''}`}
                            onClick={() => handleTogglePreference('morning')}
                          >
                            <Icons.Sun />
                            <span>Morning</span>
                          </button>
                          <button
                            type="button"
                            className={`menu-seg-btn ${schedulePreference === 'afternoon' ? 'active' : ''}`}
                            onClick={() => handleTogglePreference('afternoon')}
                          >
                            <Icons.Sunset />
                            <span>Afternoon</span>
                          </button>
                          <button
                            type="button"
                            className={`menu-seg-btn ${schedulePreference === 'free_day' ? 'active' : ''}`}
                            onClick={() => handleTogglePreference('free_day')}
                          >
                            <Icons.Coffee />
                            <span>Free day</span>
                          </button>
                          <button
                            type="button"
                            className={`menu-seg-btn ${schedulePreference === 'early_friday' ? 'active' : ''}`}
                            onClick={() => handleTogglePreference('early_friday')}
                          >
                            <Icons.Zap />
                            <span>Early Fri</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="menu-section">
                    <button
                      type="button"
                      role="menuitem"
                      className="menu-item-btn"
                      onClick={() => { setMenuOpen(false); navigateTo('landing'); }}
                    >
                      <span className="menu-item-left">
                        <Icons.ChevronLeft />
                        <span>Back to home</span>
                      </span>
                    </button>
                    {session ? (
                      <button
                        type="button"
                        role="menuitem"
                        className="menu-item-btn menu-item-danger"
                        onClick={() => { setMenuOpen(false); handleSignOut(); }}
                      >
                        <span className="menu-item-left">
                          <span>Sign out</span>
                        </span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        role="menuitem"
                        className="menu-item-btn menu-item-primary"
                        onClick={() => { setMenuOpen(false); navigateTo('auth'); }}
                      >
                        <span className="menu-item-left">
                          <span>Sign in</span>
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {activeTab !== 'table' ? (
        <div className={`workspace-grid${records.length > 0 && selectedSemester ? ' has-timetable' : ''}`}>
          {/* Left Control Rail */}
          <aside className="sidebar-rail">
            <div className="sidebar-section">
              <div className="sidebar-heading">
                <span>Source document</span>
              </div>

              <div
                className="dropzone"
                role="button"
                tabIndex={0}
                aria-label="Upload UP module PDF — click or drop file here"
                onDrop={onDrop}
                onDragOver={onDragOver}
                onClick={() => {
                  setUploadError('');
                  fileInputRef.current?.click();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setUploadError('');
                    fileInputRef.current?.click();
                  }
                }}
              >
                <Icons.Upload />
                <div className="dropzone-label">
                  {uploadState === 'processing'
                    ? 'Extracting schedule entries…'
                    : uploadState === 'done'
                      ? 'Replace PDF file'
                      : 'Upload UP module PDF'}
                </div>
                <div className="dropzone-hint">UP_MOD_XLS*.pdf</div>
              </div>
              <button type="button" className="guide-link" onClick={() => setGuideOpen(true)}>
                Where do I get this file?
              </button>

              {selectedFileName && (
                <div className="file-status-card">
                  <div className="file-status-name">{selectedFileName}</div>
                  <div className="file-status-count">
                    <Icons.FileText />
                    <span>{records.length} schedule entries</span>
                  </div>
                </div>
              )}

              {uploadError && (
                <div className="alert-error">
                  <Icons.AlertCircle />
                  <span>{uploadError}</span>
                </div>
              )}
            </div>

            {records.length > 0 && selectedSemester && (
              <>
                <div className="sidebar-section sidebar-pref-section">
                  <div className="sidebar-heading">
                    <span>Schedule style</span>
                  </div>
                  <div className="sidebar-pref-grid" role="group" aria-label="Schedule style">
                    <button
                      type="button"
                      className={`sidebar-pref-btn ${schedulePreference === 'morning' ? 'active' : ''}`}
                      aria-pressed={schedulePreference === 'morning'}
                      onClick={() => handleTogglePreference('morning')}
                    >
                      <Icons.Sun />
                      <span>Morning</span>
                    </button>
                    <button
                      type="button"
                      className={`sidebar-pref-btn ${schedulePreference === 'afternoon' ? 'active' : ''}`}
                      aria-pressed={schedulePreference === 'afternoon'}
                      onClick={() => handleTogglePreference('afternoon')}
                    >
                      <Icons.Sunset />
                      <span>Afternoon</span>
                    </button>
                    <button
                      type="button"
                      className={`sidebar-pref-btn ${schedulePreference === 'free_day' ? 'active' : ''}`}
                      aria-pressed={schedulePreference === 'free_day'}
                      onClick={() => handleTogglePreference('free_day')}
                    >
                      <Icons.Coffee />
                      <span>Free day</span>
                    </button>
                    <button
                      type="button"
                      className={`sidebar-pref-btn ${schedulePreference === 'early_friday' ? 'active' : ''}`}
                      aria-pressed={schedulePreference === 'early_friday'}
                      onClick={() => handleTogglePreference('early_friday')}
                    >
                      <Icons.Zap />
                      <span>Early Fri</span>
                    </button>
                  </div>
                </div>

                <div className="sidebar-section">
                  <div className={`schedule-status-banner ${totalClashes > 0 ? 'has-clash-banner' : ''}`}>
                    <div className={`schedule-status-title ${totalClashes > 0 ? 'has-clash-title' : ''}`}>
                      {totalClashes > 0 ? <Icons.AlertCircle /> : <Icons.Check />}
                      <span>
                        {totalClashes > 0
                          ? `${totalClashes} Clashing Slot${totalClashes === 1 ? '' : 's'}`
                          : schedulePreference === 'free_day'
                            ? 'Free Day Optimization'
                            : schedulePreference === 'early_friday'
                              ? 'Early Friday Optimization'
                              : schedulePreference === 'afternoon'
                                ? 'Afternoon Schedule'
                                : 'Morning Schedule'}
                      </span>
                    </div>
                    <div className="schedule-status-meta">
                      {totalClashes > 0 ? (
                        <span>Showing best allocation with minimal clashes ({events.length} sessions)</span>
                      ) : !curSolution ? (
                        <strong>{events.length} session{events.length === 1 ? '' : 's'} scheduled · {selectedSemester === 'S1' ? 'Semester 1' : 'Semester 2'}</strong>
                      ) : schedulePreference === 'free_day' ? (
                        <strong>{curSolution.freeDayPrompt || curSolution.summaryPrompt} ({events.length} sessions)</strong>
                      ) : schedulePreference === 'morning' ? (
                        <strong>{curSolution.morningPrompt || (curSolution.latestEndTimeFormatted ? `Latest class ends at ${curSolution.latestEndTimeFormatted}` : curSolution.summaryPrompt)} ({events.length} sessions)</strong>
                      ) : schedulePreference === 'afternoon' ? (
                        <strong>{curSolution.afternoonPrompt || (curSolution.earliestStartTimeFormatted ? `Earliest class starts at ${curSolution.earliestStartTimeFormatted}` : curSolution.summaryPrompt)} ({events.length} sessions)</strong>
                      ) : schedulePreference === 'early_friday' ? (
                        <strong>{curSolution.earlyFridayPrompt || (curSolution.fridayEndFormatted ? `Done by ${curSolution.fridayEndFormatted} on Friday` : curSolution.summaryPrompt)} ({events.length} sessions)</strong>
                      ) : (
                        <span>{events.length} sessions · Avg start {curSolution.avgStartTimeFormatted || '08:30'}</span>
                      )}
                    </div>
                  </div>

                  {/* Solution Carousel Selector */}
                  {generatorResult?.allSolutions && generatorResult.allSolutions.length > 1 && (
                    <div className="solution-navigator">
                      <button
                        className="btn btn-sm"
                        disabled={solutionIndex === 0}
                        onClick={() => handleSelectSolution(solutionIndex - 1)}
                        title="Previous clash-free option"
                      >
                        <Icons.ChevronLeft />
                      </button>
                      <span className="solution-nav-info">
                        Option {solutionIndex + 1} of {generatorResult.allSolutions.length}
                      </span>
                      <button
                        className="btn btn-sm"
                        disabled={solutionIndex >= generatorResult.allSolutions.length - 1}
                        onClick={() => handleSelectSolution(solutionIndex + 1)}
                        title="Next clash-free option"
                      >
                        <Icons.ChevronRight />
                      </button>
                    </div>
                  )}
                </div>

                <div className="sidebar-section" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div className="sidebar-heading">
                    <span>Enrolled modules ({enrolledModules.length})</span>
                    <button
                      className="btn btn-sm"
                      onClick={() => {
                        setSetupSemester(selectedSemester || setupSemester);
                        setSetupEnrolledModules([...enrolledModules]);
                        setSetupMixableModules([...mixableModules]);
                        setSetupPreference(schedulePreference);
                        setSelectedSemester(null); // Re-open configuration
                      }}
                      title="Add or remove enrolled modules"
                    >
                      Edit modules
                    </button>
                  </div>

                  <div className="enrolled-module-list">
                    {moduleActivityGroups.map((item) => (
                      <div
                        key={item.module}
                        className={`enrolled-module-card ${selectedModuleFilter === item.module ? 'focused' : ''}`}
                      >
                        <div className="enrolled-module-row">
                          <div
                            style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', flex: 1 }}
                            onClick={() => setSelectedModuleFilter(selectedModuleFilter === item.module ? 'ALL' : item.module)}
                            title="Click to focus on this module in the grid"
                          >
                            <span
                              className="module-swatch"
                              style={{ background: item.theme.border }}
                            />
                            <strong className="font-mono" style={{ fontSize: 12 }}>
                              {item.module}
                            </strong>
                          </div>

                          {item.hasMultipleLecturePeriods && (
                            <button
                              type="button"
                              className={`mix-toggle-pill ${item.isMixed ? 'active' : ''}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleMixableModule(item.module);
                              }}
                              title={item.isMixed ? 'Lecture groups are mixed across periods. Click to lock to single group.' : 'Click to allow mixing lecture groups across periods'}
                            >
                              <Icons.Shuffle />
                              <span>{item.isMixed ? 'Mixed' : 'Mix'}</span>
                            </button>
                          )}

                          <button
                            className="btn btn-sm"
                            style={{ padding: '2px 5px', fontSize: 10, lineHeight: 1 }}
                            onClick={() => handleToggleModule(item.module)}
                            title="Remove this module from timetable"
                          >
                            <Icons.Close />
                          </button>
                        </div>

                        {/* Interactive Group Selectors per Activity / Period */}
                        <div className="activity-selectors-grid">
                          {Object.entries(item.activities).map(([key, actInfo]) => {
                            const chosen = selectedGroups[actInfo.unitKey] || actInfo.groups[0];
                            return (
                              <div key={key} className="activity-row">
                                <span className="activity-label">
                                  {actInfo.label}:
                                </span>
                                <select
                                  className="group-select"
                                  value={chosen}
                                  onChange={(e) => handleManualGroupChange(actInfo.unitKey, e.target.value)}
                                >
                                  {actInfo.groups.map(g => (
                                    <option key={g} value={g}>{g}</option>
                                  ))}
                                </select>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </aside>

          {/* Main Canvas — starts straight with your classes, no heavy toolbar */}
          <main className="main-canvas">
            {records.length > 0 && selectedSemester && selectedModuleFilter !== 'ALL' && activeTab === 'grid' && (
              <div className="focus-notice-bar">
                <span>Filtered to <strong>{selectedModuleFilter}</strong></span>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setSelectedModuleFilter('ALL')}
                >
                  Show all modules
                </button>
              </div>
            )}

            {records.length > 0 && selectedSemester && generatorResult?.hasClashes && generatorResult.uniqueClashMessages?.length > 0 && (
              <div className="clash-warning-box">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: 'var(--danger)' }}>
                  <Icons.AlertCircle />
                  <span>Schedule Conflict Detected:</span>
                </div>
                <span>No conflict-free group combination exists with all {enrolledModules.length} modules selected. Conflicting sessions:</span>
                {generatorResult.uniqueClashMessages.map((msg, i) => (
                  <div key={i} className="clash-item-bullet">• {msg}</div>
                ))}
              </div>
            )}

            <div className="timetable-container">
              {records.length > 0 ? (
                selectedSemester ? (
                  activeTab === 'list' ? (
                    <ClassListView
                      allEvents={baseEvents}
                      events={events}
                      clashingEventIds={clashingEventIds}
                      selectedModuleFilter={selectedModuleFilter}
                      onSelectModuleFilter={setSelectedModuleFilter}
                      onInspectEvent={setSelectedEvent}
                      selectedSemester={selectedSemester}
                    />
                  ) : (
                  <div className="timetable-board">
                    <div className="timetable-grid">
                      <div className="grid-header-cell" style={{ background: '#f8fafc' }}>
                        Time
                      </div>
                      {DAYS.map((day) => (
                        <div className="grid-header-cell" key={day}>
                          {day}
                        </div>
                      ))}

                      {PERIODS.map((period, rowIndex) => (
                        <React.Fragment key={period}>
                          <div className="time-col-cell">{period}</div>
                          {DAYS.map((day, colIndex) => {
                            const slotEvents = schedule[rowIndex][colIndex] || [];
                            const hasClash = slotEvents.some((e) => clashingEventIds.has(e.id));
                            return (
                              <div
                                className={`slot-cell ${hasClash ? 'has-clash' : ''}`}
                                key={`${period}-${day}`}
                              >
                                {hasClash && (
                                  <div className="clash-indicator-badge">
                                    <span className="clash-dot" />
                                    <span>Clash</span>
                                  </div>
                                )}
                                {slotEvents.map((event) => {
                                  const isClashing = clashingEventIds.has(event.id);
                                  return (
                                  <div
                                    key={event.id}
                                    role="button"
                                    tabIndex={0}
                                    className={`class-block ${isClashing ? 'class-block-clashing' : ''}`}
                                    style={{
                                      background: event.theme.bg,
                                      borderColor: event.theme.border,
                                    }}
                                    onClick={() => setSelectedEvent(event)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        setSelectedEvent(event);
                                      }
                                    }}
                                  >
                                    <div className="class-block-header">
                                      <span
                                        className="class-module-title"
                                        style={{ color: event.theme.text }}
                                      >
                                        {event.title}
                                      </span>
                                      <span className="class-act-badge">
                                        {event.activityCode || 'L'}
                                      </span>
                                    </div>
                                    <div className="class-block-body">
                                      <div className="class-venue">{event.room}</div>
                                      <div className="class-group">
                                        {event.group} · {event.semester}
                                      </div>
                                    </div>
                                  </div>
                                  );
                                })}
                              </div>
                            );
                          })}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                  )
                ) : (
                  /* Module Selection & Configuration Screen */
                  <div className="setup-workflow-card">
                    <div className="setup-workflow-header">
                      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
                        <img src="/studystack-mark.png" alt="StudyStack" width="36" height="36" style={{ objectFit: 'contain' }} />
                      </div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--accent-blue)' }}>
                        Auto Timetable Generator
                      </div>
                      <h2 className="setup-workflow-title">Select Modules & Preferences</h2>
                      <p className="setup-workflow-desc">
                        {records.length} schedule entries extracted. Customize your enrolled modules, group mixing flexibility, and optimization goal.
                      </p>
                    </div>

                    <div className="setup-steps-grid setup-steps-grid-3">
                      {/* Step 1: Semester & Module Checkboxes */}
                      <div className="setup-step-card">
                        <div className="setup-step-number">Step 1</div>
                        <div className="setup-step-label">Semester & Modules</div>

                        <div className="setup-options-group">
                          <button
                            type="button"
                            className={`setup-option-btn ${setupSemester === 'S1' ? 'active' : ''}`}
                            onClick={() => {
                              setSetupSemester('S1');
                              const m = records.filter(r => isMatchingSemester(r.semester, 'S1'));
                              const mods = Array.from(new Set(m.map(r => r.module))).sort();
                              setSetupEnrolledModules(mods);
                              setSetupMixableModules([]);
                            }}
                          >
                            <strong style={{ fontSize: 12 }}>Semester 1</strong>
                            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                              {semesterStats.s1} entries
                            </span>
                          </button>
                          <button
                            type="button"
                            className={`setup-option-btn ${setupSemester === 'S2' ? 'active' : ''}`}
                            onClick={() => {
                              setSetupSemester('S2');
                              const m = records.filter(r => isMatchingSemester(r.semester, 'S2'));
                              const mods = Array.from(new Set(m.map(r => r.module))).sort();
                              setSetupEnrolledModules(mods);
                              setSetupMixableModules([]);
                            }}
                          >
                            <strong style={{ fontSize: 12 }}>Semester 2</strong>
                            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                              {semesterStats.s2} entries
                            </span>
                          </button>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                          <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)' }}>
                            Enrolled ({setupEnrolledModules.length} of {availableModulesForSemester.length}):
                          </span>
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => {
                              if (setupEnrolledModules.length === availableModulesForSemester.length) {
                                setSetupEnrolledModules([]);
                              } else {
                                setSetupEnrolledModules(availableModulesForSemester);
                              }
                            }}
                          >
                            {setupEnrolledModules.length === availableModulesForSemester.length ? 'Clear' : 'Select All'}
                          </button>
                        </div>

                        <div className="module-checkbox-grid">
                          {availableModulesForSemester.map(mod => {
                            const isChecked = setupEnrolledModules.includes(mod);
                            return (
                              <label key={mod} className={`module-checkbox-label ${isChecked ? 'selected' : ''}`}>
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSetupEnrolledModules(prev => [...prev, mod].sort());
                                    } else {
                                      setSetupEnrolledModules(prev => prev.filter(m => m !== mod));
                                      setSetupMixableModules(prev => prev.filter(m => m !== mod));
                                    }
                                  }}
                                />
                                <span>{mod}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>

                      {/* Step 2: Mix Lecture Groups */}
                      <div className="setup-step-card">
                        <div className="setup-step-number">Step 2</div>
                        <div className="setup-step-label">Mix Lecture Groups</div>
                        <div className="setup-step-subdesc">
                          Allow selecting different groups per lecture period (e.g. L1 from G01, L2 from G03) to eliminate clashes & free up days.
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                          <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)' }}>
                            Mixable ({setupMixableModules.filter(m => setupEnrolledModules.includes(m)).length} of {setupEnrolledModules.length}):
                          </span>
                          <div style={{ display: 'flex', gap: 4 }}>
                            <button
                              type="button"
                              className="btn btn-sm"
                              onClick={() => setSetupMixableModules(setupEnrolledModules)}
                            >
                              All
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm"
                              onClick={() => setSetupMixableModules([])}
                            >
                              None
                            </button>
                          </div>
                        </div>

                        <div className="module-checkbox-grid">
                          {setupEnrolledModules.map(mod => {
                            const isChecked = setupMixableModules.includes(mod);
                            return (
                              <label key={mod} className={`module-checkbox-label ${isChecked ? 'selected' : ''}`}>
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSetupMixableModules(prev => [...prev, mod].sort());
                                    } else {
                                      setSetupMixableModules(prev => prev.filter(m => m !== mod));
                                    }
                                  }}
                                />
                                <span>{mod}</span>
                              </label>
                            );
                          })}
                          {setupEnrolledModules.length === 0 && (
                            <div style={{ fontSize: 11, color: 'var(--text-muted)', padding: '12px 0', textAlign: 'center' }}>
                              Select enrolled modules in Step 1 first
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Step 3: Preference */}
                      <div className="setup-step-card">
                        <div className="setup-step-number">Step 3</div>
                        <div className="setup-step-label">Optimization Goal</div>
                        <div className="setup-options-grid-2">
                          <button
                            type="button"
                            className={`setup-option-btn ${setupPreference === 'morning' ? 'active' : ''}`}
                            onClick={() => setSetupPreference('morning')}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                              <Icons.Sun />
                              <strong style={{ fontSize: 12 }}>Morning</strong>
                            </div>
                            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                              Earlier classes first
                            </span>
                          </button>

                          <button
                            type="button"
                            className={`setup-option-btn ${setupPreference === 'afternoon' ? 'active' : ''}`}
                            onClick={() => setSetupPreference('afternoon')}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                              <Icons.Sunset />
                              <strong style={{ fontSize: 12 }}>Afternoon</strong>
                            </div>
                            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                              Later classes first
                            </span>
                          </button>

                          <button
                            type="button"
                            className={`setup-option-btn ${setupPreference === 'free_day' ? 'active' : ''}`}
                            onClick={() => setSetupPreference('free_day')}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                              <Icons.Coffee />
                              <strong style={{ fontSize: 12 }}>Free day</strong>
                            </div>
                            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                              Maximize free days & light days
                            </span>
                          </button>

                          <button
                            type="button"
                            className={`setup-option-btn ${setupPreference === 'early_friday' ? 'active' : ''}`}
                            onClick={() => setSetupPreference('early_friday')}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                              <Icons.Zap />
                              <strong style={{ fontSize: 12 }}>Early Friday</strong>
                            </div>
                            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                              Finishes Friday early
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>

                    <div style={{ marginTop: 24, textAlign: 'center' }}>
                      <button
                        className="btn btn-primary"
                        style={{ padding: '10px 24px', fontSize: 13, fontWeight: 600 }}
                        disabled={setupEnrolledModules.length === 0}
                        onClick={handleApplySetup}
                      >
                        <Icons.Sparkles />
                        <span>Generate conflict-free timetable ({setupEnrolledModules.length} modules)</span>
                      </button>
                    </div>
                  </div>
                )
              ) : (
                <div className="timetable-board" style={{ padding: '64px 24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <img
                    src="/studystack-logo-cropped.png"
                    alt="StudyStack Logo"
                    style={{ height: 72, width: 'auto', objectFit: 'contain', marginBottom: 16 }}
                  />
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: 'var(--action-primary)', marginBottom: 8, letterSpacing: '-0.025em' }}>
                    Welcome to StudyStack
                  </div>
                  <div style={{ fontSize: 13.5, color: 'var(--text-secondary)', maxWidth: 440, margin: '0 auto 22px', lineHeight: 1.6 }}>
                    Upload your official University of Pretoria module timetable PDF (<code style={{ fontFamily: 'var(--font-mono)', background: 'var(--bg-subtle)', padding: '2px 6px', borderRadius: 5, fontSize: 12.5 }}>UP_MOD_XLS*.pdf</code>) to automatically resolve clashes and generate your schedule.
                  </div>
                  <button
                    className="btn btn-primary"
                    style={{ padding: '11px 24px', fontSize: 14, fontWeight: 600 }}
                    onClick={() => { setUploadError(''); fileInputRef.current?.click(); }}
                  >
                    <Icons.Upload />
                    <span>Select UP module PDF</span>
                  </button>
                  {uploadError && (
                    <div className="alert-error" style={{ marginTop: 16, maxWidth: 420, textAlign: 'left' }}>
                      <Icons.AlertCircle />
                      <span>{uploadError}</span>
                    </div>
                  )}
                  <button type="button" className="guide-link" onClick={() => setGuideOpen(true)}>
                    Where do I get this file?
                  </button>
                </div>
              )}
            </div>
          </main>
        </div>
      ) : (
        /* Tabular View */
        <div className="table-view-container">
          <button
            type="button"
            className="btn btn-sm table-back-mobile"
            onClick={() => setActiveTab('list')}
          >
            <Icons.ChevronLeft />
            <span>Back to classes</span>
          </button>

          {parsedData ? (
            <div className="table-summary-bar">
              <div className="summary-left">
                <span className="summary-badge">
                  <Icons.Check /> Parsed
                </span>
                <span>
                  <strong>{records.length}</strong> total records from{' '}
                  <span className="font-mono">{parsedData.originalName}</span>
                </span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="btn"
                  onClick={() =>
                    downloadFile(
                      parsedData.csvContent || buildCsv(parsedData.records || []),
                      `${(parsedData.originalName || 'timetable').replace(/\.[^.]+$/, '')}.csv`,
                      'text/csv'
                    )
                  }
                >
                  <Icons.Download />
                  <span>Download CSV</span>
                </button>
                <button
                  className="btn"
                  onClick={() =>
                    downloadFile(
                      JSON.stringify(parsedData.records, null, 2),
                      `${(parsedData.originalName || 'timetable').replace(/\.[^.]+$/, '')}.json`,
                      'application/json'
                    )
                  }
                >
                  <Icons.Download />
                  <span>Download JSON</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="table-summary-bar">
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                No active dataset. Upload a schedule PDF to inspect extracted table rows.
              </span>
              <button
                className="btn btn-primary"
                onClick={() => fileInputRef.current?.click()}
              >
                <Icons.Upload />
                <span>Upload PDF</span>
              </button>
            </div>
          )}

          <div className="search-control">
            <span className="search-icon">
              <Icons.Search />
            </span>
            <input
              type="text"
              className="table-search-input"
              placeholder="Filter parsed records by module code, venue, group, day, or activity…"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
            />
          </div>

          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Module</th>
                  <th>Semester</th>
                  <th>Group</th>
                  <th>Language</th>
                  <th>Activity</th>
                  <th>Day</th>
                  <th>Time</th>
                  <th>Venue</th>
                  <th>Campus</th>
                </tr>
              </thead>
              <tbody>
                {filteredTableRecords.map((r, i) => (
                  <tr key={i}>
                    <td className="font-mono" style={{ fontWeight: 600 }}>
                      {r.module}
                    </td>
                    <td className="font-mono">{r.semester}</td>
                    <td className="font-mono">{r.group}</td>
                    <td className="font-mono">{r.language}</td>
                    <td>
                      <span className={`badge-tag badge-${(r.activity || '').toLowerCase()}`}>
                        {r.activity === 'L'
                          ? 'Lecture'
                          : r.activity === 'P'
                            ? 'Practical'
                            : r.activity === 'T'
                              ? 'Tutorial'
                              : r.activity || '–'}
                      </span>
                    </td>
                    <td>{r.day}</td>
                    <td className="font-mono">{r.time}</td>
                    <td>{r.venue}</td>
                    <td>{r.campus}</td>
                  </tr>
                ))}
                {!filteredTableRecords.length && (
                  <tr>
                    <td
                      colSpan={9}
                      style={{
                        textAlign: 'center',
                        padding: 36,
                        color: 'var(--text-muted)',
                      }}
                    >
                      {records.length === 0
                        ? 'No data parsed yet. Upload a schedule PDF to view rows.'
                        : 'No records matching the filter query.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <EventInspector event={selectedEvent} onClose={() => setSelectedEvent(null)} />
      <FriendsModal share={share} />
      <PortalGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
      <GeneratingOverlay show={Boolean(busyLabel)} label={busyLabel} />
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

