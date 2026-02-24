// ELO Rating Calculation
// Standard ELO formula used in chess rating systems

const K_FACTOR = 32;
const AI_ELO = {
    beginner: 400,
    easy: 800,
    medium: 1200,
    hard: 1800,
};

/**
 * Calculate expected score
 * @param {number} ratingA - Player's rating
 * @param {number} ratingB - Opponent's rating
 * @returns {number} Expected score (0-1)
 */
function expectedScore(ratingA, ratingB) {
    return 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
}

/**
 * Calculate new ELO rating
 * @param {number} playerElo - Current player ELO
 * @param {string} aiLevel - AI difficulty level
 * @param {string} result - 'win' | 'loss' | 'draw'
 * @returns {{ newElo: number, change: number }}
 */
export function calculateElo(playerElo, aiLevel, result) {
    const opponentElo = AI_ELO[aiLevel] || 1200;
    const expected = expectedScore(playerElo, opponentElo);

    let actual;
    switch (result) {
        case 'win': actual = 1; break;
        case 'loss': actual = 0; break;
        case 'draw': actual = 0.5; break;
        default: actual = 0.5;
    }

    const change = Math.round(K_FACTOR * (actual - expected));
    const newElo = Math.max(100, playerElo + change);

    return { newElo, change };
}

/**
 * Get AI's virtual ELO for a given difficulty
 */
export function getAiElo(level) {
    return AI_ELO[level] || 1200;
}
