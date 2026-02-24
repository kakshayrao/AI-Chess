import { useState } from 'react';
import { storage } from '../../utils/storage';
import { useGame } from '../../context/GameContext';
import GlassCard from '../dashboard/GlassCard';
import { FaPlay, FaTrash, FaClock, FaRobot, FaChessBoard, FaFolderOpen } from 'react-icons/fa';

export default function Resume({ onResumeGame }) {
    const { loadGame } = useGame();
    const [saves, setSaves] = useState(() => storage.getSavedGames());
    const autoSave = storage.getAutoSave();

    const handleResume = (save) => {
        loadGame(save);
        onResumeGame();
    };

    const handleDelete = (id) => {
        storage.deleteSavedGame(id);
        setSaves(storage.getSavedGames());
    };

    const handleAutoResume = () => {
        if (autoSave) {
            loadGame(autoSave);
            onResumeGame();
        }
    };

    const formatDate = (dateStr) => {
        const d = new Date(dateStr);
        return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="animate-fade-in space-y-6">
            <div>
                <h2 className="text-2xl font-bold gradient-text mb-1">Resume Game</h2>
                <p className="text-sm text-white/40">Continue where you left off</p>
            </div>

            {/* Auto-save */}
            {autoSave && (
                <GlassCard glow className="relative overflow-hidden">
                    <div className="absolute top-0 right-0 px-3 py-1 bg-primary-500/20 text-primary-300 text-xs rounded-bl-xl font-medium">
                        Auto-saved
                    </div>
                    <div className="flex items-center justify-between pt-2">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-primary-500/15 flex items-center justify-center">
                                <FaChessBoard className="text-primary-400" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-white/80">Last Session</p>
                                <p className="text-xs text-white/40">{formatDate(autoSave.timestamp)}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            {autoSave.aiLevel && (
                                <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-white/40 capitalize">
                                    {autoSave.aiLevel}
                                </span>
                            )}
                            <span className="text-xs text-white/30">{autoSave.moves?.length || 0} moves</span>
                            <button
                                onClick={handleAutoResume}
                                className="btn-primary text-sm px-4 py-2 flex items-center gap-2"
                            >
                                <FaPlay className="text-xs" /> Resume
                            </button>
                        </div>
                    </div>
                </GlassCard>
            )}

            {/* Saved Games */}
            <div>
                <h3 className="text-sm font-semibold text-white/50 tracking-wider uppercase mb-3 flex items-center gap-2">
                    <FaFolderOpen className="text-xs" /> Saved Games
                </h3>

                {saves.length === 0 ? (
                    <GlassCard className="text-center py-12">
                        <FaChessBoard className="text-4xl text-white/10 mx-auto mb-3" />
                        <p className="text-sm text-white/30">No saved games yet</p>
                        <p className="text-xs text-white/15 mt-1">Games can be saved during play</p>
                    </GlassCard>
                ) : (
                    <div className="space-y-2">
                        {saves.map(save => (
                            <GlassCard key={save.id} hover className="py-3 px-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-xs">
                                            {save.gameMode === 'ai' ? <FaRobot className="text-white/40" /> : <FaClock className="text-white/40" />}
                                        </div>
                                        <div>
                                            <p className="text-sm text-white/70">
                                                {save.gameMode === 'ai' ? `vs AI (${save.aiLevel})` : '2 Player'}
                                            </p>
                                            <p className="text-xs text-white/30">{formatDate(save.timestamp)} · {save.moves?.length || 0} moves</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => handleResume(save)}
                                            className="text-sm px-3 py-1.5 rounded-lg bg-primary-500/15 text-primary-300
                                 hover:bg-primary-500/25 transition-all flex items-center gap-1.5"
                                        >
                                            <FaPlay className="text-[10px]" /> Play
                                        </button>
                                        <button
                                            onClick={() => handleDelete(save.id)}
                                            className="p-1.5 rounded-lg text-white/20 hover:text-red-400 hover:bg-red-500/10 transition-all"
                                            title="Delete"
                                        >
                                            <FaTrash className="text-xs" />
                                        </button>
                                    </div>
                                </div>
                            </GlassCard>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
