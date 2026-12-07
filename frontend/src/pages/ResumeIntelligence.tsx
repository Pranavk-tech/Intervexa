import { useEffect, useState } from "react";
import { uploadResume, listResumes, confirmResume, deleteResume } from "../services/api";
import { Upload, Trash2, Check } from "lucide-react";

export default function ResumeIntelligence() {
  const [resumes, setResumes] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [editData, setEditData] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState("");

  const load = () =>
    listResumes().then((r) => {
      setResumes(r.data);
      if (r.data[0] && !selected) {
        setSelected(r.data[0]);
        setEditData(r.data[0].extracted_data);
      }
    });

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMsg("");
    try {
      const { data } = await uploadResume(file);
      setMsg("Parsed successfully. Review and confirm the extracted data.");
      setSelected(data);
      setEditData(data.extracted_data);
      await load();
    } catch (err: any) {
      setMsg(err.response?.data?.detail || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const onConfirm = async () => {
    if (!selected || !editData) return;
    await confirmResume(selected.id, editData);
    setMsg("Resume confirmed. You can use it in Resume-based interviews.");
    load();
  };

  const onDelete = async (id: number) => {
    await deleteResume(id);
    setSelected(null);
    setEditData(null);
    load();
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-cloud">Resume Intelligence</h1>
        <p className="mt-1 text-slate">
          Upload a PDF. We extract skills and projects to generate personalized interview questions.
          We never invent experience that is not on your resume.
        </p>
      </div>

      <label className="card flex cursor-pointer flex-col items-center gap-3 border-dashed border-violet/40 py-10 hover:border-violet">
        <Upload className="text-violet-light" size={28} />
        <span className="text-sm text-slate">
          {uploading ? "Uploading & parsing…" : "Drop PDF or click to upload (max 5MB)"}
        </span>
        <input type="file" accept=".pdf" className="hidden" onChange={onFile} disabled={uploading} />
      </label>
      {msg && <p className="text-sm text-cyan">{msg}</p>}

      {resumes.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {resumes.map((r) => (
            <button
              key={r.id}
              onClick={() => {
                setSelected(r);
                setEditData(r.extracted_data);
              }}
              className={`rounded-xl px-3 py-1.5 text-sm ${
                selected?.id === r.id ? "bg-violet text-white" : "bg-navy-100 text-slate"
              }`}
            >
              {r.original_filename}
              {r.is_confirmed ? " ✓" : ""}
            </button>
          ))}
        </div>
      )}

      {editData && (
        <div className="card space-y-4">
          <h2 className="font-heading font-semibold text-cloud">Extracted data (editable)</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Name</label>
              <input
                className="input"
                value={editData.name || ""}
                onChange={(e) => setEditData({ ...editData, name: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Email</label>
              <input
                className="input"
                value={editData.email || ""}
                onChange={(e) => setEditData({ ...editData, email: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="label">Skills (comma-separated)</label>
            <input
              className="input"
              value={(editData.skills || []).join(", ")}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  skills: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                })
              }
            />
          </div>
          <div>
            <label className="label">Projects</label>
            <pre className="max-h-40 overflow-auto rounded-xl bg-navy-100 p-3 text-xs text-slate">
              {JSON.stringify(editData.projects || [], null, 2)}
            </pre>
          </div>
          <div className="flex gap-3">
            <button className="btn-primary" onClick={onConfirm}>
              <Check size={16} /> Confirm
            </button>
            {selected && (
              <button className="btn-ghost text-red-300" onClick={() => onDelete(selected.id)}>
                <Trash2 size={16} /> Delete
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}