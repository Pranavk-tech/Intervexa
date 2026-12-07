import { useNavigate } from "react-router-dom";
import { startInterview } from "../services/api";
import { useState } from "react";

const LEVELS = [
  { level: 1, title: "Beginner Practice", desc: "Friendly questions, no time pressure" },
  { level: 2, title: "Guided Practice", desc: "Optional hints available" },
  { level: 3, title: "Conversational Practice", desc: "Natural follow-ups" },
  { level: 4, title: "Timed Interview", desc: "Answer within a time limit" },
  { level: 5, title: "Strict Interview", desc: "Realistic pressure, no hints" },
  { level: 6, title: "Full Mock Interview", desc: "Complete end-to-end simulation" },
];

export default function ConfidenceLab() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState<number | null>(null);

  const start = async (level: number) => {
    setLoading(level);
    try {
      const mode = level >= 5 ? "strict" : level >= 3 ? "advanced" : "friendly";
      const { data } = await startInterview({
        interview_mode: "confidence",
        target_role: "Software Engineer",
        duration_minutes: level >= 4 ? 20 : 15,
        confidence_level: level,
        topic_ids: [],
      });
      navigate(`/app/interview/studio/${data.interview.id}`, { state: data });
    } catch {
      setLoading(null);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-cloud">Confidence Lab</h1>
        <p className="mt-1 text-slate">
          Progressive training to become comfortable facing an interviewer. Start at level 1 and work up.
        </p>
      </div>
      <div className="space-y-3">
        {LEVELS.map((l) => (
          <button
            key={l.level}
            onClick={() => start(l.level)}
            disabled={loading !== null}
            className="card flex w-full items-center gap-4 text-left transition hover:border-violet/40"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet/20 font-heading font-bold text-violet-light">
              {l.level}
            </span>
            <div className="flex-1">
              <p className="font-medium text-cloud">{l.title}</p>
              <p className="text-sm text-slate">{l.desc}</p>
            </div>
            <span className="text-sm text-violet-light">
              {loading === l.level ? "Starting…" : "Start"}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}