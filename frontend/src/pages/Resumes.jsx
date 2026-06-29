import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import api from "@/lib/api";
import { UploadSimple, FileText, Trash, ArrowRight } from "@phosphor-icons/react";

export default function Resumes() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  const load = async () => {
    const { data } = await api.get("/resumes");
    setResumes(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const upload = async (file) => {
    if (!file) return;
    if (!/\.(pdf|docx)$/i.test(file.name)) {
      toast.error("Only PDF or DOCX files are supported");
      return;
    }
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const { data } = await api.post("/resumes/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success(`Analyzed — ATS Score ${data.analysis.ats_score}/100`);
      load();
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const remove = async (id) => {
    if (!confirm("Delete this resume?")) return;
    await api.delete(`/resumes/${id}`);
    toast.success("Resume deleted");
    load();
  };

  return (
    <div className="p-8 lg:p-12 anim-fade-up">
      <div className="overline">RESUMES · 02</div>
      <h1 className="font-display text-4xl lg:text-5xl uppercase tracking-tighter mt-1">Resume vault</h1>
      <p className="text-sm text-zinc-600 mt-3 max-w-2xl">
        Drop a PDF or DOCX. We extract the text, score it against ATS heuristics, and return a detailed,
        actionable critique.
      </p>

      {/* Dropzone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const f = e.dataTransfer.files?.[0];
          if (f) upload(f);
        }}
        data-testid="resume-dropzone"
        className={`mt-8 border-2 border-dashed ${dragOver ? "border-[#0055FF] bg-blue-50" : "border-black bg-white"} p-10 lg:p-16 text-center transition-colors`}
      >
        <UploadSimple size={36} weight="bold" className="mx-auto" />
        <div className="font-display text-2xl uppercase mt-4 tracking-tight">
          {uploading ? "Analyzing with AI…" : "Drop resume here"}
        </div>
        <div className="overline mt-2">PDF · DOCX · MAX 5MB</div>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx"
          hidden
          data-testid="resume-file-input"
          onChange={(e) => upload(e.target.files?.[0])}
        />
        <button
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          data-testid="resume-upload-btn"
          className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-black text-white font-mono text-xs uppercase tracking-widest btn-brutal border-2 border-black disabled:opacity-50"
        >
          {uploading ? "Working…" : "Browse files"}
        </button>
      </div>

      {/* List */}
      <div className="mt-12">
        <div className="overline mb-4">UPLOADED · {resumes.length}</div>
        {loading ? (
          <div className="overline anim-pulse">Loading…</div>
        ) : resumes.length === 0 ? (
          <p className="text-sm text-zinc-500 font-mono">No resumes yet. Upload your first one above.</p>
        ) : (
          <div className="border-2 border-black bg-white divide-y-2 divide-black" data-testid="resume-list">
            {resumes.map((r) => (
              <div key={r.id} className="grid grid-cols-12 items-center px-5 py-4 gap-4">
                <div className="col-span-6 flex items-center gap-3 min-w-0">
                  <FileText size={20} weight="bold" className="shrink-0" />
                  <div className="min-w-0">
                    <div className="font-semibold truncate" data-testid={`resume-name-${r.id}`}>{r.filename}</div>
                    <div className="text-xs font-mono text-zinc-500 uppercase">
                      {r.file_type} · {new Date(r.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div className="col-span-2 text-center">
                  <div className="font-mono text-2xl tracking-tighter">{r.ats_score ?? "—"}</div>
                  <div className="overline">SCORE</div>
                </div>
                <div className="col-span-2 text-xs text-zinc-600 font-mono truncate">
                  {(r.extracted_skills || []).slice(0, 2).join(", ") || "—"}
                </div>
                <div className="col-span-2 flex items-center justify-end gap-2">
                  <Link
                    to={`/app/resumes/${r.id}`}
                    data-testid={`resume-view-${r.id}`}
                    className="inline-flex items-center gap-1 px-3 py-2 border-2 border-black bg-white text-xs font-mono uppercase tracking-widest btn-brutal"
                  >
                    View <ArrowRight size={12} weight="bold" />
                  </Link>
                  <button
                    onClick={() => remove(r.id)}
                    data-testid={`resume-delete-${r.id}`}
                    className="p-2 border-2 border-black bg-white btn-brutal"
                    title="Delete"
                  >
                    <Trash size={14} weight="bold" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
