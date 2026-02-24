// Sound effects for chess moves (using Web Audio API synthesis)
// No external files needed — all sounds generated programmatically

let audioCtx = null;

function getAudioContext() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtx;
}

function playTone(frequency, duration, type = 'sine', volume = 0.3) {
    try {
        const ctx = getAudioContext();
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);

        gainNode.gain.setValueAtTime(volume, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.start(ctx.currentTime);
        oscillator.stop(ctx.currentTime + duration);
    } catch {
        // Audio not available
    }
}

export const sounds = {
    move() {
        playTone(600, 0.08, 'sine', 0.2);
    },

    capture() {
        playTone(300, 0.12, 'square', 0.25);
        setTimeout(() => playTone(200, 0.08, 'sawtooth', 0.15), 50);
    },

    check() {
        playTone(800, 0.1, 'square', 0.3);
        setTimeout(() => playTone(1000, 0.15, 'square', 0.25), 80);
    },

    castle() {
        playTone(500, 0.08, 'sine', 0.2);
        setTimeout(() => playTone(700, 0.08, 'sine', 0.2), 100);
    },

    gameOver() {
        playTone(400, 0.2, 'sine', 0.3);
        setTimeout(() => playTone(300, 0.2, 'sine', 0.25), 150);
        setTimeout(() => playTone(200, 0.4, 'sine', 0.2), 300);
    },

    victory() {
        const notes = [523, 659, 784, 1047];
        notes.forEach((freq, i) => {
            setTimeout(() => playTone(freq, 0.15, 'sine', 0.25), i * 120);
        });
    },

    promote() {
        playTone(700, 0.1, 'sine', 0.25);
        setTimeout(() => playTone(900, 0.1, 'sine', 0.2), 80);
        setTimeout(() => playTone(1100, 0.15, 'sine', 0.2), 160);
    },

    error() {
        playTone(200, 0.15, 'square', 0.2);
    },
};
