"use client";

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Package, LogOut, ShoppingBag, CheckCircle2, AlertCircle, KeyRound } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/useToast";
import { api, type Order } from "@/services/api";
import { formatRs } from "@/config";

const STATUS_STYLES: Record<Order["status"], string> = {
    new: "bg-amber-100 text-amber-700",
    confirmed: "bg-blue-100 text-blue-700",
    delivered: "bg-green-100 text-green-700",
    cancelled: "bg-slate-200 text-slate-600",
};

function formatDate(s: string) {
    const d = new Date(s.replace(" ", "T"));
    return isNaN(d.getTime()) ? s : d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export default function AccountPage() {
    const { user, setUser, logout } = useAuth();
    const { addToast } = useToast();

    const [name, setName] = useState(user?.name || "");
    const [phone, setPhone] = useState(user?.phone || "");
    const [address, setAddress] = useState(user?.address || "");
    const [savingProfile, setSavingProfile] = useState(false);

    const [orders, setOrders] = useState<Order[] | null>(null);
    const [ordersError, setOrdersError] = useState(false);

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);
    const [savingPw, setSavingPw] = useState(false);

    useEffect(() => {
        api
            .myOrders()
            .then(setOrders)
            .catch(() => {
                setOrders([]);
                setOrdersError(true);
            });
    }, []);

    const saveProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setSavingProfile(true);
        try {
            const { user: updated } = await api.updateProfile({
                name: name.trim(),
                phone: phone.trim(),
                address: address.trim(),
            });
            setUser(updated);
            addToast("✅ Profile updated.");
        } catch (err: any) {
            addToast(err?.message || "Could not update your profile.");
        } finally {
            setSavingProfile(false);
        }
    };

    const changePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setPwMsg(null);
        if (newPassword.length < 8) {
            setPwMsg({ ok: false, text: "New password must be at least 8 characters." });
            return;
        }
        setSavingPw(true);
        try {
            await api.changePassword(currentPassword, newPassword);
            setPwMsg({ ok: true, text: "Password changed successfully." });
            setCurrentPassword("");
            setNewPassword("");
        } catch (err: any) {
            setPwMsg({ ok: false, text: err?.message || "Could not change password." });
        } finally {
            setSavingPw(false);
        }
    };

    const field =
        "w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors text-sm";

    return (
        <div className="bg-slate-50 min-h-screen py-10">
            <div className="container mx-auto px-4 max-w-5xl">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-900">My account</h1>
                        <p className="text-slate-500 mt-1">Hello, {user?.name} 👋</p>
                    </div>
                    <Button variant="outline" onClick={logout} className="gap-2">
                        <LogOut className="w-4 h-4" /> Log out
                    </Button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    {/* Profile + password */}
                    <div className="lg:col-span-2 space-y-6">
                        <Card className="border-0 shadow-sm ring-1 ring-slate-200/60">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <User className="w-5 h-5 text-primary-600" /> Profile
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={saveProfile} className="space-y-4">
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-medium text-slate-700">Name</label>
                                        <input className={field} value={name} onChange={(e) => setName(e.target.value)} />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-medium text-slate-700">Email</label>
                                        <input className={`${field} text-slate-400`} value={user?.email || ""} disabled />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-medium text-slate-700">Phone</label>
                                        <input className={field} placeholder="98XXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-medium text-slate-700">Delivery address</label>
                                        <input className={field} placeholder="Tole, city / district" value={address} onChange={(e) => setAddress(e.target.value)} />
                                    </div>
                                    <Button type="submit" className="w-full font-semibold" disabled={savingProfile}>
                                        {savingProfile ? "Saving…" : "Save changes"}
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>

                        <Card className="border-0 shadow-sm ring-1 ring-slate-200/60">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <KeyRound className="w-5 h-5 text-primary-600" /> Password
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={changePassword} className="space-y-4">
                                    {pwMsg && (
                                        <div className={`flex items-center gap-2 text-sm rounded-lg px-3 py-2.5 ${pwMsg.ok ? "bg-green-50 text-green-700 border border-green-100" : "bg-red-50 text-red-700 border border-red-100"}`}>
                                            {pwMsg.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />} {pwMsg.text}
                                        </div>
                                    )}
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-medium text-slate-700">Current password</label>
                                        <input type="password" autoComplete="current-password" className={field} value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-medium text-slate-700">New password</label>
                                        <input type="password" autoComplete="new-password" className={field} placeholder="At least 8 characters" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
                                    </div>
                                    <Button type="submit" variant="outline" className="w-full font-semibold" disabled={savingPw}>
                                        {savingPw ? "Updating…" : "Change password"}
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Order history */}
                    <div className="lg:col-span-3">
                        <Card className="border-0 shadow-sm ring-1 ring-slate-200/60">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <Package className="w-5 h-5 text-primary-600" /> Order history
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {orders === null ? (
                                    <div className="py-12 flex justify-center">
                                        <div className="w-7 h-7 border-2 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
                                    </div>
                                ) : orders.length === 0 ? (
                                    <div className="text-center py-12">
                                        <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                                        <p className="text-slate-500 mb-1">
                                            {ordersError ? "Couldn't load your orders right now." : "No orders yet."}
                                        </p>
                                        <p className="text-sm text-slate-400 mb-5">Orders you place while signed in will appear here.</p>
                                        <Link to="/market">
                                            <Button className="font-semibold">Start shopping</Button>
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {orders.map((o) => (
                                            <div key={o.id} className="border border-slate-200 rounded-xl p-4 hover:border-primary-200 transition-colors">
                                                <div className="flex items-start justify-between gap-3 mb-2">
                                                    <div>
                                                        <p className="font-mono font-semibold text-slate-800">{o.reference}</p>
                                                        <p className="text-xs text-slate-400">{formatDate(o.createdAt)}</p>
                                                    </div>
                                                    <span className={`text-[11px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-full ${STATUS_STYLES[o.status]}`}>
                                                        {o.status}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-slate-600">
                                                    {o.items.map((it) => `${it.name} ×${it.quantity}`).join(", ")}
                                                </p>
                                                <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
                                                    <Link to={`/track?ref=${encodeURIComponent(o.reference)}`} className="text-sm font-semibold text-primary-600 hover:text-primary-500">
                                                        Track order →
                                                    </Link>
                                                    <span className="font-bold text-slate-800">{formatRs(o.total)}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
