"use client";

import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import {
    Leaf,
    ShoppingCart,
    LogOut,
    Settings,
    LayoutDashboard,
    Package,
    ClipboardList,
    MessageSquare,
    Phone,
    Menu,
    X,
    User,
    MapPin,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { FARM, telLink, mapsDirectionsLink } from "@/config";

const CUSTOMER_LINKS = [
    { to: "/market", label: "Shop" },
    { to: "/subscriptions", label: "Veggie Boxes" },
    { to: "/about", label: "About" },
    { to: "/contact", label: "Contact" },
];

export function MainLayout({ children }: { children: React.ReactNode }) {
    const { role, isAuthenticated, isStaff, user, logout } = useAuth();
    const { cartCount } = useCart();
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);

    // Close the mobile menu whenever the route changes.
    useEffect(() => setMobileOpen(false), [location.pathname]);

    const staffLinks = [
        ...(role === "admin" ? [{ to: "/dashboard", label: "Dashboard", icon: LayoutDashboard }] : []),
        { to: "/orders", label: "Orders", icon: ClipboardList },
        { to: "/inventory", label: "Products", icon: Package },
        { to: "/inquiries", label: "Messages", icon: MessageSquare },
        { to: "/settings", label: "Settings", icon: Settings },
    ];

    const isActive = (to: string) => location.pathname === to;

    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            {/* Top Navbar */}
            <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/70">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
                    <Link to="/" className="flex items-center gap-2 shrink-0">
                        <span className="bg-primary-600 text-white p-1.5 rounded-lg">
                            <Leaf className="h-5 w-5" />
                        </span>
                        <span className="font-extrabold text-xl tracking-tight text-primary-900">
                            Kalika <span className="text-primary-600">Krishi</span>
                        </span>
                    </Link>

                    {/* Desktop nav */}
                    {!isStaff ? (
                        <nav className="hidden md:flex items-center gap-7">
                            {CUSTOMER_LINKS.map((l) => (
                                <Link
                                    key={l.to}
                                    to={l.to}
                                    className={`text-sm font-semibold transition-colors ${
                                        isActive(l.to) ? "text-primary-600" : "text-slate-600 hover:text-primary-600"
                                    }`}
                                >
                                    {l.label}
                                </Link>
                            ))}
                        </nav>
                    ) : (
                        <nav className="hidden md:flex items-center gap-5">
                            {staffLinks.map((l) => (
                                <Link
                                    key={l.to}
                                    to={l.to}
                                    className={`text-sm font-medium flex items-center gap-1.5 transition-colors ${
                                        isActive(l.to) ? "text-primary-600" : "text-slate-600 hover:text-primary-600"
                                    }`}
                                >
                                    <l.icon className="w-4 h-4" /> {l.label}
                                </Link>
                            ))}
                        </nav>
                    )}

                    {/* Right actions */}
                    <div className="flex items-center gap-2 md:gap-3">
                        {!isStaff ? (
                            <>
                                <a href={telLink()} className="hidden lg:flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-primary-600">
                                    <Phone className="w-4 h-4" /> {FARM.phone}
                                </a>
                                <Link to="/cart">
                                    <Button variant="ghost" size="icon" className="relative">
                                        <ShoppingCart className="h-5 w-5" />
                                        {cartCount > 0 && (
                                            <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-accent-500 text-[10px] font-bold text-white flex items-center justify-center border-2 border-white shadow-sm">
                                                {cartCount > 99 ? "99+" : cartCount}
                                            </span>
                                        )}
                                    </Button>
                                </Link>
                                {isAuthenticated ? (
                                    <>
                                        <Link to="/account" className="hidden md:block">
                                            <Button variant="outline" size="sm" className="gap-1.5">
                                                <User className="w-4 h-4" /> Account
                                            </Button>
                                        </Link>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={logout}
                                            title="Log out"
                                            className="hidden md:inline-flex text-slate-500 hover:text-red-600 hover:bg-red-50"
                                        >
                                            <LogOut className="h-4 w-4" />
                                        </Button>
                                    </>
                                ) : (
                                    <Link to="/login" className="hidden md:block">
                                        <Button variant="outline" size="sm">Login</Button>
                                    </Link>
                                )}
                                <button
                                    className="md:hidden p-2 text-slate-700"
                                    onClick={() => setMobileOpen((o) => !o)}
                                    aria-label="Menu"
                                >
                                    {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                                </button>
                            </>
                        ) : (
                            <>
                                <div className="hidden md:flex items-center gap-2 text-sm">
                                    <span className="text-slate-400">Signed in as</span>
                                    <span className="font-semibold text-slate-800">{user?.name}</span>
                                    <span className="text-[10px] font-bold uppercase tracking-wide bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full">
                                        {role}
                                    </span>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={logout}
                                    title="Log Out"
                                    className="text-slate-500 hover:text-red-600 hover:bg-red-50"
                                >
                                    <LogOut className="h-4 w-4" />
                                </Button>
                                <button
                                    className="md:hidden p-2 text-slate-700"
                                    onClick={() => setMobileOpen((o) => !o)}
                                    aria-label="Menu"
                                >
                                    {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {/* Mobile menu */}
                {mobileOpen && (
                    <div className="md:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-1">
                        {(isStaff ? staffLinks : CUSTOMER_LINKS).map((l: any) => (
                            <Link
                                key={l.to}
                                to={l.to}
                                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg font-semibold text-sm ${
                                    isActive(l.to) ? "bg-primary-50 text-primary-700" : "text-slate-700 hover:bg-slate-50"
                                }`}
                            >
                                {l.icon && <l.icon className="w-4 h-4" />} {l.label}
                            </Link>
                        ))}
                        {!isStaff && (
                            isAuthenticated ? (
                                <>
                                    <Link to="/account" className="flex items-center gap-2 px-3 py-2.5 rounded-lg font-semibold text-sm text-slate-700 hover:bg-slate-50">
                                        <User className="w-4 h-4" /> My account
                                    </Link>
                                    <button onClick={logout} className="w-full text-left flex items-center gap-2 px-3 py-2.5 rounded-lg font-semibold text-sm text-red-600 hover:bg-red-50">
                                        <LogOut className="w-4 h-4" /> Log out
                                    </button>
                                </>
                            ) : (
                                <Link to="/login" className="flex items-center gap-2 px-3 py-2.5 rounded-lg font-semibold text-sm text-slate-700 hover:bg-slate-50">
                                    <User className="w-4 h-4" /> Login / Register
                                </Link>
                            )
                        )}
                    </div>
                )}
            </header>

            {/* Main Content */}
            <main className="flex-1">{children}</main>

            {/* Floating WhatsApp chat (customer-facing pages only) */}
            {!isStaff && <WhatsAppButton />}

            {/* Footer */}
            <footer className="border-t border-slate-200 bg-white pt-12 pb-8 mt-auto">
                <div className="container mx-auto px-4 max-w-6xl">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-10">
                        <div className="sm:col-span-2 md:col-span-1">
                            <div className="flex items-center gap-2 mb-3">
                                <span className="bg-primary-600 text-white p-1.5 rounded-lg">
                                    <Leaf className="h-4 w-4" />
                                </span>
                                <span className="font-extrabold text-lg text-primary-900">Kalika Krishi</span>
                            </div>
                            <p className="text-sm text-slate-500 leading-relaxed">
                                Fresh, traceable, organic produce and livestock — farm to your table in Nepal.
                            </p>
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-800 mb-3 text-sm">Shop</h4>
                            <ul className="space-y-2 text-sm text-slate-500">
                                <li><Link to="/market" className="hover:text-primary-600">All Products</Link></li>
                                <li><Link to="/subscriptions" className="hover:text-primary-600">Veggie Boxes</Link></li>
                                <li><Link to="/cart" className="hover:text-primary-600">Your Cart</Link></li>
                                <li><Link to="/track" className="hover:text-primary-600">Track Order</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-800 mb-3 text-sm">Company</h4>
                            <ul className="space-y-2 text-sm text-slate-500">
                                <li><Link to="/about" className="hover:text-primary-600">About Us</Link></li>
                                <li><Link to="/contact" className="hover:text-primary-600">Contact</Link></li>
                                <li><Link to="/faq" className="hover:text-primary-600">FAQ</Link></li>
                                <li><Link to="/privacy" className="hover:text-primary-600">Privacy</Link></li>
                                <li><Link to="/terms" className="hover:text-primary-600">Terms</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-800 mb-3 text-sm">Get in touch</h4>
                            <ul className="space-y-2 text-sm text-slate-500">
                                <li><a href={telLink()} className="hover:text-primary-600">{FARM.phone}</a></li>
                                <li><a href={`mailto:${FARM.email}`} className="hover:text-primary-600">{FARM.email}</a></li>
                                <li>
                                    <a href={mapsDirectionsLink()} target="_blank" rel="noopener noreferrer" className="hover:text-primary-600 inline-flex items-start gap-1.5">
                                        <MapPin className="w-4 h-4 shrink-0 mt-0.5" /> {FARM.address}
                                    </a>
                                </li>
                            </ul>
                        </div>
                    </div>
                    <div className="border-t border-slate-100 pt-6 text-center text-sm text-slate-400">
                        &copy; {new Date().getFullYear()} {FARM.legalName}. All rights reserved.
                    </div>
                </div>
            </footer>
        </div>
    );
}
