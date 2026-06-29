import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import api from "@/lib/api";
import { Microphone, ArrowRight } from "@phosphor-icons/react";

export default function Interview() {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [form, setForm] = useState({
    resume_id: "",
    role: "Software Engineer",
    seniority: "mid",
    focus: "mixed",
    num_questions: 8,
  });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const [r, s] = await Promise.all([
        api.get("/resumes"),
        api.get("/interview/sessions"),
      ]);
      setResumes(r.data);
      setSessions(s.data);
    })();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.role.trim()) return toast.error("Role required");
    setBusy(true);
    try {
      const payload = { ...form };
      if (!payload.resume_id) delete payload.resume_id;
      const { data } = await api.post("/interview/generate", payload);
      toast.success(`Generated ${data.questions.length} questions`);
      navigate(`/app/interview/${data.id}`);
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Generation failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="p-8 lg:p-12 anim-fade-up">
      <div className="overline">INTERVIEW · 04</div>
      <h1 className="font-display text-4xl lg:text-5xl uppercase tracking-tighter mt-1">Interview generator</h1>
      <p className="text-sm text-zinc-600 mt-3 max-w-2xl">
        Generate realistic, AI-crafted questions tailored to your role. Then rehearse in mock mode and get scored.
      </p>

      <form onSubmit={submit} className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-0 border-2 border-black bg-white">
        <div className="p-6 lg:border-r-2 border-black border-b-2 lg:border-b-0 space-y-5">
          <Field label="Target role">
            <input
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              data-testid="interview-role-input"
              className="w-full border-2 border-black bg-white px-3 py-3 text-sm font-mono"
              placeholder="e.g. Senior Backend Engineer"
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Seniority">
              <select
                value={form.seniority}
                onChange={(e) => setForm({ ...form, seniority: e.target.value })}
                data-testid="interview-seniority-select"
                className="w-full border-2 border-black bg-white px-3 py-3 text-sm font-mono"
              >
                <option value="junior">Junior</option>
                <option value="mid">Mid</option>
                <option value="senior">Senior</option>
              </select>
            </Field>
            <Field label="Focus">
              <select
                value={form.focus}
                onChange={(e) => setForm({ ...form, focus: e.target.value })}
                data-testid="interview-focus-select"
                className="w-full border-2 border-black bg-white px-3 py-3 text-sm font-mono"
              >
                <option value="mixed">Mixed</option>
                <option value="behavioral">Behavioral</option>
                <option value="technical">Technical</option>
              </select>
            </Field>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <Field label="Resume (optional, tailors the questions)">
            <select
              value={form.resume_id}
              onChange={(e) => setForm({ ...form, resume_id: e.target.value })}
              data-testid="interview-resume-select"
              className="w-full border-2 border-black bg-white px-3 py-3 text-sm font-mono"
            >
              <option value="">— No resume —</option>
              {resumes.map((r) => (
                <option key={r.id} value={r.id}>{r.filename}</option>
              ))}
            </select>
          </Field>
          <Field label={`Number of questions · ${form.num_questions}`}>
            <input
              type="range"
              min={3}
              max={15}
              value={form.num_questions}
              onChange={(e) => setForm({ ...form, num_questions: parseInt(e.target.value) })}
              data-testid="interview-num-range"
              className="w-full"
            />
          </Field>
          <button
            type="submit"
            disabled={busy}
            data-testid="interview-generate-btn"
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-black text-white font-mono text-xs uppercase tracking-widest btn-brutal border-2 border-black disabled:opacity-50"
          >
            <Microphone size={14} weight="bold" />
            {busy ? "Generating…" : "Generate questions"}
          </button>
        </div>
      </form>

      {/* Sessions */}
      {sessions.length > 0 && (
        <div className="mt-12">
          <div className="overline mb-3">PAST SESSIONS</div>
          <div className="border-2 border-black bg-white divide-y-2 divide-black" data-testid="sessions-list">
            {sessions.map((s) => (
              <Link
                key={s.id}
                to={`/app/interview/${s.id}`}
                data-testid={`session-${s.id}`}
                className="flex items-center justify-between px-5 py-4 hover:bg-zinc-50"
              >
                <div>
                  <div className="font-semibold">{s.role}</div>
                  <div className="overline mt-1">
                    {s.seniority} · {s.focus} · {s.questions.length}Q · {new Date(s.created_at).toLocaleDateString()}
                  </div>
                </div>
                <ArrowRight size={18} weight="bold" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="overline mb-2 block">{label}</span>
      {children}
    </label>
  );
}
