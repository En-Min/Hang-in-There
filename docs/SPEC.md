# hang-in-there PWA Spec (v0.1)

## Summary
A lightweight PWA for iPhone 13 Pro to track daily dead-hang time with multiple attempts per day. The app includes a timer and manual entry, highlights progress toward a 2:00 daily goal, supports streaks/badges, and allows exporting/importing data.

## Goals
- Make it fast to log hangs every day.
- Encourage a 2:00 daily hang goal via progress and streaks.
- Work offline and install to the iPhone home screen as a PWA.
- Keep data local but allow export/import.

## Non-Goals (for v0.1)
- Account login or cloud sync.
- Social sharing.
- Push notifications.

## Target Platforms
- iPhone 13 Pro (Safari, iOS PWA).
- Desktop Safari/Chrome for optional data review.

## Core User Stories
1. As a user, I can start/stop a timer to log a hang attempt.
2. As a user, I can manually enter a hang time if I did it off-app.
3. As a user, I can log multiple attempts per day.
4. As a user, I can see my best attempt and total time for today.
5. As a user, I can see my daily goal progress (2:00) and streaks.
6. As a user, I can view a history list of past days.
7. As a user, I can export my data and import it later.

## Key Flows
### Log with timer
- Tap Start -> timer counts up.
- Tap Stop -> prompt to save the attempt.
- Saved attempt appears in Today list and updates totals.

### Manual entry
- Tap "Add manual" -> enter minutes/seconds (and optional note + preset).
- Save -> attempt appears in Today list and updates totals.

### Daily progress
- Display goal progress bar: total hang time today vs 2:00.
- Show best attempt for today.
- Show streak: consecutive days with best attempt >= 2:00.

### History
- Scrollable list of days (most recent first).
- Each day shows total time, best attempt, and number of attempts.
- Tapping a day shows the full list of attempts for that day.

### Export/Import
- Export to JSON and CSV.
- Import from JSON and CSV (same schema).
- CSV import uses best-effort auto-detect with fallback manual mapping.

## Data Model (local)
All times stored in seconds.

Attempt:
- id: string (uuid)
- date: YYYY-MM-DD (local)
- durationSec: number
- note: string | null
- notePreset: string | null
- createdAt: ISO timestamp

DaySummary (derived):
- date: YYYY-MM-DD
- totalSec
- bestSec
- attemptsCount
- metGoal: boolean

AppSettings:
- dailyGoalSec: number (default 120)
- notePresets: string[] (user-defined list)

## Storage
- Local storage (IndexedDB or localStorage) for attempts/settings.
- Export/import via file download/upload.

## UX/UI (initial)
- Single-page layout with two sections:
  - Today (goal progress, best time, total time, attempts list).
  - History (list of past days).
- Primary actions: Start/Stop timer, Add manual, Export, Import.

## PWA Requirements
- Web manifest with name "hang-in-there" and icon.
- Service worker for offline caching (app shell + assets).
- Installable on iOS via Safari "Add to Home Screen".

## Metrics
- Total time today.
- Best attempt today.
- Streak count.

## Open Questions
None for v0.1.

## Next Steps
- Confirm open questions.
- Choose storage: IndexedDB vs localStorage.
- Draft wireframe and component breakdown.
- Define JSON/CSV export schema.
