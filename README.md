# Tic-Tac-Toe Online

A real-time multiplayer Tic-Tac-Toe game with Firebase room codes.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Realtime%20Database-FFCA28?logo=firebase&logoColor=black)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker&logoColor=white)

## Features

- Create or join a six-character room
- Real-time synchronized board
- Automatic X and O player assignment
- Turn and player status display
- Winner and draw detection
- Shared Play Again reset
- Responsive interface

## Local setup

### 1. Use Node.js 26

```bash
nvm use
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure Firebase

1. Create a Firebase project.
2. Enable Realtime Database.
3. Copy `.env.example` to `.env.local`.
4. Add the Firebase web app configuration values.

```env
REACT_APP_FIREBASE_API_KEY=
REACT_APP_FIREBASE_AUTH_DOMAIN=
REACT_APP_FIREBASE_DATABASE_URL=
REACT_APP_FIREBASE_PROJECT_ID=
REACT_APP_FIREBASE_STORAGE_BUCKET=
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=
REACT_APP_FIREBASE_APP_ID=
```

### 4. Start the app

```bash
npm start
```

Open `http://localhost:3000/tic-tac-toe`.

## Play

1. Select **Create room**.
2. Share the generated room code.
3. A second player enters the code and selects **Join room**.
4. Player X moves first.
5. After a result, either player can select **Play Again**.

## Firebase rules

For local development only, Realtime Database rules may be temporarily open:

Before publishing, replace open rules with authenticated and room-scoped access.

## Docker

Firebase `REACT_APP_*` values are embedded during the React build. Pass them as build arguments:

```bash
docker build \
  --build-arg REACT_APP_FIREBASE_API_KEY="$REACT_APP_FIREBASE_API_KEY" \
  --build-arg REACT_APP_FIREBASE_AUTH_DOMAIN="$REACT_APP_FIREBASE_AUTH_DOMAIN" \
  --build-arg REACT_APP_FIREBASE_DATABASE_URL="$REACT_APP_FIREBASE_DATABASE_URL" \
  --build-arg REACT_APP_FIREBASE_PROJECT_ID="$REACT_APP_FIREBASE_PROJECT_ID" \
  --build-arg REACT_APP_FIREBASE_STORAGE_BUCKET="$REACT_APP_FIREBASE_STORAGE_BUCKET" \
  --build-arg REACT_APP_FIREBASE_MESSAGING_SENDER_ID="$REACT_APP_FIREBASE_MESSAGING_SENDER_ID" \
  --build-arg REACT_APP_FIREBASE_APP_ID="$REACT_APP_FIREBASE_APP_ID" \
  -t the-online-game .
```

Run the container:

```bash
docker run --rm -p 8080:80 the-online-game
```

Open `http://localhost:8080/tic-tac-toe`.

## Scripts

```bash
npm start       # Development server
npm test        # Test suite
npm run build   # Production build
```