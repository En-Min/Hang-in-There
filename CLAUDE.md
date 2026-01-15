# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**hang-in-there** is a React PWA for tracking daily dead-hang exercise attempts. Users can log hang times via timer or manual entry, track progress toward a 2:00 daily goal, view streaks/badges, and export/import data. Targets iPhone 13 Pro via Safari PWA.

## Commands

```bash
npm run dev       # Start Vite dev server with HMR
npm run build     # Production build
npm run lint      # ESLint check
npm run test      # Run vitest in watch mode
npm run test:run  # Run vitest once (CI mode)
npm run preview   # Preview production build
```

## Architecture

### State Management Pattern
- All app state lives in `App.jsx` and flows down via props
- `usePersistentData` hook manages localStorage persistence with key `hang-in-there-v1`
- Derived metrics (totals, bests, streaks, XP) computed via `useMemo` in App.jsx

### Data Model
Attempts are the core entity:
```js
{
  id: string,           // unique identifier
  durationSec: number,  // hang duration in seconds
  preset: string,       // grip type (e.g., "Pronated", "Towel")
  note: string,         // optional user note
  dateKey: string,      // YYYY-MM-DD format
  timeValue: string     // HH:mm format
}
```

### Key Utilities
- `src/utils/time.js` - Duration formatting (`formatDuration`, `formatDurationCs`), parsing (`parseDuration`), date/time key generation
- `src/utils/stats.js` - Day aggregation (`buildDayStats`), streak calculation, XP computation
- `src/utils/csv.js` - CSV parsing/escaping with auto-column detection for imports

### Component Structure
```
App.jsx                    # Root: state, tabs, modals
├── TodaySection.jsx       # Timer, manual entry, today's attempts, goal/quest cards
├── HistorySection.jsx     # 7-day chart, badges, historical day list
├── SettingsModal.jsx      # Goal config, presets, JSON/CSV import/export
└── EditModal.jsx          # Edit individual attempts
```

### Import/Export
- JSON export includes `{ attempts, settings: { goalSec, presets } }`
- CSV import uses auto-detection with manual column mapping fallback
- Deduplication via `buildAttemptKey()` prevents duplicate imports

## Testing
- Uses Vitest with jsdom environment
- React Testing Library for component tests
- Setup file: `src/setupTests.js`
