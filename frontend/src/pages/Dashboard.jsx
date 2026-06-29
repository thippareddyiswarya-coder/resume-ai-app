import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "@/lib/api";
import {
  LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip,
  BarChart, Bar, CartesianGrid,
} from "recharts";
import { FileText, Briefcase, Microphone, Code, ArrowUpRight } from "@phosphor-icons/react";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [notifs, setNotifs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [s, n] = await Promise.all([
          api.get("/dashboard/summary"),
          api.get("/dashboard/notifications"),
        ]);
        setData(s.data);
        setNotifs(n.data);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return <div className="p-12 overline anim-pulse">Loading dashboard…</div>;
  }

  const c = data?.counts || {};
  const seriesForChart = (data?.score_series || []).map((s, i) => ({
    name: `R${i + 1}`,
    score: s.score,
  }));
  const skills = (data?.top_skills || []).slice(0, 8).map((s) => ({
    skill: s.skill.length > 14 ? s.skill.slice(0, 14) + "…" : s.skill,
    count: s.count,
  }));

  return (
    <div className="p-8 lg:p-12 anim-fade-up">
      <div className="flex justify-between items-start mb-10">
        <div>
          <div className="overline">OVERVIEW · 01</div>
          <h1 className="font-display text-4xl lg:text-5xl uppercase tracking-tighter mt-1">Mission control</h1>
        </div>
        <Link
          to="/app/resumes"
          data-testid="dashboard-upload-cta"
          className="px-5 py-3 bg-black text-white font-mono text-xs uppercase tracking-widest btn-brutal border-2 border-black"
        >
          Upload resume →
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-0 border-2 border-black bg-white mb-10">
        <Kpi label="Resumes" value={c.resumes ?? 0} icon={FileText} testid="kpi-resumes" />
        <Kpi label="JD Matches" value={c.matches ?? 0} icon={Briefcase} testid="kpi-matches" />
        <Kpi label="Interview Sessions" value={c.interviews ?? 0} icon={Microphone} testid="kpi-interviews" />
        <Kpi label="Coding Attempts" value={c.coding_attempts ?? 0} icon={Code} testid="kpi-coding" last />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-0 border-2 border-black bg-white">
        {/* ATS Score trend */}
        <div className="lg:col-span-2 p-6 border-r-0 lg:border-r-2 border-black border-b-2 lg:border-b-0">
          <div className="flex items-end justify-between mb-4">
            <div>
              <div className="overline">ATS TREND</div>
              <h2 className="font-display text-2xl uppercase mt-1">Score over uploads</h2>
            </div>
            <div className="font-mono text-5xl tracking-tighter" data-testid="avg-ats-score">
              {data?.avg_ats_score ?? 0}<span className="text-zinc-400 text-2xl">/100</span>
            </div>
          </div>
          <div className="h-64">
            {seriesForChart.length === 0 ? (
              <EmptyChart msg="Upload a resume to start tracking your ATS score" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={seriesForChart} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid stroke="#E4E4E7" strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontFamily: "IBM Plex Mono", fontSize: 11 }} stroke="#09090B" />
                  <YAxis domain={[0, 100]} tick={{ fontFamily: "IBM Plex Mono", fontSize: 11 }} stroke="#09090B" />
                  <Tooltip contentStyle={{ borderRadius: 0, border: "2px solid black", fontFamily: "IBM Plex Mono", fontSize: 12 }} />
                  <Line type="monotone" dataKey="score" stroke="#000" strokeWidth={2.5} dot={{ r: 4, fill: "#000" }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Notifications */}
        <div className="p-6">
          <div className="overline">FEED</div>
          <h2 className="font-display text-2xl uppercase mt-1 mb-4">Notifications</h2>
          {notifs.length === 0 ? (
            <p className="text-sm text-zinc-500 font-mono">No notifications yet.</p>
          ) : (
            <ul className="space-y-3 max-h-64 overflow-auto" data-testid="notifications-list">
              {notifs.map((n) => (
                <li key={n.id} className="border-l-2 border-black pl-3">
                  <div className="text-sm font-semibold">{n.title}</div>
                  <div className="text-xs text-zinc-600">{n.body}</div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 mt-1">
                    {new Date(n.created_at).toLocaleString()}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Skills */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 border-2 border-t-0 border-black bg-white">
        <div className="p-6 lg:border-r-2 border-black border-b-2 lg:border-b-0">
          <div className="overline">SKILLS</div>
          <h2 className="font-display text-2xl uppercase mt-1 mb-4">Top extracted skills</h2>
          <div className="h-64">
            {skills.length === 0 ? (
              <EmptyChart msg="No skills extracted yet" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={skills} margin={{ top: 10, right: 10, left: -20, bottom: 30 }}>
                  <CartesianGrid stroke="#E4E4E7" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="skill" angle={-30} textAnchor="end" tick={{ fontFamily: "IBM Plex Mono", fontSize: 10 }} stroke="#09090B" />
                  <YAxis allowDecimals={false} tick={{ fontFamily: "IBM Plex Mono", fontSize: 11 }} stroke="#09090B" />
                  <Tooltip contentStyle={{ borderRadius: 0, border: "2px solid black", fontFamily: "IBM Plex Mono", fontSize: 12 }} />
                  <Bar dataKey="count" fill="#000" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="p-6">
          <div className="overline">QUICK ACTIONS</div>
          <h2 className="font-display text-2xl uppercase mt-1 mb-6">What's next</h2>
          <div className="space-y-3">
            <QuickAction to="/app/resumes" title="Upload another resume" testid="qa-upload" />
            <QuickAction to="/app/job-match" title="Match against a JD" testid="qa-match" />
            <QuickAction to="/app/interview" title="Generate interview questions" testid="qa-interview" />
            <QuickAction to="/app/coding" title="Solve a coding problem" testid="qa-coding" />
          </div>
        </div>
      </div>
    </div>
  );
}

function Kpi({ label, value, icon: Icon, testid, last }) {
  return (
    <div className={`p-6 border-r-2 ${last ? "lg:border-r-0" : ""} border-b-2 lg:border-b-0 border-black last:border-r-0`}>
      <div className="flex items-start justify-between">
        <div>
          <div className="overline">{label}</div>
          <div className="font-mono text-5xl tracking-tighter mt-2" data-testid={testid}>{value}</div>
        </div>
        <Icon size={22} weight="bold" />
      </div>
    </div>
  );
}

function QuickAction({ to, title, testid }) {
  return (
    <Link
      to={to}
      data-testid={testid}
      className="flex items-center justify-between border-2 border-black bg-white px-4 py-3 btn-brutal text-sm"
    >
      <span className="font-mono uppercase tracking-widest">{title}</span>
      <ArrowUpRight size={16} weight="bold" />
    </Link>
  );
}

function EmptyChart({ msg }) {
  return (
    <div className="h-full flex items-center justify-center border border-dashed border-zinc-300">
      <span className="overline">{msg}</span>
    </div>
  );
}
