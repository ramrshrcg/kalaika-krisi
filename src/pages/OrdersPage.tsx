import { useEffect, useState } from "react";
import { Search, Truck, CheckCircle, Clock, Phone, MessageCircle, XCircle, Package, Download } from "lucide-react";
import { api, type Order } from "@/services/api";
import { useToast } from "@/hooks/useToast";
import { Button } from "@/components/ui/button";
import { formatRs } from "@/config";

function toCsv(orders: Order[]): string {
    const headers = ["Reference", "Date", "Customer", "Phone", "Address", "Items", "Total", "Channel", "Status", "Note"];
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const rows = orders.map((o) =>
        [
            o.reference,
            o.createdAt,
            o.customerName,
            o.phone,
            o.address,
            o.items.map((it) => `${it.name} x${it.quantity}`).join("; "),
            o.total,
            o.channel,
            o.status,
            o.note,
        ].map(esc).join(",")
    );
    return [headers.map(esc).join(","), ...rows].join("\n");
}

const TABS = ["All", "new", "confirmed", "delivered", "cancelled"] as const;
const TAB_LABEL: Record<string, string> = {
    All: "All",
    new: "New",
    confirmed: "Confirmed",
    delivered: "Delivered",
    cancelled: "Cancelled",
};

const STATUS_STYLE: Record<string, { cls: string; icon: any }> = {
    new: { cls: "text-amber-600", icon: Clock },
    confirmed: { cls: "text-blue-600", icon: Truck },
    delivered: { cls: "text-green-600", icon: CheckCircle },
    cancelled: { cls: "text-slate-400", icon: XCircle },
};

export default function OrdersPage() {
    const { addToast } = useToast();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [activeTab, setActiveTab] = useState<string>("All");

    const load = () => {
        setLoading(true);
        api.listOrders()
            .then(setOrders)
            .catch((e) => addToast(e?.message || "Could not load orders."))
            .finally(() => setLoading(false));
    };
    useEffect(load, []);

    const setStatus = async (order: Order, status: string) => {
        const prev = orders;
        setOrders((os) => os.map((o) => (o.id === order.id ? { ...o, status: status as Order["status"] } : o)));
        try {
            await api.updateOrderStatus(order.id, status);
        } catch (e: any) {
            addToast(e?.message || "Could not update status.");
            setOrders(prev);
        }
    };

    const filtered = orders.filter((o) => {
        const matchesSearch =
            o.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
            o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            o.phone.includes(searchTerm);
        const matchesTab = activeTab === "All" || o.status === activeTab;
        return matchesSearch && matchesTab;
    });

    const fmtDate = (s: string) => new Date(s.replace(" ", "T") + "Z").toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

    const exportCsv = () => {
        if (filtered.length === 0) {
            addToast("No orders to export.");
            return;
        }
        const blob = new Blob([toCsv(filtered)], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `kalika-krishi-orders-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="bg-slate-50 min-h-screen py-10">
            <div className="container mx-auto px-4 max-w-5xl">
                <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Orders</h1>
                        <p className="text-slate-500">Incoming order requests from the website. Update each as you fulfil it.</p>
                    </div>
                    <Button variant="outline" onClick={exportCsv} className="gap-2 shrink-0">
                        <Download className="w-4 h-4" /> Export CSV
                    </Button>
                </div>

                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div className="flex gap-2 overflow-x-auto w-full md:w-auto hide-scrollbar pb-2 md:pb-0">
                            {TABS.map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${
                                        activeTab === tab ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                    }`}
                                >
                                    {TAB_LABEL[tab]}
                                </button>
                            ))}
                        </div>
                        <div className="relative w-full md:w-auto">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search ref, name or phone…"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-primary-500"
                            />
                        </div>
                    </div>

                    <div className="divide-y divide-slate-100">
                        {loading ? (
                            <div className="p-12 text-center text-slate-400">Loading orders…</div>
                        ) : filtered.length === 0 ? (
                            <div className="p-16 text-center">
                                <Package className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                                <p className="text-slate-500">No orders here yet.</p>
                            </div>
                        ) : (
                            filtered.map((order) => {
                                const S = STATUS_STYLE[order.status] || STATUS_STYLE.new;
                                return (
                                    <div key={order.id} className="p-6">
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                                            <div className="flex items-center gap-4">
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <p className="font-bold text-slate-900">{order.reference}</p>
                                                        {order.channel === "whatsapp" && <MessageCircle className="w-4 h-4 text-[#25D366]" />}
                                                        {order.channel === "phone" && <Phone className="w-4 h-4 text-slate-400" />}
                                                    </div>
                                                    <p className="text-sm text-slate-500">{fmtDate(order.createdAt)}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className="flex items-center gap-1.5">
                                                    <S.icon className={`w-4 h-4 ${S.cls}`} />
                                                    <span className={`text-sm font-semibold capitalize ${S.cls}`}>{order.status}</span>
                                                </div>
                                                <p className="font-bold text-lg text-slate-900">{formatRs(order.total)}</p>
                                            </div>
                                        </div>

                                        <div className="grid md:grid-cols-3 gap-4 bg-slate-50 rounded-xl p-4">
                                            <div className="text-sm">
                                                <p className="font-semibold text-slate-800">{order.customerName}</p>
                                                <a href={`tel:${order.phone}`} className="text-primary-600 hover:underline">{order.phone}</a>
                                                {order.address && <p className="text-slate-500 mt-1">{order.address}</p>}
                                                {order.note && <p className="text-slate-400 italic mt-1">“{order.note}”</p>}
                                            </div>
                                            <div className="md:col-span-2 text-sm">
                                                <ul className="space-y-0.5">
                                                    {order.items.map((it, idx) => (
                                                        <li key={idx} className="flex justify-between text-slate-600">
                                                            <span>{it.name} <span className="text-slate-400">× {it.quantity}</span></span>
                                                            <span className="text-slate-500">{formatRs(it.price)} {it.unit}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-2 mt-4">
                                            {(["new", "confirmed", "delivered", "cancelled"] as const).map((s) => (
                                                <button
                                                    key={s}
                                                    onClick={() => setStatus(order, s)}
                                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                                                        order.status === s
                                                            ? "bg-primary-600 text-white"
                                                            : "bg-white border border-slate-200 text-slate-600 hover:border-primary-300 hover:text-primary-700"
                                                    }`}
                                                >
                                                    {s}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
