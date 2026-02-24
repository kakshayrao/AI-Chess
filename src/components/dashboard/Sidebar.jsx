import { FaChessKnight, FaGamepad, FaFolderOpen, FaChartBar, FaCog, FaUser, FaSignOutAlt, FaCrown } from 'react-icons/fa';
import { useUser } from '../../context/UserContext';

const navItems = [
    { id: 'newgame', icon: FaGamepad, label: 'New Game' },
    { id: 'play', icon: FaChessKnight, label: 'Play', hidden: true },
    { id: 'resume', icon: FaFolderOpen, label: 'Resume' },
    { id: 'analytics', icon: FaChartBar, label: 'Analytics' },
    { id: 'settings', icon: FaCog, label: 'Settings' },
    { id: 'profile', icon: FaUser, label: 'Profile' },
];

export default function Sidebar({ currentPage, onNavigate }) {
    const { user, logout } = useUser();

    return (
        <aside className="fixed left-0 top-0 h-full w-[72px] lg:w-[240px] z-40
                      bg-gradient-to-b from-dark-100/95 to-dark-300/95
                      backdrop-blur-xl border-r border-white/[0.06]
                      flex flex-col transition-all duration-300">
            {/* Logo */}
            <div className="p-4 lg:px-6 lg:py-5 flex items-center gap-3 border-b border-white/[0.06]">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-royal-500
                        flex items-center justify-center text-white text-xl shadow-lg shadow-primary-500/20">
                    <FaCrown />
                </div>
                <div className="hidden lg:block">
                    <h1 className="text-base font-bold gradient-text">AI Chess</h1>
                    <p className="text-[10px] text-white/30 tracking-wider uppercase">Premium Platform</p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-4 px-2 lg:px-3 space-y-1 overflow-y-auto">
                {navItems.filter(i => !i.hidden).map(item => {
                    const Icon = item.icon;
                    const isActive = currentPage === item.id;
                    return (
                        <button
                            key={item.id}
                            onClick={() => onNavigate(item.id)}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group
                ${isActive
                                    ? 'bg-primary-500/15 text-primary-300 shadow-sm shadow-primary-500/10'
                                    : 'text-white/50 hover:text-white/80 hover:bg-white/[0.04]'
                                }`}
                        >
                            <Icon className={`text-lg flex-shrink-0 transition-transform duration-200
                ${isActive ? 'text-primary-400' : 'group-hover:scale-110'}`} />
                            <span className="hidden lg:block text-sm font-medium">{item.label}</span>
                            {isActive && (
                                <div className="hidden lg:block ml-auto w-1.5 h-1.5 rounded-full bg-primary-400 animate-pulse" />
                            )}
                        </button>
                    );
                })}
            </nav>

            {/* User section */}
            <div className="p-3 lg:p-4 border-t border-white/[0.06]">
                {user ? (
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-royal-500
                            flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                            {user.username[0].toUpperCase()}
                        </div>
                        <div className="hidden lg:flex flex-col flex-1 min-w-0">
                            <span className="text-sm font-medium text-white/80 truncate">{user.username}</span>
                            <span className="text-xs text-primary-400 font-mono">{user.elo} ELO</span>
                        </div>
                        <button
                            onClick={logout}
                            className="hidden lg:flex p-1.5 rounded-lg text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-all"
                            title="Logout"
                        >
                            <FaSignOutAlt className="text-sm" />
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={() => onNavigate('profile')}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl
                       text-white/40 hover:text-white/70 hover:bg-white/[0.04] transition-all"
                    >
                        <FaUser className="text-lg flex-shrink-0" />
                        <span className="hidden lg:block text-sm">Sign In</span>
                    </button>
                )}
            </div>
        </aside>
    );
}
