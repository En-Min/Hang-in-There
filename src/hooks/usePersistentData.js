import { useEffect, useRef, useState } from 'react';
import { getDateKey, getTimeValue } from '../utils/time';

const STORAGE_KEY = 'hang-in-there-v1';

export function usePersistentData({ initialAttempts, defaultGoalSec, defaultPresets }) {
  const [attempts, setAttempts] = useState(initialAttempts);
  const [goalSec, setGoalSec] = useState(defaultGoalSec);
  const [presets, setPresets] = useState(defaultPresets);
  const loadedRef = useRef(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      loadedRef.current = true;
      return;
    }
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed.attempts)) {
        setAttempts(parsed.attempts);
      }
      if (parsed.settings?.goalSec) {
        setGoalSec(parsed.settings.goalSec);
      }
      if (Array.isArray(parsed.settings?.presets)) {
        setPresets(parsed.settings.presets);
      }
    } catch {
      // Ignore corrupted data
    }
    loadedRef.current = true;
  }, []);

  useEffect(() => {
    if (!loadedRef.current) return;
    const payload = {
      attempts,
      settings: {
        goalSec,
        presets,
      },
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [attempts, goalSec, presets]);

  const addAttempt = (durationSec, preset, note, dateOverride, timeOverride) => {
    const now = new Date();
    setAttempts((prev) => [
      {
        id: `a-${now.getTime()}-${Math.floor(Math.random() * 1000)}`,
        durationSec,
        preset,
        note,
        dateKey: dateOverride || getDateKey(now),
        timeValue: timeOverride || getTimeValue(now),
      },
      ...prev,
    ]);
  };

  const editAttempt = (updated) => {
    setAttempts((prev) => prev.map((attempt) => (attempt.id === updated.id ? updated : attempt)));
  };

  const deleteAttempt = (id) => {
    setAttempts((prev) => prev.filter((attempt) => attempt.id !== id));
  };

  return {
    attempts,
    setAttempts,
    goalSec,
    setGoalSec,
    presets,
    setPresets,
    addAttempt,
    editAttempt,
    deleteAttempt,
  };
}
