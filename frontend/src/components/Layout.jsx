import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  House, FileText, Briefcase, Microphone, Code,
  ChartBar, UserCircle, Shield, SignOut,
} from "@phosphor-icons/react";

const NAV = [
  { to: "/app/dashboard", label: "Dashboard", icon: House, testid: "nav-dashboard" },
  { to: "/app/resumes", label: "Resumes", icon: FileText, testid: "nav-resumes" },
  { to: "/app/job-match", label: "Job Match", icon: Briefcase, testid: "nav-jobmatch" },
  { to: "/app/interview", label: "Interview", icon: Microphone, testid: "nav-interview" },
  { to: "/app/coding", label: "Coding Test", icon: Code, testid: "nav-coding" },
  { to: "/app/analytics", label: "Analytics", icon: ChartBar, testid: "nav-analytics" },
  { to: "/app/profile", label: "Profile", icon: UserCircle, testid: "nav-profile" },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex bg-[#FAFAFA] text-[#09090B]">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 border-r-2 border-black flex flex-col bg-white" data-testid="sidebar">
        <div className="px-6 py-6 border-b-2 border-black">
          <div className="overline">v1.0 · LIVE</div>
          <h1 className="font-display text-2xl mt-1 leading-none">RESUME/AI<span className="text-[#E63946]">.</span></h1>
        </div>
        <nav className="flex-1 py-4">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              data-testid={item.testid}
              className={({ isActive }) =>
                `flex items-center gap-3 px-6 py-3 text-sm border-l-4 transition-all ${
                  isActive
                    ? "border-black bg-zinc-100 font-semibold"
                    : "border-transparent hover:bg-zinc-50 text-zinc-700"
                }`
              }
            >
              <item.icon size={18} weight="bold" />
              <span>{item.label}</span>
            </NavLink>
          ))}
          {user?.role === "admin" && (
            <NavLink
              to="/app/admin"
              data-testid="nav-admin"
              className={({ isActive }) =>
                `flex items-center gap-3 px-6 py-3 text-sm border-l-4 transition-all ${
                  isActive
                    ? "border-[#E63946] bg-zinc-100 font-semibold"
                    : "border-transparent hover:bg-zinc-50 text-zinc-700"
                }`
              }
            >
              <Shield size={18} weight="bold" />
              <span>Admin</span>
              <span className="ml-auto text-[10px] font-mono uppercase tracking-widest text-[#E63946]">ROOT</span>
            </NavLink>
          )}
        </nav>
        <div className="border-t-2 border-black px-6 py-4">
          <div className="overline mb-1">Logged in as</div>
          <div className="text-sm font-semibold truncate" data-testid="current-user-name">{user?.full_name}</div>
          <div className="text-xs text-zinc-500 truncate font-mono">{user?.email}</div>
          <button
            onClick={onLogout}
            data-testid="logout-btn"
            className="mt-3 w-full flex items-center justify-center gap-2 border-2 border-black bg-white text-black py-2 text-xs font-mono uppercase tracking-widest btn-brutal"
          >
            <SignOut size={14} weight="bold" /> Log out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-x-hidden">{children}</main>
    </div>
  );
}
