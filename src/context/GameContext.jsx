import { createContext, useContext, useReducer, useCallback, useEffect, useRef } from 'react';
import { Chess } from 'chess.js';
import { storage } from '../utils/storage';
import { calculateElo } from '../utils/elo';
import { sounds } from '../utils/sounds';

const GameContext = createContext(null);

const initialState = {
    game: null,
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    moveHistory: [],
    lastMove: null,
    selectedSquare: null,
    possibleMoves: [],
    isCheck: false,
    isCheckmate: false,
    isDraw: false,
    isStalemate: false,
    isGameOver: false,
    gameResult: null, // 'win' | 'loss' | 'draw'
    turn: 'w',
    aiLevel: 'medium',
    aiThinking: false,
    gameMode: 'ai', // 'ai' | 'local'
    playerColor: 'w',
    timerMode: 'none',
    whiteTime: null,
    blackTime: null,
    gameStartTime: null,
    previewIndex: -1, // -1 means live board
    fenHistory: [],
    pgn: '',
};

function gameReducer(state, action) {
    switch (action.type) {
        case 'SET_GAME':
            return { ...state, game: action.payload };
        case 'UPDATE_POSITION':
            return {
                ...state,
                fen: action.payload.fen,
                turn: action.payload.turn,
                moveHistory: action.payload.moveHistory,
                lastMove: action.payload.lastMove,
                isCheck: action.payload.isCheck,
                isCheckmate: action.payload.isCheckmate,
                isDraw: action.payload.isDraw,
                isStalemate: action.payload.isStalemate,
                isGameOver: action.payload.isGameOver,
                gameResult: action.payload.gameResult,
                fenHistory: action.payload.fenHistory,
                pgn: action.payload.pgn,
                previewIndex: -1,
            };
        case 'SET_SELECTED':
            return { ...state, selectedSquare: action.payload.square, possibleMoves: action.payload.moves };
        case 'CLEAR_SELECTED':
            return { ...state, selectedSquare: null, possibleMoves: [] };
        case 'SET_AI_THINKING':
            return { ...state, aiThinking: action.payload };
        case 'SET_AI_LEVEL':
            return { ...state, aiLevel: action.payload };
        case 'SET_GAME_MODE':
            return { ...state, gameMode: action.payload };
        case 'SET_PLAYER_COLOR':
            return { ...state, playerColor: action.payload };
        case 'SET_TIMER_MODE':
            return { ...state, timerMode: action.payload };
        case 'SET_TIMES':
            return { ...state, whiteTime: action.payload.white, blackTime: action.payload.black };
        case 'UPDATE_TIME':
            return action.payload.color === 'w'
                ? { ...state, whiteTime: action.payload.time }
                : { ...state, blackTime: action.payload.time };
        case 'SET_GAME_START':
            return { ...state, gameStartTime: action.payload };
        case 'SET_PREVIEW':
            return { ...state, previewIndex: action.payload };
        case 'RESET':
            return { ...initialState, game: state.game, aiLevel: state.aiLevel, gameMode: state.gameMode, playerColor: state.playerColor, timerMode: state.timerMode };
        default:
            return state;
    }
}

export function GameProvider({ children }) {
    const [state, dispatch] = useReducer(gameReducer, initialState);
    const gameRef = useRef(null);
    const settingsRef = useRef(storage.getSettings());

    // Initialize chess.js instance
    useEffect(() => {
        const game = new Chess();
        gameRef.current = game;
        dispatch({ type: 'SET_GAME', payload: game });
    }, []);

    const updatePosition = useCallback((game, lastMoveObj = null) => {
        const history = game.history({ verbose: true });
        const moveHistory = game.history();
        const fenList = [];
        const tempGame = new Chess();
        fenList.push(tempGame.fen());
        for (const m of history) {
            tempGame.move(m.san);
            fenList.push(tempGame.fen());
        }

        let gameResult = null;
        let isGameOver = game.isGameOver();
        if (game.isCheckmate()) {
            // The side whose turn it is has been checkmated
            gameResult = game.turn() === 'w' ? 'loss' : 'win';
        } else if (isGameOver) {
            gameResult = 'draw';
        }

        dispatch({
            type: 'UPDATE_POSITION',
            payload: {
                fen: game.fen(),
                turn: game.turn(),
                moveHistory,
                lastMove: lastMoveObj ? { from: lastMoveObj.from, to: lastMoveObj.to } : null,
                isCheck: game.isCheck(),
                isCheckmate: game.isCheckmate(),
                isDraw: game.isDraw(),
                isStalemate: game.isStalemate(),
                isGameOver,
                gameResult,
                fenHistory: fenList,
                pgn: game.pgn(),
            },
        });

        return { isGameOver, gameResult };
    }, []);

    const makeMove = useCallback((from, to, promotion = null) => {
        const game = gameRef.current;
        if (!game) return null;

        const moveObj = { from, to };
        if (promotion) moveObj.promotion = promotion;

        try {
            const result = game.move(moveObj);
            if (!result) return null;

            // Play sound
            const settings = settingsRef.current;
            if (settings.soundEnabled) {
                if (result.captured) sounds.capture();
                else if (result.san.includes('O-')) sounds.castle();
                else sounds.move();

                if (game.isCheck()) setTimeout(() => sounds.check(), 100);
            }

            const { isGameOver, gameResult } = updatePosition(game, result);

            // Auto-save
            storage.autoSave({
                fen: game.fen(),
                pgn: game.pgn(),
                moves: game.history(),
                aiLevel: state.aiLevel,
                gameMode: state.gameMode,
                timerMode: state.timerMode,
                whiteTime: state.whiteTime,
                blackTime: state.blackTime,
                playerColor: state.playerColor,
            });

            return { result, isGameOver, gameResult };
        } catch {
            return null;
        }
    }, [updatePosition, state.aiLevel, state.gameMode, state.timerMode, state.whiteTime, state.blackTime, state.playerColor]);

    const selectSquare = useCallback((square) => {
        const game = gameRef.current;
        if (!game) return;

        const piece = game.get(square);

        if (state.selectedSquare) {
            // Try to make a move
            if (state.possibleMoves.includes(square)) {
                // Check for pawn promotion
                const fromPiece = game.get(state.selectedSquare);
                if (fromPiece && fromPiece.type === 'p') {
                    const targetRank = square[1];
                    if ((fromPiece.color === 'w' && targetRank === '8') || (fromPiece.color === 'b' && targetRank === '1')) {
                        // Return promotion info — the component will show the modal
                        return { needsPromotion: true, from: state.selectedSquare, to: square };
                    }
                }
                makeMove(state.selectedSquare, square);
                dispatch({ type: 'CLEAR_SELECTED' });
                return { moved: true };
            }
        }

        // Select a new piece
        if (piece && piece.color === game.turn()) {
            const moves = game.moves({ square, verbose: true });
            dispatch({
                type: 'SET_SELECTED',
                payload: {
                    square,
                    moves: moves.map(m => m.to),
                },
            });
            return { selected: true };
        }

        dispatch({ type: 'CLEAR_SELECTED' });
        return null;
    }, [state.selectedSquare, state.possibleMoves, makeMove]);

    const undoMove = useCallback(() => {
        const game = gameRef.current;
        if (!game || game.history().length === 0) return;

        // In AI mode, undo 2 moves (player + AI)
        if (state.gameMode === 'ai' && game.history().length >= 2) {
            game.undo();
            game.undo();
        } else {
            game.undo();
        }
        updatePosition(game);
        dispatch({ type: 'CLEAR_SELECTED' });
    }, [state.gameMode, updatePosition]);

    const newGame = useCallback((options = {}) => {
        const game = gameRef.current;
        if (!game) return;

        game.reset();
        dispatch({ type: 'RESET' });

        if (options.aiLevel) dispatch({ type: 'SET_AI_LEVEL', payload: options.aiLevel });
        if (options.gameMode) dispatch({ type: 'SET_GAME_MODE', payload: options.gameMode });
        if (options.playerColor) dispatch({ type: 'SET_PLAYER_COLOR', payload: options.playerColor });
        if (options.timerMode) dispatch({ type: 'SET_TIMER_MODE', payload: options.timerMode });

        dispatch({ type: 'SET_GAME_START', payload: Date.now() });
        updatePosition(game);
        storage.clearAutoSave();
    }, [updatePosition]);

    const loadGame = useCallback((saveData) => {
        const game = gameRef.current;
        if (!game) return;

        game.reset();
        if (saveData.pgn) {
            game.loadPgn(saveData.pgn);
        } else if (saveData.fen) {
            game.load(saveData.fen);
        }

        if (saveData.aiLevel) dispatch({ type: 'SET_AI_LEVEL', payload: saveData.aiLevel });
        if (saveData.gameMode) dispatch({ type: 'SET_GAME_MODE', payload: saveData.gameMode });
        if (saveData.playerColor) dispatch({ type: 'SET_PLAYER_COLOR', payload: saveData.playerColor });
        if (saveData.timerMode) dispatch({ type: 'SET_TIMER_MODE', payload: saveData.timerMode });
        if (saveData.whiteTime != null) {
            dispatch({ type: 'SET_TIMES', payload: { white: saveData.whiteTime, black: saveData.blackTime } });
        }

        dispatch({ type: 'SET_GAME_START', payload: Date.now() });
        updatePosition(game);
    }, [updatePosition]);

    const recordGameResult = useCallback((result) => {
        const user = storage.getUser();
        const duration = state.gameStartTime ? Math.round((Date.now() - state.gameStartTime) / 1000) : 0;
        let eloChange = 0;

        if (user && state.gameMode === 'ai') {
            const { newElo, change } = calculateElo(user.elo, state.aiLevel, result);
            eloChange = change;
            storage.updateUserElo(newElo);
        }

        storage.recordGame({
            result,
            aiLevel: state.aiLevel,
            totalMoves: state.moveHistory.length,
            duration,
            gameMode: state.gameMode,
            playerColor: state.playerColor,
            eloChange,
        });

        storage.clearAutoSave();
    }, [state.gameStartTime, state.gameMode, state.aiLevel, state.moveHistory.length, state.playerColor]);

    const setPreview = useCallback((index) => {
        dispatch({ type: 'SET_PREVIEW', payload: index });
    }, []);

    const exportPGN = useCallback(() => {
        const game = gameRef.current;
        if (!game) return;
        const pgn = game.pgn();
        const blob = new Blob([pgn], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `chess_game_${new Date().toISOString().slice(0, 10)}.pgn`;
        a.click();
        URL.revokeObjectURL(url);
    }, []);

    const updateSettings = useCallback((newSettings) => {
        settingsRef.current = newSettings;
        storage.setSettings(newSettings);
    }, []);

    const value = {
        ...state,
        makeMove,
        selectSquare,
        undoMove,
        newGame,
        loadGame,
        recordGameResult,
        setPreview,
        exportPGN,
        updateSettings,
        dispatch,
    };

    return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
    const ctx = useContext(GameContext);
    if (!ctx) throw new Error('useGame must be used within GameProvider');
    return ctx;
}

export default GameContext;
