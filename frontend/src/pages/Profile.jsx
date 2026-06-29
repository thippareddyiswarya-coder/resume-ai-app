import { useState } from "react";
import { toast } from "sonner";
import api from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    full_name: user?.full_name || "",
    bio: user?.bio || "",
    target_role: user?.target_role || "",
  });
  const [busy, setBusy] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.patch("/auth/me", form);
      setUser(data);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Update failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="p-8 lg:p-12 max-w-3xl anim-fade-up">
      <div className="overline">PROFILE · 07</div>
      <h1 className="font-display text-4xl lg:text-5xl uppercase tracking-tighter mt-1">Your profile</h1>

      <div className="mt-8 border-2 border-black bg-white p-6">
        <div className="grid grid-cols-2 gap-6">
          <div>
            <div className="overline">Email</div>
            <div className="font-mono mt-1" data-testid="profile-email">{user?.email}</div>
          </div>
          <div>
            <div className="overline">Role</div>
            <div className="font-mono mt-1 uppercase" data-testid="profile-role">{user?.role}</div>
          </div>
        </div>
      </div>

      <form onSubmit={save} className="mt-6 border-2 border-black bg-white p-6 space-y-5">
        <label className="block">
          <span className="overline mb-2 block">Full name</span>
          <input
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            data-testid="profile-name-input"
            className="w-full border-2 border-black bg-white px-3 py-3 text-sm font-mono"
          />
        </label>
        <label className="block">
          <span className="overline mb-2 block">Target role</span>
          <input
            value={form.target_role}
            onChange={(e) => setForm({ ...form, target_role: e.target.value })}
            data-testid="profile-target-input"
            placeholder="e.g. Senior Backend Engineer at FAANG"
            className="w-full border-2 border-black bg-white px-3 py-3 text-sm font-mono"
          />
        </label>
        <label className="block">
          <span className="overline mb-2 block">Bio</span>
          <textarea
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            data-testid="profile-bio-textarea"
            rows={4}
            placeholder="Tell future employers who you are."
            className="w-full border-2 border-black bg-white px-3 py-3 text-sm font-mono"
          />
        </label>
        <button
          type="submit"
          disabled={busy}
          data-testid="profile-save-btn"
          className="px-6 py-3 bg-black text-white font-mono text-xs uppercase tracking-widest btn-brutal border-2 border-black disabled:opacity-50"
        >
          {busy ? "Saving…" : "Save changes"}
        </button>
      </form>
    </div>
  );
}
