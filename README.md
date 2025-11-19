# Poker Scores Tracker

A full-stack web application for tracking poker games among friends, built with TypeScript, Node.js, and Angular.

## Features

- **Game Management**: Create, manage, and end poker games
- **Player Management**: Add and edit players with aliases and payment types
- **Payment Tracking**: Track dues, winnings, and payment status for each player
- **Reporting**: Generate reports on game history and player statistics
- **Responsive Design**: Works on both desktop and mobile devices

## Tech Stack

- **Backend**: Node.js, Express, TypeScript
- **Frontend**: Angular 18, TypeScript
- **Data Storage**: JSON flat files
- **Security**: Helmet.js, input validation, XSS prevention, path traversal protection

## Project Structure

```
pokerscores4_oxmind/
├── src/                    # Backend source code
│   ├── models/            # Data models
│   ├── services/          # Business logic
│   ├── routes/            # API routes
│   └── server.ts          # Express server
├── frontend/              # Angular frontend
│   └── src/
│       ├── app/
│       │   ├── components/
│       │   └── services/
│       └── main.ts
├── data/                  # JSON data files (created at runtime)
└── package.json          # Backend dependencies
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Angular CLI 18+

### Backend Setup

1. Install dependencies:
```bash
npm install
```

2. Build the TypeScript code:
```bash
npm run build
```

3. Start the server:
```bash
npm start
```

Or run in development mode:
```bash
npm run dev
```

The backend will run on `http://localhost:3000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will run on `http://localhost:4200`

## API Endpoints

### Games
- `GET /api/games/active` - Get all active games
- `GET /api/games/history` - Get game history (optional query params: startDate, endDate)
- `GET /api/games/:gameId` - Get game by ID
- `POST /api/games` - Create a new game
- `DELETE /api/games/:gameId` - Delete a game
- `POST /api/games/:gameId/players` - Add player to game
- `DELETE /api/games/:gameId/players/:playerIndex` - Remove player from game
- `PUT /api/games/:gameId/players/:playerIndex/place` - Mark player place
- `PUT /api/games/:gameId/players/:playerIndex/winnings` - Update player winnings
- `PUT /api/games/:gameId/players/:playerIndex/paid` - Mark player as paid
- `POST /api/games/:gameId/end` - End a game

### Players
- `GET /api/players` - Get all players
- `GET /api/players/:friendlyName` - Get player by name
- `POST /api/players` - Create a new player
- `PUT /api/players/:friendlyName` - Update a player

### Reports
- `GET /api/reports/game/:gameId` - Get detailed game report
- `GET /api/reports/player-totals` - Get player totals across all games
- `GET /api/reports/history-summary` - Get history summary (optional query params: startDate, endDate)

## Payment Rules

- **≤5 players or WTA=true**: 1st place gets 100%
- **6-7 players**: 1st place gets 70%, 2nd place gets 30%
- **≥8 players**: 1st place gets 70%, 2nd place gets 30%, 3rd place gets 20%

## Security Features

This application implements multiple security measures:
- Input validation and sanitization
- XSS prevention
- Path traversal protection
- CSRF protection headers
- Secure file permissions
- Content Security Policy

## License

ISC

