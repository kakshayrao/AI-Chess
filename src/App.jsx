import { useState, useEffect, useCallback } from 'react';
import { useGame } from './context/GameContext';
import { useAI } from './hooks/useAI';
import { useTimer } from './hooks/useTimer';
import { useUser } from './context/UserContext';
import { storage } from './utils/storage';
import { sounds } from './utils/sounds';

import Sidebar from './components/dashboard/Sidebar';
import ChessBoard from './components/board/ChessBoard';
import GameStatus from './components/dashboard/GameStatus';
import MoveHistory from './components/history/MoveHistory';
import NewGame from './components/pages/NewGame';
import Resume from './components/pages/Resume';
import Analytics from './components/analytics/Analytics';
import Settings from './components/settings/Settings';
import Profile from './components/profile/Profile';
import ConfettiEffect from './components/common/ConfettiEffect';
import GlassCard from './components/dashboard/GlassCard';

import { FaUndo, FaSave, FaGamepad, FaFlagCheckered } from 'react-icons/fa';

function GamePage() {
  const game = useGame();
  const { turn, timerMode, isGameOver, gameResult, undoMove, recordGameResult, moveHistory, aiLevel, gameMode, playerColor, aiThinking } = game;
  const { user, refreshUser } = useUser();
  const { whiteTime, blackTime, formatTime, timeUp, timeUpColor } = useTimer(timerMode, turn, isGameOver);
  const [showConfetti, setShowConfetti] = useState(false);
  const [resultRecorded, setResultRecorded] = useState(false);

  // AI hook — auto-plays when it's AI's turn
  useAI();

  // Handle game over
  useEffect(() => {
    if (isGameOver && gameResult && !resultRecorded) {
      setResultRecorded(true);
      recordGameResult(gameResult);
      refreshUser();

      if (gameResult === 'win') {
        setShowConfetti(true);
        sounds.victory();
      } else {
        sounds.gameOver();
      }
    }
  }, [isGameOver, gameResult, resultRecorded, recordGameResult, refreshUser]);

  // Handle time-up
  useEffect(() => {
    if (timeUp && timeUpColor && !isGameOver) {
      const result = timeUpColor === playerColor ? 'loss' : 'win';
      recordGameResult(result);
      refreshUser();
      if (result === 'win') {
        setShowConfetti(true);
        sounds.victory();
      }
    }
  }, [timeUp, timeUpColor, isGameOver, playerColor, recordGameResult, refreshUser]);

  // Reset confetti when starting new game
  useEffect(() => {
    if (!isGameOver) {
      setShowConfetti(false);
      setResultRecorded(false);
    }
  }, [isGameOver]);

  const handleSave = () => {
    storage.saveGame({
      fen: game.fen,
      pgn: game.pgn,
      moves: moveHistory,
      aiLevel,
      gameMode,
      timerMode,
      whiteTime,
      blackTime,
      playerColor,
    });
    // Simple visual feedback
    const btn = document.getElementById('save-btn');
    if (btn) {
      btn.textContent = '✓ Saved!';
      setTimeout(() => { btn.textContent = '💾 Save'; }, 1500);
    }
  };

  return (
    <div className="animate-fade-in">
      <ConfettiEffect trigger={showConfetti} />

      <div className="flex flex-col xl:flex-row gap-6">
        {/* Left: Chess Board */}
        <div className="flex-shrink-0">
          <ChessBoard />

          {/* Controls under board */}
          <div className="flex items-center gap-2 mt-4">
            <button
              onClick={undoMove}
              disabled={moveHistory.length === 0 || aiThinking}
              className="btn-secondary text-sm flex items-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <FaUndo className="text-xs" /> Undo
            </button>
            <button
              id="save-btn"
              onClick={handleSave}
              className="btn-secondary text-sm flex items-center gap-2"
            >
              <FaSave className="text-xs" /> Save
            </button>
            {isGameOver && (
              <span className={`ml-auto text-sm font-semibold px-3 py-1 rounded-lg ${gameResult === 'win' ? 'bg-green-500/15 text-green-400' :
                  gameResult === 'loss' ? 'bg-red-500/15 text-red-400' :
                    'bg-yellow-500/15 text-yellow-400'
                }`}>
                <FaFlagCheckered className="inline mr-1" />
                {gameResult === 'win' ? 'Victory' : gameResult === 'loss' ? 'Defeat' : 'Draw'}
              </span>
            )}
          </div>
        </div>

        {/* Right: Info panels */}
        <div className="flex-1 min-w-0 space-y-4">
          <GameStatus
            whiteTime={whiteTime}
            blackTime={blackTime}
            formatTime={formatTime}
          />
          <MoveHistory />
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [currentPage, setCurrentPage] = useState('newgame');

  const handleStartGame = useCallback(() => {
    setCurrentPage('play');
  }, []);

  const handleResumeGame = useCallback(() => {
    setCurrentPage('play');
  }, []);

  const renderPage = () => {
    switch (currentPage) {
      case 'play':
        return <GamePage />;
      case 'newgame':
        return <NewGame onStartGame={handleStartGame} />;
      case 'resume':
        return <Resume onResumeGame={handleResumeGame} />;
      case 'analytics':
        return <Analytics />;
      case 'settings':
        return <Settings />;
      case 'profile':
        return <Profile />;
      default:
        return <NewGame onStartGame={handleStartGame} />;
    }
  };

  return (
    <div className="min-h-screen bg-dark-500">
      {/* Background gradient effect */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-500/5 rounded-full blur-[128px]" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-royal-500/5 rounded-full blur-[128px]" />
      </div>

      <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} />

      <main className="ml-[72px] lg:ml-[240px] p-6 lg:p-8 relative z-10">
        <div className="max-w-6xl mx-auto">
          {renderPage()}
        </div>
      </main>
    </div>
  );
}
