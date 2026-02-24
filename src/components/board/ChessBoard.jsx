import { useState, useCallback, useMemo } from 'react';
import { useGame } from '../../context/GameContext';
import { useSettings } from '../../context/SettingsContext';
import { boardThemes, pieceStyles, pieceStyleConfig } from '../../utils/themes';
import PromotionModal from './PromotionModal';
import { Chess } from 'chess.js';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

export default function ChessBoard() {
    const {
        fen, turn, selectedSquare, possibleMoves, lastMove,
        isCheck, isGameOver, playerColor, gameMode, aiThinking,
        previewIndex, fenHistory, selectSquare, makeMove, dispatch,
    } = useGame();

    const { settings } = useSettings();
    const theme = boardThemes[settings.boardTheme] || boardThemes.classic;
    const pieceStyle = pieceStyles[settings.pieceStyle] || pieceStyles.classic;
    const pieceConfig = pieceStyleConfig[settings.pieceStyle] || pieceStyleConfig.classic;

    const [promotionData, setPromotionData] = useState(null);
    const [dragFrom, setDragFrom] = useState(null);
    const [dragOver, setDragOver] = useState(null);

    // Determine which FEN to display (live or preview)
    const displayFen = previewIndex >= 0 && fenHistory[previewIndex]
        ? fenHistory[previewIndex]
        : fen;

    const isPreview = previewIndex >= 0;

    // Parse FEN to get board state
    const board = useMemo(() => {
        try {
            const game = new Chess(displayFen);
            return game.board();
        } catch {
            return Array(8).fill(null).map(() => Array(8).fill(null));
        }
    }, [displayFen]);

    // Find king square for check highlight
    const kingInCheck = useMemo(() => {
        if (!isCheck || isPreview) return null;
        for (let r = 0; r < 8; r++) {
            for (let f = 0; f < 8; f++) {
                const piece = board[r][f];
                if (piece && piece.type === 'k' && piece.color === turn) {
                    return FILES[f] + RANKS[r];
                }
            }
        }
        return null;
    }, [board, isCheck, turn, isPreview]);

    const isPlayerTurn = gameMode === 'local' || turn === playerColor;
    const canInteract = !isGameOver && isPlayerTurn && !aiThinking && !isPreview;

    const handleSquareClick = useCallback((square) => {
        if (!canInteract) return;

        const result = selectSquare(square);
        if (result?.needsPromotion) {
            setPromotionData({ from: result.from, to: result.to });
        }
    }, [canInteract, selectSquare]);

    const handlePromotion = useCallback((pieceType) => {
        if (promotionData) {
            makeMove(promotionData.from, promotionData.to, pieceType);
            dispatch({ type: 'CLEAR_SELECTED' });
        }
        setPromotionData(null);
    }, [promotionData, makeMove, dispatch]);

    // Drag and drop handlers
    const handleDragStart = useCallback((e, square, piece) => {
        if (!canInteract) {
            e.preventDefault();
            return;
        }
        if (piece.color !== turn) {
            e.preventDefault();
            return;
        }
        setDragFrom(square);
        e.dataTransfer.effectAllowed = 'move';
        // Highlight possible moves
        selectSquare(square);
    }, [canInteract, turn, selectSquare]);

    const handleDragOver = useCallback((e, square) => {
        e.preventDefault();
        setDragOver(square);
    }, []);

    const handleDragLeave = useCallback(() => {
        setDragOver(null);
    }, []);

    const handleDrop = useCallback((e, toSquare) => {
        e.preventDefault();
        setDragOver(null);
        if (!dragFrom) return;

        // Check for pawn promotion
        const game = new Chess(fen);
        const piece = game.get(dragFrom);
        if (piece && piece.type === 'p') {
            const targetRank = toSquare[1];
            if ((piece.color === 'w' && targetRank === '8') || (piece.color === 'b' && targetRank === '1')) {
                if (possibleMoves.includes(toSquare)) {
                    setPromotionData({ from: dragFrom, to: toSquare });
                    setDragFrom(null);
                    dispatch({ type: 'CLEAR_SELECTED' });
                    return;
                }
            }
        }

        if (possibleMoves.includes(toSquare)) {
            makeMove(dragFrom, toSquare);
        }
        setDragFrom(null);
        dispatch({ type: 'CLEAR_SELECTED' });
    }, [dragFrom, fen, possibleMoves, makeMove, dispatch]);

    // Should the board be flipped?
    const isFlipped = playerColor === 'b' && gameMode === 'ai';
    const displayRanks = isFlipped ? [...RANKS].reverse() : RANKS;
    const displayFiles = isFlipped ? [...FILES].reverse() : FILES;

    const getPieceSymbol = (piece) => {
        if (!piece) return null;
        const key = piece.color === 'w'
            ? 'w' + piece.type.toUpperCase()
            : 'b' + piece.type.toUpperCase();
        return pieceStyle.pieces[key];
    };

    return (
        <div className="relative">
            {/* Board */}
            <div className="board-shadow rounded-xl overflow-hidden inline-block">
                <div className="grid grid-cols-8" style={{ width: 'min(75vh, 560px)', height: 'min(75vh, 560px)' }}>
                    {displayRanks.map((rank, ri) =>
                        displayFiles.map((file, fi) => {
                            const square = file + rank;
                            const origRank = RANKS.indexOf(rank);
                            const origFile = FILES.indexOf(file);
                            const piece = board[origRank]?.[origFile];
                            const isLight = (origRank + origFile) % 2 === 0;
                            const isSelected = selectedSquare === square;
                            const isPossible = possibleMoves.includes(square);
                            const isLastMoveSquare = lastMove && (lastMove.from === square || lastMove.to === square);
                            const isKingCheck = kingInCheck === square;
                            const isDragTarget = dragOver === square;

                            let bgColor = isLight ? theme.light : theme.dark;
                            let extraStyle = {};

                            if (isSelected) {
                                extraStyle.boxShadow = `inset 0 0 0 3px ${theme.highlight}`;
                                extraStyle.backgroundColor = isLight
                                    ? `color-mix(in srgb, ${theme.light} 60%, ${theme.highlight})`
                                    : `color-mix(in srgb, ${theme.dark} 60%, ${theme.highlight})`;
                            }
                            if (isLastMoveSquare && !isPreview) {
                                bgColor = isLight
                                    ? `color-mix(in srgb, ${theme.light} 50%, ${theme.lastMove})`
                                    : `color-mix(in srgb, ${theme.dark} 50%, ${theme.lastMove})`;
                            }
                            if (isKingCheck) {
                                extraStyle.background = `radial-gradient(circle, ${theme.check} 0%, ${bgColor} 70%)`;
                            }
                            if (isDragTarget && isPossible) {
                                extraStyle.boxShadow = `inset 0 0 0 3px rgba(99, 102, 241, 0.6)`;
                            }

                            return (
                                <div
                                    key={square}
                                    className={`relative flex items-center justify-center select-none
                    ${canInteract ? 'cursor-pointer' : 'cursor-default'}
                    transition-colors duration-150`}
                                    style={{
                                        backgroundColor: bgColor,
                                        ...extraStyle,
                                    }}
                                    onClick={() => handleSquareClick(square)}
                                    onDragOver={(e) => handleDragOver(e, square)}
                                    onDragLeave={handleDragLeave}
                                    onDrop={(e) => handleDrop(e, square)}
                                >
                                    {/* Possible move indicator */}
                                    {isPossible && settings.moveHints && (
                                        <div className={`absolute z-10 rounded-full ${piece
                                                ? 'w-full h-full border-[3px] border-black/20 bg-transparent'
                                                : 'w-3.5 h-3.5 bg-black/20'
                                            }`} />
                                    )}

                                    {/* Piece */}
                                    {piece && (
                                        <span
                                            draggable={canInteract && piece.color === turn}
                                            onDragStart={(e) => handleDragStart(e, square, piece)}
                                            className={`relative z-20 select-none transition-transform duration-100
                        ${canInteract && piece.color === turn ? 'cursor-grab active:cursor-grabbing hover:scale-110' : ''}
                        ${piece.color === 'w' ? 'text-white drop-shadow-[0_2px_3px_rgba(0,0,0,0.5)]' : 'text-gray-900 drop-shadow-[0_1px_2px_rgba(255,255,255,0.3)]'}`}
                                            style={{
                                                fontSize: pieceConfig.fontSize,
                                                fontWeight: pieceConfig.fontWeight,
                                                textShadow: pieceConfig.textShadow,
                                                filter: pieceConfig.filter || undefined,
                                                lineHeight: 1,
                                            }}
                                        >
                                            {getPieceSymbol(piece)}
                                        </span>
                                    )}

                                    {/* Coordinates */}
                                    {settings.showCoordinates && fi === 0 && (
                                        <span className={`absolute top-0.5 left-1 text-[10px] font-semibold opacity-60 ${isLight ? 'text-gray-800' : 'text-gray-300'
                                            }`}>{rank}</span>
                                    )}
                                    {settings.showCoordinates && ri === 7 && (
                                        <span className={`absolute bottom-0.5 right-1 text-[10px] font-semibold opacity-60 ${isLight ? 'text-gray-800' : 'text-gray-300'
                                            }`}>{file}</span>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            {/* Preview indicator */}
            {isPreview && (
                <div className="absolute top-0 left-0 right-0 bg-yellow-500/20 text-yellow-300 text-xs text-center py-1 rounded-t-xl backdrop-blur-sm">
                    Previewing move {previewIndex} — click "Live" to return
                </div>
            )}

            {/* Promotion modal */}
            {promotionData && (
                <PromotionModal
                    from={promotionData.from}
                    to={promotionData.to}
                    onSelect={handlePromotion}
                />
            )}
        </div>
    );
}
