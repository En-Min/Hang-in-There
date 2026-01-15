import { useCallback, useMemo, useState } from 'react';
import './App.css';
import TodaySection from './components/TodaySection';
import HistorySection from './components/HistorySection';
import SettingsModal from './components/SettingsModal';
import EditModal from './components/EditModal';
import { usePersistentData } from './hooks/usePersistentData';
import { useSwipe } from './hooks/useSwipe';
import { getDateKey, getDayLabel } from './utils/time';
import { buildDayStats, computeStreak, computeXp } from './utils/stats';

const DEFAULT_GOAL_SEC = 120;
const DEFAULT_PRESETS = ['Pronated', 'Supinated', 'Neutral grip', 'Towel'];
const XP_BASE = 15;
const XP_BONUS_PER_30S = 5;
const XP_LEVEL_STEP = 150;

const initialAttempts = [
  {
    id: 'a1',
    durationSec: 75,
    preset: 'Neutral grip',
    note: 'Felt solid',
    dateKey: getDateKey(new Date()),
    timeValue: '07:42',
  },
  {
    id: 'a2',
    durationSec: 130,
    preset: 'Pronated',
    note: 'Last 10s shaky',
    dateKey: getDateKey(new Date()),
    timeValue: '08:31',
  },
  {
    id: 'a3',
    durationSec: 55,
    preset: 'Towel',
    note: 'Grip fatigue',
    dateKey: getDateKey(new Date()),
    timeValue: '09:18',
  },
];

function App() {
  const [activeTab, setActiveTab] = useState('today');
  const [showSettings, setShowSettings] = useState(false);
  const [editingAttempt, setEditingAttempt] = useState(null);

  // Swipe gesture handlers for tab navigation
  const handleSwipeLeft = useCallback(() => {
    setActiveTab('history');
  }, []);

  const handleSwipeRight = useCallback(() => {
    setActiveTab('today');
  }, []);

  const swipeHandlers = useSwipe(handleSwipeLeft, handleSwipeRight);

  const {
    attempts,
    setAttempts,
    goalSec,
    setGoalSec,
    presets,
    setPresets,
    addAttempt,
    editAttempt,
    deleteAttempt,
  } = usePersistentData({
    initialAttempts,
    defaultGoalSec: DEFAULT_GOAL_SEC,
    defaultPresets: DEFAULT_PRESETS,
  });

  const todayKey = getDateKey(new Date());
  const attemptsByDay = useMemo(() => buildDayStats(attempts), [attempts]);

  const todayAttempts = useMemo(
    () => attempts.filter((attempt) => attempt.dateKey === todayKey),
    [attempts, todayKey]
  );

  const totalSec = useMemo(
    () => todayAttempts.reduce((sum, attempt) => sum + attempt.durationSec, 0),
    [todayAttempts]
  );

  const bestSec = useMemo(
    () => todayAttempts.reduce((max, attempt) => (attempt.durationSec > max ? attempt.durationSec : max), 0),
    [todayAttempts]
  );

  const progressPercent = Math.min(100, Math.round((totalSec / goalSec) * 100));
  const remainingBest = Math.max(0, goalSec - bestSec);

  const streakCount = useMemo(
    () => computeStreak(attemptsByDay, goalSec, todayKey, getDateKey),
    [attemptsByDay, goalSec, todayKey]
  );

  const { level, xpProgress, xpRange } = useMemo(
    () => computeXp(attempts, XP_BASE, XP_BONUS_PER_30S, XP_LEVEL_STEP),
    [attempts]
  );

  const historyDays = useMemo(() => {
    const entries = Array.from(attemptsByDay.entries())
      .map(([dateKey, dayAttempts]) => {
        const total = dayAttempts.reduce((sum, attempt) => sum + attempt.durationSec, 0);
        const best = dayAttempts.reduce(
          (max, attempt) => (attempt.durationSec > max ? attempt.durationSec : max),
          0
        );
        return {
          dateKey,
          dateLabel: getDayLabel(dateKey),
          totalSec: total,
          bestSec: best,
          attemptsCount: dayAttempts.length,
          attempts: dayAttempts,
        };
      })
      .sort((a, b) => (a.dateKey < b.dateKey ? 1 : -1));
    return entries;
  }, [attemptsByDay]);

  const chartDays = useMemo(() => {
    const days = [];
    const start = new Date();
    start.setDate(start.getDate() - 6);
    for (let i = 0; i < 7; i += 1) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      const dateKey = getDateKey(date);
      const attemptsForDay = attemptsByDay.get(dateKey) || [];
      const best = attemptsForDay.reduce(
        (max, attempt) => (attempt.durationSec > max ? attempt.durationSec : max),
        0
      );
      const dayLabel = date.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 1);
      days.push({ day: dayLabel, bestSec: best, dateKey });
    }
    return days;
  }, [attemptsByDay]);

  const badgeStats = useMemo(() => {
    const totalAttempts = attempts.length;
    const maxBest = historyDays.reduce((max, day) => (day.bestSec > max ? day.bestSec : max), 0);
    return {
      goalHit: maxBest >= goalSec,
      streak3: streakCount >= 3,
      attempts10: totalAttempts >= 10,
    };
  }, [attempts.length, historyDays, goalSec, streakCount]);

  return (
    <div className="app">
      <header className="top-bar">
        <div className="brand">
          <div className="logo">
            <div className="logo-ring" />
            <div className="logo-bar" />
          </div>
          <div>
            <span className="brand-mark">hang-in-there</span>
            <span className="brand-sub">daily dead-hang log</span>
          </div>
        </div>
        <div className="top-actions">
          <div className="streak">Streak: {streakCount}</div>
          <button className="ghost-button" type="button" onClick={() => setShowSettings(true)}>
            Settings
          </button>
        </div>
      </header>

      <nav className="tabs">
        <button
          className={activeTab === 'today' ? 'tab active' : 'tab'}
          type="button"
          onClick={() => setActiveTab('today')}
        >
          Today
        </button>
        <button
          className={activeTab === 'history' ? 'tab active' : 'tab'}
          type="button"
          onClick={() => setActiveTab('history')}
        >
          History
        </button>
      </nav>

      {/* Swipe indicator for mobile */}
      <div className="swipe-hint">
        <span className={`swipe-hint-dot${activeTab === 'today' ? ' active' : ''}`} />
        <span className={`swipe-hint-dot${activeTab === 'history' ? ' active' : ''}`} />
      </div>

      <main className="content" {...swipeHandlers}>
        {activeTab === 'today' ? (
          <TodaySection
            goalSec={goalSec}
            todayAttempts={todayAttempts}
            totalSec={totalSec}
            bestSec={bestSec}
            progressPercent={progressPercent}
            remainingBest={remainingBest}
            level={level}
            xpProgress={xpProgress}
            xpRange={xpRange}
            presets={presets}
            onAddAttempt={addAttempt}
            onEditOpen={setEditingAttempt}
            onDelete={deleteAttempt}
          />
        ) : (
          <HistorySection
            goalSec={goalSec}
            chartDays={chartDays}
            historyDays={historyDays}
            badgeStats={badgeStats}
          />
        )}
      </main>

      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        attempts={attempts}
        goalSec={goalSec}
        presets={presets}
        onGoalChange={setGoalSec}
        onPresetsChange={setPresets}
        onAttemptsChange={setAttempts}
      />

      <EditModal
        attempt={editingAttempt}
        presets={presets}
        onClose={() => setEditingAttempt(null)}
        onSave={(updated) => {
          editAttempt(updated);
          setEditingAttempt(null);
        }}
      />

      <footer className="footer-hint">Level up one hang at a time.</footer>
    </div>
  );
}

export default App;
