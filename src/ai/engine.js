/**
 * Chess AI Engine — Minimax with Alpha-Beta Pruning
 * 
 * This engine evaluates chess positions using:
 * 1. Material counting (piece values)
 * 2. Piece-Square Tables (positional bonuses)
 * 3. Minimax tree search with alpha-beta pruning for move ordering
 * 
 * Difficulty levels control the search depth:
 * - Beginner: random move
 * - Easy: depth 2
 * - Medium: depth 3
 * - Hard: depth 5 with full alpha-beta
 */

import { Chess } from 'chess.js';

// ========== PIECE VALUES ==========
// Standard centipawn values (divided by 100 internally)
const PIECE_VALUES = {
    p: 100,   // Pawn
    n: 320,   // Knight
    b: 330,   // Bishop
    r: 500,   // Rook
    q: 900,   // Queen
    k: 20000, // King (effectively infinite)
};

// ========== PIECE-SQUARE TABLES ==========
// These tables give positional bonuses/penalties for piece placement.
// Values are from White's perspective (flipped for Black).
// Positive = good position, Negative = bad position.

const PST = {
    p: [ // Pawns: encourage center control and advancement
        0, 0, 0, 0, 0, 0, 0, 0,
        50, 50, 50, 50, 50, 50, 50, 50,
        10, 10, 20, 30, 30, 20, 10, 10,
        5, 5, 10, 25, 25, 10, 5, 5,
        0, 0, 0, 20, 20, 0, 0, 0,
        5, -5, -10, 0, 0, -10, -5, 5,
        5, 10, 10, -20, -20, 10, 10, 5,
        0, 0, 0, 0, 0, 0, 0, 0,
    ],
    n: [ // Knights: strong in center, weak on edges
        -50, -40, -30, -30, -30, -30, -40, -50,
        -40, -20, 0, 0, 0, 0, -20, -40,
        -30, 0, 10, 15, 15, 10, 0, -30,
        -30, 5, 15, 20, 20, 15, 5, -30,
        -30, 0, 15, 20, 20, 15, 0, -30,
        -30, 5, 10, 15, 15, 10, 5, -30,
        -40, -20, 0, 5, 5, 0, -20, -40,
        -50, -40, -30, -30, -30, -30, -40, -50,
    ],
    b: [ // Bishops: diagonals, avoid corners
        -20, -10, -10, -10, -10, -10, -10, -20,
        -10, 0, 0, 0, 0, 0, 0, -10,
        -10, 0, 10, 10, 10, 10, 0, -10,
        -10, 5, 5, 10, 10, 5, 5, -10,
        -10, 0, 10, 10, 10, 10, 0, -10,
        -10, 10, 10, 10, 10, 10, 10, -10,
        -10, 5, 0, 0, 0, 0, 5, -10,
        -20, -10, -10, -10, -10, -10, -10, -20,
    ],
    r: [ // Rooks: 7th rank is powerful, open files
        0, 0, 0, 0, 0, 0, 0, 0,
        5, 10, 10, 10, 10, 10, 10, 5,
        -5, 0, 0, 0, 0, 0, 0, -5,
        -5, 0, 0, 0, 0, 0, 0, -5,
        -5, 0, 0, 0, 0, 0, 0, -5,
        -5, 0, 0, 0, 0, 0, 0, -5,
        -5, 0, 0, 0, 0, 0, 0, -5,
        0, 0, 0, 5, 5, 0, 0, 0,
    ],
    q: [ // Queen: center control, avoid early development penalties
        -20, -10, -10, -5, -5, -10, -10, -20,
        -10, 0, 0, 0, 0, 0, 0, -10,
        -10, 0, 5, 5, 5, 5, 0, -10,
        -5, 0, 5, 5, 5, 5, 0, -5,
        0, 0, 5, 5, 5, 5, 0, -5,
        -10, 5, 5, 5, 5, 5, 0, -10,
        -10, 0, 5, 0, 0, 0, 0, -10,
        -20, -10, -10, -5, -5, -10, -10, -20,
    ],
    k: [ // King: castle early, stay safe (middlegame)
        -30, -40, -40, -50, -50, -40, -40, -30,
        -30, -40, -40, -50, -50, -40, -40, -30,
        -30, -40, -40, -50, -50, -40, -40, -30,
        -30, -40, -40, -50, -50, -40, -40, -30,
        -20, -30, -30, -40, -40, -30, -30, -20,
        -10, -20, -20, -20, -20, -20, -20, -10,
        20, 20, 0, 0, 0, 0, 20, 20,
        20, 30, 10, 0, 0, 10, 30, 20,
    ],
};

// ========== EVALUATION ==========

/**
 * Convert board square (e.g. 'e4') to PST index.
 * PST is from White's view (rank 8 = row 0, rank 1 = row 7).
 */
function squareToIndex(square) {
    const file = square.charCodeAt(0) - 97; // a=0, h=7
    const rank = parseInt(square[1]) - 1;   // 1=0, 8=7
    return (7 - rank) * 8 + file;
}

/**
 * Evaluate a board position from the current player's perspective.
 * Positive = good for the side to move.
 * 
 * @param {Chess} game - chess.js instance
 * @returns {number} evaluation score in centipawns
 */
export function evaluate(game) {
    if (game.isCheckmate()) {
        // The side to move is checkmated — worst possible score
        return -Infinity;
    }
    if (game.isDraw() || game.isStalemate() || game.isThreefoldRepetition()) {
        return 0;
    }

    let score = 0;
    const board = game.board();

    for (let rank = 0; rank < 8; rank++) {
        for (let file = 0; file < 8; file++) {
            const piece = board[rank][file];
            if (!piece) continue;

            const sq = String.fromCharCode(97 + file) + (8 - rank);
            const idx = squareToIndex(sq);
            // For black pieces, mirror the PST vertically
            const pstIdx = piece.color === 'w' ? idx : (7 - Math.floor(idx / 8)) * 8 + (idx % 8);

            const value = PIECE_VALUES[piece.type] + (PST[piece.type]?.[pstIdx] || 0);

            if (piece.color === 'w') {
                score += value;
            } else {
                score -= value;
            }
        }
    }

    // Return from the perspective of the side to move
    return game.turn() === 'w' ? score : -score;
}

// ========== MOVE ORDERING ==========
// Order moves to improve alpha-beta pruning efficiency:
// Captures first (sorted by MVV-LVA), then non-captures

function orderMoves(game, moves) {
    return moves.sort((a, b) => {
        const moveA = game.move(a);
        game.undo();
        const moveB = game.move(b);
        game.undo();

        // Prioritize captures
        const captureA = moveA.captured ? PIECE_VALUES[moveA.captured] - PIECE_VALUES[moveA.piece] / 10 : 0;
        const captureB = moveB.captured ? PIECE_VALUES[moveB.captured] - PIECE_VALUES[moveB.piece] / 10 : 0;

        // Prioritize checks
        const checkA = moveA.san.includes('+') ? 50 : 0;
        const checkB = moveB.san.includes('+') ? 50 : 0;

        return (captureB + checkB) - (captureA + checkA);
    });
}

/**
 * Simple move ordering without making moves (faster)
 */
function quickOrderMoves(moves) {
    return moves.sort((a, b) => {
        const scoreA = (a.includes('x') ? 100 : 0) + (a.includes('+') ? 50 : 0) + (a.includes('#') ? 200 : 0);
        const scoreB = (b.includes('x') ? 100 : 0) + (b.includes('+') ? 50 : 0) + (b.includes('#') ? 200 : 0);
        return scoreB - scoreA;
    });
}

// ========== MINIMAX WITH ALPHA-BETA ==========

/**
 * Minimax search with alpha-beta pruning.
 * 
 * The algorithm works by:
 * 1. At MAX nodes (our turn): choose the move that maximizes our score
 * 2. At MIN nodes (opponent's turn): choose the move that minimizes our score
 * 3. Alpha = best guaranteed score for MAX, Beta = best guaranteed score for MIN
 * 4. If alpha >= beta, we prune (skip remaining moves) because the opponent
 *    would never allow us to reach this position
 * 
 * @param {Chess} game - chess.js instance
 * @param {number} depth - remaining search depth
 * @param {number} alpha - best score for maximizer
 * @param {number} beta - best score for minimizer
 * @param {boolean} isMaximizing - true if it's the maximizer's turn
 * @returns {number} evaluation score
 */
function minimax(game, depth, alpha, beta, isMaximizing) {
    // Base case: reached target depth or game ended
    if (depth === 0) {
        return evaluate(game);
    }

    const moves = game.moves();

    if (moves.length === 0) {
        if (game.isCheckmate()) {
            return isMaximizing ? -99999 + (10 - depth) : 99999 - (10 - depth);
        }
        return 0; // stalemate / draw
    }

    // Order moves for better pruning
    const orderedMoves = quickOrderMoves([...moves]);

    if (isMaximizing) {
        let maxEval = -Infinity;
        for (const move of orderedMoves) {
            game.move(move);
            const eval_ = minimax(game, depth - 1, alpha, beta, false);
            game.undo();
            maxEval = Math.max(maxEval, eval_);
            alpha = Math.max(alpha, eval_);
            if (beta <= alpha) break; // Beta cut-off: prune remaining branches
        }
        return maxEval;
    } else {
        let minEval = Infinity;
        for (const move of orderedMoves) {
            game.move(move);
            const eval_ = minimax(game, depth - 1, alpha, beta, true);
            game.undo();
            minEval = Math.min(minEval, eval_);
            beta = Math.min(beta, eval_);
            if (beta <= alpha) break; // Alpha cut-off: prune remaining branches
        }
        return minEval;
    }
}

// ========== PUBLIC API ==========

/**
 * Find the best move for the current position.
 * 
 * @param {string} fen - FEN string of current position
 * @param {string} difficulty - 'beginner' | 'easy' | 'medium' | 'hard'
 * @returns {string|null} best move in SAN notation, or null if no legal moves
 */
export function findBestMove(fen, difficulty = 'medium') {
    const game = new Chess(fen);
    const moves = game.moves();

    if (moves.length === 0) return null;

    // Beginner: random move
    if (difficulty === 'beginner') {
        return moves[Math.floor(Math.random() * moves.length)];
    }

    // Set depth based on difficulty
    const depthMap = { easy: 2, medium: 3, hard: 5 };
    const depth = depthMap[difficulty] || 3;

    let bestMove = moves[0];
    let bestScore = -Infinity;

    const orderedMoves = quickOrderMoves([...moves]);

    for (const move of orderedMoves) {
        game.move(move);
        // We search from opponent's perspective, so we negate
        const score = -minimax(game, depth - 1, -Infinity, Infinity, false);
        game.undo();

        if (score > bestScore) {
            bestScore = score;
            bestMove = move;
        }
    }

    return bestMove;
}
