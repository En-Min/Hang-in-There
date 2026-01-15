# Hang-in-There 💪

A lightweight Progressive Web App (PWA) for tracking daily dead-hang exercise attempts. Built with React for iPhone 13 Pro with offline support.

[![Tests](https://img.shields.io/badge/tests-passing-brightgreen)](https://github.com/En-Min/Hang-in-There)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

## Features

### 🎯 Core Functionality
- **Timer Mode**: Start/stop timer with live tracking in centiseconds (00:00.00)
- **Manual Entry**: Log past attempts with mm:ss or seconds format
- **Multiple Attempts**: Track unlimited hangs per day
- **Goal Tracking**: Visual progress toward 2:00 daily goal
- **Streak Counter**: Track consecutive days meeting your goal
- **XP System**: Gamified progression with levels based on total training

### 📊 Data & History
- **7-Day Chart**: Visual representation of best hangs over the past week
- **History View**: Expandable day-by-day attempt logs
- **Badges**: Achievement system (Goal Hit, 3-Day Streak, 10 Total Attempts)
- **Export/Import**: JSON and CSV support with auto-column detection

### 🎨 User Experience
- **Mobile-First Design**: Optimized for iPhone 13 Pro
- **Touch Gestures**: Swipe between Today/History tabs
- **Keyboard Shortcuts**: Space (start/stop), Enter (save), R (reset), Esc (cancel)
- **Offline Support**: Works without internet connection
- **PWA Installable**: Add to home screen for native-like experience
- **Dark Theme**: Industrial-strength UI with electric lime accents

## Tech Stack

- **React 19.2** - UI framework
- **Vite 7.2** - Build tool with HMR
- **Vitest 4.0** - Testing framework
- **React Testing Library** - Component testing
- **CSS3** - Custom styling with animations
- **LocalStorage** - Client-side data persistence

## Installation

### Prerequisites
- Node.js 18+ (or use nvm)
- npm, pnpm, or bun

### Setup

```bash
# Clone the repository
git clone https://github.com/En-Min/Hang-in-There.git
cd Hang-in-There

# Install dependencies
npm install

# Start development server
npm run dev
```

Visit `http://localhost:5173` in your browser.

## Development Commands

```bash
# Development server with HMR
npm run dev

# Run tests (watch mode)
npm run test

# Run tests once (CI mode)
npm run test:run

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

## Testing

The project includes comprehensive test coverage:

- **87 total tests** across all modules
- **time.js** (42 tests): Date/time formatting, duration parsing, edge cases
- **stats.js** (18 tests): Day statistics, streak calculation, XP computation
- **csv.js** (36 tests): CSV parsing, escaping, column detection
- **App.jsx** (9 tests): Component integration tests

Run tests with:
```bash
npm run test:run
```

### Bug Fixes from Testing
- Fixed `formatDuration` handling of negative numbers
- Fixed `parseDuration` rejection of invalid multi-colon formats
- Fixed `detectColumn` to prioritize candidate order over header order

## Architecture

### State Management
All state lives in `App.jsx` and flows down via props. The `usePersistentData` hook manages localStorage persistence with the key `hang-in-there-v1`.

### Data Model
```javascript
{
  id: string,           // unique identifier
  durationSec: number,  // hang duration in seconds
  preset: string,       // grip type (e.g., "Pronated", "Towel")
  note: string,         // optional user note
  dateKey: string,      // YYYY-MM-DD format
  timeValue: string     // HH:mm format
}
```

### Key Components
- `App.jsx` - Root component with state and layout
- `TodaySection.jsx` - Timer, manual entry, today's attempts
- `HistorySection.jsx` - 7-day chart, badges, historical days
- `SettingsModal.jsx` - Goal config, presets, import/export
- `EditModal.jsx` - Edit individual attempts

### Utilities
- `time.js` - Duration formatting, parsing, date/time helpers
- `stats.js` - Day aggregation, streak calculation, XP computation
- `csv.js` - CSV parsing/escaping with auto-column detection

## Project Structure

```
hang-in-there/
├── src/
│   ├── components/         # React components
│   │   ├── TodaySection.jsx
│   │   ├── HistorySection.jsx
│   │   ├── SettingsModal.jsx
│   │   ├── EditModal.jsx
│   │   └── Confetti.jsx
│   ├── hooks/             # Custom React hooks
│   │   ├── usePersistentData.js
│   │   └── useSwipe.js
│   ├── utils/             # Utility functions
│   │   ├── time.js        # Date/time helpers
│   │   ├── stats.js       # Statistics calculation
│   │   └── csv.js         # CSV parsing
│   ├── App.jsx            # Root component
│   ├── App.css            # Main styles
│   └── main.jsx           # Entry point
├── docs/                  # Documentation
│   ├── SPEC.md           # Feature specification
│   ├── UI_SPEC.md        # UI specification
│   └── WIREFRAME.md      # Design wireframes
└── public/               # Static assets
```

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Run tests and ensure they pass (`npm run test:run`)
4. Commit your changes (`git commit -m 'Add amazing feature'`)
5. Push to the branch (`git push origin feature/amazing-feature`)
6. Open a Pull Request

### Development Guidelines
- Follow the existing code style
- Add tests for new functionality
- Update documentation as needed
- Keep commits atomic and descriptive

## Roadmap

### v0.2 (Planned)
- [ ] PWA service worker for offline caching
- [ ] Web manifest for home screen installation
- [ ] Additional badge achievements
- [ ] Custom goal settings
- [ ] More grip type presets

### Future Considerations
- Cloud sync (optional)
- Social features
- Advanced analytics
- Exercise variations

## License

MIT License - see [LICENSE](LICENSE) file for details

## Acknowledgments

- Built with React, Vite, and Vitest
- Designed for iPhone 13 Pro PWA experience
- Tested with comprehensive edge case coverage

---

**Level up one hang at a time.** 🔥
