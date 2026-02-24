import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { storage } from '../utils/storage';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
    const [settings, setSettingsState] = useState(() => storage.getSettings());

    const updateSettings = useCallback((updates) => {
        setSettingsState(prev => {
            const next = { ...prev, ...updates };
            storage.setSettings(next);
            return next;
        });
    }, []);

    // Apply board theme to document
    useEffect(() => {
        document.documentElement.setAttribute('data-theme', settings.boardTheme);
    }, [settings.boardTheme]);

    return (
        <SettingsContext.Provider value={{ settings, updateSettings }}>
            {children}
        </SettingsContext.Provider>
    );
}

export function useSettings() {
    const ctx = useContext(SettingsContext);
    if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
    return ctx;
}

export default SettingsContext;
