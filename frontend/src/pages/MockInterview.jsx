import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { toast } from "sonner";
import api from "@/lib/api";
import { ArrowLeft, ArrowRight, CaretDown } from "@phosphor-icons/react";

export default function MockInterview() {
  const { id } = useParams();
  const [session, setSession] = useState(null);
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [showIdeal, setShowIdeal] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get(`/interview/sessions/${id}`);
        setSession(data);
      } catch {
        toast.error("Session not found");
      }
    })();
  }, [id]);

  if (!session) return <div className="p-12 overline anim-pulse">Loading session…</div>;

  const q = session.questions[idx];
  const total = session.questions.length;

  const evaluate = async () => {
    if (answer.trim().length < 10) return toast.error("Write a more substantial answer");
    setBusy(true);
    try {
      const { data } = await api.post("/interview/evaluate", {
        session_id: session.id,
        question_index: idx,
        user_answer: answer,
      });
      setFeedback(data);
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Evaluation failed");
    } finally {
      setBusy(false);
    }
  };

  const next = () => {
    setIdx((i) => Math.min(total - 1, i + 1));
    setAnswer("");
    setFeedback(null);
    setShowIdeal(false);
  };
  const prev = () => {
    setIdx((i) => Math.max(0, i - 1));
    setAnswer("");
    setFeedback(null);
    setShowIdeal(false);
  };

  return (
    <div className="bg-black text-white min-h-screen">
      <div className="max-w-5xl mx-auto p-8 lg:p-12 anim-fade-up">
        <Link to="/app/interview" className="overline text-zinc-400 inline-flex items-center gap-2 mb-4" data-testid="mock-back">
          <ArrowLeft size={12} weight="bold" /> Back
        </Link>
        <div className="flex justify-between items-end mb-8">
          <div>
            <div className="overline text-zinc-400">MOCK SESSION · {session.role.toUpperCase()}</div>
            <h1 className="font-display text-4xl uppercase tracking-tighter mt-1">
              Question {String(idx + 1).padStart(2, "0")}<span className="text-zinc-500"> / {String(total).padStart(2, "0")}</span>
            </h1>
          </div>
          <div className="font-mono text-xs uppercase tracking-widest text-zinc-400">
            {q.category} · {session.seniority}
          </div>
        </div>

        <div className="border-2 border-white p-8 bg-black">
          <p className="text-2xl lg:text-3xl font-display leading-tight" data-testid="mock-question">{q.question}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {(q.tips || []).map((t, i) => (
              <span key={i} className="border border-zinc-600 text-zinc-300 text-xs font-mono px-2 py-1">TIP · {t}</span>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <div className="overline text-zinc-400 mb-2">YOUR ANSWER</div>
          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            rows={8}
            data-testid="mock-answer-textarea"
            placeholder="Speak your mind — concise, structured, impact-driven."
            className="w-full bg-zinc-900 border-2 border-white text-white px-4 py-3 text-sm font-mono focus:outline-none"
          />
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              onClick={evaluate}
              disabled={busy}
              data-testid="mock-evaluate-btn"
              className="px-6 py-3 bg-white text-black font-mono text-xs uppercase tracking-widest btn-brutal border-2 border-white disabled:opacity-50"
            >
              {busy ? "Scoring…" : "Evaluate my answer"}
            </button>
            <button
              onClick={() => setShowIdeal((v) => !v)}
              data-testid="mock-toggle-ideal"
              className="px-6 py-3 bg-black text-white font-mono text-xs uppercase tracking-widest border-2 border-white inline-flex items-center gap-2"
            >
              <CaretDown size={12} weight="bold" /> {showIdeal ? "Hide" : "Show"} model answer
            </button>
          </div>
        </div>

        {showIdeal && (
          <div className="mt-6 border-2 border-zinc-700 bg-zinc-900 p-5 anim-fade-up">
            <div className="overline text-zinc-400 mb-2">MODEL ANSWER</div>
            <p className="text-sm leading-relaxed text-zinc-200">{q.ideal_answer}</p>
          </div>
        )}

        {feedback && (
          <div className="mt-6 border-2 border-white p-6 anim-fade-up" data-testid="mock-feedback">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="overline text-zinc-400">AI SCORE</div>
                <div className="font-mono text-6xl tracking-tighter mt-1">{feedback.score}<span className="text-zinc-500 text-2xl">/10</span></div>
              </div>
              <p className="text-sm leading-relaxed text-zinc-200 max-w-2xl">{feedback.feedback}</p>
            </div>
            <div className="mt-4 border-t border-zinc-700 pt-4">
              <div className="overline text-zinc-400 mb-2">IMPROVEMENTS</div>
              <ul className="space-y-2">
                {feedback.improvements.map((it, i) => (
                  <li key={i} className="text-sm pl-4 relative text-zinc-200">
                    <span className="absolute left-0 top-2 w-2 h-px bg-white" />{it}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Nav */}
        <div className="mt-10 flex justify-between">
          <button
            onClick={prev}
            disabled={idx === 0}
            data-testid="mock-prev"
            className="px-5 py-3 border-2 border-white text-white font-mono text-xs uppercase tracking-widest disabled:opacity-30"
          >
            ← Prev
          </button>
          <button
            onClick={next}
            disabled={idx === total - 1}
            data-testid="mock-next"
            className="px-5 py-3 bg-white text-black font-mono text-xs uppercase tracking-widest btn-brutal border-2 border-white disabled:opacity-30"
          >
            Next question <ArrowRight size={12} weight="bold" className="inline" />
          </button>
        </div>
      </div>
    </div>
  );
}
