import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { storage } from '../utils/storage';

const UserContext = createContext(null);

export function UserProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const savedUser = storage.getUser();
        if (savedUser) setUser(savedUser);
        setIsLoading(false);
    }, []);

    const login = useCallback((username, password) => {
        const u = storage.loginUser(username, password);
        if (u) setUser(u);
        return u;
    }, []);

    const register = useCallback((username, password) => {
        const u = storage.registerUser(username, password);
        if (u) setUser(u);
        return u;
    }, []);

    const logout = useCallback(() => {
        storage.logoutUser();
        setUser(null);
    }, []);

    const refreshUser = useCallback(() => {
        const u = storage.getUser();
        if (u) setUser(u);
    }, []);

    return (
        <UserContext.Provider value={{ user, isLoading, login, register, logout, refreshUser }}>
            {children}
        </UserContext.Provider>
    );
}

export function useUser() {
    const ctx = useContext(UserContext);
    if (!ctx) throw new Error('useUser must be used within UserProvider');
    return ctx;
}

export default UserContext;
