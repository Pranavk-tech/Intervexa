import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Mic, BookOpen, FileText, Sparkles, TrendingUp } from "lucide-react";
import { getDashboard } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboard()
      .then((r) => setData(r.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  const stats = [
    { label: "Interviews", value: data?.total_interviews ?? 0 },
    { label: "Avg score", value: data?.average_score ?? "—" },
    { label: "Best score", value: data?.highest_score ?? "—" },
    { label: "Questions", value: data?.total_questions_answered ?? 0 },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-cloud">
          Welcome{user?.username ? `, ${user.username}` : ""}
        </h1>
        <p className="mt-1 text-slate">Your interview readiness at a glance</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card py-4">
            <p className="text-sm text-slate">{s.label}</p>
            <p className="mt-1 font-heading text-2xl font-bold text-cloud">
              {loading ? "…" : s.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          { to: "/app/interview/setup", icon: Mic, title: "Start interview", desc: "Choose mode & topics" },
          { to: "/app/learning", icon: BookOpen, title: "My Learning", desc: "Track topics" },
          { to: "/app/confidence", icon: Sparkles, title: "Confidence Lab", desc: "Progressive practice" },
          { to: "/app/resume", icon: FileText, title: "Resume", desc: "Personalized questions" },
        ].map((a) => (
          <Link key={a.to} to={a.to} className="card group transition hover:border-violet/50">
            <a.icon className="text-violet-light" size={22} />
            <h3 className="mt-3 font-heading font-semibold text-cloud group-hover:text-violet-light">
              {a.title}
            </h3>
            <p className="mt-1 text-sm text-slate">{a.desc}</p>
          </Link>
        ))}
      </div>

      {data?.improvement_plan && (
        <div className="card border-cyan/20">
          <div className="flex items-center gap-2 text-cyan">
            <TrendingUp size={18} />
            <h2 className="font-heading font-semibold">Your improvement plan</h2>
          </div>
          <p className="mt-2 text-sm text-slate">{data.improvement_plan}</p>
        </div>
      )}
    </div>
  );
}