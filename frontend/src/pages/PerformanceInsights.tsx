import { useEffect, useState } from "react";
import { getDashboard } from "../services/api";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
} from "recharts";

export default function PerformanceInsights() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    getDashboard().then((r) => setData(r.data)).catch(() => {});
  }, []);

  if (!data) {
    return <div className="text-slate">Loading insights…</div>;
  }

  const trend = (data.history || [])
    .slice()
    .reverse()
    .map((h: any, i: number) => ({
      name: `#${i + 1}`,
      score: h.score ?? 0,
    }));

  const topicBars = (data.topic_performance || [])
    .filter((t: any) => t.score > 0)
    .slice(0, 8)
    .map((t: any) => ({ name: t.topic.slice(0, 12), score: t.score }));

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-cloud">Performance Insights</h1>
        <p className="mt-1 text-slate">Scores, trends, and where to focus next</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card">
          <p className="text-sm text-slate">Average score</p>
          <p className="text-3xl font-bold text-violet-light">{data.average_score}</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate">Highest</p>
          <p className="text-3xl font-bold text-cyan">{data.highest_score}</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate">Interviews done</p>
          <p className="text-3xl font-bold text-cloud">{data.total_interviews}</p>
        </div>
      </div>

      {trend.length > 0 && (
        <div className="card">
          <h2 className="mb-4 font-heading font-semibold text-cloud">Score trend</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={trend}>
              <CartesianGrid stroke="#232B45" />
              <XAxis dataKey="name" stroke="#8992A8" fontSize={12} />
              <YAxis domain={[0, 100]} stroke="#8992A8" fontSize={12} />
              <Tooltip
                contentStyle={{ background: "#1A2238", border: "1px solid #232B45" }}
              />
              <Line type="monotone" dataKey="score" stroke="#7867FF" strokeWidth={2} dot />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {topicBars.length > 0 && (
        <div className="card">
          <h2 className="mb-4 font-heading font-semibold text-cloud">Topic performance</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={topicBars}>
              <CartesianGrid stroke="#232B45" />
              <XAxis dataKey="name" stroke="#8992A8" fontSize={11} />
              <YAxis domain={[0, 100]} stroke="#8992A8" fontSize={12} />
              <Tooltip
                contentStyle={{ background: "#1A2238", border: "1px solid #232B45" }}
              />
              <Bar dataKey="score" fill="#35D6E8" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {data.improvement_plan && (
        <div className="card border-cyan/30">
          <h2 className="font-heading font-semibold text-cyan">Your improvement plan</h2>
          <p className="mt-2 text-sm text-slate">{data.improvement_plan}</p>
          {data.weakest_topics?.length > 0 && (
            <p className="mt-2 text-xs text-slate">
              Weakest: {data.weakest_topics.map((t: any) => t.topic).join(", ")}
            </p>
          )}
        </div>
      )}
    </div>
  );
}