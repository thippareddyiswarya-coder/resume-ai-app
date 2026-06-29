import { useEffect, useState } from "react";
import api from "@/lib/api";
import {
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid,
  AreaChart, Area,
} from "recharts";

export default function Analytics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    (async () => {
      const { data } = await api.get("/dashboard/summary");
      setData(data);
    })();
  }, []);

  if (!data) return <div className="p-12 overline anim-pulse">Loading analytics…</div>;

  const scores = (data.score_series || []).map((s, i) => ({ name: `R${i + 1}`, score: s.score }));
  const activity = data.activity || [];

  return (
    <div className="p-8 lg:p-12 anim-fade-up">
      <div className="overline">ANALYTICS · 06</div>
      <h1 className="font-display text-4xl lg:text-5xl uppercase tracking-tighter mt-1">Trends & analytics</h1>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-0 border-2 border-black bg-white">
        <div className="p-6 lg:border-r-2 border-black border-b-2 lg:border-b-0">
          <div className="overline">ATS SCORE TRAJECTORY</div>
          <div className="h-72 mt-4">
            {scores.length === 0 ? (
              <Empty msg="No data yet" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={scores}>
                  <CartesianGrid stroke="#E4E4E7" strokeDasharray="3 3" />
                  <XAxis dataKey="name" stroke="#09090B" tick={{ fontFamily: "IBM Plex Mono", fontSize: 11 }} />
                  <YAxis domain={[0, 100]} stroke="#09090B" tick={{ fontFamily: "IBM Plex Mono", fontSize: 11 }} />
                  <Tooltip contentStyle={{ border: "2px solid #000", borderRadius: 0, fontFamily: "IBM Plex Mono", fontSize: 12 }} />
                  <Area type="monotone" dataKey="score" stroke="#000" fill="#09090B" fillOpacity={0.15} strokeWidth={2.5} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
        <div className="p-6">
          <div className="overline">7-DAY ACTIVITY</div>
          <div className="h-72 mt-4">
            {activity.length === 0 ? (
              <Empty msg="No activity yet" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activity}>
                  <CartesianGrid stroke="#E4E4E7" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" stroke="#09090B" tick={{ fontFamily: "IBM Plex Mono", fontSize: 10 }} />
                  <YAxis allowDecimals={false} stroke="#09090B" tick={{ fontFamily: "IBM Plex Mono", fontSize: 11 }} />
                  <Tooltip contentStyle={{ border: "2px solid #000", borderRadius: 0, fontFamily: "IBM Plex Mono", fontSize: 12 }} />
                  <Bar dataKey="count" fill="#000" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      <div className="mt-0 border-2 border-t-0 border-black bg-white p-6">
        <div className="overline mb-4">TOP SKILLS</div>
        <div className="flex flex-wrap gap-2" data-testid="analytics-skills">
          {(data.top_skills || []).map((s) => (
            <span key={s.skill} className="border border-black px-3 py-1 text-xs font-mono">
              {s.skill}<span className="text-zinc-500"> · {s.count}</span>
            </span>
          ))}
          {(data.top_skills || []).length === 0 && (
            <span className="text-sm text-zinc-500 font-mono">No skills detected yet.</span>
          )}
        </div>
      </div>
    </div>
  );
}

function Empty({ msg }) {
  return (
    <div className="h-full flex items-center justify-center border border-dashed border-zinc-300">
      <span className="overline">{msg}</span>
    </div>
  );
}
