import { useEffect, useState } from "react";
import { listInterviews, getReport } from "../services/api";
import { Link } from "react-router-dom";

export default function InterviewHistory() {
  const [list, setList] = useState<any[]>([]);
  const [report, setReport] = useState<any>(null);

  useEffect(() => {
    listInterviews().then((r) => setList(r.data)).catch(() => {});
  }, []);

  const viewReport = async (id: number) => {
    try {
      const { data } = await getReport(id);
      setReport({ ...data, interview_id: id });
    } catch {
      setReport(null);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-cloud">Interview History</h1>
        <p className="mt-1 text-slate">Past sessions and reports</p>
      </div>

      {list.length === 0 ? (
        <div className="card text-center text-slate">
          No interviews yet.{" "}
          <Link to="/app/interview/setup" className="text-violet-light underline">
            Start one
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((i) => (
            <div key={i.id} className="card flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium text-cloud capitalize">
                  {i.interview_mode.replace("_", " ")} · {i.target_role || "General"}
                </p>
                <p className="text-xs text-slate">
                  {i.start_time ? new Date(i.start_time).toLocaleString() : ""} · {i.status}
                </p>
              </div>
              <div className="flex items-center gap-3">
                {i.overall_score != null && (
                  <span className="font-heading text-lg font-bold text-violet-light">
                    {Math.round(i.overall_score)}
                  </span>
                )}
                {i.status === "completed" && (
                  <button className="btn-secondary text-sm" onClick={() => viewReport(i.id)}>
                    Report
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {report && (
        <div className="card space-y-3 border-violet/30">
          <h2 className="font-heading font-semibold text-cloud">Report</h2>
          {report.overall_feedback && <p className="text-sm text-slate">{report.overall_feedback}</p>}
          {report.improvement_plan && (
            <p className="rounded-xl bg-navy-100 p-3 text-sm text-cyan">{report.improvement_plan}</p>
          )}
          <button className="btn-ghost text-sm" onClick={() => setReport(null)}>
            Close
          </button>
        </div>
      )}
    </div>
  );
}