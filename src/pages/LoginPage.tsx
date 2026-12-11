"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Leaf, ArrowRight, Lock, AlertCircle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Link, Navigate } from "react-router-dom";
import { motion } from "framer-motion";

export default function LoginPage() {
    const { login, isAuthenticated, loading, role } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    if (!loading && isAuthenticated) {
        const to = role === "admin" ? "/dashboard" : role === "seller" ? "/inventory" : "/account";
        return <Navigate to={to} replace />;
    }

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSubmitting(true);
        try {
            await login(email.trim(), password);
        } catch (err: any) {
            setError(err?.message || "Could not sign in. Please try again.");
            setSubmitting(false);
        }
    };

    const field =
        "flex h-11 w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all";

    return (
        <div className="min-h-[85vh] flex items-center justify-center bg-slate-50 py-12 px-4">
            <div className="w-full max-w-md">
                <div className="flex justify-center mb-8">
                    <Link to="/" className="flex items-center gap-2">
                        <span className="bg-primary-600 text-white p-2 rounded-xl">
                            <Leaf className="h-6 w-6" />
                        </span>
                        <span className="font-extrabold text-3xl tracking-tight text-primary-900">
                            Kalika <span className="text-primary-600">Krishi</span>
                        </span>
                    </Link>
                </div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                    <Card className="border-0 shadow-xl shadow-primary-900/5 ring-1 ring-slate-200/50">
                        <CardHeader className="space-y-1 pb-6 text-center">
                            <div className="w-12 h-12 bg-primary-50 text-primary-600 rounded-full flex items-center justify-center mx-auto mb-2">
                                <Lock className="w-5 h-5" />
                            </div>
                            <CardTitle className="text-2xl font-bold">Sign in</CardTitle>
                            <p className="text-sm text-slate-500">Welcome back — sign in to your Kalika Krishi account.</p>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleLogin} className="space-y-5">
                                {error && (
                                    <div className="flex items-center gap-2 text-sm bg-red-50 text-red-700 border border-red-100 rounded-lg px-3 py-2.5">
                                        <AlertCircle className="w-4 h-4 shrink-0" /> {error}
                                    </div>
                                )}
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-700" htmlFor="email">Email</label>
                                    <input
                                        id="email"
                                        type="email"
                                        required
                                        autoComplete="username"
                                        className={field}
                                        placeholder="you@kalikakrishi.com.np"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-700" htmlFor="password">Password</label>
                                    <input
                                        id="password"
                                        type="password"
                                        required
                                        autoComplete="current-password"
                                        className={field}
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                </div>

                                <Button type="submit" className="w-full font-bold h-12 text-base" disabled={submitting}>
                                    {submitting ? (
                                        <span className="flex items-center gap-2">
                                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Signing in…
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-2">
                                            Sign In <ArrowRight className="w-4 h-4" />
                                        </span>
                                    )}
                                </Button>
                            </form>

                            <p className="text-center text-sm text-slate-500 mt-6">
                                New here?{" "}
                                <Link to="/register" className="font-semibold text-primary-600 hover:text-primary-500">
                                    Create an account
                                </Link>
                            </p>
                            <p className="text-center text-xs text-slate-400 mt-2">
                                Just browsing? <Link to="/market" className="font-semibold text-slate-500 hover:text-primary-600">Continue to the shop →</Link>
                            </p>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </div>
    );
}
