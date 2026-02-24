import { useCallback, useRef, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { findBestMove } from '../ai/engine';

/**
 * Custom hook for AI opponent.
 * Uses a Web Worker for non-blocking AI computation when available,
 * falls back to main thread for simpler difficulties.
 */
export function useAI() {
    const { fen, turn, aiLevel, aiThinking, isGameOver, gameMode, playerColor, makeMove, dispatch } = useGame();
    const workerRef = useRef(null);
    const timeoutRef = useRef(null);

    // Initialize web worker
    useEffect(() => {
        try {
            workerRef.current = new Worker(
                new URL('../ai/worker.js', import.meta.url),
                { type: 'module' }
            );

            workerRef.current.onmessage = (e) => {
                const { move } = e.data;
                if (move) {
                    // Small delay for UX — makes AI feel more "thoughtful"
                    timeoutRef.current = setTimeout(() => {
                        // Parse the SAN move to get from/to
                        // We need to use chess.js to convert SAN to from/to
                        makeMove(move.from || move, move.to || null);
                        dispatch({ type: 'SET_AI_THINKING', payload: false });
                    }, 300);
                } else {
                    dispatch({ type: 'SET_AI_THINKING', payload: false });
                }
            };

            workerRef.current.onerror = () => {
                // Worker failed, fall back to main thread
                workerRef.current = null;
            };
        } catch {
            // Web Worker not supported
            workerRef.current = null;
        }

        return () => {
            if (workerRef.current) workerRef.current.terminate();
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, []);

    const requestAIMove = useCallback(() => {
        if (isGameOver || aiThinking) return;
        if (gameMode !== 'ai') return;
        if (turn === playerColor) return; // Not AI's turn

        dispatch({ type: 'SET_AI_THINKING', payload: true });

        // Run on main thread (simpler, more reliable with chess.js makeMove)
        const minDelay = aiLevel === 'beginner' ? 300 : aiLevel === 'easy' ? 500 : aiLevel === 'medium' ? 800 : 1200;

        setTimeout(() => {
            try {
                const bestMove = findBestMove(fen, aiLevel);
                if (bestMove) {
                    // Use chess.js to parse the SAN move
                    const { Chess } = require('chess.js');
                    const tempGame = new Chess(fen);
                    const moveResult = tempGame.move(bestMove);
                    if (moveResult) {
                        makeMove(moveResult.from, moveResult.to, moveResult.promotion);
                    }
                }
            } catch (err) {
                console.error('AI error:', err);
            }
            dispatch({ type: 'SET_AI_THINKING', payload: false });
        }, minDelay);
    }, [fen, turn, aiLevel, isGameOver, aiThinking, gameMode, playerColor, makeMove, dispatch]);

    // Auto-trigger AI move when it's AI's turn
    useEffect(() => {
        if (gameMode === 'ai' && turn !== playerColor && !isGameOver && !aiThinking) {
            const timer = setTimeout(requestAIMove, 100);
            return () => clearTimeout(timer);
        }
    }, [turn, gameMode, playerColor, isGameOver, aiThinking, requestAIMove]);

    return { aiThinking, requestAIMove };
}
