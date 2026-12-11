import { lazy, Suspense } from "react";
import { Route, Routes, useLocation, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Navbar from "./Components/Navbar";
import Footer from "./Components/Footer";
import Login from "./Components/Login";
import Loader from "./Components/Loader";
import ProtectedRoute from "./Pages/Auth/ProtectedRoute";
import { useAppContext } from "./context/AppContext";

const Home = lazy(() => import("./Pages/Home"));
const About = lazy(() => import("./Pages/About"));
const HelpSupport = lazy(() => import("./Pages/HelpSupport"));
const Tractors = lazy(() => import("./Pages/tractors"));
const TractorDetails = lazy(() => import("./Pages/tractorDetails"));
const MyBooking = lazy(() => import("./Pages/MyBooking"));
const CompareEquipment = lazy(() => import("./Pages/CompareEquipment"));

const LoginPage = lazy(() => import("./Pages/Auth/LoginPage"));
const SignupPage = lazy(() => import("./Pages/Auth/SignupPage"));
const ForgotPasswordPage = lazy(() => import("./Pages/Auth/ForgotPasswordPage"));
const AdminLoginPage = lazy(() => import("./Pages/Auth/AdminLoginPage"));

const FarmerDashboard = lazy(() => import("./Pages/Farmer/Dashboard"));
const AdminDashboard = lazy(() => import("./Pages/Admin/Dashboard"));

const OwnerLayout = lazy(() => import("./Pages/Owner/Layout"));
const OwnerDashboard = lazy(() => import("./Pages/Owner/Dashboard"));
const AddTractor = lazy(() => import("./Pages/Owner/AddTractor"));
const ManageTractors = lazy(() => import("./Pages/Owner/ManageTractors"));
const ManageBooking = lazy(() => import("./Pages/Owner/ManageBooking"));
const OwnerEarnings = lazy(() => import("./Pages/Owner/Earnings"));
const OwnerProfile = lazy(() => import("./Pages/Owner/Profile"));
const OwnerNotifications = lazy(() => import("./Pages/Owner/Notifications"));
const OwnerAvailability = lazy(() => import("./Pages/Owner/Availability"));
const OwnerMaintenance = lazy(() => import("./Pages/Owner/Maintenance"));
const OwnerVerification = lazy(() => import("./Pages/Owner/Verification"));

const SuperAdminLayout = lazy(() => import("./Pages/SuperAdmin/Layout"));
const SuperAdminDashboard = lazy(() => import("./Pages/SuperAdmin/Dashboard"));
const UsersPage = lazy(() =>
  import("./Pages/SuperAdmin/SuperAdminPages").then((m) => ({ default: m.UsersPage }))
);
const OwnersPage = lazy(() =>
  import("./Pages/SuperAdmin/SuperAdminPages").then((m) => ({ default: m.OwnersPage }))
);
const TractorsPage = lazy(() =>
  import("./Pages/SuperAdmin/SuperAdminPages").then((m) => ({ default: m.TractorsPage }))
);
const BookingsPage = lazy(() =>
  import("./Pages/SuperAdmin/SuperAdminPages").then((m) => ({ default: m.BookingsPage }))
);
const AnalyticsPage = lazy(() =>
  import("./Pages/SuperAdmin/SuperAdminPages").then((m) => ({ default: m.AnalyticsPage }))
);
const ComplaintsPage = lazy(() =>
  import("./Pages/SuperAdmin/SuperAdminPages").then((m) => ({ default: m.ComplaintsPage }))
);
const ActivityLogsPage = lazy(() =>
  import("./Pages/SuperAdmin/SuperAdminPages").then((m) => ({ default: m.ActivityLogsPage }))
);
const SettingsPage = lazy(() =>
  import("./Pages/SuperAdmin/SuperAdminPages").then((m) => ({ default: m.SettingsPage }))
);
const ProfilePage = lazy(() =>
  import("./Pages/SuperAdmin/SuperAdminPages").then((m) => ({ default: m.ProfilePage }))
);

const App = () => {
  const { showLogin } = useAppContext();
  const location = useLocation();
  const isOwnerPath = location.pathname.startsWith("/owner");
  const isAdminPath = location.pathname.startsWith("/admin");
  const isSuperAdminPath = location.pathname.startsWith("/superadmin");
  const isFarmerPath = location.pathname.startsWith("/farmer");
  const isCustomerPath = location.pathname.startsWith("/customer");
  const isAuthPath = ["/login", "/signup", "/forgot-password", "/admin/login"].includes(location.pathname);

  const hidePublicNav =
    isOwnerPath || isAdminPath || isSuperAdminPath || isFarmerPath || isCustomerPath || isAuthPath;
  const hidePublicFooter = hidePublicNav;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F2] text-[#26332B]">
      <Toaster position="top-center" />
      {showLogin && <Login />}

      {!hidePublicNav && <Navbar />}

      <div className="flex-1">
        <Suspense fallback={<Loader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/help" element={<HelpSupport />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />

            {/* Farmer Dashboard */}
            <Route
              path="/farmer/dashboard"
              element={
                <ProtectedRoute allowedRoles={["farmer"]}>
                  <FarmerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer"
              element={
                <ProtectedRoute allowedRoles={["farmer"]}>
                  <Navigate to="/farmer/dashboard" replace />
                </ProtectedRoute>
              }
            />

            {/* Admin Dashboard */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            {/* SuperAdmin Workspace */}
            <Route
              path="/superadmin"
              element={
                <ProtectedRoute allowedRoles={["superadmin"]}>
                  <SuperAdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/superadmin/dashboard" replace />} />
              <Route path="dashboard" element={<SuperAdminDashboard />} />
              <Route path="users" element={<UsersPage />} />
              <Route path="owners" element={<OwnersPage />} />
              <Route path="tractors" element={<TractorsPage />} />
              <Route path="bookings" element={<BookingsPage />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="complaints" element={<ComplaintsPage />} />
              <Route path="activity-logs" element={<ActivityLogsPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            {/* Public Browsing & Booking */}
            <Route path="/tractor-details/:id" element={<TractorDetails />} />
            <Route path="/tractor" element={<Tractors />} />
            <Route path="/explore-tractor" element={<Tractors />} />
            <Route path="/compare" element={<CompareEquipment />} />
            <Route
              path="/mybooking"
              element={
                <ProtectedRoute allowedRoles={["farmer"]}>
                  <MyBooking />
                </ProtectedRoute>
              }
            />

            {/* Owner Workspace */}
            <Route
              path="/owner"
              element={
                <ProtectedRoute allowedRoles={["owner"]}>
                  <OwnerLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<OwnerDashboard />} />
              <Route path="dashboard" element={<OwnerDashboard />} />
              <Route path="add-tractor" element={<AddTractor />} />
              <Route path="add-equipment" element={<AddTractor />} />
              <Route path="manage-tractor" element={<ManageTractors />} />
              <Route path="manage-booking" element={<ManageBooking />} />
              <Route path="earnings" element={<OwnerEarnings />} />
              <Route path="profile" element={<OwnerProfile />} />
              <Route path="notifications" element={<OwnerNotifications />} />
              <Route path="availability" element={<OwnerAvailability />} />
              <Route path="maintenance" element={<OwnerMaintenance />} />
              <Route path="verification" element={<OwnerVerification />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </div>

      {!hidePublicFooter && <Footer />}
    </div>
  );
};

export default App;
