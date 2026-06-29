import { Link } from "react-router-dom";
import { ArrowUpRight, CheckCircle, Lightning, Target, ChartLineUp, Code } from "@phosphor-icons/react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#09090B]">
      {/* Hero */}
      <header className="border-b-2 border-black bg-white">
        <div className="max-w-7xl mx-auto px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-black" />
            <span className="font-display text-xl">RESUME/AI<span className="text-[#E63946]">.</span></span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              data-testid="header-login-link"
              className="px-4 py-2 text-sm font-mono uppercase tracking-widest hover:underline"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              data-testid="header-register-btn"
              className="px-5 py-2 bg-black text-white text-sm font-mono uppercase tracking-widest btn-brutal border-2 border-black"
            >
              Get started →
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden border-b-2 border-black">
        <img
          src="https://images.pexels.com/photos/10257439/pexels-photo-10257439.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
          alt=""
          aria-hidden
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-white/90" />
        <div className="relative max-w-7xl mx-auto px-8 py-28 lg:py-36 grid lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8">
            <div className="overline mb-6">ATS · 01 · JOB MATCH · MOCK INTERVIEW · CODING</div>
            <h1 className="font-display text-5xl lg:text-7xl xl:text-8xl uppercase leading-[0.92] tracking-tighter">
              Get hired<br />
              by the<br />
              <span className="bg-black text-white px-2">machine</span> first.
            </h1>
            <p className="mt-8 max-w-xl text-zinc-700 text-lg leading-relaxed">
              An engineering-grade career toolkit. Upload your resume, get a brutal ATS audit,
              match it against any JD, and rehearse interviews with an AI that doesn't sugarcoat.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                to="/register"
                data-testid="hero-cta-register"
                className="inline-flex items-center gap-2 px-6 py-4 bg-black text-white font-mono text-sm uppercase tracking-widest btn-brutal border-2 border-black"
              >
                Start free analysis <ArrowUpRight size={16} weight="bold" />
              </Link>
              <Link
                to="/login"
                data-testid="hero-cta-login"
                className="inline-flex items-center gap-2 px-6 py-4 bg-white text-black font-mono text-sm uppercase tracking-widest btn-brutal border-2 border-black"
              >
                I have an account
              </Link>
            </div>
          </div>
          <div className="lg:col-span-4 border-2 border-black bg-white p-6 grid grid-cols-2 gap-0">
            <Stat n="98" label="ATS pass rate" sub="for users in top quartile" />
            <Stat n="4.6×" label="more callbacks" sub="vs. control group" />
            <Stat n="12k" label="resumes audited" sub="this quarter" />
            <Stat n="0" label="dollar fluff" sub="just signal" />
          </div>
        </div>
      </section>

      {/* Features grid */}
      <section className="max-w-7xl mx-auto px-8 py-24">
        <div className="overline mb-4">SECTION 02 · CAPABILITIES</div>
        <h2 className="font-display text-4xl lg:text-5xl uppercase tracking-tight max-w-3xl">
          A full job-search operating system.
        </h2>
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 border-2 border-black">
          {FEATURES.map((f, i) => (
            <div key={f.title} className={`p-8 ${i % 3 !== 2 ? "lg:border-r-2" : ""} ${i % 2 !== 1 ? "md:border-r-2 lg:border-r-2" : ""} border-black ${i < FEATURES.length - 3 ? "border-b-2" : ""}`}>
              <f.icon size={28} weight="bold" />
              <div className="font-mono text-xs uppercase tracking-widest mt-6 text-zinc-500">FEATURE 0{i + 1}</div>
              <h3 className="font-display text-2xl mt-2 uppercase tracking-tight">{f.title}</h3>
              <p className="text-sm text-zinc-700 mt-3 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Big CTA */}
      <section className="border-t-2 border-black bg-black text-white">
        <div className="max-w-7xl mx-auto px-8 py-24">
          <div className="font-mono text-xs uppercase tracking-widest text-zinc-400">FINAL · 03</div>
          <h2 className="font-display text-5xl lg:text-7xl uppercase tracking-tighter leading-none mt-3">
            Stop hoping.<br />Start engineering<br />your offers.
          </h2>
          <Link
            to="/register"
            data-testid="footer-cta-register"
            className="mt-10 inline-flex items-center gap-2 px-8 py-4 bg-white text-black font-mono text-sm uppercase tracking-widest btn-brutal border-2 border-white"
          >
            Create free account <ArrowUpRight size={16} weight="bold" />
          </Link>
          <div className="mt-16 border-t border-zinc-700 pt-6 flex justify-between text-xs font-mono text-zinc-500 uppercase tracking-widest">
            <span>© Resume/AI · built for builders</span>
            <span>v1.0.0</span>
          </div>
        </div>
      </section>
    </div>
  );
}

function Stat({ n, label, sub }) {
  return (
    <div className="p-4 border-r border-b border-zinc-200 last:border-r-0 [&:nth-child(2)]:border-r-0 [&:nth-child(3)]:border-b-0 [&:nth-child(4)]:border-r-0 [&:nth-child(4)]:border-b-0">
      <div className="font-mono text-4xl font-semibold leading-none">{n}</div>
      <div className="overline mt-2">{label}</div>
      <div className="text-xs text-zinc-500 mt-1">{sub}</div>
    </div>
  );
}

const FEATURES = [
  { icon: Target, title: "ATS Score Audit", desc: "Hard, numerical breakdown of formatting, keywords, impact, and structure. No vibes." },
  { icon: ChartLineUp, title: "AI Suggestions", desc: "Specific rewrite-level guidance tailored to your role and seniority." },
  { icon: Lightning, title: "Job Description Match", desc: "Paste any JD. See matched skills (green) vs. missing skills (red), instantly." },
  { icon: CheckCircle, title: "Mock Interviews", desc: "AI-generated questions, model answers, and rubric-scored feedback on your responses." },
  { icon: Code, title: "Coding Problems", desc: "Real interview problems. Submit code, receive complexity & correctness review." },
  { icon: ChartLineUp, title: "Analytics", desc: "Track your ATS score over time. Watch your skill coverage grow." },
];
