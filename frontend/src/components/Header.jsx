import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";
import {
  ShieldCheck, Menu, X, LayoutDashboard, Store, Wallet, LogOut,
  UserCog, BadgeCheck, ChevronDown,
} from "lucide-react";

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);

  const navLinks = [
    { to: "/marketplace", label: "Marketplace" },
    { to: "/#how", label: "How it works" },
    { to: "/#features", label: "Features" },
  ];

  const isActive = (to) => location.pathname === to;

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-nl-border/60 bg-nl-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 md:px-12">
        <Link to="/" data-testid="logo-link" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-nl-primary text-white">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight text-nl-primary">
            Nirapod Lenden
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((l) => (
            <Link
              key={l.label}
              to={l.to}
              data-testid={`nav-${l.label.replace(/\s+/g, "-").toLowerCase()}`}
              className={`text-sm font-semibold transition-colors hover:text-nl-primary ${
                isActive(l.to) ? "text-nl-primary" : "text-nl-textSecondary"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <div className="relative">
              <button
                data-testid="user-menu-btn"
                onClick={() => setMenu((m) => !m)}
                className="flex items-center gap-2 rounded-full border border-nl-border bg-white px-3 py-2 text-sm font-semibold text-nl-text btn-press"
              >
                {user.picture ? (
                  <img src={user.picture} alt="" className="h-6 w-6 rounded-full" />
                ) : (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-nl-primary text-xs text-white">
                    {user.name?.[0]?.toUpperCase()}
                  </span>
                )}
                {user.name?.split(" ")[0]}
                {user.is_verified && <BadgeCheck className="h-4 w-4 text-nl-success" />}
                <ChevronDown className="h-4 w-4" />
              </button>
              {menu && (
                <div
                  className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-nl-border bg-white py-2 shadow-xl"
                  onMouseLeave={() => setMenu(false)}
                >
                  <MenuItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" onClick={() => setMenu(false)} testid="menu-dashboard" />
                  <MenuItem to="/wallet" icon={Wallet} label="Wallet" onClick={() => setMenu(false)} testid="menu-wallet" />
                  <MenuItem to="/marketplace" icon={Store} label="Marketplace" onClick={() => setMenu(false)} testid="menu-marketplace" />
                  {(user.role === "admin" || user.role === "moderator") && (
                    <MenuItem to="/admin" icon={UserCog} label="Admin Panel" onClick={() => setMenu(false)} testid="menu-admin" />
                  )}
                  <button
                    data-testid="logout-btn"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-semibold text-nl-error hover:bg-nl-surfaceAlt"
                  >
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                to="/login"
                data-testid="header-login-btn"
                className="rounded-full px-5 py-2.5 text-sm font-semibold text-nl-primary hover:bg-nl-surfaceAlt"
              >
                Log in
              </Link>
              <Link
                to="/register"
                data-testid="header-register-btn"
                className="rounded-full bg-nl-primary px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-nl-primaryHover btn-press"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button data-testid="mobile-menu-btn" className="md:hidden" onClick={() => setOpen((o) => !o)}>
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-nl-border bg-white px-6 py-4 md:hidden">
          {navLinks.map((l) => (
            <Link key={l.label} to={l.to} onClick={() => setOpen(false)} className="block py-2 font-semibold text-nl-text">
              {l.label}
            </Link>
          ))}
          {user ? (
            <>
              <Link to="/dashboard" onClick={() => setOpen(false)} className="block py-2 font-semibold text-nl-text">Dashboard</Link>
              <Link to="/wallet" onClick={() => setOpen(false)} className="block py-2 font-semibold text-nl-text">Wallet</Link>
              {(user.role === "admin" || user.role === "moderator") && (
                <Link to="/admin" onClick={() => setOpen(false)} className="block py-2 font-semibold text-nl-text">Admin Panel</Link>
              )}
              <button onClick={handleLogout} className="block py-2 font-semibold text-nl-error">Logout</button>
            </>
          ) : (
            <div className="mt-2 flex gap-3">
              <Link to="/login" onClick={() => setOpen(false)} className="flex-1 rounded-full border border-nl-border py-2.5 text-center font-semibold text-nl-primary">Log in</Link>
              <Link to="/register" onClick={() => setOpen(false)} className="flex-1 rounded-full bg-nl-primary py-2.5 text-center font-semibold text-white">Get Started</Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

function MenuItem({ to, icon: Icon, label, onClick, testid }) {
  return (
    <Link to={to} onClick={onClick} data-testid={testid} className="flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-nl-text hover:bg-nl-surfaceAlt">
      <Icon className="h-4 w-4 text-nl-textMuted" /> {label}
    </Link>
  );
}
