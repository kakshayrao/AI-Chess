import { useState } from 'react';
import { useGame } from '../../context/GameContext';
import GlassCard from '../dashboard/GlassCard';
import { FaRobot, FaUsers, FaChessPawn, FaClock, FaPlay, FaChessKing } from 'react-icons/fa';
import { timerPresets } from '../../utils/themes';

export default function NewGame({ onStartGame }) {
    const { newGame } = useGame();
    const [gameMode, setGameMode] = useState('ai');
    const [aiLevel, setAiLevel] = useState('medium');
    const [playerColor, setPlayerColor] = useState('w');
    const [timerMode, setTimerMode] = useState('none');

    const difficulties = [
        { id: 'beginner', label: 'Beginner', desc: 'Random moves', color: 'from-green-500 to-emerald-600', icon: '🌱' },
        { id: 'easy', label: 'Easy', desc: 'Depth 1-2', color: 'from-blue-500 to-cyan-600', icon: '📘' },
        { id: 'medium', label: 'Medium', desc: 'Depth 3-4', color: 'from-yellow-500 to-orange-600', icon: '⚔️' },
        { id: 'hard', label: 'Hard', desc: 'Depth 5+ Alpha-Beta', color: 'from-red-500 to-rose-600', icon: '🔥' },
    ];

    const handleStart = () => {
        newGame({ aiLevel, gameMode, playerColor, timerMode });
        onStartGame();
    };

    return (
        <div className="animate-fade-in max-w-2xl mx-auto space-y-6">
            <div className="text-center mb-8">
                <FaChessKing className="text-5xl text-primary-400 mx-auto mb-4" />
                <h2 className="text-3xl font-bold gradient-text mb-2">New Game</h2>
                <p className="text-sm text-white/40">Choose your settings and start playing</p>
            </div>

            {/* Game Mode */}
            <GlassCard>
                <h3 className="text-sm font-semibold text-white/60 tracking-wider uppercase mb-4">Game Mode</h3>
                <div className="grid grid-cols-2 gap-3">
                    <button
                        onClick={() => setGameMode('ai')}
                        className={`p-4 rounded-xl border transition-all duration-200 text-center group
              ${gameMode === 'ai'
                                ? 'border-primary-500 bg-primary-500/10 shadow-sm shadow-primary-500/10'
                                : 'border-white/10 bg-white/[0.02] hover:border-white/20'}`}
                    >
                        <FaRobot className={`text-3xl mx-auto mb-2 transition-transform group-hover:scale-110
              ${gameMode === 'ai' ? 'text-primary-400' : 'text-white/30'}`} />
                        <span className={`text-sm font-medium ${gameMode === 'ai' ? 'text-white' : 'text-white/50'}`}>
                            vs AI
                        </span>
                    </button>
                    <button
                        onClick={() => setGameMode('local')}
                        className={`p-4 rounded-xl border transition-all duration-200 text-center group
              ${gameMode === 'local'
                                ? 'border-primary-500 bg-primary-500/10 shadow-sm shadow-primary-500/10'
                                : 'border-white/10 bg-white/[0.02] hover:border-white/20'}`}
                    >
                        <FaUsers className={`text-3xl mx-auto mb-2 transition-transform group-hover:scale-110
              ${gameMode === 'local' ? 'text-primary-400' : 'text-white/30'}`} />
                        <span className={`text-sm font-medium ${gameMode === 'local' ? 'text-white' : 'text-white/50'}`}>
                            vs Friend
                        </span>
                    </button>
                </div>
            </GlassCard>

            {/* AI Difficulty */}
            {gameMode === 'ai' && (
                <GlassCard className="animate-slide-up">
                    <h3 className="text-sm font-semibold text-white/60 tracking-wider uppercase mb-4">AI Difficulty</h3>
                    <div className="grid grid-cols-2 gap-3">
                        {difficulties.map(d => (
                            <button
                                key={d.id}
                                onClick={() => setAiLevel(d.id)}
                                className={`p-4 rounded-xl border transition-all duration-200 text-left relative overflow-hidden group
                  ${aiLevel === d.id
                                        ? 'border-primary-500/50 bg-primary-500/10'
                                        : 'border-white/10 bg-white/[0.02] hover:border-white/20'}`}
                            >
                                {aiLevel === d.id && (
                                    <div className={`absolute inset-0 bg-gradient-to-br ${d.color} opacity-[0.05]`} />
                                )}
                                <div className="relative">
                                    <span className="text-2xl mb-2 block">{d.icon}</span>
                                    <span className="text-sm font-semibold text-white/80 block">{d.label}</span>
                                    <span className="text-xs text-white/30">{d.desc}</span>
                                </div>
                            </button>
                        ))}
                    </div>
                </GlassCard>
            )}

            {/* Player Color */}
            {gameMode === 'ai' && (
                <GlassCard className="animate-slide-up">
                    <h3 className="text-sm font-semibold text-white/60 tracking-wider uppercase mb-4">Play As</h3>
                    <div className="grid grid-cols-2 gap-3">
                        <button
                            onClick={() => setPlayerColor('w')}
                            className={`p-4 rounded-xl border transition-all duration-200 text-center
                ${playerColor === 'w'
                                    ? 'border-primary-500 bg-primary-500/10'
                                    : 'border-white/10 bg-white/[0.02] hover:border-white/20'}`}
                        >
                            <FaChessPawn className={`text-2xl mx-auto mb-1 ${playerColor === 'w' ? 'text-white' : 'text-white/30'}`} />
                            <span className="text-sm text-white/60">White</span>
                        </button>
                        <button
                            onClick={() => setPlayerColor('b')}
                            className={`p-4 rounded-xl border transition-all duration-200 text-center
                ${playerColor === 'b'
                                    ? 'border-primary-500 bg-primary-500/10'
                                    : 'border-white/10 bg-white/[0.02] hover:border-white/20'}`}
                        >
                            <FaChessPawn className={`text-2xl mx-auto mb-1 ${playerColor === 'b' ? 'text-gray-800' : 'text-white/20'}`} />
                            <span className="text-sm text-white/60">Black</span>
                        </button>
                    </div>
                </GlassCard>
            )}

            {/* Timer */}
            <GlassCard>
                <h3 className="text-sm font-semibold text-white/60 tracking-wider uppercase mb-4 flex items-center gap-2">
                    <FaClock className="text-primary-400" /> Time Control
                </h3>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    {Object.entries(timerPresets).map(([key, preset]) => (
                        <button
                            key={key}
                            onClick={() => setTimerMode(key)}
                            className={`py-3 px-4 rounded-xl border transition-all duration-200 text-center
                ${timerMode === key
                                    ? 'border-primary-500 bg-primary-500/10'
                                    : 'border-white/10 bg-white/[0.02] hover:border-white/20'}`}
                        >
                            <span className="text-sm text-white/70">{preset.name}</span>
                        </button>
                    ))}
                </div>
            </GlassCard>

            {/* Start Button */}
            <button
                onClick={handleStart}
                className="btn-primary w-full py-4 text-lg flex items-center justify-center gap-3 group"
            >
                <FaPlay className="transition-transform group-hover:scale-125" />
                Start Game
            </button>
        </div>
    );
}
