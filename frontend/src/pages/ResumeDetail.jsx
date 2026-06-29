import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { toast } from "sonner";
import api, { API } from "@/lib/api";
import { Download, ArrowLeft, CheckCircle, Warning, Lightbulb } from "@phosphor-icons/react";

export default function ResumeDetail() {
  const { id } = useParams();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get(`/resumes/${id}`);
        setResume(data);
      } catch {
        toast.error("Resume not found");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const downloadReport = async () => {
    try {
      const token = localStorage.getItem("ra_token");
      const res = await fetch(`${API}/resumes/${id}/report`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `ATS-Report-${id.slice(0, 8)}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Report downloaded");
    } catch {
      toast.error("Download failed");
    }
  };

  if (loading) return <div className="p-12 overline anim-pulse">Loading…</div>;
  if (!resume) return <div className="p-12">Not found.</div>;

  const a = resume.analysis || {};
  const breakdown = a.score_breakdown || {};

  return (
    <div className="p-8 lg:p-12 anim-fade-up">
      <Link to="/app/resumes" className="overline inline-flex items-center gap-2 mb-4" data-testid="back-to-resumes">
        <ArrowLeft size={12} weight="bold" /> Back to resumes
      </Link>
      <div className="flex flex-wrap justify-between items-start gap-4 mb-8">
        <div>
          <div className="overline">RESUME REPORT</div>
          <h1 className="font-display text-3xl lg:text-4xl uppercase tracking-tighter mt-1 break-all">
            {resume.filename}
          </h1>
          <div className="text-xs font-mono text-zinc-500 mt-1 uppercase">
            {resume.file_type} · {new Date(resume.created_at).toLocaleString()}
          </div>
        </div>
        <button
          onClick={downloadReport}
          data-testid="download-pdf-report"
          className="inline-flex items-center gap-2 px-5 py-3 bg-black text-white font-mono text-xs uppercase tracking-widest btn-brutal border-2 border-black"
        >
          <Download size={14} weight="bold" /> Download PDF report
        </button>
      </div>

      {/* Score Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-0 border-2 border-black bg-white">
        <div className="lg:col-span-1 p-8 border-r-0 lg:border-r-2 border-black border-b-2 lg:border-b-0">
          <div className="overline">ATS COMPATIBILITY</div>
          <div className="font-mono text-7xl lg:text-8xl tracking-tighter mt-2" data-testid="ats-score-value">
            {String(a.ats_score ?? 0).padStart(3, "0")}
          </div>
          <div className="text-zinc-500 font-mono text-sm">/ 100</div>
          <p className="mt-6 text-sm leading-relaxed">{a.summary || "No summary."}</p>
        </div>
        <div className="lg:col-span-2 p-8">
          <div className="overline mb-4">SCORE BREAKDOWN</div>
          <div className="space-y-3" data-testid="score-breakdown">
            {Object.entries(breakdown).map(([k, v]) => (
              <div key={k}>
                <div className="flex justify-between text-xs font-mono uppercase tracking-widest mb-1">
                  <span>{k}</span><span>{v}/100</span>
                </div>
                <div className="h-2 bg-zinc-200 relative">
                  <div
                    className="absolute inset-y-0 left-0 bg-black"
                    style={{ width: `${Math.min(100, Math.max(0, v))}%` }}
                  />
                </div>
              </div>
            ))}
            {Object.keys(breakdown).length === 0 && (
              <p className="text-sm text-zinc-500 font-mono">No breakdown available.</p>
            )}
          </div>
        </div>
      </div>

      {/* Three columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-0 border-2 border-t-0 border-black bg-white">
        <ListCol title="Strengths" items={a.strengths} icon={CheckCircle} color="text-[#059669]" testid="strengths-list" />
        <ListCol title="Weaknesses" items={a.weaknesses} icon={Warning} color="text-[#E63946]" testid="weaknesses-list" border />
        <ListCol title="Suggestions" items={a.suggestions} icon={Lightbulb} color="text-black" testid="suggestions-list" />
      </div>

      {/* Skills */}
      <div className="border-2 border-t-0 border-black bg-white p-6">
        <div className="overline">EXTRACTED SKILLS</div>
        <div className="mt-4 flex flex-wrap gap-2" data-testid="extracted-skills">
          {(a.extracted_skills || []).map((s) => (
            <span key={s} className="border border-black px-3 py-1 text-xs font-mono">{s}</span>
          ))}
          {(a.extracted_skills || []).length === 0 && (
            <span className="text-sm text-zinc-500 font-mono">No skills detected.</span>
          )}
        </div>
      </div>
    </div>
  );
}

function ListCol({ title, items, icon: Icon, color, testid, border }) {
  return (
    <div className={`p-6 ${border ? "lg:border-l-2 lg:border-r-2 border-black border-t-2 lg:border-t-0" : ""}`}>
      <div className="flex items-center gap-2 mb-3">
        <Icon size={18} weight="bold" className={color} />
        <div className="overline">{title}</div>
      </div>
      {items && items.length > 0 ? (
        <ul className="space-y-2" data-testid={testid}>
          {items.map((it, i) => (
            <li key={i} className="text-sm leading-relaxed pl-4 relative">
              <span className="absolute left-0 top-2 w-2 h-px bg-black" />{it}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-zinc-500 font-mono">None.</p>
      )}
    </div>
  );
}
