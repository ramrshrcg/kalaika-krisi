"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { api, getToken, setToken, clearToken, type StaffUser } from "@/services/api";

// Staff (admin/seller) manage the shop; customers have accounts for faster
// checkout and order history.
export type UserRole = "admin" | "seller" | "customer";

interface RegisterInput {
    name: string;
    email: string;
    password: string;
    phone?: string;
    address?: string;
}

interface AuthContextType {
    user: StaffUser | null;
    role: UserRole | null;
    isAuthenticated: boolean;
    isStaff: boolean;
    loading: boolean;
    login: (email: string, password: string) => Promise<StaffUser>;
    register: (input: RegisterInput) => Promise<StaffUser>;
    setUser: (user: StaffUser) => void;
    logout: () => void;
}

function landingFor(role: UserRole): string {
    if (role === "admin") return "/dashboard";
    if (role === "seller") return "/inventory";
    return "/account";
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
        navigate(landingFor(user.role));
        return user;
    };

    const register = async (input: RegisterInput) => {
        const { token, user } = await api.register(input);
        setToken(token);
        setUser(user);
        navigate(landingFor(user.role));
        return user;
    };

    const isStaff = user?.role === "admin" || user?.role === "seller";

    const logout = () => {
        api.logout().catch(() => {});
        clearToken();
        const wasStaff = isStaff;
        setUser(null);
        navigate(wasStaff ? "/login" : "/");
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                role: user?.role ?? null,
                isAuthenticated: !!user,
                isStaff,
                loading,
                login,
                register,
                setUser,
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
