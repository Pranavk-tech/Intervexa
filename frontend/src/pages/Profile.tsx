import { useEffect, useState } from "react";
import { getProfile, updateProfile } from "../services/api";

const LEVELS = ["fresher", "junior", "mid", "senior"];
const DIFFS = ["easy", "medium", "hard"];
const ROLES = [
  "Machine Learning Engineer",
  "AI Engineer",
  "Generative AI Engineer",
  "Data Scientist",
  "Python Developer",
  "Software Engineer",
  "NLP Engineer",
  "Computer Vision Engineer",
];

export default function Profile() {
  const [form, setForm] = useState<any>({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getProfile().then((r) => setForm(r.data)).catch(() => {});
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="font-heading text-2xl font-bold text-cloud">Profile</h1>
      <form onSubmit={save} className="card space-y-4">
        <div>
          <label className="label">Full name</label>
          <input
            className="input"
            value={form.full_name || ""}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
          />
        </div>
        <div>
          <label className="label">Education</label>
          <input
            className="input"
            value={form.education || ""}
            onChange={(e) => setForm({ ...form, education: e.target.value })}
          />
        </div>
        <div>
          <label className="label">Experience level</label>
          <select
            className="input"
            value={form.experience_level || "fresher"}
            onChange={(e) => setForm({ ...form, experience_level: e.target.value })}
          >
            {LEVELS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Target role</label>
          <select
            className="input"
            value={form.target_role || ""}
            onChange={(e) => setForm({ ...form, target_role: e.target.value })}
          >
            <option value="">Select…</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Preferred difficulty</label>
          <select
            className="input"
            value={form.preferred_difficulty || "medium"}
            onChange={(e) => setForm({ ...form, preferred_difficulty: e.target.value })}
          >
            {DIFFS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Technical skills</label>
          <input
            className="input"
            value={form.technical_skills || ""}
            onChange={(e) => setForm({ ...form, technical_skills: e.target.value })}
            placeholder="Python, ML, Transformers…"
          />
        </div>
        <div>
          <label className="label">Career goals</label>
          <textarea
            className="input min-h-[80px]"
            value={form.career_goals || ""}
            onChange={(e) => setForm({ ...form, career_goals: e.target.value })}
          />
        </div>
        <button type="submit" className="btn-primary">
          {saved ? "Saved" : "Save profile"}
        </button>
      </form>
    </div>
  );
}