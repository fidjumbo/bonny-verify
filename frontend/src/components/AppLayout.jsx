import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Menu, X, Home, BriefcaseBusiness, CalendarDays, BookOpenText, Bell,
  UserRound, Settings, MessageSquareWarning, LogOut, ShieldCheck, Search
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const links = [
  { to: "/dashboard", label: "Overview", icon: Home },
  { to: "/jobs", label: "Jobs", icon: BriefcaseBusiness },
  { to: "/opportunities", label: "Opportunities", icon: CalendarDays },
  { to: "/books", label: "Ibani & History", icon: BookOpenText },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/complaints", label: "Workplace complaints", icon: MessageSquareWarning },
  { to: "/profile", label: "My profile", icon: UserRound },
  { to: "/settings", label: "Settings", icon: Settings }
];

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="icon-button mobile-menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        <NavLink to="/dashboard" className="brand">
          <span className="brand-mark"><ShieldCheck size={22} /></span>
          <span>Bonny <b>Verify</b><small>Community. Opportunity. Heritage.</small></span>
        </NavLink>
        <form className="top-search" onSubmit={(event) => { event.preventDefault(); navigate(`/search?q=${encodeURIComponent(new FormData(event.currentTarget).get("q"))}`); }}>
          <Search size={17} />
          <input name="q" aria-label="Search Bonny Verify" placeholder="Search jobs, opportunities, books..." />
        </form>
        <div className="topbar-user">
          <span className="avatar">{(user?.name || user?.fullName || user?.email || "U").slice(0, 1).toUpperCase()}</span>
          <span className="topbar-user-name">{user?.name || user?.fullName || user?.email || "Member"}</span>
          <button className="icon-button" onClick={handleLogout} title="Sign out" aria-label="Sign out"><LogOut size={18} /></button>
        </div>
      </header>
      <div className="app-body">
        <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
          <div className="sidebar-label">YOUR SPACE</div>
          <nav>
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} onClick={() => setMenuOpen(false)} className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}>
                <Icon size={19} /><span>{label}</span>
              </NavLink>
            ))}
            {["admin", "superadmin", "job_manager"].includes(user?.role) && (
              <NavLink to="/admin" onClick={() => setMenuOpen(false)} className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}>
                <ShieldCheck size={19} /><span>Administration</span>
              </NavLink>
            )}
          </nav>
          <div className="sidebar-help">
            <div className="help-icon"><ShieldCheck size={20} /></div>
            <strong>Bonny, verified.</strong>
            <p>Connect to opportunities and preserve our heritage.</p>
          </div>
          <div className="sidebar-footer">Bonny Island · Rivers State</div>
        </aside>
        {menuOpen && <button className="mobile-backdrop" aria-label="Close menu" onClick={() => setMenuOpen(false)} />}
        <main className="main-content"><Outlet /></main>
      </div>
    </div>
  );
}