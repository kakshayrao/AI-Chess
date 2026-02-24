import { useGame } from '../../context/GameContext';

export default function PromotionModal({ from, to, onSelect }) {
    const { turn } = useGame();
    const color = turn;

    const pieces = [
        { type: 'q', label: color === 'w' ? '♕' : '♛', name: 'Queen' },
        { type: 'r', label: color === 'w' ? '♖' : '♜', name: 'Rook' },
        { type: 'b', label: color === 'w' ? '♗' : '♝', name: 'Bishop' },
        { type: 'n', label: color === 'w' ? '♘' : '♞', name: 'Knight' },
    ];

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
            <div className="glass p-6 rounded-2xl animate-slide-up">
                <h3 className="text-lg font-semibold text-white/90 mb-4 text-center">Promote Pawn</h3>
                <div className="flex gap-3">
                    {pieces.map(piece => (
                        <button
                            key={piece.type}
                            onClick={() => onSelect(piece.type)}
                            className="w-16 h-16 flex items-center justify-center text-4xl rounded-xl
                         bg-white/5 border border-white/10 hover:bg-white/15 hover:border-primary-400/50
                         transition-all duration-200 hover:scale-110 hover:shadow-lg hover:shadow-primary-500/20"
                            title={piece.name}
                        >
                            {piece.label}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
