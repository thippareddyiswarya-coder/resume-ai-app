import { useEffect, useState } from "react";
import { toast } from "sonner";
import api from "@/lib/api";
import { Trash, Shield } from "@phosphor-icons/react";

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);

  const load = async () => {
    const [s, u] = await Promise.all([api.get("/admin/stats"), api.get("/admin/users")]);
    setStats(s.data);
    setUsers(u.data);
  };

  useEffect(() => { load(); }, []);

  const toggleRole = async (u) => {
    const next = u.role === "admin" ? "user" : "admin";
    try {
      await api.patch(`/admin/users/${u.id}/role`, null, { params: { role: next } });
      toast.success(`Role updated to ${next}`);
      load();
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Update failed");
    }
  };

  const remove = async (u) => {
    if (!confirm(`Delete user ${u.email}? This removes all their data.`)) return;
    try {
      await api.delete(`/admin/users/${u.id}`);
      toast.success("User removed");
      load();
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Delete failed");
    }
  };

  if (!stats) return <div className="p-12 overline anim-pulse">Loading admin…</div>;

  const t = stats.totals;

  return (
    <div className="p-8 lg:p-12 anim-fade-up">
      <div className="flex items-center gap-3 mb-2">
        <Shield size={18} weight="bold" className="text-[#E63946]" />
        <div className="overline text-[#E63946]">ADMIN · ROOT ACCESS</div>
      </div>
      <h1 className="font-display text-4xl lg:text-5xl uppercase tracking-tighter">Platform admin</h1>

      <div className="mt-10 grid grid-cols-2 lg:grid-cols-5 gap-0 border-2 border-black bg-white">
        <Tile label="Users" value={t.users} testid="admin-users-count" />
        <Tile label="Resumes" value={t.resumes} testid="admin-resumes-count" />
        <Tile label="Matches" value={t.matches} testid="admin-matches-count" />
        <Tile label="Interviews" value={t.interviews} testid="admin-interviews-count" />
        <Tile label={`Avg ATS · ${stats.platform_avg_ats_score}/100`} value={stats.platform_avg_ats_score} testid="admin-avg-score" last />
      </div>

      <div className="mt-10">
        <div className="overline mb-3">USERS · {users.length}</div>
        <div className="border-2 border-black bg-white divide-y-2 divide-black" data-testid="admin-users-table">
          {users.map((u) => (
            <div key={u.id} className="grid grid-cols-12 items-center px-5 py-3 gap-3">
              <div className="col-span-4 truncate">
                <div className="font-semibold truncate">{u.full_name}</div>
                <div className="text-xs font-mono text-zinc-500 truncate">{u.email}</div>
              </div>
              <div className="col-span-2">
                <span className={`inline-block text-[10px] font-mono uppercase tracking-widest border px-2 py-0.5 ${
                  u.role === "admin" ? "border-[#E63946] text-[#E63946]" : "border-black"
                }`}>{u.role}</span>
              </div>
              <div className="col-span-3 text-xs font-mono text-zinc-500 uppercase">
                {new Date(u.created_at).toLocaleDateString()}
              </div>
              <div className="col-span-3 flex justify-end gap-2">
                <button
                  onClick={() => toggleRole(u)}
                  data-testid={`admin-toggle-role-${u.id}`}
                  className="px-3 py-2 border-2 border-black bg-white text-xs font-mono uppercase tracking-widest btn-brutal"
                >
                  Make {u.role === "admin" ? "user" : "admin"}
                </button>
                <button
                  onClick={() => remove(u)}
                  data-testid={`admin-delete-${u.id}`}
                  className="p-2 border-2 border-black bg-white btn-brutal"
                >
                  <Trash size={14} weight="bold" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Tile({ label, value, testid, last }) {
  return (
    <div className={`p-6 border-r-2 ${last ? "lg:border-r-0" : ""} border-b-2 lg:border-b-0 border-black last:border-r-0`}>
      <div className="overline">{label}</div>
      <div className="font-mono text-4xl tracking-tighter mt-2" data-testid={testid}>{value}</div>
    </div>
  );
}
