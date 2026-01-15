# hang-in-there UI Spec (v0.1)

## Global
- App name: hang-in-there
- Units: display time as mm:ss.
- Time parsing: accept mm:ss or seconds in manual fields.
- Date format: local date, display as "Mon, Jan 15"; internal key YYYY-MM-DD.
- Primary actions: Start/Stop, Save, Export, Import.

## Layout
Single-page, stacked sections:
1) Top Bar
2) Today
3) History

### Top Bar
- Left: app name.
- Right: streak count badge (e.g., "Streak: 4").
- Settings icon button opens Settings modal.

## Today Section

### Goal Card
Fields:
- Total time today (mm:ss).
- Best attempt today (mm:ss).
- Goal progress bar (totalSec / goalSec).
- Goal status text: "Goal met" if bestSec >= goalSec, else "X to goal".

Validation/Rules:
- If no attempts, total/best show 00:00.
- Progress bar caps at 100%.

### Timer Card
Controls:
- Start button: starts timer from 00:00.
- Stop button: stops timer and opens Save Attempt sheet.

Save Attempt sheet fields:
- Duration (read-only from timer).
- Preset dropdown (from user-defined presets; optional).
- Note text input (optional).
- Save and Cancel buttons.

Rules:
- If duration < 1 sec, show error "Too short to save".
- Save creates a new attempt with date = today.

### Manual Entry Card
Fields:
- Duration input (mm:ss or seconds).
- Preset dropdown (optional).
- Note text input (optional).
- Save button.

Validation:
- Duration required; must be >= 1 sec.
- Error message shown inline.

### Attempts List (Today)
Row format:
- Duration (mm:ss), preset label, note text, time of day.
- Edit and Delete actions.

Edit flow:
- Opens Edit Attempt sheet with fields: date, duration, preset, note.
- Date picker uses local date.
- Save updates attempt.

Delete flow:
- Confirm dialog "Delete this attempt?".

## History Section

### Day List
Row shows:
- Date label (Mon, Jan 15).
- Total time (mm:ss).
- Best attempt (mm:ss).
- Attempts count.

Interaction:
- Tap row to expand details.
- Expanded view lists attempts for that day (same row format as Today).

## Settings Modal
Sections:

### Goal
- Input: daily goal (mm:ss or seconds).
- Save button.

Validation:
- Must be >= 1 sec.

### Note Presets
- List of presets.
- Add preset input + Add button.
- Edit preset inline.
- Delete preset action.

Validation:
- No empty presets.
- Trim whitespace.

### Export
- Export JSON button (downloads file).
- Export CSV button (downloads file).

### Import
- File picker.
- If JSON: validate schema, show import summary.
- If CSV: auto-detect columns, show preview + mapping dropdowns.
- Mapping dropdowns: date, duration, note, preset.
- Import button.

Import options:
- Merge vs Replace toggle.
- Default: Merge.

Validation:
- Skip invalid rows; show count of skipped rows and reasons.

## Error States
- Storage error: show toast "Could not save data".
- Import error: show inline error list.
- Timer running in background: show running indicator on Top Bar.

## Accessibility
- Buttons have visible labels.
- Inputs have labels.
- Large tap targets for mobile.

