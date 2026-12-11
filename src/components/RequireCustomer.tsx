import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

// Guards the customer account area. Sends guests to login (returning them here
// afterwards) and staff to their own dashboard.
export function RequireCustomer({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, isStaff, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
            </div>
        );
    }

    if (!isAuthenticated) return <Navigate to="/login?next=/account" replace />;
    if (isStaff) return <Navigate to="/" replace />;

    return <>{children}</>;
}
