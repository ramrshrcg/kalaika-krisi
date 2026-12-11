import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import AccountPage from "./pages/AccountPage";
import CartPage from "./pages/CartPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import MarketPage from "./pages/MarketPage";
import SubscriptionsPage from "./pages/SubscriptionsPage";
import ContactPage from "./pages/ContactPage";
import FaqPage from "./pages/FaqPage";
import TrackOrderPage from "./pages/TrackOrderPage";
import InventoryPage from "./pages/InventoryPage";
import OrdersPage from "./pages/OrdersPage";
import InquiriesPage from "./pages/InquiriesPage";
import DashboardPage from "./pages/DashboardPage";
import SettingsPage from "./pages/SettingsPage";
import AboutPage from "./pages/AboutPage";
import PrivacyPage from "./pages/PrivacyPage";
import TermsPage from "./pages/TermsPage";
import NotFoundPage from "./pages/NotFoundPage";

import { ToastProvider } from "@/hooks/useToast";
import { CartProvider } from "@/hooks/useCart";
import { AuthProvider } from "@/hooks/useAuth";
import { MainLayout } from "@/layouts/MainLayout";
import { RequireStaff } from "@/components/RequireStaff";
import { RequireCustomer } from "@/components/RequireCustomer";

function App() {
    return (
        <Router>
            <ToastProvider>
                <AuthProvider>
                    <CartProvider>
                        <MainLayout>
                            <Routes>
                                {/* Public storefront */}
                                <Route path="/" element={<HomePage />} />
                                <Route path="/market" element={<MarketPage />} />
                                <Route path="/product/:id" element={<ProductDetailPage />} />
                                <Route path="/subscriptions" element={<SubscriptionsPage />} />
                                <Route path="/cart" element={<CartPage />} />
                                <Route path="/about" element={<AboutPage />} />
                                <Route path="/contact" element={<ContactPage />} />
                                <Route path="/faq" element={<FaqPage />} />
                                <Route path="/track" element={<TrackOrderPage />} />
                                <Route path="/privacy" element={<PrivacyPage />} />
                                <Route path="/terms" element={<TermsPage />} />

                                {/* Customer accounts */}
                                <Route path="/login" element={<LoginPage />} />
                                <Route path="/register" element={<RegisterPage />} />
                                <Route
                                    path="/account"
                                    element={
                                        <RequireCustomer>
                                            <AccountPage />
                                        </RequireCustomer>
                                    }
                                />

                                {/* Staff */}
                                <Route
                                    path="/dashboard"
                                    element={
                                        <RequireStaff roles={["admin"]}>
                                            <DashboardPage />
                                        </RequireStaff>
                                    }
                                />
                                <Route
                                    path="/inventory"
                                    element={
                                        <RequireStaff roles={["admin", "seller"]}>
                                            <InventoryPage />
                                        </RequireStaff>
                                    }
                                />
                                <Route
                                    path="/orders"
                                    element={
                                        <RequireStaff roles={["admin", "seller"]}>
                                            <OrdersPage />
                                        </RequireStaff>
                                    }
                                />
                                <Route
                                    path="/inquiries"
                                    element={
                                        <RequireStaff roles={["admin", "seller"]}>
                                            <InquiriesPage />
                                        </RequireStaff>
                                    }
                                />
                                <Route
                                    path="/settings"
                                    element={
                                        <RequireStaff roles={["admin", "seller"]}>
                                            <SettingsPage />
                                        </RequireStaff>
                                    }
                                />

                                <Route path="*" element={<NotFoundPage />} />
                            </Routes>
                        </MainLayout>
                    </CartProvider>
                </AuthProvider>
            </ToastProvider>
        </Router>
    );
}

export default App;
