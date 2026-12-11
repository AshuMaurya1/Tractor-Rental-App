import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import {
  Tractor,
  Menu,
  X,
  Globe,
  LogOut,
  LayoutDashboard,
  User as UserIcon,
} from "lucide-react";

const Navbar = () => {
  const { user, logout, isOwner, language, setLanguage, t } = useAppContext();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const role = String(user?.role || "").toLowerCase();
  const effectiveIsOwner = Boolean(isOwner || role === "owner");
  const isSuperAdmin = role === "superadmin";
  const isAdmin = role === "admin";

  const dashboardPath = isSuperAdmin
    ? "/superadmin/dashboard"
    : isAdmin
    ? "/admin/dashboard"
    : effectiveIsOwner
    ? "/owner/dashboard"
    : "/farmer/dashboard";

  const dashboardLabel = isSuperAdmin
    ? t("superAdminDashboard")
    : isAdmin
    ? t("adminDashboard")
    : effectiveIsOwner
    ? t("ownerDashboard")
    : t("farmerDashboard");

  const navLinks = [
    { to: "/", label: t("home"), match: (path) => path === "/" },
    {
      to: "/tractor",
      label: t("exploreEquipment"),
      match: (path) => path.startsWith("/tractor") || path.startsWith("/explore-tractor"),
    },
    {
      to: "/#how-it-works",
      label: t("howItWorks"),
      isHash: true,
      match: () => location.hash === "#how-it-works",
    },
    { to: "/about", label: t("aboutUs"), match: (path) => path === "/about" },
    { to: "/help", label: t("helpSupport"), match: (path) => path === "/help" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#DCE2DC] bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Logo + Mobile Toggle */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DCE2DC] bg-white text-[#26332B] transition hover:bg-[#F8F7F2] lg:hidden"
            aria-label="Toggle Navigation"
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#245B36] text-white">
              <Tractor className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold leading-none tracking-tight text-[#26332B]">
                KrishiRent
              </span>
              <span className="mt-1 text-[11px] font-medium text-[#245B36]">
                {language === "hi" ? "कृषि उपकरण किराया मंच" : "Farm Equipment Rentals"}
              </span>
            </div>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 text-sm font-medium text-[#26332B] lg:flex">
          {navLinks.map((item) => {
            const active = item.match(location.pathname);
            const classes = `rounded-md px-3 py-2 transition whitespace-nowrap ${
              active
                ? "bg-[#E8F1E5] text-[#245B36] font-semibold"
                : "text-[#26332B]/80 hover:bg-[#F8F7F2] hover:text-[#245B36]"
            }`;

            if (item.isHash) {
              return (
                <a key={item.to} href={item.to} className={classes}>
                  {item.label}
                </a>
              );
            }

            return (
              <Link key={item.to} to={item.to} className={classes}>
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: Language Selector & Auth / Dashboard */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Language Selector */}
          <div
            className="inline-flex items-center rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] p-0.5 text-xs font-semibold"
            role="group"
            aria-label="Language selector"
          >
            <Globe className="mx-1.5 h-3.5 w-3.5 text-[#245B36] hidden sm:block" />
            <button
              type="button"
              onClick={() => setLanguage("en")}
              className={`rounded-md px-2 py-1 transition ${
                language === "en" ? "bg-white text-[#245B36] shadow-xs" : "text-[#26332B]/70 hover:text-[#26332B]"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage("hi")}
              className={`rounded-md px-2 py-1 transition ${
                language === "hi" ? "bg-white text-[#245B36] shadow-xs" : "text-[#26332B]/70 hover:text-[#26332B]"
              }`}
            >
              हिन्दी
            </button>
          </div>

          {!user ? (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-lg border border-[#DCE2DC] bg-white px-3.5 py-2 text-xs font-semibold text-[#26332B] transition hover:border-[#245B36] hover:text-[#245B36]"
              >
                {t("login")}
              </Link>
              <Link
                to="/signup"
                className="rounded-lg bg-[#245B36] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#1B4629]"
              >
                {t("register")}
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#245B36] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#1B4629]"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{dashboardLabel}</span>
              </Link>

              <Link
                to={dashboardPath}
                className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-2.5 py-1.5 text-xs font-medium text-[#26332B] hover:border-[#245B36]"
                title={user.name}
              >
                <UserIcon className="h-3.5 w-3.5 text-[#245B36]" />
                <span className="max-w-24 truncate">{user.name?.split(" ")[0] || "Account"}</span>
              </Link>

              <button
                type="button"
                onClick={logout}
                title={t("logout")}
                aria-label={t("logout")}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE2DC] bg-white text-[#26332B] transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {open && (
        <div className="border-t border-[#DCE2DC] bg-white px-4 py-4 lg:hidden space-y-3">
          <div className="flex flex-col space-y-1">
            {navLinks.map((item) => {
              const active = item.match(location.pathname);
              const classes = `rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active ? "bg-[#E8F1E5] text-[#245B36] font-semibold" : "text-[#26332B] hover:bg-[#F8F7F2]"
              }`;
              if (item.isHash) {
                return (
                  <a key={item.to} href={item.to} onClick={() => setOpen(false)} className={classes}>
                    {item.label}
                  </a>
                );
              }
              return (
                <Link key={item.to} to={item.to} onClick={() => setOpen(false)} className={classes}>
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="border-t border-[#DCE2DC] pt-3 flex flex-col gap-2">
            {!user ? (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-[#DCE2DC] py-2.5 text-center text-sm font-semibold text-[#26332B]"
                >
                  {t("login")}
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setOpen(false)}
                  className="rounded-lg bg-[#245B36] py-2.5 text-center text-sm font-semibold text-white"
                >
                  {t("register")}
                </Link>
              </div>
            ) : (
              <>
                <Link
                  to={dashboardPath}
                  onClick={() => setOpen(false)}
                  className="w-full rounded-lg bg-[#245B36] py-2.5 text-center text-sm font-semibold text-white"
                >
                  {dashboardLabel}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    logout();
                  }}
                  className="w-full rounded-lg border border-rose-200 bg-rose-50 py-2 text-center text-sm font-semibold text-rose-700"
                >
                  {t("logout")}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
