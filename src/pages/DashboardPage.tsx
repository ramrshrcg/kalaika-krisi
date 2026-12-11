import { useEffect, useState } from "react";
import { ShoppingBag, Package, DollarSign, Inbox, Clock } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Link } from "react-router-dom";
import { api, type DashboardStats, type Order } from "@/services/api";
import { useAuth } from "@/hooks/useAuth";
import { formatRs } from "@/config";

const BAR_COLORS = ["#16a34a", "#f59e0b", "#3b82f6", "#8b5cf6", "#ec4899"];

export default function DashboardPage() {
    const { user } = useAuth();
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [recent, setRecent] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([api.stats(), api.listOrders()])
            .then(([s, orders]) => {
                setStats(s);
                setRecent(orders.slice(0, 6));
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    const kpis = [
        { label: "Total Revenue", value: stats ? formatRs(stats.revenue) : "—", icon: DollarSign, cls: "bg-primary-50 text-primary-600" },
        { label: "Total Orders", value: stats?.total ?? "—", icon: ShoppingBag, cls: "bg-blue-50 text-blue-600" },
        { label: "New Orders", value: stats?.newCount ?? "—", icon: Clock, cls: "bg-amber-50 text-amber-600" },
        { label: "Active Products", value: stats?.products ?? "—", icon: Package, cls: "bg-purple-50 text-purple-600" },
    ];

    const fmtDate = (s: string) => new Date(s.replace(" ", "T") + "Z").toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
    const statusCls: Record<string, string> = {
        new: "bg-amber-100 text-amber-700",
        confirmed: "bg-blue-100 text-blue-700",
        delivered: "bg-green-100 text-green-700",
        cancelled: "bg-slate-100 text-slate-500",
    };

    return (
        <div className="bg-slate-50 min-h-screen py-10">
            <div className="container mx-auto px-4 max-w-7xl">
                <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-900 mb-1">
                            Welcome back{user?.name ? `, ${user.name.split(" ")[0]}` : ""} 👋
                        </h1>
                        <p className="text-slate-500">Here's how the farm shop is doing.</p>
                    </div>
                    {stats && stats.inquiries > 0 && (
                        <Link to="/inquiries" className="inline-flex items-center gap-2 bg-white border border-primary-200 text-primary-700 rounded-xl px-4 py-2 text-sm font-semibold shadow-sm hover:bg-primary-50">
                            <Inbox className="w-4 h-4" /> {stats.inquiries} new message{stats.inquiries === 1 ? "" : "s"}
                        </Link>
                    )}
                </div>

                {/* KPI cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {kpis.map((k) => (
                        <div key={k.label} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                            <div className="flex items-center gap-3 mb-4">
                                <div className={`p-2.5 rounded-lg ${k.cls}`}><k.icon className="w-5 h-5" /></div>
                                <span className="font-semibold text-slate-600 text-sm">{k.label}</span>
                            </div>
                            <h3 className="text-3xl font-black text-slate-900">{loading ? "…" : k.value}</h3>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                    {/* Products by category */}
                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                        <h3 className="text-lg font-bold text-slate-800 mb-6">Products by Category</h3>
                        <div className="h-[280px]">
                            {stats && stats.byCategory.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={stats.byCategory} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                                        <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                                        <Tooltip cursor={{ fill: "#f8fafc" }} contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }} />
                                        <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={44}>
                                            {stats.byCategory.map((_, i) => <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />)}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex items-center justify-center text-slate-400 text-sm">No data yet</div>
                            )}
                        </div>
                    </div>

                    {/* Order status summary */}
                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm lg:col-span-2">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-slate-800">Recent Orders</h3>
                            <Link to="/orders" className="text-sm font-semibold text-primary-600 hover:text-primary-700">View all →</Link>
                        </div>
                        {loading ? (
                            <p className="text-slate-400 text-sm py-8 text-center">Loading…</p>
                        ) : recent.length === 0 ? (
                            <p className="text-slate-400 text-sm py-8 text-center">No orders yet.</p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="text-slate-400 border-b border-slate-100">
                                            <th className="pb-3 pr-4 font-medium">Ref</th>
                                            <th className="pb-3 pr-4 font-medium">Customer</th>
                                            <th className="pb-3 pr-4 font-medium">Date</th>
                                            <th className="pb-3 pr-4 font-medium">Total</th>
                                            <th className="pb-3 font-medium">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recent.map((o) => (
                                            <tr key={o.id} className="border-b border-slate-50 hover:bg-slate-50">
                                                <td className="py-3 pr-4 font-semibold text-slate-800">{o.reference}</td>
                                                <td className="py-3 pr-4 text-slate-600">{o.customerName}</td>
                                                <td className="py-3 pr-4 text-slate-400">{fmtDate(o.createdAt)}</td>
                                                <td className="py-3 pr-4 font-medium text-slate-800">{formatRs(o.total)}</td>
                                                <td className="py-3"><span className={`px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${statusCls[o.status]}`}>{o.status}</span></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
