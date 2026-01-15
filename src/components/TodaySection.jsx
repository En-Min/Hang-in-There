import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { formatDuration, formatDurationCs, formatTimeLabel, parseDuration } from '../utils/time';
import Confetti from './Confetti';

export default function TodaySection({
  goalSec,
  todayAttempts,
  totalSec,
  bestSec,
  progressPercent,
  remainingBest,
  level,
  xpProgress,
  xpRange,
  presets,
  onAddAttempt,
  onEditOpen,
  onDelete,
}) {
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerCs, setTimerCs] = useState(0);
  const [timerPreset, setTimerPreset] = useState('');
  const [timerNote, setTimerNote] = useState('');
  const [manualDuration, setManualDuration] = useState('');
  const [manualPreset, setManualPreset] = useState('');
  const [manualNote, setManualNote] = useState('');
  const [manualError, setManualError] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);
  const [justMetGoal, setJustMetGoal] = useState(false);
  const prevBestRef = useRef(bestSec);

  // Track when goal is first met
  useEffect(() => {
    if (bestSec >= goalSec && prevBestRef.current < goalSec) {
      setShowConfetti(true);
      setJustMetGoal(true);
    }
    prevBestRef.current = bestSec;
  }, [bestSec, goalSec]);

  useEffect(() => {
    if (!timerRunning) return undefined;
    const interval = setInterval(() => {
      setTimerCs((prev) => prev + 1);
    }, 10);
    return () => clearInterval(interval);
  }, [timerRunning]);

  const timerLabel = useMemo(() => formatDurationCs(timerCs), [timerCs]);

  const handleStartTimer = useCallback(() => {
    setTimerRunning(true);
  }, []);

  const handleStopTimer = useCallback(() => {
    setTimerRunning(false);
  }, []);

  const handleSaveTimer = useCallback(() => {
    if (timerCs < 1) return;
    onAddAttempt(timerCs / 100, timerPreset, timerNote);
    setTimerCs(0);
    setTimerPreset('');
    setTimerNote('');
  }, [timerCs, timerPreset, timerNote, onAddAttempt]);

  const handleManualSave = useCallback(() => {
    const parsed = parseDuration(manualDuration);
    if (!parsed || parsed < 1) {
      setManualError('Enter a valid duration.');
      return;
    }
    onAddAttempt(parsed, manualPreset, manualNote);
    setManualDuration('');
    setManualPreset('');
    setManualNote('');
    setManualError('');
  }, [manualDuration, manualPreset, manualNote, onAddAttempt]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event) => {
      // Ignore if typing in an input
      if (event.target.tagName === 'INPUT' || event.target.tagName === 'SELECT' || event.target.tagName === 'TEXTAREA') {
        return;
      }

      if (event.code === 'Space') {
        event.preventDefault();
        if (timerRunning) {
          handleStopTimer();
        } else {
          handleStartTimer();
        }
      } else if (event.code === 'Enter' && !timerRunning && timerCs > 0) {
        event.preventDefault();
        handleSaveTimer();
      } else if (event.code === 'Escape' && timerRunning) {
        event.preventDefault();
        handleStopTimer();
      } else if (event.code === 'KeyR' && !timerRunning) {
        event.preventDefault();
        setTimerCs(0);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [timerRunning, timerCs, handleStartTimer, handleStopTimer, handleSaveTimer]);

  const goalMet = bestSec >= goalSec;

  return (
    <section className="section">
      <Confetti active={showConfetti} onComplete={() => setShowConfetti(false)} />

      <div className="section-header">
        <h2>Today</h2>
        <p>Goal: {formatDuration(goalSec)}</p>
      </div>

      <div className="grid">
        <article className={`card goal-card${goalMet && justMetGoal ? ' goal-met' : ''}`}>
          <div className="card-header">
            <h3>Goal progress</h3>
            <span className="status-chip">{goalMet ? 'Goal met!' : 'In progress'}</span>
          </div>
          <div className="metric-row">
            <div>
              <span className="label">Total today</span>
              <span className="value">{formatDuration(totalSec)}</span>
            </div>
            <div>
              <span className="label">Best attempt</span>
              <span className="value">{formatDuration(bestSec)}</span>
            </div>
          </div>
          <div className="progress">
            <div className="progress-bar" style={{ width: `${progressPercent}%` }} />
          </div>
          <p className="hint">
            {remainingBest === 0
              ? `You cleared ${formatDuration(goalSec)} on a single hang. Nice work!`
              : `${formatDuration(remainingBest)} to hit ${formatDuration(goalSec)} on your best attempt.`}
          </p>
        </article>

        <article className="card quest-card">
          <div className="card-header">
            <h3>Daily quest</h3>
            <span className="status-chip">+40 XP</span>
          </div>
          <p className="quest-title">Hold {formatDuration(goalSec)} in a single hang</p>
          <div className="progress">
            <div className="progress-bar" style={{ width: `${Math.min(100, (bestSec / goalSec) * 100)}%` }} />
          </div>
          <div className="quest-meta">
            <span>Level {level}</span>
            <span>
              {xpProgress}/{xpRange} XP
            </span>
          </div>
        </article>

        <article className={`card timer-card${timerRunning ? ' timer-active' : ''}`}>
          <div className="card-header">
            <h3>Timer</h3>
            <span className={`timer-display${timerRunning ? ' timer-running' : ''}`}>{timerLabel}</span>
          </div>
          <div className="button-row">
            <button
              className="primary-button start-button"
              type="button"
              onClick={handleStartTimer}
              disabled={timerRunning}
            >
              {timerRunning ? 'Running...' : 'Start'}
            </button>
            <button
              className="secondary-button stop-button"
              type="button"
              onClick={handleStopTimer}
              disabled={!timerRunning}
            >
              Stop
            </button>
          </div>
          <div className="inline-form">
            <label>
              Preset
              <select value={timerPreset} onChange={(event) => setTimerPreset(event.target.value)}>
                <option value="">None</option>
                {presets.map((preset) => (
                  <option key={preset} value={preset}>
                    {preset}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Note
              <input
                placeholder="Optional note"
                type="text"
                value={timerNote}
                onChange={(event) => setTimerNote(event.target.value)}
              />
            </label>
          </div>
          <button className="ghost-button" type="button" onClick={handleSaveTimer} disabled={timerCs < 1}>
            Save attempt
          </button>
          <div className="keyboard-hint">
            <span><kbd className="kbd">Space</kbd> Start/Stop</span>
            <span><kbd className="kbd">Enter</kbd> Save</span>
            <span><kbd className="kbd">R</kbd> Reset</span>
          </div>
        </article>

        <article className="card manual-card">
          <div className="card-header">
            <h3>Manual entry</h3>
            <span className="small">mm:ss or seconds</span>
          </div>
          <div className="inline-form">
            <label>
              Duration
              <input
                placeholder="02:00"
                type="text"
                value={manualDuration}
                onChange={(event) => setManualDuration(event.target.value)}
              />
            </label>
            <label>
              Preset
              <select value={manualPreset} onChange={(event) => setManualPreset(event.target.value)}>
                <option value="">None</option>
                {presets.map((preset) => (
                  <option key={preset} value={preset}>
                    {preset}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Note
              <input
                placeholder="Optional note"
                type="text"
                value={manualNote}
                onChange={(event) => setManualNote(event.target.value)}
              />
            </label>
          </div>
          {manualError ? <p className="error">{manualError}</p> : null}
          <button className="primary-button" type="button" onClick={handleManualSave}>
            Save manual attempt
          </button>
        </article>

        <article className="card attempts-card">
          <div className="card-header">
            <h3>Attempts</h3>
            <span className="small">{todayAttempts.length} today</span>
          </div>
          {todayAttempts.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🤲</div>
              <div className="empty-state-title">No hangs yet</div>
              <p className="empty-state-hint">
                Start the timer or add a manual entry to log your first attempt today.
              </p>
            </div>
          ) : (
            <ul className="attempts-list">
              {todayAttempts.map((attempt, index) => (
                <li
                  key={attempt.id}
                  className="attempt-row"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div>
                    <span className="value">{formatDuration(attempt.durationSec)}</span>
                    {attempt.preset && <span className="tag">{attempt.preset}</span>}
                    {attempt.note && <span className="note">{attempt.note}</span>}
                  </div>
                  <div className="attempt-actions">
                    <span className="time">{formatTimeLabel(attempt.dateKey, attempt.timeValue)}</span>
                    <button className="ghost-button" type="button" onClick={() => onEditOpen(attempt)}>
                      Edit
                    </button>
                    <button className="ghost-button" type="button" onClick={() => onDelete(attempt.id)}>
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </article>
      </div>
    </section>
  );
}
