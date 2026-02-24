import { useSettings } from '../../context/SettingsContext';
import { boardThemes, pieceStyles } from '../../utils/themes';
import GlassCard from '../dashboard/GlassCard';
import { FaPalette, FaChessBoard, FaVolumeUp, FaLightbulb, FaBorderAll } from 'react-icons/fa';

export default function Settings() {
    const { settings, updateSettings } = useSettings();

    const Toggle = ({ label, icon: Icon, value, onChange }) => (
        <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-3">
                <Icon className="text-primary-400" />
                <span className="text-sm text-white/70">{label}</span>
            </div>
            <button
                onClick={() => onChange(!value)}
                className={`w-11 h-6 rounded-full transition-all duration-300 relative
          ${value ? 'bg-primary-500' : 'bg-white/10'}`}
            >
                <div className={`w-5 h-5 rounded-full bg-white shadow-sm absolute top-0.5 transition-transform duration-300
          ${value ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
            </button>
        </div>
    );

    return (
        <div className="animate-fade-in space-y-6">
            <div>
                <h2 className="text-2xl font-bold gradient-text mb-1">Settings</h2>
                <p className="text-sm text-white/40">Customize your chess experience</p>
            </div>

            {/* Board Theme */}
            <GlassCard>
                <h3 className="text-sm font-semibold text-white/60 tracking-wider uppercase mb-4 flex items-center gap-2">
                    <FaChessBoard className="text-primary-400" /> Board Theme
                </h3>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    {Object.entries(boardThemes).map(([key, theme]) => (
                        <button
                            key={key}
                            onClick={() => updateSettings({ boardTheme: key })}
                            className={`p-3 rounded-xl border transition-all duration-200 text-center
                ${settings.boardTheme === key
                                    ? 'border-primary-500 bg-primary-500/10 shadow-sm shadow-primary-500/10'
                                    : 'border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.05]'
                                }`}
                        >
                            {/* Mini board preview */}
                            <div className="grid grid-cols-4 w-12 h-12 rounded-lg overflow-hidden mx-auto mb-2">
                                {Array.from({ length: 16 }).map((_, i) => {
                                    const row = Math.floor(i / 4);
                                    const col = i % 4;
                                    return (
                                        <div
                                            key={i}
                                            style={{ backgroundColor: (row + col) % 2 === 0 ? theme.light : theme.dark }}
                                        />
                                    );
                                })}
                            </div>
                            <span className="text-xs text-white/60">{theme.name}</span>
                        </button>
                    ))}
                </div>
            </GlassCard>

            {/* Piece Style */}
            <GlassCard>
                <h3 className="text-sm font-semibold text-white/60 tracking-wider uppercase mb-4 flex items-center gap-2">
                    <FaPalette className="text-primary-400" /> Piece Style
                </h3>
                <div className="grid grid-cols-3 gap-3">
                    {Object.entries(pieceStyles).map(([key, style]) => (
                        <button
                            key={key}
                            onClick={() => updateSettings({ pieceStyle: key })}
                            className={`p-4 rounded-xl border transition-all duration-200 text-center
                ${settings.pieceStyle === key
                                    ? 'border-primary-500 bg-primary-500/10'
                                    : 'border-white/10 bg-white/[0.02] hover:border-white/20'
                                }`}
                        >
                            <div className="text-3xl mb-1">
                                {style.pieces.wK} {style.pieces.bQ}
                            </div>
                            <span className="text-xs text-white/60">{style.name}</span>
                        </button>
                    ))}
                </div>
            </GlassCard>

            {/* Toggles */}
            <GlassCard>
                <h3 className="text-sm font-semibold text-white/60 tracking-wider uppercase mb-2">Preferences</h3>
                <div className="divide-y divide-white/[0.04]">
                    <Toggle
                        label="Sound Effects"
                        icon={FaVolumeUp}
                        value={settings.soundEnabled}
                        onChange={(v) => updateSettings({ soundEnabled: v })}
                    />
                    <Toggle
                        label="Move Hints"
                        icon={FaLightbulb}
                        value={settings.moveHints}
                        onChange={(v) => updateSettings({ moveHints: v })}
                    />
                    <Toggle
                        label="Board Coordinates"
                        icon={FaBorderAll}
                        value={settings.showCoordinates}
                        onChange={(v) => updateSettings({ showCoordinates: v })}
                    />
                </div>
            </GlassCard>
        </div>
    );
}
