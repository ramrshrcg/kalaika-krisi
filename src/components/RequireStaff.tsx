import { Navigate } from "react-router-dom";
import { useAuth, type UserRole } from "@/hooks/useAuth";

// Guards staff-only pages. Redirects to the login page when not authenticated,
// or home when the logged-in role is not allowed for this route.
export function RequireStaff({
    children,
    roles,
}: {
    children: React.ReactNode;
    roles?: UserRole[];
}) {
    const { isAuthenticated, role, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
            </div>
        );
    }

    if (!isAuthenticated) return <Navigate to="/login" replace />;
    if (roles && role && !roles.includes(role)) return <Navigate to="/" replace />;

    return <>{children}</>;
}
