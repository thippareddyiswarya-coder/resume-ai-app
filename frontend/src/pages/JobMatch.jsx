import { useEffect, useState } from "react";
import { toast } from "sonner";
import api from "@/lib/api";
import { Briefcase, CheckCircle, XCircle, Lightbulb } from "@phosphor-icons/react";

export default function JobMatch() {
  const [resumes, setResumes] = useState([]);
  const [resumeId, setResumeId] = useState("");
  const [jd, setJd] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    (async () => {
      const [r, h] = await Promise.all([
        api.get("/resumes"),
        api.get("/resumes/matches/history"),
      ]);
      setResumes(r.data);
      setHistory(h.data);
      if (r.data[0]) setResumeId(r.data[0].id);
    })();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!resumeId) return toast.error("Select a resume");
    if (jd.trim().length < 20) return toast.error("JD too short");
    setBusy(true);
    setResult(null);
    try {
      const { data } = await api.post(`/resumes/${resumeId}/match`, {
        resume_id: resumeId,
        job_description: jd,
      });
      setResult(data);
      const h = await api.get("/resumes/matches/history");
      setHistory(h.data);
      toast.success(`Match score: ${data.match_score}/100`);
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Match failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="p-8 lg:p-12 anim-fade-up">
      <div className="overline">JD MATCH · 03</div>
      <h1 className="font-display text-4xl lg:text-5xl uppercase tracking-tighter mt-1">Job description match</h1>
      <p className="text-sm text-zinc-600 mt-3 max-w-2xl">
        Paste any job description. We compare against your resume and surface matched & missing skills.
      </p>

      <form onSubmit={submit} className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-0 border-2 border-black bg-white">
        <div className="lg:col-span-4 p-6 lg:border-r-2 border-black border-b-2 lg:border-b-0">
          <label className="block">
            <span className="overline mb-2 block">Select resume</span>
            <select
              value={resumeId}
              onChange={(e) => setResumeId(e.target.value)}
              data-testid="jobmatch-resume-select"
              className="w-full border-2 border-black bg-white px-3 py-3 text-sm font-mono"
            >
              {resumes.length === 0 && <option value="">No resumes — upload one first</option>}
              {resumes.map((r) => (
                <option key={r.id} value={r.id}>{r.filename}</option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            disabled={busy || !resumeId}
            data-testid="jobmatch-submit-btn"
            className="mt-6 w-full px-6 py-3 bg-black text-white font-mono text-xs uppercase tracking-widest btn-brutal border-2 border-black disabled:opacity-50"
          >
            {busy ? "Analyzing…" : "Run match"}
          </button>
        </div>
        <div className="lg:col-span-8 p-6">
          <label className="block">
            <span className="overline mb-2 block">Job description</span>
            <textarea
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              rows={12}
              data-testid="jobmatch-jd-textarea"
              placeholder="Paste the full job description here…"
              className="w-full border-2 border-black bg-white px-4 py-3 text-sm font-mono resize-vertical focus:outline-none"
            />
          </label>
        </div>
      </form>

      {/* Result */}
      {result && (
        <div className="mt-10 anim-fade-up">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-0 border-2 border-black bg-white">
            <div className="p-8 lg:border-r-2 border-black border-b-2 lg:border-b-0">
              <div className="overline">MATCH SCORE</div>
              <div className="font-mono text-7xl tracking-tighter mt-2" data-testid="match-score">
                {String(result.match_score).padStart(3, "0")}
              </div>
              <div className="text-zinc-500 font-mono text-sm">/ 100</div>
              <p className="mt-6 text-sm">{result.summary}</p>
            </div>
            <SkillList title="Matched skills" items={result.matched_skills} color="text-[#059669]" icon={CheckCircle} testid="matched-skills" />
            <SkillList title="Missing skills" items={result.missing_skills} color="text-[#E63946]" icon={XCircle} testid="missing-skills" border />
          </div>
          <div className="border-2 border-t-0 border-black bg-white p-6">
            <div className="overline flex items-center gap-2"><Lightbulb size={14} weight="bold" /> Recommendations</div>
            <ul className="mt-4 space-y-2" data-testid="match-recommendations">
              {result.recommendations.map((rec, i) => (
                <li key={i} className="text-sm pl-4 relative leading-relaxed">
                  <span className="absolute left-0 top-2 w-2 h-px bg-black" />{rec}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* History */}
      {history.length > 0 && (
        <div className="mt-12">
          <div className="overline mb-3">RECENT MATCHES</div>
          <div className="border-2 border-black bg-white divide-y-2 divide-black">
            {history.slice(0, 5).map((h) => (
              <div key={h.id} className="grid grid-cols-12 items-center px-5 py-3" data-testid={`history-${h.id}`}>
                <div className="col-span-1 font-mono text-2xl">{h.match_score}</div>
                <div className="col-span-1 overline">SCORE</div>
                <div className="col-span-8 truncate text-sm text-zinc-700">{h.job_description.slice(0, 120)}…</div>
                <div className="col-span-2 text-xs font-mono text-zinc-500 text-right uppercase">
                  {new Date(h.created_at).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SkillList({ title, items, color, icon: Icon, testid, border }) {
  return (
    <div className={`p-6 ${border ? "lg:border-l-2 border-black border-t-2 lg:border-t-0" : ""}`}>
      <div className="flex items-center gap-2 mb-3">
        <Icon size={16} weight="bold" className={color} />
        <div className="overline">{title}</div>
      </div>
      <div className="flex flex-wrap gap-2" data-testid={testid}>
        {(items || []).map((s) => (
          <span key={s} className={`border px-2 py-1 text-xs font-mono ${color === "text-[#059669]" ? "border-[#059669] bg-emerald-50" : "border-[#E63946] bg-red-50"}`}>
            {s}
          </span>
        ))}
        {(items || []).length === 0 && <span className="text-sm text-zinc-500 font-mono">None.</span>}
      </div>
    </div>
  );
}
