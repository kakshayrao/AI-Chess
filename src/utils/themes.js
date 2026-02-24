// Board and piece theme definitions

export const boardThemes = {
    classic: {
        name: 'Classic',
        light: '#e8dcc8',
        dark: '#b58863',
        highlight: 'rgba(255, 255, 0, 0.4)',
        possible: 'rgba(0, 0, 0, 0.15)',
        check: 'rgba(255, 0, 0, 0.5)',
        lastMove: 'rgba(155, 199, 0, 0.41)',
    },
    dark: {
        name: 'Dark',
        light: '#4a4a5e',
        dark: '#2d2d3f',
        highlight: 'rgba(99, 102, 241, 0.5)',
        possible: 'rgba(99, 102, 241, 0.3)',
        check: 'rgba(239, 68, 68, 0.6)',
        lastMove: 'rgba(99, 102, 241, 0.3)',
    },
    neon: {
        name: 'Neon',
        light: '#1a1a2e',
        dark: '#16213e',
        highlight: 'rgba(0, 255, 136, 0.4)',
        possible: 'rgba(0, 255, 136, 0.25)',
        check: 'rgba(255, 0, 85, 0.5)',
        lastMove: 'rgba(0, 255, 136, 0.25)',
    },
    wood: {
        name: 'Wood',
        light: '#f0d9b5',
        dark: '#946f51',
        highlight: 'rgba(255, 255, 0, 0.45)',
        possible: 'rgba(0, 0, 0, 0.15)',
        check: 'rgba(255, 0, 0, 0.5)',
        lastMove: 'rgba(155, 199, 0, 0.41)',
    },
};

// Unicode chess pieces for different styles
export const pieceStyles = {
    classic: {
        name: 'Classic',
        pieces: {
            wK: '♔', wQ: '♕', wR: '♖', wB: '♗', wN: '♘', wP: '♙',
            bK: '♚', bQ: '♛', bR: '♜', bB: '♝', bN: '♞', bP: '♟',
        },
    },
    modern: {
        name: 'Modern',
        pieces: {
            wK: '♔', wQ: '♕', wR: '♖', wB: '♗', wN: '♘', wP: '♙',
            bK: '♚', bQ: '♛', bR: '♜', bB: '♝', bN: '♞', bP: '♟',
        },
    },
    minimal: {
        name: 'Minimal',
        pieces: {
            wK: '♔', wQ: '♕', wR: '♖', wB: '♗', wN: '♘', wP: '♙',
            bK: '♚', bQ: '♛', bR: '♜', bB: '♝', bN: '♞', bP: '♟',
        },
    },
};

// Piece style size multiplier + font adjustments
export const pieceStyleConfig = {
    classic: { fontSize: '2.8rem', fontWeight: 'normal', textShadow: '1px 1px 2px rgba(0,0,0,0.3)', filter: '' },
    modern: { fontSize: '2.6rem', fontWeight: 'bold', textShadow: '0 2px 8px rgba(0,0,0,0.4)', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' },
    minimal: { fontSize: '2.4rem', fontWeight: 'normal', textShadow: 'none', filter: 'brightness(0.95)' },
};

export const timerPresets = {
    none: { name: 'No Timer', time: null },
    blitz: { name: 'Blitz (3 min)', time: 180 },
    rapid: { name: 'Rapid (10 min)', time: 600 },
    classical: { name: 'Classical (30 min)', time: 1800 },
};
