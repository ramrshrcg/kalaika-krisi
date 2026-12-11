import { useState } from "react";
import { User, Shield, Save, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/services/api";
import { useToast } from "@/hooks/useToast";

export default function SettingsPage() {
    const { user, role } = useAuth();
    const { addToast } = useToast();
    const [activeTab, setActiveTab] = useState("Profile");
    const [current, setCurrent] = useState("");
    const [next, setNext] = useState("");
    const [confirm, setConfirm] = useState("");
    const [saving, setSaving] = useState(false);

    const TABS = [
        { id: "Profile", icon: User },
        { id: "Security", icon: Shield },
    ];

    const field =
        "w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors";

    const changePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (next.length < 8) return addToast("New password must be at least 8 characters.");
        if (next !== confirm) return addToast("New passwords do not match.");
        setSaving(true);
        try {
            await api.changePassword(current, next);
            addToast("✅ Password updated.");
            setCurrent(""); setNext(""); setConfirm("");
        } catch (err: any) {
            addToast(err?.message || "Could not update password.");
        } finally {
            setSaving(false);
        }
    };

    const initials = (user?.name || "?")
        .split(" ")
        .map((p) => p[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();

    return (
        <div className="bg-slate-50 min-h-screen py-10">
            <div className="container mx-auto px-4 max-w-5xl">
                <div className="mb-8">
                    <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Account Settings</h1>
                    <p className="text-slate-500">Manage your staff account.</p>
                </div>

                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col md:flex-row min-h-[500px]">
                    <div className="w-full md:w-60 bg-slate-50 border-b md:border-b-0 md:border-r border-slate-200 p-6 shrink-0">
                        <nav className="flex md:flex-col gap-2">
                            {TABS.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl font-semibold text-sm transition-all text-left ${
                                        activeTab === tab.id ? "bg-primary-600 text-white shadow-md shadow-primary-900/10" : "text-slate-600 hover:bg-slate-200/50"
                                    }`}
                                >
                                    <tab.icon className={`w-5 h-5 ${activeTab === tab.id ? "text-primary-100" : "text-slate-400"}`} />
                                    {tab.id}
                                </button>
                            ))}
                        </nav>
                    </div>

                    <div className="flex-1 p-6 md:p-10">
                        {activeTab === "Profile" && (
                            <div className="max-w-2xl">
                                <h2 className="text-2xl font-bold text-slate-900 mb-6">Profile</h2>
                                <div className="flex items-center gap-6 mb-10">
                                    <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 text-3xl font-bold border-4 border-white shadow-lg">
                                        {initials}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-900 text-xl">{user?.name}</h3>
                                        <span className="inline-block mt-1 text-xs font-bold uppercase tracking-wide bg-primary-100 text-primary-700 px-2.5 py-1 rounded-full capitalize">{role}</span>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-medium text-slate-700">Name</label>
                                        <input className={`${field} opacity-70`} value={user?.name || ""} readOnly />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-medium text-slate-700">Email</label>
                                        <input className={`${field} opacity-70`} value={user?.email || ""} readOnly />
                                    </div>
                                    <p className="text-xs text-slate-400 pt-2">To change your name or email, ask an administrator to update your account.</p>
                                </div>
                            </div>
                        )}

                        {activeTab === "Security" && (
                            <div className="max-w-xl">
                                <h2 className="text-2xl font-bold text-slate-900 mb-6">Change password</h2>
                                <form className="space-y-5" onSubmit={changePassword}>
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-medium text-slate-700">Current password</label>
                                        <input type="password" className={field} value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-medium text-slate-700">New password</label>
                                        <input type="password" className={field} value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" placeholder="At least 8 characters" />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-medium text-slate-700">Confirm new password</label>
                                        <input type="password" className={field} value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
                                    </div>
                                    <Button type="submit" className="gap-2" disabled={saving}>
                                        {saving ? <>Saving…</> : <><Save className="w-4 h-4" /> Update Password</>}
                                    </Button>
                                </form>
                                <div className="mt-8 flex items-start gap-2 text-sm text-slate-500 bg-slate-50 border rounded-xl p-4">
                                    <CheckCircle2 className="w-5 h-5 text-primary-500 shrink-0" />
                                    <p>Passwords are stored securely (hashed) on the server and never shown to anyone.</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
