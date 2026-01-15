import { useEffect, useState } from 'react';
import { parseDuration } from '../utils/time';

export default function EditModal({ attempt, presets, onClose, onSave }) {
  const [editDuration, setEditDuration] = useState('');
  const [editPreset, setEditPreset] = useState('');
  const [editNote, setEditNote] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editTime, setEditTime] = useState('');

  useEffect(() => {
    if (!attempt) return;
    setEditDuration(String(attempt.durationSec));
    setEditPreset(attempt.preset);
    setEditNote(attempt.note);
    setEditDate(attempt.dateKey);
    setEditTime(attempt.timeValue);
  }, [attempt]);

  if (!attempt) return null;

  const handleSave = () => {
    const parsed = parseDuration(editDuration);
    if (!parsed || parsed < 1) return;
    if (!editDate || !editTime) return;
    onSave({
      ...attempt,
      durationSec: parsed,
      preset: editPreset,
      note: editNote,
      dateKey: editDate,
      timeValue: editTime,
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal" role="dialog" aria-label="Edit attempt">
        <div className="modal-header">
          <h3>Edit attempt</h3>
          <button className="ghost-button" type="button" onClick={onClose}>
            Cancel edit
          </button>
        </div>
        <div className="inline-form">
          <label>
            Edit date
            <input type="date" value={editDate} onChange={(event) => setEditDate(event.target.value)} />
          </label>
          <label>
            Edit time
            <input type="time" value={editTime} onChange={(event) => setEditTime(event.target.value)} />
          </label>
          <label>
            Edit duration
            <input type="text" value={editDuration} onChange={(event) => setEditDuration(event.target.value)} />
          </label>
          <label>
            Preset
            <select value={editPreset} onChange={(event) => setEditPreset(event.target.value)}>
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
            <input type="text" value={editNote} onChange={(event) => setEditNote(event.target.value)} />
          </label>
        </div>
        <button className="primary-button" type="button" onClick={handleSave}>
          Save edit
        </button>
      </div>
    </div>
  );
}
