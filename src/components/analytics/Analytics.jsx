import { useMemo } from 'react';
import { storage } from '../../utils/storage';
import { useUser } from '../../context/UserContext';
import GlassCard from '../dashboard/GlassCard';
import { FaTrophy, FaSkull, FaHandshake, FaChartLine, FaClock, FaGamepad, FaPercentage, FaHistory } from 'react-icons/fa';

export default function Analytics() {
    const { user } = useUser();
    const history = storage.getGameHistory();

    const stats = useMemo(() => {
        const total = history.length;
        const wins = history.filter(g => g.result === 'win').length;
        const losses = history.filter(g => g.result === 'loss').length;
        const draws = history.filter(g => g.result === 'draw').length;
        const winRate = total > 0 ? Math.round((wins / total) * 100) : 0;
        const avgDuration = total > 0 ? Math.round(history.reduce((sum, g) => sum + (g.duration || 0), 0) / total) : 0;
        const avgMoves = total > 0 ? Math.round(history.reduce((sum, g) => sum + (g.moves || 0), 0) / total) : 0;

        // Games by AI level
        const byLevel = { beginner: 0, easy: 0, medium: 0, hard: 0 };
        history.forEach(g => {
            if (g.aiLevel && byLevel[g.aiLevel] !== undefined) byLevel[g.aiLevel]++;
        });

        // Wins by AI level
        const winsByLevel = { beginner: 0, easy: 0, medium: 0, hard: 0 };
        history.filter(g => g.result === 'win').forEach(g => {
            if (g.aiLevel && winsByLevel[g.aiLevel] !== undefined) winsByLevel[g.aiLevel]++;
        });

        // Recent games (last 10)
        const recent = history.slice(-10).reverse();

        // ELO history
        const eloHistory = user?.eloHistory || [];

        return { total, wins, losses, draws, winRate, avgDuration, avgMoves, byLevel, winsByLevel, recent, eloHistory };
    }, [history, user]);

    const formatDuration = (seconds) => {
        if (!seconds) return '0:00';
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    const maxByLevel = Math.max(...Object.values(stats.byLevel), 1);

    return (
        <div className="animate-fade-in space-y-6">
            <div>
                <h2 className="text-2xl font-bold gradient-text mb-1">Analytics</h2>
                <p className="text-sm text-white/40">Your chess performance at a glance</p>
            </div>

            {/* Key Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <GlassCard hover className="text-center">
                    <FaGamepad className="text-2xl text-primary-400 mx-auto mb-2" />
                    <div className="text-3xl font-bold text-white">{stats.total}</div>
                    <div className="text-xs text-white/40 mt-1">Total Games</div>
                </GlassCard>
                <GlassCard hover className="text-center">
                    <FaTrophy className="text-2xl text-green-400 mx-auto mb-2" />
                    <div className="text-3xl font-bold text-green-400">{stats.wins}</div>
                    <div className="text-xs text-white/40 mt-1">Victories</div>
                </GlassCard>
                <GlassCard hover className="text-center">
                    <FaSkull className="text-2xl text-red-400 mx-auto mb-2" />
                    <div className="text-3xl font-bold text-red-400">{stats.losses}</div>
                    <div className="text-xs text-white/40 mt-1">Defeats</div>
                </GlassCard>
                <GlassCard hover className="text-center">
                    <FaHandshake className="text-2xl text-yellow-400 mx-auto mb-2" />
                    <div className="text-3xl font-bold text-yellow-400">{stats.draws}</div>
                    <div className="text-xs text-white/40 mt-1">Draws</div>
                </GlassCard>
            </div>

            {/* Secondary stats */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <GlassCard>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary-500/15 flex items-center justify-center">
                            <FaPercentage className="text-primary-400" />
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-white">{stats.winRate}%</div>
                            <div className="text-xs text-white/40">Win Rate</div>
                        </div>
                    </div>
                </GlassCard>
                <GlassCard>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/15 flex items-center justify-center">
                            <FaClock className="text-blue-400" />
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-white">{formatDuration(stats.avgDuration)}</div>
                            <div className="text-xs text-white/40">Avg Duration</div>
                        </div>
                    </div>
                </GlassCard>
                <GlassCard>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-purple-500/15 flex items-center justify-center">
                            <FaChartLine className="text-purple-400" />
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-white">{stats.avgMoves}</div>
                            <div className="text-xs text-white/40">Avg Moves/Game</div>
                        </div>
                    </div>
                </GlassCard>
            </div>

            {/* Games by AI Level - Bar chart */}
            <GlassCard>
                <h3 className="text-sm font-semibold text-white/60 tracking-wider uppercase mb-4">Games by Difficulty</h3>
                <div className="space-y-3">
                    {Object.entries(stats.byLevel).map(([level, count]) => {
                        const wins = stats.winsByLevel[level];
                        const colors = {
                            beginner: 'bg-green-500',
                            easy: 'bg-blue-500',
                            medium: 'bg-yellow-500',
                            hard: 'bg-red-500',
                        };
                        return (
                            <div key={level} className="flex items-center gap-3">
                                <span className="w-20 text-sm text-white/60 capitalize">{level}</span>
                                <div className="flex-1 h-6 bg-white/5 rounded-full overflow-hidden relative">
                                    <div
                                        className={`h-full ${colors[level]} rounded-full transition-all duration-700 ease-out`}
                                        style={{ width: `${(count / maxByLevel) * 100}%` }}
                                    />
                                    {count > 0 && (
                                        <span className="absolute inset-0 flex items-center px-3 text-xs font-semibold text-white/80">
                                            {count} games ({wins}W)
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </GlassCard>

            {/* ELO Rating Chart */}
            {stats.eloHistory.length > 1 && (
                <GlassCard>
                    <h3 className="text-sm font-semibold text-white/60 tracking-wider uppercase mb-4">ELO Progress</h3>
                    <div className="relative h-40">
                        <svg viewBox="0 0 400 120" className="w-full h-full" preserveAspectRatio="none">
                            {/* Grid lines */}
                            {[0, 30, 60, 90, 120].map(y => (
                                <line key={y} x1="0" y1={y} x2="400" y2={y} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                            ))}
                            {/* ELO line */}
                            {(() => {
                                const points = stats.eloHistory;
                                const minElo = Math.min(...points.map(p => p.elo)) - 50;
                                const maxElo = Math.max(...points.map(p => p.elo)) + 50;
                                const range = maxElo - minElo || 1;

                                const pathData = points.map((p, i) => {
                                    const x = (i / (points.length - 1)) * 400;
                                    const y = 120 - ((p.elo - minElo) / range) * 120;
                                    return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
                                }).join(' ');

                                const gradientPath = pathData + ` L 400 120 L 0 120 Z`;

                                return (
                                    <>
                                        <defs>
                                            <linearGradient id="eloGrad" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
                                                <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                                            </linearGradient>
                                        </defs>
                                        <path d={gradientPath} fill="url(#eloGrad)" />
                                        <path d={pathData} fill="none" stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" />
                                        {/* Current ELO dot */}
                                        {points.length > 0 && (() => {
                                            const last = points[points.length - 1];
                                            const x = 400;
                                            const y = 120 - ((last.elo - minElo) / range) * 120;
                                            return <circle cx={x} cy={y} r="4" fill="#6366f1" stroke="#fff" strokeWidth="1.5" />;
                                        })()}
                                    </>
                                );
                            })()}
                        </svg>
                        <div className="absolute bottom-0 right-0 text-sm font-mono text-primary-400">
                            {user?.elo || 1200} ELO
                        </div>
                    </div>
                </GlassCard>
            )}

            {/* Recent Games */}
            <GlassCard>
                <h3 className="text-sm font-semibold text-white/60 tracking-wider uppercase mb-3 flex items-center gap-2">
                    <FaHistory className="text-xs" /> Recent Games
                </h3>
                {stats.recent.length === 0 ? (
                    <p className="text-sm text-white/20 text-center py-4">No games played yet</p>
                ) : (
                    <div className="space-y-2">
                        {stats.recent.map((game, i) => (
                            <div key={i} className="flex items-center justify-between py-2 px-3 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] transition-colors">
                                <div className="flex items-center gap-3">
                                    <span className={`w-2 h-2 rounded-full ${game.result === 'win' ? 'bg-green-400' : game.result === 'loss' ? 'bg-red-400' : 'bg-yellow-400'
                                        }`} />
                                    <span className="text-sm text-white/70 capitalize">{game.result}</span>
                                </div>
                                <div className="flex items-center gap-4 text-xs text-white/40">
                                    <span className="capitalize">{game.aiLevel}</span>
                                    <span>{game.moves} moves</span>
                                    <span>{formatDuration(game.duration)}</span>
                                    {game.eloChange !== 0 && (
                                        <span className={game.eloChange > 0 ? 'text-green-400' : 'text-red-400'}>
                                            {game.eloChange > 0 ? '+' : ''}{game.eloChange}
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </GlassCard>
        </div>
    );
}
