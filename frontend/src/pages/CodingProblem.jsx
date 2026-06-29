import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { toast } from "sonner";
import api from "@/lib/api";
import { ArrowLeft, Play } from "@phosphor-icons/react";

export default function CodingProblem() {
  const { id } = useParams();
  const [problem, setProblem] = useState(null);
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("python");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get(`/coding/problems/${id}`);
        setProblem(data);
        setCode(data.starter_code);
      } catch {
        toast.error("Problem not found");
      }
    })();
  }, [id]);

  if (!problem) return <div className="p-12 overline anim-pulse">Loading problem…</div>;

  const submit = async () => {
    if (code.trim().length < 10) return toast.error("Write more code");
    setBusy(true);
    setResult(null);
    try {
      const { data } = await api.post("/coding/submit", {
        problem_id: problem.id,
        code,
        language,
      });
      setResult(data);
      toast.success(`${data.passed}/${data.total} tests passed`);
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Submission failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="p-8 lg:p-12 anim-fade-up">
      <Link to="/app/coding" className="overline inline-flex items-center gap-2 mb-4" data-testid="coding-back">
        <ArrowLeft size={12} weight="bold" /> Back to problems
      </Link>
      <div className="flex flex-wrap justify-between items-end gap-4 mb-6">
        <div>
          <div className="overline">{problem.difficulty.toUpperCase()} · {problem.topic.toUpperCase()}</div>
          <h1 className="font-display text-3xl lg:text-4xl uppercase tracking-tighter mt-1">{problem.title}</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 border-2 border-black bg-white">
        {/* Problem */}
        <div className="p-6 lg:border-r-2 border-black border-b-2 lg:border-b-0">
          <div className="overline">DESCRIPTION</div>
          <p className="mt-3 text-sm leading-relaxed">{problem.description}</p>
          <div className="mt-6 overline">TEST CASES</div>
          <div className="mt-3 space-y-2" data-testid="test-cases-list">
            {problem.test_cases.map((tc, i) => (
              <div key={i} className="border border-zinc-300 p-3">
                <div className="font-mono text-xs"><span className="text-zinc-500">in →</span> {tc.input}</div>
                <div className="font-mono text-xs"><span className="text-zinc-500">out →</span> {tc.expected}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Editor */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between border-b-2 border-black px-4 py-2 bg-zinc-900 text-white">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              data-testid="coding-language-select"
              className="bg-zinc-900 text-white font-mono text-xs uppercase tracking-widest border-0 focus:outline-none"
            >
              <option value="python">Python</option>
              <option value="javascript">JavaScript</option>
            </select>
            <span className="overline text-zinc-500">EDITOR</span>
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            data-testid="coding-editor"
            spellCheck={false}
            className="flex-1 bg-zinc-900 text-emerald-300 font-mono text-sm p-4 focus:outline-none min-h-[380px] resize-none"
          />
          <div className="border-t-2 border-black p-3 bg-zinc-900">
            <button
              onClick={submit}
              disabled={busy}
              data-testid="coding-submit-btn"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-white text-black font-mono text-xs uppercase tracking-widest btn-brutal border-2 border-white disabled:opacity-50"
            >
              <Play size={12} weight="fill" /> {busy ? "Evaluating…" : "Submit & evaluate"}
            </button>
          </div>
        </div>
      </div>

      {result && (
        <div className="mt-6 border-2 border-black bg-white p-6 anim-fade-up" data-testid="coding-result">
          <div className="flex items-baseline justify-between">
            <div className="overline">RESULT</div>
            <div className="font-mono text-4xl tracking-tighter">
              {result.passed}<span className="text-zinc-400">/{result.total}</span>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed">{result.feedback}</p>
        </div>
      )}
    </div>
  );
}
