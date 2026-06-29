import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "@/lib/api";
import { Code, ArrowRight, CheckCircle } from "@phosphor-icons/react";

const DIFF_COLOR = {
  easy: "text-[#059669] border-[#059669]",
  medium: "text-[#0055FF] border-[#0055FF]",
  hard: "text-[#E63946] border-[#E63946]",
};

export default function CodingTest() {
  const [problems, setProblems] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [p, a] = await Promise.all([
          api.get("/coding/problems"),
          api.get("/coding/attempts"),
        ]);
        setProblems(p.data);
        setAttempts(a.data);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <div className="p-12 overline anim-pulse">Loading problems…</div>;

  const passedById = new Map();
  attempts.forEach((a) => {
    const prev = passedById.get(a.problem_id);
    if (!prev || a.passed > prev) passedById.set(a.problem_id, a.passed);
  });

  return (
    <div className="p-8 lg:p-12 anim-fade-up">
      <div className="overline">CODING · 05</div>
      <h1 className="font-display text-4xl lg:text-5xl uppercase tracking-tighter mt-1">Coding lab</h1>
      <p className="text-sm text-zinc-600 mt-3 max-w-2xl">
        Real interview problems. Submit a solution, get AI-scored review of correctness, edge cases, and complexity.
      </p>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 border-2 border-black" data-testid="problem-grid">
        {problems.map((p, i) => {
          const best = passedById.get(p.id);
          return (
            <Link
              key={p.id}
              to={`/app/coding/${p.id}`}
              data-testid={`problem-${p.id}`}
              className={`p-6 bg-white border-black hover:bg-zinc-50 transition-colors ${
                i % 3 !== 2 ? "lg:border-r-2" : ""
              } ${i % 2 !== 1 ? "md:border-r-2 lg:border-r-2" : ""} ${
                i < problems.length - 3 ? "lg:border-b-2" : ""
              } ${i < problems.length - 1 ? "border-b-2 md:border-b-2" : ""}`}
            >
              <div className="flex items-start justify-between">
                <span className={`font-mono text-[10px] uppercase tracking-widest border px-2 py-0.5 ${DIFF_COLOR[p.difficulty]}`}>
                  {p.difficulty}
                </span>
                {best !== undefined && (
                  <span className="inline-flex items-center gap-1 text-xs font-mono text-[#059669]">
                    <CheckCircle size={12} weight="fill" /> {best}/5
                  </span>
                )}
              </div>
              <h3 className="font-display text-xl uppercase tracking-tight mt-4">{p.title}</h3>
              <div className="overline mt-2">{p.topic}</div>
              <p className="text-xs text-zinc-600 mt-3 line-clamp-3">{p.description}</p>
              <div className="mt-4 inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest">
                Open <ArrowRight size={12} weight="bold" />
              </div>
            </Link>
          );
        })}
      </div>

      {attempts.length > 0 && (
        <div className="mt-12">
          <div className="overline mb-3">RECENT SUBMISSIONS</div>
          <div className="border-2 border-black bg-white divide-y-2 divide-black" data-testid="attempts-list">
            {attempts.slice(0, 5).map((a) => (
              <div key={a.id} className="grid grid-cols-12 items-center px-5 py-3">
                <div className="col-span-5 font-semibold truncate">{a.problem_title}</div>
                <div className="col-span-2 font-mono text-xs uppercase tracking-widest text-zinc-500">{a.language}</div>
                <div className="col-span-2 font-mono">{a.passed}/{a.total}</div>
                <div className="col-span-3 text-xs font-mono text-zinc-500 text-right uppercase">
                  {new Date(a.created_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
