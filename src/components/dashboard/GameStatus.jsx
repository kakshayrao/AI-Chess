import { useGame } from '../../context/GameContext';
import { FaRobot, FaUsers, FaClock, FaExchangeAlt } from 'react-icons/fa';

export default function GameStatus({ whiteTime, blackTime, formatTime }) {
    const { turn, aiLevel, aiThinking, gameMode, isGameOver, gameResult, isCheck, playerColor, moveHistory } = useGame();

    const turnLabel = turn === 'w' ? 'White' : 'Black';
    const isPlayerTurn = gameMode === 'local' || turn === playerColor;

    const levelColors = {
        beginner: 'text-green-400',
        easy: 'text-blue-400',
        medium: 'text-yellow-400',
        hard: 'text-red-400',
    };

    return (
        <div className="glass-subtle p-4 space-y-3">
            {/* Game Mode Badge */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    {gameMode === 'ai' ? (
                        <FaRobot className="text-primary-400" />
                    ) : (
                        <FaUsers className="text-primary-400" />
                    )}
                    <span className="text-sm font-medium text-white/70">
                        {gameMode === 'ai' ? 'vs AI' : '2 Player'}
                    </span>
                    {gameMode === 'ai' && (
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full bg-white/5 ${levelColors[aiLevel]}`}>
                            {aiLevel.charAt(0).toUpperCase() + aiLevel.slice(1)}
                        </span>
                    )}
                </div>
                <span className="text-xs text-white/30 font-mono">Move {Math.ceil(moveHistory.length / 2)}</span>
            </div>

            {/* Turn Indicator */}
            {!isGameOver ? (
                <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${turn === 'w' ? 'bg-white shadow-sm shadow-white/30' : 'bg-gray-700 border border-gray-500'}`} />
                    <span className="text-sm font-medium text-white/80">
                        {aiThinking ? (
                            <span className="flex items-center gap-2">
                                <span>AI is thinking</span>
                                <span className="flex gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary-400 animate-thinking" style={{ animationDelay: '0s' }} />
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary-400 animate-thinking" style={{ animationDelay: '0.3s' }} />
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary-400 animate-thinking" style={{ animationDelay: '0.6s' }} />
                                </span>
                            </span>
                        ) : (
                            <>
                                {turnLabel}'s turn
                                {isCheck && <span className="ml-2 text-red-400 text-xs font-semibold animate-pulse">CHECK!</span>}
                                {isPlayerTurn && gameMode === 'ai' && <span className="ml-2 text-green-400/60 text-xs">(You)</span>}
                            </>
                        )}
                    </span>
                </div>
            ) : (
                <div className="text-center py-1">
                    <span className={`text-lg font-bold ${gameResult === 'win' ? 'text-green-400' :
                            gameResult === 'loss' ? 'text-red-400' :
                                'text-yellow-400'
                        }`}>
                        {gameResult === 'win' ? '🎉 You Win!' :
                            gameResult === 'loss' ? '💀 You Lost!' :
                                '🤝 Draw!'}
                    </span>
                </div>
            )}

            {/* Timers */}
            {whiteTime !== null && (
                <div className="flex items-center gap-2 mt-2">
                    <FaClock className="text-white/30 text-xs" />
                    <div className="flex gap-3 text-sm font-mono">
                        <span className={`px-2 py-0.5 rounded ${turn === 'w' && !isGameOver ? 'bg-white/10 text-white' : 'text-white/40'}`}>
                            ⬜ {formatTime(whiteTime)}
                        </span>
                        <FaExchangeAlt className="text-white/20 text-xs self-center" />
                        <span className={`px-2 py-0.5 rounded ${turn === 'b' && !isGameOver ? 'bg-white/10 text-white' : 'text-white/40'}`}>
                            ⬛ {formatTime(blackTime)}
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
}
