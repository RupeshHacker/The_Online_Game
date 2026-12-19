import React, { useEffect, useRef, useState } from 'react';
import { get, onValue, ref, set, update } from 'firebase/database';
import { onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import Square from './Square';
import CustomModal from './Modal';
import { auth, database, isFirebaseConfigured } from './firebase';
import './GameBoard.css';

const GameBoard = () => {
  const initialSquares = Array(9).fill(null);
  const [roomCode, setRoomCode] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [room, setRoom] = useState(null);
  const [playerId, setPlayerId] = useState('');
  const [playerSymbol, setPlayerSymbol] = useState(null);
  const [error, setError] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const resetInProgressRef = useRef(false);

  useEffect(() => {
    if (!auth) return undefined;
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setPlayerId(user.uid);
        return;
      }
      signInAnonymously(auth).catch((authError) => {
        setError(`Authentication failed: ${authError.message}`);
      });
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!roomCode || !database) return undefined;
    const roomRef = ref(database, `rooms/${roomCode}`);
    return onValue(roomRef, (snapshot) => {
      if (resetInProgressRef.current) return;
      setRoom(snapshot.val());
    });
  }, [roomCode]);

  useEffect(() => {
    if (!room || !playerId) return;
    if (room.players?.X === playerId) setPlayerSymbol('X');
    else if (room.players?.O === playerId) setPlayerSymbol('O');
    else setPlayerSymbol(null);
  }, [room, playerId]);

  useEffect(() => {
    if (!room) {
      setShowModal(false);
      return;
    }
    setShowModal(Boolean(room.winner));
  }, [room]);

  const makeRoomCode = () => {
    const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i += 1) {
      code += characters[Math.floor(Math.random() * characters.length)];
    }
    return code;
  };

  const withTimeout = (operation, milliseconds = 8000) => new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error('Firebase did not respond within 8 seconds')),
      milliseconds
    );
    operation.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });

  const createRoom = async () => {
    if (isCreating) return;
    setError('');
    if (!isFirebaseConfigured || !database) {
      setError('Firebase is not configured. Add your values to .env.local.');
      return;
    }
    if (!playerId) {
      setError('Preparing player identity. Please try again.');
      return;
    }
    setIsCreating(true);
    const code = makeRoomCode();
    try {
      await withTimeout(set(ref(database, `rooms/${code}`), {
        board: initialSquares,
        xIsNext: true,
        startingPlayer: 'X',
        scores: { X: 0, O: 0, Draw: 0 },
        winner: null,
        createdAt: Date.now(),
        players: { X: playerId, O: null },
      }));
      setPlayerSymbol('X');
      setRoomCode(code);
    } catch (createError) {
      setError(`Could not create room: ${createError.message || 'Check Firebase Realtime Database settings.'}`);
    } finally {
      setIsCreating(false);
    }
  };

  const joinRoom = async () => {
    if (isJoining) return;
    setError('');
    if (!isFirebaseConfigured || !database) {
      setError('Firebase is not configured. Add your values to .env.local.');
      return;
    }
    if (!playerId) {
      setError('Preparing player identity. Please try again.');
      return;
    }
    const code = joinCode.trim().toUpperCase();
    if (!code) {
      setError('Enter a room code.');
      return;
    }
    setIsJoining(true);
    try {
      const roomRef = ref(database, `rooms/${code}`);
      const snapshot = await withTimeout(get(roomRef));
      if (!snapshot.exists()) {
        setError('Room not found.');
        return;
      }
      const current = snapshot.val();
      if (current.players?.X === playerId) {
        setPlayerSymbol('X');
        setRoomCode(code);
        return;
      }
      if (current.players?.O === playerId) {
        setPlayerSymbol('O');
        setRoomCode(code);
        return;
      }
      await withTimeout(set(ref(database, `rooms/${code}/players/O`), playerId));
      setPlayerSymbol('O');
      setRoomCode(code);
    } catch (joinError) {
      setError(`Could not join room: ${joinError.message || 'Check Firebase Realtime Database settings.'}`);
    } finally {
      setIsJoining(false);
    }
  };

  const handleClick = (index) => {
    const assignedSymbol = room?.players?.X === playerId
      ? 'X'
      : room?.players?.O === playerId
        ? 'O'
        : null;
    if (!roomCode || !assignedSymbol) return;
    if (!room?.players?.X || !room?.players?.O) return;

    const board = normalizeBoard(room.board);
    if (board[index]) return;
    board[index] = assignedSymbol;

    setError('');
    const result = getGameResult(board);
    const updates = {
      [`rooms/${roomCode}/board/${index}`]: assignedSymbol,
      [`rooms/${roomCode}/xIsNext`]: assignedSymbol === 'O',
    };
    if (result) {
      const currentScores = room.scores || {};
      const nextScore = (Number(currentScores[result]) || 0) + 1;
      updates[`rooms/${roomCode}/winner`] = result;
      updates[`rooms/${roomCode}/scores/${result}`] = nextScore;
    }

    update(ref(database), updates).catch((moveError) => {
      setError(`Could not place move: ${moveError.message}`);
    });
  };

  const handleReset = async () => {
    if (isResetting) return;
    resetInProgressRef.current = true;
    setShowModal(false);
    setError('');
    if (!roomCode) return;
    setIsResetting(true);
    const currentSquares = normalizeBoard(room?.board);
    const nextStartingPlayer = room?.startingPlayer === 'O' ? 'X' : 'O';
    const nextXIsNext = nextStartingPlayer === 'X';
    setRoom((currentRoom) => currentRoom ? {
      ...currentRoom,
      board: initialSquares,
      xIsNext: nextXIsNext,
      startingPlayer: nextStartingPlayer,
      winner: null,
    } : currentRoom);
    try {
      const updates = {
        [`rooms/${roomCode}/xIsNext`]: nextXIsNext,
        [`rooms/${roomCode}/startingPlayer`]: nextStartingPlayer,
        [`rooms/${roomCode}/winner`]: null,
      };
      currentSquares.forEach((value, index) => {
        if (value !== null) {
          updates[`rooms/${roomCode}/board/${index}`] = null;
        }
      });
      await withTimeout(update(ref(database), updates));
    } catch (resetError) {
      setError(`Could not restart game: ${resetError.message || 'Please try again.'}`);
    } finally {
      resetInProgressRef.current = false;
      setIsResetting(false);
    }
  };

  const leaveRoom = () => {
    setRoomCode('');
    setRoom(null);
    setPlayerSymbol(null);
    setJoinCode('');
    setError('');
  };

  if (!roomCode) {
    return (
      <div className="room-lobby">
        <h1>Tic-Tac-Toe</h1>
        <button type="button" onClick={createRoom} disabled={isCreating || isJoining}>
          {isCreating ? 'Creating room...' : 'Create room'}
        </button>
        <div className="join-room">
          <input
            aria-label="Room code"
            value={joinCode}
            onChange={(event) => setJoinCode(event.target.value.toUpperCase())}
            placeholder="Room code"
            maxLength={6}
          />
          <button type="button" onClick={joinRoom} disabled={isCreating || isJoining}>
            {isJoining ? 'Joining...' : 'Join room'}
          </button>
        </div>
        {error && <p className="room-error">{error}</p>}
      </div>
    );
  }

  const squares = normalizeBoard(room?.board);
  const waiting = !room?.players?.X || !room?.players?.O;
  const currentTurn = room?.xIsNext ? 'X' : 'O';
  const roomPlayerSymbol = room?.players?.X === playerId
    ? 'X'
    : room?.players?.O === playerId
      ? 'O'
      : null;
  const isMyTurn = !waiting && roomPlayerSymbol === currentTurn && !room?.winner;
  const yourSymbolText = roomPlayerSymbol ? `Player ${roomPlayerSymbol} (You)` : 'Spectator';
  const scores = {
    X: Number(room?.scores?.X) || 0,
    O: Number(room?.scores?.O) || 0,
    Draw: Number(room?.scores?.Draw) || 0,
  };

  return (
    <div className="game-board">
      <div className="room-header">
        <strong>Room: {roomCode}</strong>
        <span>{yourSymbolText}</span>
        <button type="button" onClick={leaveRoom} className="leave-room-button">Leave room</button>
      </div>
      <div className="player-status">
        <span className={roomPlayerSymbol === 'X' ? 'current-player' : ''}>
          X: {room?.players?.X ? 'Connected' : 'Waiting'}
        </span>
        <span className={roomPlayerSymbol === 'O' ? 'current-player' : ''}>
          O: {room?.players?.O ? 'Connected' : 'Waiting'}
        </span>
      </div>
      <div className="scoreboard" aria-label="Scoreboard">
        <div className={`score-card${roomPlayerSymbol === 'X' ? ' score-card--active' : ''}`}>
          <span className="score-label">Player X</span>
          <strong className="score-value">{scores.X}</strong>
        </div>
        <div className="score-card score-card--draw">
          <span className="score-label">Draws</span>
          <strong className="score-value">{scores.Draw}</strong>
        </div>
        <div className={`score-card${roomPlayerSymbol === 'O' ? ' score-card--active' : ''}`}>
          <span className="score-label">Player O</span>
          <strong className="score-value">{scores.O}</strong>
        </div>
      </div>
      <div className="status">
        {room?.winner
          ? room.winner === 'Draw' ? 'Match is Draw' : `Winner: ${room.winner}`
          : waiting
            ? 'Waiting for another player...'
            : isMyTurn
              ? `Player ${playerSymbol} (You) — your turn`
              : `Player ${currentTurn}'s turn`}
      </div>
      {error && <p className="room-error">{error}</p>}
      <div className="board">
        <div className="board-row">
          {[0, 1, 2].map((index) => <Square key={index} value={squares[index]} disabled={!isMyTurn || Boolean(squares[index])} onClick={() => handleClick(index)} />)}
        </div>
        <div className="board-row">
          {[3, 4, 5].map((index) => <Square key={index} value={squares[index]} disabled={!isMyTurn || Boolean(squares[index])} onClick={() => handleClick(index)} />)}
        </div>
        <div className="board-row">
          {[6, 7, 8].map((index) => <Square key={index} value={squares[index]} disabled={!isMyTurn || Boolean(squares[index])} onClick={() => handleClick(index)} />)}
        </div>
      </div>
      {room?.winner && (
        <div className="play-again-panel">
          <p>{room.winner === 'Draw' ? 'The round ended in a draw.' : `Player ${room.winner} won the round.`}</p>
          <button type="button" onClick={handleReset} disabled={isResetting}>
            {isResetting ? 'Restarting...' : 'Play Again'}
          </button>
        </div>
      )}
      <CustomModal
        show={showModal}
        winner={room?.winner}
        onClose={() => setShowModal(false)}
        onPlayAgain={handleReset}
      />
    </div>
  );
};

export const calculateWinner = (squares) => {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
};

export const normalizeBoard = (board) => {
  if (Array.isArray(board)) {
    return Array.from({ length: 9 }, (_, index) =>
      board[index] === 'X' || board[index] === 'O' ? board[index] : null
    );
  }
  if (board && typeof board === 'object') {
    return Array.from({ length: 9 }, (_, index) =>
      board[index] === 'X' || board[index] === 'O' ? board[index] : null
    );
  }
  return Array(9).fill(null);
};

export const getGameResult = (board) => {
  const winner = calculateWinner(board);
  if (winner) return winner;
  return board.every((square) => square === 'X' || square === 'O') ? 'Draw' : null;
};

export default GameBoard;
