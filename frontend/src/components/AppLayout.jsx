import { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useNavigate,
  useLocation,
} from "react-router-dom";
import {
  Menu,
  X,
  Home,
  BriefcaseBusiness,
  CalendarDays,
  BookOpenText,
  Bell,
  UserRound,
  Settings,
  MessageSquareWarning,
  LogOut,
  ShieldCheck,
  Search,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const links = [
  { to: "/dashboard", label: "Overview", icon: Home },
  { to: "/jobs", label: "Jobs", icon: BriefcaseBusiness },
  { to: "/opportunities", label: "Opportunities", icon: CalendarDays },
  { to: "/books", label: "Ibani & History", icon: BookOpenText },
  // { to: "/notifications", label: "Notifications", icon: Bell },
  {
    to: "/complaints",
    label: "Workplace complaints",
    icon: MessageSquareWarning,
  },
  { to: "/profile", label: "My profile", icon: UserRound },
  { to: "/settings", label: "Settings", icon: Settings },
];

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const location = useLocation();

  useEffect(() => {
    if (location.pathname !== "/search") {
      setSearchQuery("");
    }
  }, [location.pathname]);

  const { user, logout } = useAuth();
  const isPlatformAdmin =
    ["admin", "superadmin"].includes(user?.role) &&
    user?.email?.trim().toLowerCase() === "fidatemie@gmail.com";
  const navigate = useNavigate();

  const displayName =
    user?.name ||
    user?.fullName ||
    [user?.firstName, user?.surname].filter(Boolean).join(" ") ||
    user?.email ||
    "Member";

  const initials = displayName.charAt(0).toUpperCase();

  function handleLogout() {
    logout();
    setMenuOpen(false);
    navigate("/");
  }

  function handleSearch(event) {
    event.preventDefault();

    const query = searchQuery.trim();
    if (!query) return;

    navigate(`/search?q=${encodeURIComponent(query)}`);
    setMenuOpen(false);
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  function renderNavLinks() {
    return (
      <>
        {links
          .filter(({ to }) => to !== "/jobs" || user?.role !== "job_manager")
          .map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/dashboard"}
              onClick={closeMenu}
              className={({ isActive }) =>
                [
                  "group flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5",
                  "text-sm font-medium transition-colors duration-150",
                  isActive
                    ? "bg-red-50 text-red-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                ].join(" ")
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={19}
                    strokeWidth={isActive ? 2.2 : 1.8}
                    className={
                      isActive
                        ? "shrink-0 text-red-600"
                        : "shrink-0 text-slate-400 group-hover:text-slate-600"
                    }
                  />
                  <span className="min-w-0 flex-1">{label}</span>
                  {isActive && (
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-red-600" />
                  )}
                </>
              )}
            </NavLink>
          ))}

        {isPlatformAdmin && (
          <NavLink
            to="/admin"
            onClick={closeMenu}
            className={({ isActive }) =>
              [
                "group flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5",
                "text-sm font-medium transition-colors duration-150",
                isActive
                  ? "bg-red-50 text-red-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
              ].join(" ")
            }
          >
            {({ isActive }) => (
              <>
                <ShieldCheck
                  size={19}
                  className={
                    isActive
                      ? "shrink-0 text-red-600"
                      : "shrink-0 text-slate-400"
                  }
                />
                <span className="flex-1">Administration</span>
              </>
            )}
          </NavLink>
        )}

        {user?.role === "job_manager" &&
          user?.jobOfficePosition === "chairman" && (
            <NavLink
              to="/job-office/managers"
              onClick={closeMenu}
              className={({ isActive }) =>
                [
                  "group flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5",
                  "text-sm font-medium transition-colors duration-150",
                  isActive
                    ? "bg-red-50 text-red-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                ].join(" ")
              }
            >
              <ShieldCheck size={19} className="shrink-0 text-slate-400" />
              <span className="flex-1">Job Office Managers</span>
            </NavLink>
          )}
      </>
    );
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-slate-50 text-slate-900">
      {/* Application header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="flex h-16 items-center gap-4 px-3 sm:gap-3 sm:px-6 lg:h-[72px] lg:px-8">
          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={menuOpen}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-red-500 lg:hidden"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          {/* Brand */}
          <NavLink
            to="/dashboard"
            onClick={closeMenu}
            className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-2.5"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-600 sm:h-10 sm:w-10">
              <ShieldCheck size={21} strokeWidth={2} />
            </span>

            <span className="min-w-0">
              <span className="block whitespace-nowrap text-sm font-extrabold tracking-tight text-slate-900 sm:text-lg">
                Bonny <span className="text-red-600">Verify</span>
              </span>
              <span className="hidden text-[11px] text-slate-500 sm:block">
                Community. Opportunity. Heritage.
              </span>
            </span>
          </NavLink>

          {/* Desktop search */}
          <form
            onSubmit={handleSearch}
            role="search"
            className="ml-auto hidden w-full max-w-md items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 transition focus-within:border-red-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-red-100 md:flex"
          >
            <Search size={18} className="shrink-0 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              aria-label="Search Bonny Verify"
              placeholder="Search jobs, opportunities, books..."
              className="h-11 min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
            />
            <button
              type="submit"
              aria-label="Submit search"
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-white hover:text-red-600"
            >
              <ArrowRight size={17} />
            </button>
          </form>

          {/* User actions */}
          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2 md:ml-4">
            {/* <NavLink
              to="/notifications"
              aria-label="Notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-red-600"
            >
              <Bell size={20} />
            </NavLink> */}

            <Link
              to="/profile"
              className="flex min-w-0 items-center gap-2 rounded-xl p-1.5 transition hover:bg-slate-50"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-red-100 bg-red-50 text-sm font-bold text-red-700">
                {user?.profilePictureUrl ? (
                  <img
                    src={user.profilePictureUrl}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials
                )}
              </span>

              <span className="hidden max-w-36 truncate text-sm font-semibold text-slate-700 xl:block">
                {displayName}
              </span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-500 transition hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              <LogOut size={19} />
            </button>
          </div>
        </div>

        {/* Mobile search */}
        <form
          onSubmit={handleSearch}
          role="search"
          className="mx-3 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 md:hidden"
        >
          <Search size={17} className="shrink-0 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            aria-label="Search Bonny Verify"
            placeholder="Search jobs, opportunities, books..."
            className="h-9 min-w-0 flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-slate-400"
          />
          <button
            type="submit"
            aria-label="Submit search"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-red-50 hover:text-red-600"
          >
            <ArrowRight size={18} />
          </button>
        </form>
        <div className="h-2 md:hidden" />
      </header>

      <div className="mx-auto flex min-h-[calc(100vh-64px)] max-w-[1600px]">
        {/* Desktop sidebar */}
        <aside className="sticky top-[72px] hidden h-[calc(100vh-72px)] w-[260px] shrink-0 flex-col border-r border-slate-200 bg-white px-4 py-6 lg:flex">
          <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Your space
          </p>

          <nav className="space-y-1">{renderNavLinks()}</nav>

          <div className="mt-auto pt-8">
            <div className="rounded-2xl border border-red-100 bg-gradient-to-br from-red-50 to-white p-4">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-red-600 shadow-sm">
                <ShieldCheck size={21} />
              </div>

              <h2 className="text-sm font-bold text-slate-900">
                Bonny, verified.
              </h2>

              <p className="mt-1.5 text-xs leading-5 text-slate-600">
                Connect to opportunities and preserve our heritage.
              </p>
            </div>

            <p className="mt-5 px-1 text-xs text-slate-400">
              Bonny Island · Rivers State
            </p>
          </div>
        </aside>

        {/* Mobile navigation backdrop */}
        {menuOpen && (
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={closeMenu}
            className="fixed inset-0 top-[114px] z-40 bg-slate-950/40 lg:hidden"
          />
        )}

        {/* Mobile slide-out navigation */}
        <aside
          aria-label="Main navigation"
          className={[
            "fixed bottom-0 left-0 top-[114px] z-50 flex w-[min(84vw,300px)] flex-col",
            "border-r border-slate-200 bg-white pl-4 pr-5 py-5 shadow-xl",
            "transition-transform duration-200 ease-out lg:hidden",
            menuOpen ? "translate-x-0" : "-translate-x-full",
          ].join(" ")}
          aria-hidden={!menuOpen}
        >
          <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Your space
          </p>

          <nav className="space-y-1 pr-1">{renderNavLinks()}</nav>

          <div className="mt-auto rounded-2xl border border-red-100 bg-red-50/70 p-4">
            <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-white text-red-600">
              <ShieldCheck size={20} />
            </div>
            <h2 className="text-sm font-bold text-slate-900">
              Bonny, verified.
            </h2>
            <p className="mt-1 text-xs leading-5 text-slate-600">
              Connect to opportunities and preserve our heritage.
            </p>
            <p className="mt-3 text-[11px] text-slate-500">
              Bonny Island · Rivers State
            </p>
          </div>
        </aside>

        {/* Page content */}
        <main className="min-w-0 flex-1 overflow-x-clip">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
