import { useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';

export default function ConfettiEffect({ trigger }) {
    const fired = useRef(false);

    useEffect(() => {
        if (trigger && !fired.current) {
            fired.current = true;

            // Multiple bursts for a royal celebration
            const duration = 3000;
            const end = Date.now() + duration;

            const frame = () => {
                confetti({
                    particleCount: 3,
                    angle: 60,
                    spread: 55,
                    origin: { x: 0, y: 0.7 },
                    colors: ['#6366f1', '#3b82f6', '#818cf8', '#fbbf24', '#34d399'],
                });
                confetti({
                    particleCount: 3,
                    angle: 120,
                    spread: 55,
                    origin: { x: 1, y: 0.7 },
                    colors: ['#6366f1', '#3b82f6', '#818cf8', '#fbbf24', '#34d399'],
                });

                if (Date.now() < end) {
                    requestAnimationFrame(frame);
                }
            };
            frame();

            // Big center burst
            setTimeout(() => {
                confetti({
                    particleCount: 100,
                    spread: 100,
                    origin: { y: 0.6 },
                    colors: ['#6366f1', '#3b82f6', '#818cf8', '#fbbf24', '#34d399'],
                });
            }, 500);
        }
    }, [trigger]);

    useEffect(() => {
        if (!trigger) fired.current = false;
    }, [trigger]);

    return null;
}
