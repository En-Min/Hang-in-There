import { useEffect, useState } from 'react';
import { csvEscape, detectColumn, parseCsv } from '../utils/csv';
import { getDateKey, getTimeValue, parseDuration } from '../utils/time';
import { buildAttemptKey } from '../utils/stats';

export default function SettingsModal({
  isOpen,
  onClose,
  attempts,
  goalSec,
  presets,
  onGoalChange,
  onPresetsChange,
  onAttemptsChange,
}) {
  const [goalInput, setGoalInput] = useState(String(goalSec));
  const [presetInput, setPresetInput] = useState('');
  const [importMode, setImportMode] = useState('merge');
  const [importError, setImportError] = useState('');
  const [importSummary, setImportSummary] = useState('');
  const [csvHeaders, setCsvHeaders] = useState([]);
  const [csvRows, setCsvRows] = useState([]);
  const [csvMapping, setCsvMapping] = useState({
    date: '',
    duration: '',
    preset: '',
    note: '',
    time: '',
  });
  const [csvPreview, setCsvPreview] = useState([]);

  useEffect(() => {
    setGoalInput(String(goalSec));
  }, [goalSec]);

  useEffect(() => {
    if (!csvHeaders.length || !csvRows.length) return;
    if (!csvMapping.date || !csvMapping.duration) return;
    const headerIndex = (headerName) => csvHeaders.findIndex((header) => header === headerName);
    const dateIndex = headerIndex(csvMapping.date);
    const durationIndex = headerIndex(csvMapping.duration);
    const presetIndex = csvMapping.preset ? headerIndex(csvMapping.preset) : -1;
    const noteIndex = csvMapping.note ? headerIndex(csvMapping.note) : -1;
    const timeIndex = csvMapping.time ? headerIndex(csvMapping.time) : -1;
    const preview = csvRows.slice(0, 5).map((row) => ({
      date: row[dateIndex] || '',
      time: timeIndex >= 0 ? row[timeIndex] || '' : '',
      duration: row[durationIndex] || '',
      preset: presetIndex >= 0 ? row[presetIndex] || '' : '',
      note: noteIndex >= 0 ? row[noteIndex] || '' : '',
    }));
    setCsvPreview(preview);
  }, [csvHeaders, csvRows, csvMapping]);

  if (!isOpen) return null;

  const normalizeImportedAttempt = (attempt) => {
    const durationSec = Number(attempt.durationSec ?? attempt.duration ?? attempt.seconds);
    if (!durationSec || Number.isNaN(durationSec)) return null;
    const dateSource = attempt.dateKey || attempt.date || attempt.createdAt;
    const date = dateSource ? new Date(dateSource) : new Date();
    const dateKey = attempt.dateKey || (Number.isNaN(date.getTime()) ? null : getDateKey(date));
    if (!dateKey) return null;
    let timeValue = attempt.timeValue || attempt.time || null;
    if (!timeValue && !Number.isNaN(date.getTime())) {
      timeValue = getTimeValue(date);
    }
    if (!timeValue) timeValue = '00:00';
    return {
      id: attempt.id || `import-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      durationSec,
      preset: attempt.preset || '',
      note: attempt.note || '',
      dateKey,
      timeValue,
    };
  };

  const dedupeImportedAttempts = (incoming) => {
    const existingKeys = new Set(attempts.map(buildAttemptKey));
    let skipped = 0;
    const merged = [];
    incoming.forEach((attempt) => {
      const key = buildAttemptKey(attempt);
      if (existingKeys.has(key)) {
        skipped += 1;
        return;
      }
      existingKeys.add(key);
      merged.push(attempt);
    });
    return { merged, skipped };
  };

  const handleGoalSave = () => {
    const parsed = parseDuration(goalInput);
    if (!parsed || parsed < 1) return;
    onGoalChange(parsed);
  };

  const handlePresetAdd = () => {
    const trimmed = presetInput.trim();
    if (!trimmed) return;
    onPresetsChange([...presets, trimmed]);
    setPresetInput('');
  };

  const handlePresetUpdate = (index, value) => {
    const trimmed = value.trimStart();
    onPresetsChange(presets.map((preset, i) => (i === index ? trimmed : preset)));
  };

  const handlePresetDelete = (index) => {
    onPresetsChange(presets.filter((_, i) => i !== index));
  };

  const downloadFile = (content, filename, type) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJson = () => {
    const payload = {
      attempts,
      settings: { goalSec, presets },
    };
    downloadFile(JSON.stringify(payload, null, 2), 'hang-in-there.json', 'application/json');
  };

  const handleExportCsv = () => {
    const header = ['date', 'time', 'durationSec', 'preset', 'note'];
    const rows = attempts.map((attempt) => [
      attempt.dateKey,
      attempt.timeValue,
      attempt.durationSec,
      attempt.preset,
      attempt.note,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map(csvEscape).join(','))
      .join('\n');
    downloadFile(csv, 'hang-in-there.csv', 'text/csv');
  };

  const handleImportFile = async (event) => {
    setImportError('');
    setImportSummary('');
    setCsvPreview([]);
    const file = event.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    if (file.name.endsWith('.json')) {
      try {
        const parsed = JSON.parse(text);
        const rawAttempts = Array.isArray(parsed.attempts) ? parsed.attempts : [];
        const normalized = rawAttempts.map(normalizeImportedAttempt).filter(Boolean);
        const { merged, skipped } = dedupeImportedAttempts(normalized);
        if (importMode === 'replace') {
          onAttemptsChange(merged);
        } else {
          onAttemptsChange([...merged, ...attempts]);
        }
        if (parsed.settings?.goalSec) {
          onGoalChange(parsed.settings.goalSec);
        }
        if (Array.isArray(parsed.settings?.presets)) {
          onPresetsChange(parsed.settings.presets);
        }
        setImportSummary(`Imported ${merged.length} attempts from JSON. Skipped ${skipped} duplicates.`);
      } catch {
        setImportError('Invalid JSON file.');
      }
      return;
    }

    const { headers, rows } = parseCsv(text);
    if (headers.length === 0) {
      setImportError('CSV has no headers.');
      return;
    }

    const mapping = {
      date: detectColumn(headers, ['date', 'day', 'datekey']),
      duration: detectColumn(headers, ['duration', 'durationsec', 'seconds', 'time', 'duration_sec']),
      preset: detectColumn(headers, ['preset', 'grip']),
      note: detectColumn(headers, ['note', 'notes']),
      time: detectColumn(headers, ['time', 'timevalue']),
    };

    setCsvHeaders(headers);
    setCsvRows(rows);
    setCsvMapping((prev) => ({ ...prev, ...mapping }));
  };

  const handleImportCsv = () => {
    setImportError('');
    if (!csvHeaders.length || !csvRows.length) {
      setImportError('No CSV data loaded.');
      return;
    }
    if (!csvMapping.date || !csvMapping.duration) {
      setImportError('CSV mapping requires date and duration columns.');
      return;
    }
    const headerIndex = (headerName) => csvHeaders.findIndex((header) => header === headerName);
    const dateIndex = headerIndex(csvMapping.date);
    const durationIndex = headerIndex(csvMapping.duration);
    const presetIndex = csvMapping.preset ? headerIndex(csvMapping.preset) : -1;
    const noteIndex = csvMapping.note ? headerIndex(csvMapping.note) : -1;
    const timeIndex = csvMapping.time ? headerIndex(csvMapping.time) : -1;

    let imported = 0;
    let skipped = 0;

    const importedAttempts = [];
    csvRows.forEach((row, index) => {
      const dateValue = row[dateIndex];
      const durationValue = row[durationIndex];
      if (!dateValue || !durationValue) {
        skipped += 1;
        return;
      }
      const date = new Date(dateValue);
      const dateKey = Number.isNaN(date.getTime()) ? dateValue : getDateKey(date);
      if (!dateKey || dateKey.length !== 10) {
        skipped += 1;
        return;
      }
      const durationSec = parseDuration(durationValue);
      if (!durationSec || durationSec < 1) {
        skipped += 1;
        return;
      }
      const timeValue = timeIndex >= 0 ? row[timeIndex] || '00:00' : '00:00';
      const presetValue = presetIndex >= 0 ? row[presetIndex] || '' : '';
      const noteValue = noteIndex >= 0 ? row[noteIndex] || '' : '';
      importedAttempts.push(
        normalizeImportedAttempt({
          id: `csv-${Date.now()}-${index}`,
          durationSec,
          preset: presetValue,
          note: noteValue,
          dateKey,
          timeValue,
        })
      );
      imported += 1;
    });

    const normalized = importedAttempts.filter(Boolean);
    const { merged, skipped: duplicates } = dedupeImportedAttempts(normalized);
    if (importMode === 'replace') {
      onAttemptsChange(merged);
    } else {
      onAttemptsChange([...merged, ...attempts]);
    }

    setImportSummary(`Imported ${imported} rows. Skipped ${skipped} invalid and ${duplicates} duplicates.`);
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-label="Settings">
        <div className="modal-header">
          <h3>Settings</h3>
          <button className="close-button" type="button" onClick={onClose} aria-label="Close settings">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="settings-grid">
          <div className="settings-section">
            <h4>Daily goal</h4>
            <label>
              Goal time (mm:ss or seconds)
              <input type="text" value={goalInput} onChange={(event) => setGoalInput(event.target.value)} />
            </label>
            <button className="primary-button" type="button" onClick={handleGoalSave}>
              Save goal
            </button>
          </div>
          <div className="settings-section">
            <h4>Note presets</h4>
            <div className="preset-list">
              {presets.map((preset, index) => (
                <div key={`${preset}-${index}`} className="preset-row">
                  <input
                    type="text"
                    value={preset}
                    onChange={(event) => handlePresetUpdate(index, event.target.value)}
                  />
                  <button className="ghost-button" type="button" onClick={() => handlePresetDelete(index)}>
                    Remove
                  </button>
                </div>
              ))}
            </div>
            <div className="preset-add">
              <input
                type="text"
                placeholder="Add new preset"
                value={presetInput}
                onChange={(event) => setPresetInput(event.target.value)}
              />
              <button className="secondary-button" type="button" onClick={handlePresetAdd}>
                Add preset
              </button>
            </div>
          </div>
          <div className="settings-section">
            <h4>Export</h4>
            <div className="export-row">
              <button className="secondary-button" type="button" onClick={handleExportJson}>
                Export JSON
              </button>
              <button className="secondary-button" type="button" onClick={handleExportCsv}>
                Export CSV
              </button>
            </div>
          </div>
          <div className="settings-section">
            <h4>Import</h4>
            <label>
              Import mode
              <select value={importMode} onChange={(event) => setImportMode(event.target.value)}>
                <option value="merge">Merge</option>
                <option value="replace">Replace</option>
              </select>
            </label>
            <input type="file" accept=".json,.csv" onChange={handleImportFile} />
            {csvHeaders.length > 0 ? (
              <div className="mapping-grid">
                <div className="mapping-row">
                  <label>
                    Date column
                    <select
                      value={csvMapping.date}
                      onChange={(event) => setCsvMapping((prev) => ({ ...prev, date: event.target.value }))}
                    >
                      <option value="">Select</option>
                      {csvHeaders.map((header) => (
                        <option key={`date-${header}`} value={header}>
                          {header}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Duration column
                    <select
                      value={csvMapping.duration}
                      onChange={(event) => setCsvMapping((prev) => ({ ...prev, duration: event.target.value }))}
                    >
                      <option value="">Select</option>
                      {csvHeaders.map((header) => (
                        <option key={`duration-${header}`} value={header}>
                          {header}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="mapping-row">
                  <label>
                    Preset column
                    <select
                      value={csvMapping.preset}
                      onChange={(event) => setCsvMapping((prev) => ({ ...prev, preset: event.target.value }))}
                    >
                      <option value="">None</option>
                      {csvHeaders.map((header) => (
                        <option key={`preset-${header}`} value={header}>
                          {header}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Note column
                    <select
                      value={csvMapping.note}
                      onChange={(event) => setCsvMapping((prev) => ({ ...prev, note: event.target.value }))}
                    >
                      <option value="">None</option>
                      {csvHeaders.map((header) => (
                        <option key={`note-${header}`} value={header}>
                          {header}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <label>
                  Time column
                  <select
                    value={csvMapping.time}
                    onChange={(event) => setCsvMapping((prev) => ({ ...prev, time: event.target.value }))}
                  >
                    <option value="">None</option>
                    {csvHeaders.map((header) => (
                      <option key={`time-${header}`} value={header}>
                        {header}
                      </option>
                    ))}
                  </select>
                </label>
                {csvPreview.length ? (
                  <div className="preview-table">
                    <div className="preview-row header">
                      <span>Date</span>
                      <span>Time</span>
                      <span>Duration</span>
                      <span>Preset</span>
                      <span>Note</span>
                    </div>
                    {csvPreview.map((row, index) => (
                      <div key={`preview-${index}`} className="preview-row">
                        <span>{row.date}</span>
                        <span>{row.time}</span>
                        <span>{row.duration}</span>
                        <span>{row.preset}</span>
                        <span>{row.note}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
                <button className="primary-button" type="button" onClick={handleImportCsv}>
                  Import CSV
                </button>
              </div>
            ) : null}
            {importError ? <p className="error">{importError}</p> : null}
            {importSummary ? <p className="import-summary">{importSummary}</p> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
