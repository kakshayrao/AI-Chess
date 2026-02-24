/**
 * Web Worker wrapper for the AI engine.
 * Runs minimax search in a background thread so the UI stays responsive.
 * 
 * Communication:
 * - Receives: { fen: string, difficulty: string }
 * - Sends back: { move: string, time: number }
 */

import { findBestMove } from './engine.js';

self.onmessage = function (e) {
    const { fen, difficulty } = e.data;
    const startTime = performance.now();

    const move = findBestMove(fen, difficulty);

    const elapsed = performance.now() - startTime;

    self.postMessage({
        move,
        time: Math.round(elapsed),
    });
};
