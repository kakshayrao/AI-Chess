import { useState, useEffect, useRef, useCallback } from 'react';
import { timerPresets } from '../utils/themes';

/**
 * Timer hook for chess clocks.
 * Manages countdown for both sides, switches on turn change.
 */
export function useTimer(timerMode, turn, isGameOver) {
    const preset = timerPresets[timerMode];
    const initialTime = preset?.time || null;

    const [whiteTime, setWhiteTime] = useState(initialTime);
    const [blackTime, setBlackTime] = useState(initialTime);
    const [isRunning, setIsRunning] = useState(false);
    const intervalRef = useRef(null);

    // Reset on new timer mode
    useEffect(() => {
        const t = timerPresets[timerMode]?.time || null;
        setWhiteTime(t);
        setBlackTime(t);
        setIsRunning(t !== null);
    }, [timerMode]);

    // Stop on game over
    useEffect(() => {
        if (isGameOver) {
            setIsRunning(false);
            if (intervalRef.current) clearInterval(intervalRef.current);
        }
    }, [isGameOver]);

    // Countdown logic
    useEffect(() => {
        if (!isRunning || !initialTime || isGameOver) {
            if (intervalRef.current) clearInterval(intervalRef.current);
            return;
        }

        intervalRef.current = setInterval(() => {
            if (turn === 'w') {
                setWhiteTime(prev => {
                    if (prev <= 0) {
                        setIsRunning(false);
                        return 0;
                    }
                    return prev - 1;
                });
            } else {
                setBlackTime(prev => {
                    if (prev <= 0) {
                        setIsRunning(false);
                        return 0;
                    }
                    return prev - 1;
                });
            }
        }, 1000);

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [isRunning, turn, initialTime, isGameOver]);

    const formatTime = useCallback((seconds) => {
        if (seconds === null) return '--:--';
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }, []);

    const timeUp = (whiteTime !== null && whiteTime <= 0) || (blackTime !== null && blackTime <= 0);
    const timeUpColor = whiteTime !== null && whiteTime <= 0 ? 'w' : blackTime !== null && blackTime <= 0 ? 'b' : null;

    return {
        whiteTime,
        blackTime,
        formatTime,
        timeUp,
        timeUpColor,
        isRunning,
    };
}
