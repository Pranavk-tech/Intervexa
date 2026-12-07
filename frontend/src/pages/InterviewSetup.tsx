import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getTopics, getMyTopics, startInterview, listResumes } from "../services/api";
import clsx from "clsx";

const MODES = [
  { id: "friendly", label: "Friendly", desc: "Supportive, beginner-friendly" },
  { id: "strict", label: "Strict", desc: "Professional pressure, limited hints" },
  { id: "advanced", label: "Advanced", desc: "Deep conceptual & scenario questions" },
  { id: "resume", label: "Resume-based", desc: "Questions from your uploaded resume" },
  { id: "hr", label: "HR Interview", desc: "Behavioural & situational" },
  { id: "full_mock", label: "Full Mock", desc: "Intro → technical → projects → HR" },
];

const DURATIONS = [10, 20, 30, 45];
const ROLES = [
  "Machine Learning Engineer",
  "AI Engineer",
  "Generative AI Engineer",
  "Data Scientist",
  "Data Analyst",
  "Python Developer",
  "Software Engineer",
  "NLP Engineer",
  "Computer Vision Engineer",
];

export default function InterviewSetup() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("friendly");
  const [role, setRole] = useState(ROLES[0]);
  const [duration, setDuration] = useState(20);
  const [topics, setTopics] = useState<any[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [resumes, setResumes] = useState<any[]>([]);
  const [resumeId, setResumeId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getTopics().then((r) => setTopics(r.data));
    getMyTopics().then((r) => {
      const completed = r.data.filter((u: any) => u.completion_status).map((u: any) => u.topic_id);
      setSelected(completed.slice(0, 5));
    });
    listResumes()
      .then((r) => {
        setResumes(r.data);
        if (r.data[0]) setResumeId(r.data[0].id);
      })
      .catch(() => {});
  }, []);

  const toggle = (id: number) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const onStart = async () => {
    setError("");
    setLoading(true);
    try {
      const { data } = await startInterview({
        interview_mode: mode,
        target_role: role,
        duration_minutes: duration,
        topic_ids: selected,
        resume_id: mode === "resume" || mode === "full_mock" ? resumeId : null,
      });
      navigate(`/app/interview/studio/${data.interview.id}`, { state: data });
    } catch (err: any) {
      setError(err.response?.data?.detail || "Could not start interview");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-cloud">Interview setup</h1>
        <p className="mt-1 text-slate">Configure mode, role, topics and duration</p>
      </div>

      {/* Mode */}
      <section className="space-y-3">
        <h2 className="font-heading font-semibold text-cloud">Mode</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={clsx(
                "card text-left transition",
                mode === m.id ? "border-violet bg-violet/10" : "hover:border-navy-300"
              )}
            >
              <p className="font-medium text-cloud">{m.label}</p>
              <p className="text-sm text-slate">{m.desc}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Role & duration */}
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label className="label">Target role</label>
          <select className="input" value={role} onChange={(e) => setRole(e.target.value)}>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Duration</label>
          <div className="flex flex-wrap gap-2">
            {DURATIONS.map((d) => (
              <button
                key={d}
                onClick={() => setDuration(d)}
                className={clsx(
                  "rounded-xl px-4 py-2 text-sm font-medium",
                  duration === d ? "bg-violet text-white" : "bg-navy-100 text-slate"
                )}
              >
                {d} min
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Resume for resume modes */}
      {(mode === "resume" || mode === "full_mock") && (
        <div>
          <label className="label">Resume</label>
          {resumes.length === 0 ? (
            <p className="text-sm text-slate">
              No resume uploaded.{" "}
              <a href="/app/resume" className="text-violet-light underline">
                Upload one
              </a>
            </p>
          ) : (
            <select
              className="input"
              value={resumeId ?? ""}
              onChange={(e) => setResumeId(Number(e.target.value))}
            >
              {resumes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.original_filename}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {/* Topics */}
      <section className="space-y-3">
        <h2 className="font-heading font-semibold text-cloud">Topics (optional)</h2>
        <div className="flex max-h-48 flex-wrap gap-2 overflow-y-auto">
          {topics.slice(0, 40).map((t) => (
            <button
              key={t.id}
              onClick={() => toggle(t.id)}
              className={clsx(
                "rounded-full px-3 py-1 text-xs font-medium",
                selected.includes(t.id)
                  ? "bg-violet text-white"
                  : "bg-navy-100 text-slate hover:text-cloud"
              )}
            >
              {t.topic_name}
            </button>
          ))}
        </div>
      </section>

      {error && <p className="text-sm text-red-300">{error}</p>}

      <button className="btn-primary" onClick={onStart} disabled={loading}>
        {loading ? "Starting…" : "Enter interview room"}
      </button>
    </div>
  );
}