import { useGame } from '../../context/GameContext';
import { FaDownload, FaBroadcastTower } from 'react-icons/fa';

export default function MoveHistory() {
    const { moveHistory, previewIndex, fenHistory, setPreview, exportPGN, isGameOver } = useGame();

    // Group moves into pairs (white + black)
    const movePairs = [];
    for (let i = 0; i < moveHistory.length; i += 2) {
        movePairs.push({
            number: Math.floor(i / 2) + 1,
            white: moveHistory[i],
            black: moveHistory[i + 1] || null,
            whiteIndex: i + 1,
            blackIndex: i + 2,
        });
    }

    return (
        <div className="glass-subtle flex flex-col h-full max-h-[500px]">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06]">
                <h3 className="text-sm font-semibold text-white/70 tracking-wide uppercase">Moves</h3>
                <div className="flex items-center gap-2">
                    {previewIndex >= 0 && (
                        <button
                            onClick={() => setPreview(-1)}
                            className="text-xs px-2 py-1 rounded-lg bg-primary-500/20 text-primary-300 hover:bg-primary-500/30 transition-all flex items-center gap-1"
                        >
                            <FaBroadcastTower className="text-[10px]" /> Live
                        </button>
                    )}
                    {moveHistory.length > 0 && (
                        <button
                            onClick={exportPGN}
                            className="text-xs px-2 py-1 rounded-lg bg-white/5 text-white/50 hover:text-white/80 hover:bg-white/10 transition-all flex items-center gap-1"
                            title="Export PGN"
                        >
                            <FaDownload className="text-[10px]" /> PGN
                        </button>
                    )}
                </div>
            </div>

            {/* Move list */}
            <div className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5">
                {movePairs.length === 0 ? (
                    <p className="text-xs text-white/20 text-center py-8">No moves yet</p>
                ) : (
                    movePairs.map(pair => (
                        <div key={pair.number} className="flex items-center text-sm font-mono">
                            <span className="w-7 text-white/20 text-xs text-right mr-2 flex-shrink-0">
                                {pair.number}.
                            </span>
                            <button
                                onClick={() => setPreview(pair.whiteIndex)}
                                className={`flex-1 px-2 py-0.5 rounded text-left transition-all text-sm
                  ${previewIndex === pair.whiteIndex
                                        ? 'bg-primary-500/20 text-primary-300'
                                        : 'text-white/70 hover:bg-white/5 hover:text-white'
                                    }`}
                            >
                                {pair.white}
                            </button>
                            {pair.black && (
                                <button
                                    onClick={() => setPreview(pair.blackIndex)}
                                    className={`flex-1 px-2 py-0.5 rounded text-left transition-all text-sm
                    ${previewIndex === pair.blackIndex
                                            ? 'bg-primary-500/20 text-primary-300'
                                            : 'text-white/50 hover:bg-white/5 hover:text-white'
                                        }`}
                                >
                                    {pair.black}
                                </button>
                            )}
                            {!pair.black && <div className="flex-1" />}
                        </div>
                    ))
                )}
            </div>

            {/* Game result */}
            {isGameOver && (
                <div className="px-4 py-2 border-t border-white/[0.06] text-center">
                    <span className="text-xs font-semibold text-white/40">Game Over</span>
                </div>
            )}
        </div>
    );
}
