import { useCallback } from 'react';
import { useSettings } from '../context/SettingsContext';
import { sounds } from '../utils/sounds';

/**
 * Sound hook that respects the sound settings toggle.
 */
export function useSound() {
    const { settings } = useSettings();

    const playMove = useCallback(() => {
        if (settings.soundEnabled) sounds.move();
    }, [settings.soundEnabled]);

    const playCapture = useCallback(() => {
        if (settings.soundEnabled) sounds.capture();
    }, [settings.soundEnabled]);

    const playCheck = useCallback(() => {
        if (settings.soundEnabled) sounds.check();
    }, [settings.soundEnabled]);

    const playGameOver = useCallback(() => {
        if (settings.soundEnabled) sounds.gameOver();
    }, [settings.soundEnabled]);

    const playVictory = useCallback(() => {
        if (settings.soundEnabled) sounds.victory();
    }, [settings.soundEnabled]);

    return { playMove, playCapture, playCheck, playGameOver, playVictory };
}
