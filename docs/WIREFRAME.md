# hang-in-there Wireframe + Component Breakdown (v0.1)

## Screen Layout (single-page)

### Top Bar
- App name + small status area (streak count, install hint if not PWA).
- Settings button (opens modal: goal, note presets, import/export).

### Today Section
- Goal card
  - Progress bar: total today vs 2:00.
  - Metrics: total time, best attempt, streak.
- Timer card
  - Start/Stop button, live timer.
  - Save attempt on stop (with optional note + preset).
- Manual entry card
  - Duration input (mm:ss), preset dropdown, note text.
  - Save button.
- Attempts list (today)
  - Each attempt row: duration, preset, note, time.
  - Edit/Delete actions.

### History Section
- Day list (most recent first)
  - Day row: date, total time, best attempt, attempts count.
  - Tap to expand day and show attempts list.

## Component Breakdown

### App Shell
- `App`
  - Loads data, holds state, coordinates storage and derived summaries.

### Data + Storage
- `useStorage`
  - Read/write attempts, settings, presets.
- `useDerivedMetrics`
  - Computes totals, bests, streaks, day summaries.

### Today
- `GoalCard`
  - Props: totalSec, goalSec, bestSec, streakCount.
- `TimerCard`
  - Props: onSaveAttempt(durationSec, preset, note).
- `ManualEntryCard`
  - Props: presets, onSaveAttempt.
- `AttemptsList`
  - Props: attempts, onEdit, onDelete.

### History
- `HistoryList`
  - Props: daySummaries, onSelectDay.
- `DayDetail`
  - Props: daySummary, attempts.

### Settings + Data
- `SettingsModal`
  - Goal input (seconds or mm:ss).
  - Preset manager (add/edit/remove).
  - Export/Import.
- `ExportPanel`
  - Export JSON/CSV.
- `ImportPanel`
  - File picker.
  - CSV auto-detect preview + fallback mapping.

## Data Flow
- Attempt saved -> storage -> re-derive metrics -> update UI.
- Settings changed -> storage -> re-derive metrics.
- Import -> parse -> validate -> merge/replace -> re-derive metrics.

## CSV Import UX (best-effort + fallback)
1) User selects CSV file.
2) App inspects headers and sample rows.
3) Auto-detect columns: date, duration, note, preset.
4) Show preview table + detected mapping.
5) If unsure, user maps columns manually via dropdowns.
6) Import summary: rows read, rows skipped, validation errors.

## Notes
- All dates local; day keys use local YYYY-MM-DD.
- Duration parsing accepts mm:ss or seconds.
