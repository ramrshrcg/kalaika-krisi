"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { api, getToken, setToken, clearToken, type StaffUser } from "@/services/api";

// Only staff accounts authenticate now. Customers browse and order freely
// (via WhatsApp / phone), so there is no "buyer" login.
export type UserRole = "admin" | "seller";

interface AuthContextType {
    user: StaffUser | null;
    role: UserRole | null;
    isAuthenticated: boolean;
    loading: boolean;
    login: (email: string, password: string) => Promise<StaffUser>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const navigate = useNavigate();
    const [user, setUser] = useState<StaffUser | null>(null);
    const [loading, setLoading] = useState(true);

    // Validate any stored token on first load.
    useEffect(() => {
        const token = getToken();
        if (!token) {
            setLoading(false);
            return;
        }
        api
            .me()
            .then(({ user }) => setUser(user))
            .catch(() => clearToken())
            .finally(() => setLoading(false));
    }, []);

    const login = async (email: string, password: string) => {
        const { token, user } = await api.login(email, password);
        setToken(token);
        setUser(user);
        if (user.role === "admin") navigate("/dashboard");
        else navigate("/inventory");
        return user;
    };

    const logout = () => {
        api.logout().catch(() => {});
        clearToken();
        setUser(null);
        navigate("/login");
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                role: user?.role ?? null,
                isAuthenticated: !!user,
                loading,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
