import { Navigate } from "react-router-dom";
import { useAppContext, normalizeRole } from "../../context/AppContext";

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, token, authLoading } = useAppContext();
  const role = normalizeRole(user?.role);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F7F2]" role="status" aria-label="Loading account">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-[#E8F1E5] border-t-[#245B36]" />
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const normalizedAllowed = allowedRoles.map(normalizeRole);

  // SuperAdmin is permitted to inspect Admin routes too if allowedRoles includes 'admin',
  // while 'admin' is NOT permitted on 'superadmin'-only routes.
  const isPermitted =
    normalizedAllowed.length === 0 ||
    normalizedAllowed.includes(role) ||
    (role === "superadmin" && normalizedAllowed.includes("admin"));

  if (!isPermitted) {
    if (role === "superadmin") return <Navigate to="/superadmin/dashboard" replace />;
    if (role === "admin") return <Navigate to="/admin/dashboard" replace />;
    if (role === "owner") return <Navigate to="/owner/dashboard" replace />;
    return <Navigate to="/farmer/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;
