import { Link } from "react-router-dom";

export default function Settings() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="font-heading text-2xl font-bold text-cloud">Settings</h1>
      <div className="card space-y-4">
        <Link to="/app/profile" className="block text-violet-light hover:underline">
          Edit profile & career goals →
        </Link>
        <div>
          <p className="text-sm text-slate">LLM provider</p>
          <p className="text-cloud">
            Configured via backend <code className="text-cyan">.env</code> (mock / gemini / openai).
            No keys are stored in the browser.
          </p>
        </div>
        <div>
          <p className="text-sm text-slate">Voice</p>
          <p className="text-cloud">
            Uses the browser Web Speech API (Chrome / Edge recommended). Microphone access is
            requested only when you start answering.
          </p>
        </div>
        <div>
          <p className="text-sm text-slate">Privacy</p>
          <p className="text-cloud text-sm">
            Resumes and interview history are stored only for your account. You can delete resumes
            from Resume Intelligence. Audio is processed in-browser for transcription unless you
            choose otherwise.
          </p>
        </div>
      </div>
    </div>
  );
}