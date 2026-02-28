"use client";
import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { auth as authApi, User } from "./api";

interface AuthContextType {
    user: User | null;
    token: string | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string, display_name?: string) => Promise<void>;
    updateProfile: (updates: {
        display_name?: string;
        wants_advice?: boolean;
        emotion_detection_enabled?: boolean;
    }) => Promise<void>;
    deleteAccount: () => Promise<void>;
    exportData: () => Promise<any>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const stored = localStorage.getItem("ss_token");
        if (stored) {
            setToken(stored);
            authApi
                .me(stored)
                .then(setUser)
                .catch(() => {
                    localStorage.removeItem("ss_token");
                    setToken(null);
                })
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    const login = async (email: string, password: string) => {
        const res = await authApi.login(email, password);
        localStorage.setItem("ss_token", res.access_token);
        setToken(res.access_token);
        setUser(res.user);
    };

    const register = async (email: string, password: string, display_name?: string) => {
        const res = await authApi.register(email, password, display_name);
        localStorage.setItem("ss_token", res.access_token);
        setToken(res.access_token);
        setUser(res.user);
    };

    const updateProfile = async (updates: {
        display_name?: string;
        wants_advice?: boolean;
        emotion_detection_enabled?: boolean;
    }) => {
        if (!token) throw new Error("Not authenticated");
        const updated = await authApi.updateProfile(token, updates);
        setUser(updated);
    };

    const deleteAccount = async () => {
        if (!token) throw new Error("Not authenticated");
        await authApi.deleteAccount(token);
        localStorage.removeItem("ss_token");
        localStorage.removeItem("crisis_card_dismissed");
        setToken(null);
        setUser(null);
    };

    const exportData = async () => {
        if (!token) throw new Error("Not authenticated");
        return authApi.exportData(token);
    };

    const logout = () => {
        localStorage.removeItem("ss_token");
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{ user, token, loading, login, register, updateProfile, deleteAccount, exportData, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
