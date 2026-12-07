import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  Mic,
  FileText,
  BarChart3,
  Settings,
  LogOut,
  Sparkles,
  History,
} from "lucide-react";
import Logo from "./Logo";
import { useAuth } from "../../context/AuthContext";
import clsx from "clsx";

const nav = [
  { to: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/app/learning", label: "My Learning", icon: BookOpen },
  { to: "/app/interview/setup", label: "Interview", icon: Mic },
  { to: "/app/confidence", label: "Confidence Lab", icon: Sparkles },
  { to: "/app/resume", label: "Resume", icon: FileText },
  { to: "/app/insights", label: "Insights", icon: BarChart3 },
  { to: "/app/history", label: "History", icon: History },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

export default function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen bg-navy">
      <aside className="fixed inset-y-0 left-0 z-30 flex w-60 flex-col border-r border-navy-200 bg-navy-50/90 backdrop-blur">
        <div className="flex h-16 items-center px-5">
          <Logo size="sm" />
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                clsx(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                  isActive
                    ? "bg-violet/20 text-violet-light"
                    : "text-slate hover:bg-navy-100 hover:text-cloud"
                )
              }
            >
              <Icon className="h-4.5 w-4.5" size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-navy-200 p-4">
          <div className="mb-3 truncate text-sm text-slate">{user?.username}</div>
          <button
            onClick={() => {
              logout();
              navigate("/");
            }}
            className="btn-ghost w-full justify-start text-sm"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>
      <main className="ml-60 flex-1 p-6 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}