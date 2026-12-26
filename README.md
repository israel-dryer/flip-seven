# Flip 7 Scorekeeper

A Progressive Web App (PWA) score tracker for the Flip 7 card game, built with Angular and Ionic. Based on the Greed scorekeeper.

## Features

- **Round Scores** - Enter everyone's score for a round on one screen, and correct any earlier round
- **Winner Announcement** - The game ends when a round finishes with a single leader at the target score (200 by default). If the leaders are tied, play goes on for another round
- **Player Management** - Track multiple players across games
- **Game History** - View past games and their score sheets, or reopen a game to fix a score
- **Player Statistics** - Wins, losses, win rate, highest round, highest game, average round and busts. Games ended without a winner don't count
- **Cloud Sync** - Sign in with Google to sync your data across devices
- **Dark Mode** - Automatic dark/light theme based on system preference

## Tech Stack

- **Angular 19** - Frontend framework
- **Ionic 8** - UI components and mobile-first design
- **Firebase** - Authentication (Google) and Firestore for cloud sync
- **Dexie.js** - IndexedDB wrapper for local data persistence

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm start
```

The app will be available at `http://localhost:4200`

### Build for Production

```bash
npm run build
```

Output will be in `www/`

### Deploy to Firebase Hosting

```bash
# First time only: log in and choose the hosting project (this creates .firebaserc)
firebase login
firebase use --add

# Build and deploy
npm run deploy
```

## Project Structure

```
src/
├── app/
│   ├── auth/           # Login page and authentication
│   ├── game/           # Game management and history
│   ├── home/           # Home page
│   ├── play/           # Round score entry
│   ├── player/         # Player management and stats
│   ├── settings/       # App settings
│   └── shared/         # Shared services, types, and utilities
│       ├── auth.service.ts    # Firebase authentication
│       ├── database.ts        # Dexie IndexedDB setup
│       ├── firebase.ts        # Firebase initialization
│       ├── scoring.ts         # Totals, winner and statistics
│       ├── sync.service.ts    # Cloud sync logic
│       └── types.ts           # TypeScript interfaces
├── assets/
│   ├── icons/          # App icons
│   └── svg/            # Icon SVGs
├── environments/       # Environment configurations
└── theme/              # Ionic theme variables
```

## Configuration

### Firebase Setup

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable **Authentication** with Google sign-in
3. Enable **Firestore Database**
4. Add your Firebase config to `src/environments/environment.ts` and `environment.prod.ts`
5. Add the hosting domain to the authorized domains in **Authentication**, or Google sign-in is refused
6. Set up Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start development server |
| `npm run build` | Build for production |
| `npm run deploy` | Build and deploy to Firebase |
| `npm run lint` | Run ESLint |
| `npm test` | Run unit tests |

## License

Private - All rights reserved

## Author

Israel Dryer
