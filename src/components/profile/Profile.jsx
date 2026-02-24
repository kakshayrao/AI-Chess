import { useState } from 'react';
import { useUser } from '../../context/UserContext';
import { storage } from '../../utils/storage';
import GlassCard from '../dashboard/GlassCard';
import { FaUser, FaChessKing, FaTrophy, FaChartLine, FaGamepad, FaSignInAlt, FaUserPlus } from 'react-icons/fa';

export default function Profile() {
    const { user, login, register, logout, refreshUser } = useUser();
    const [formMode, setFormMode] = useState('login');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');

        if (!username.trim() || !password.trim()) {
            setError('Please fill in all fields');
            return;
        }
        if (username.trim().length < 3) {
            setError('Username must be at least 3 characters');
            return;
        }
        if (password.length < 4) {
            setError('Password must be at least 4 characters');
            return;
        }

        if (formMode === 'login') {
            const u = login(username.trim(), password);
            if (!u) setError('Invalid username or password');
        } else {
            const u = register(username.trim(), password);
            if (!u) setError('Username already taken');
        }
    };

    const history = storage.getGameHistory();
    const wins = history.filter(g => g.result === 'win').length;
    const losses = history.filter(g => g.result === 'loss').length;
    const draws = history.filter(g => g.result === 'draw').length;

    if (!user) {
        return (
            <div className="animate-fade-in max-w-md mx-auto mt-12">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-royal-500
                          flex items-center justify-center text-3xl text-white mx-auto mb-4 shadow-lg shadow-primary-500/20">
                        <FaChessKing />
                    </div>
                    <h2 className="text-2xl font-bold gradient-text">Welcome to AI Chess</h2>
                    <p className="text-sm text-white/40 mt-1">Sign in to track your progress & ELO rating</p>
                </div>

                <GlassCard>
                    {/* Tab switcher */}
                    <div className="flex mb-6 bg-white/5 rounded-xl p-1">
                        <button
                            onClick={() => { setFormMode('login'); setError(''); }}
                            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2
                ${formMode === 'login' ? 'bg-primary-500/20 text-primary-300 shadow-sm' : 'text-white/40 hover:text-white/60'}`}
                        >
                            <FaSignInAlt /> Sign In
                        </button>
                        <button
                            onClick={() => { setFormMode('register'); setError(''); }}
                            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2
                ${formMode === 'register' ? 'bg-primary-500/20 text-primary-300 shadow-sm' : 'text-white/40 hover:text-white/60'}`}
                        >
                            <FaUserPlus /> Sign Up
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs text-white/40 mb-1.5 font-medium">Username</label>
                            <input
                                type="text"
                                value={username}
                                onChange={e => setUsername(e.target.value)}
                                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/20
                           focus:outline-none focus:border-primary-500/50 focus:bg-white/[0.07] transition-all"
                                placeholder="Enter username"
                            />
                        </div>
                        <div>
                            <label className="block text-xs text-white/40 mb-1.5 font-medium">Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/20
                           focus:outline-none focus:border-primary-500/50 focus:bg-white/[0.07] transition-all"
                                placeholder="Enter password"
                            />
                        </div>

                        {error && (
                            <p className="text-xs text-red-400 bg-red-500/10 px-3 py-2 rounded-lg">{error}</p>
                        )}

                        <button type="submit" className="btn-primary w-full text-sm">
                            {formMode === 'login' ? 'Sign In' : 'Create Account'}
                        </button>
                    </form>

                    <p className="text-xs text-white/20 text-center mt-4">
                        Data stored locally in your browser
                    </p>
                </GlassCard>
            </div>
        );
    }

    // Logged-in profile view
    return (
        <div className="animate-fade-in space-y-6">
            <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-400 to-royal-500
                        flex items-center justify-center text-3xl text-white font-bold shadow-lg shadow-primary-500/20">
                    {user.username[0].toUpperCase()}
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-white">{user.username}</h2>
                    <p className="text-sm text-white/40">Member since {new Date(user.createdAt).toLocaleDateString()}</p>
                </div>
            </div>

            {/* ELO Card */}
            <GlassCard glow className="text-center py-8">
                <FaTrophy className="text-4xl text-yellow-400 mx-auto mb-3" />
                <div className="text-5xl font-bold text-white mb-1">{user.elo}</div>
                <div className="text-sm text-white/40">Current ELO Rating</div>
                <div className="mt-3 text-xs text-white/30">
                    {user.elo < 800 ? '🌱 Beginner' :
                        user.elo < 1200 ? '📘 Intermediate' :
                            user.elo < 1600 ? '⚔️ Advanced' :
                                user.elo < 2000 ? '👑 Expert' : '🏆 Master'}
                </div>
            </GlassCard>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
                <GlassCard className="text-center">
                    <div className="text-2xl font-bold text-green-400">{wins}</div>
                    <div className="text-xs text-white/40">Wins</div>
                </GlassCard>
                <GlassCard className="text-center">
                    <div className="text-2xl font-bold text-red-400">{losses}</div>
                    <div className="text-xs text-white/40">Losses</div>
                </GlassCard>
                <GlassCard className="text-center">
                    <div className="text-2xl font-bold text-yellow-400">{draws}</div>
                    <div className="text-xs text-white/40">Draws</div>
                </GlassCard>
            </div>

            <button
                onClick={logout}
                className="btn-secondary text-sm text-red-400/70 hover:text-red-400 hover:border-red-500/30"
            >
                Sign Out
            </button>
        </div>
    );
}
