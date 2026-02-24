// LocalStorage utility helpers
const PREFIX = 'chess_app_';

export const storage = {
    get(key) {
        try {
            const item = localStorage.getItem(PREFIX + key);
            return item ? JSON.parse(item) : null;
        } catch {
            return null;
        }
    },

    set(key, value) {
        try {
            localStorage.setItem(PREFIX + key, JSON.stringify(value));
        } catch (e) {
            console.warn('LocalStorage write failed:', e);
        }
    },

    remove(key) {
        localStorage.removeItem(PREFIX + key);
    },

    // Game saves
    saveGame(gameState) {
        const saves = this.get('saved_games') || [];
        const save = {
            id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
            timestamp: new Date().toISOString(),
            fen: gameState.fen,
            pgn: gameState.pgn,
            moves: gameState.moves,
            aiLevel: gameState.aiLevel,
            gameMode: gameState.gameMode,
            timerMode: gameState.timerMode,
            whiteTime: gameState.whiteTime,
            blackTime: gameState.blackTime,
            playerColor: gameState.playerColor,
        };
        saves.unshift(save);
        if (saves.length > 20) saves.pop();
        this.set('saved_games', saves);
        return save.id;
    },

    autoSave(gameState) {
        this.set('autosave', {
            ...gameState,
            timestamp: new Date().toISOString(),
        });
    },

    getAutoSave() {
        return this.get('autosave');
    },

    clearAutoSave() {
        this.remove('autosave');
    },

    getSavedGames() {
        return this.get('saved_games') || [];
    },

    deleteSavedGame(id) {
        const saves = this.getSavedGames().filter(s => s.id !== id);
        this.set('saved_games', saves);
    },

    // Game history for analytics
    recordGame(result) {
        const history = this.get('game_history') || [];
        history.push({
            id: Date.now().toString(36),
            timestamp: new Date().toISOString(),
            result: result.result, // 'win' | 'loss' | 'draw'
            aiLevel: result.aiLevel,
            moves: result.totalMoves,
            duration: result.duration,
            gameMode: result.gameMode,
            playerColor: result.playerColor,
            eloChange: result.eloChange || 0,
        });
        this.set('game_history', history);
    },

    getGameHistory() {
        return this.get('game_history') || [];
    },

    // User profile
    getUser() {
        return this.get('current_user');
    },

    setUser(user) {
        this.set('current_user', user);
    },

    getUsers() {
        return this.get('users') || [];
    },

    registerUser(username, password) {
        const users = this.getUsers();
        if (users.find(u => u.username === username)) return null;
        const user = {
            id: Date.now().toString(36),
            username,
            password: btoa(password), // simple obfuscation
            elo: 1200,
            eloHistory: [{ elo: 1200, date: new Date().toISOString() }],
            createdAt: new Date().toISOString(),
        };
        users.push(user);
        this.set('users', users);
        this.setUser(user);
        return user;
    },

    loginUser(username, password) {
        const users = this.getUsers();
        const user = users.find(u => u.username === username && u.password === btoa(password));
        if (user) this.setUser(user);
        return user || null;
    },

    updateUserElo(newElo) {
        const user = this.getUser();
        if (!user) return;
        const users = this.getUsers();
        const idx = users.findIndex(u => u.id === user.id);
        if (idx >= 0) {
            users[idx].elo = newElo;
            users[idx].eloHistory.push({ elo: newElo, date: new Date().toISOString() });
            this.set('users', users);
            this.setUser(users[idx]);
        }
    },

    logoutUser() {
        this.remove('current_user');
    },

    // Settings
    getSettings() {
        return this.get('settings') || {
            boardTheme: 'classic',
            pieceStyle: 'classic',
            soundEnabled: true,
            moveHints: true,
            showCoordinates: true,
        };
    },

    setSettings(settings) {
        this.set('settings', settings);
    },
};
