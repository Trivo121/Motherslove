import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

/*
 * Gate for everything under /admin.
 *
 * This is a convenience, not a security boundary: the API enforces the admin
 * role on every privileged route. Keeping it here stops a signed-out visitor
 * from loading a dashboard that can only fail, and keeps the admin URLs from
 * looking reachable.
 *
 * It fails closed — if the profile is missing or its role is anything other
 * than "admin", access is refused.
 */
export default function AdminRoute({ children }) {
    const { user, profile, loading } = useAuth();

    useEffect(() => {
        if (!loading && !user) {
            window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: { view: 'login' } }));
        }
    }, [loading, user]);

    if (loading) {
        return (
            <div className="py-24 text-center font-avenir text-sm text-[#737373]">
                Checking access…
            </div>
        );
    }

    if (!user || profile?.role !== 'admin') {
        return <Navigate to="/" replace />;
    }

    return children;
}
