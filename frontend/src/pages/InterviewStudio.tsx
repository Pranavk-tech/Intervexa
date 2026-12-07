import { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { Mic, MicOff, Type, Send, Square, RotateCcw, CheckCircle2, AlertCircle, XCircle } from "lucide-react";
import VirtualInterviewer from "../components/avatar/VirtualInterviewer";
import { useSpeechRecognition, useSpeechSynthesis, AvatarState } from "../hooks/useSpeech";
import { submitAnswer, endInterview } from "../services/api";

function verdictFromScore(total: number, verdict?: string): { label: string; color: string; Icon: typeof CheckCircle2 } {
  if (verdict === "skipped") {
    return { label: "Skipped — moving on", color: "text-slate border-slate/40 bg-navy-100", Icon: AlertCircle };
  }
  if (total >= 75) return { label: "Correct — strong answer", color: "text-emerald-400 border-emerald-500/40 bg-emerald-500/10", Icon: CheckCircle2 };
  if (total >= 50) return { label: "Partially correct", color: "text-amber-300 border-amber-500/40 bg-amber-500/10", Icon: AlertCircle };
  return { label: "Needs improvement", color: "text-red-300 border-red-500/40 bg-red-500/10", Icon: XCircle };
}

export default function InterviewStudio() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const initial = location.state as any;

  const [session, setSession] = useState(initial);
  const [avatarState, setAvatarState] = useState<AvatarState>("speaking");
  const [textMode, setTextMode] = useState(false);
  const [input, setInput] = useState("");
  const [lastEval, setLastEval] = useState<any>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [timer, setTimer] = useState(initial?.remaining_seconds ?? 1200);
  const [ended, setEnded] = useState(false);
  const [report, setReport] = useState<any>(null);
  const [scoresSoFar, setScoresSoFar] = useState<number[]>([]);

  const { transcript, setTranscript, listening, start, stop, supported: sttOk, error: sttError } =
    useSpeechRecognition();
  const { speak, stop: stopSpeak, speaking } = useSpeechSynthesis();
  const askedRef = useRef<string>("");
  const autoSubmitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const submittingRef = useRef(false);

  // Speak current question on load / change
  useEffect(() => {
    const q = session?.current_question?.question_text || session?.interviewer_message;
    if (q && q !== askedRef.current && !ended && !showFeedback) {
      askedRef.current = q;
      setAvatarState("speaking");
      speak(q, () => setAvatarState("idle"));
    }
  }, [session?.current_question?.id, showFeedback]);

  // Timer
  useEffect(() => {
    if (ended) return;
    const t = setInterval(() => {
      setTimer((s: number) => {
        if (s <= 1) {
          clearInterval(t);
          handleEnd();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [ended]);

  useEffect(() => {
    if (listening) setAvatarState("listening");
    else if (speaking) setAvatarState("speaking");
  }, [listening, speaking]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  const handleSubmit = useCallback(async (overrideText?: string) => {
    if (submittingRef.current) return;
    const text = (overrideText ?? (textMode ? input : transcript)).trim();
    if (!text || !id) return;

    submittingRef.current = true;
    setSubmitting(true);
    setAvatarState("thinking");
    setShowFeedback(false);
    stop();
    stopSpeak();
    if (autoSubmitTimer.current) {
      clearTimeout(autoSubmitTimer.current);
      autoSubmitTimer.current = null;
    }

    try {
      const { data } = await submitAnswer(Number(id), {
        transcript: text,
        filler_word_count: (text.match(/\b(um|uh|like|you know)\b/gi) || []).length,
      });

      const evaluation = data.evaluation || null;
      setLastEval(evaluation);
      setShowFeedback(true);
      setAvatarState("feedback");

      if (evaluation?.total != null) {
        setScoresSoFar((prev) => [...prev, evaluation.total]);
      }

      // Speak short verdict so user hears feedback
      const total = evaluation?.total ?? 0;
      const verdict =
        total >= 75 ? "Good answer." : total >= 50 ? "Partially correct." : "That needs more work.";
      const shortExplain = (evaluation?.explanation || "").slice(0, 160);
      speak(`${verdict} ${shortExplain}`, () => {
        // After feedback is spoken, move to next question
        setTimeout(() => {
          setShowFeedback(false);
          setSession(data);
          setInput("");
          setTranscript("");
          setAvatarState("speaking");
        }, 400);
      });
    } catch (e) {
      console.error(e);
      setAvatarState("idle");
      setShowFeedback(false);
    } finally {
      setSubmitting(false);
      submittingRef.current = false;
    }
  }, [textMode, input, transcript, id, stop, stopSpeak, speak, setTranscript]);

  // Auto-submit when user stops the microphone and there is speech
  useEffect(() => {
    if (listening || textMode || submitting || showFeedback) return;
    if (!transcript.trim()) return;

    // User just stopped talking — wait 1.2s then auto-submit
    if (autoSubmitTimer.current) clearTimeout(autoSubmitTimer.current);
    autoSubmitTimer.current = setTimeout(() => {
      if (transcript.trim() && !submittingRef.current) {
        handleSubmit(transcript);
      }
    }, 1200);

    return () => {
      if (autoSubmitTimer.current) clearTimeout(autoSubmitTimer.current);
    };
  }, [listening, transcript, textMode, submitting, showFeedback, handleSubmit]);

  const handleEnd = async () => {
    if (!id || ended) return;
    setEnded(true);
    stop();
    stopSpeak();
    try {
      const { data } = await endInterview(Number(id));
      setReport(data);
    } catch {
      navigate("/app/history");
    }
  };

  const avgScore =
    scoresSoFar.length > 0
      ? Math.round(scoresSoFar.reduce((a, b) => a + b, 0) / scoresSoFar.length)
      : null;

  if (ended && report) {
    const finalScore =
      session?.interview?.overall_score != null
        ? Math.round(session.interview.overall_score)
        : avgScore;

    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="font-heading text-2xl font-bold text-cloud">Interview complete</h1>
        <div className="card space-y-4">
          {finalScore != null && (
            <p className="text-3xl font-bold text-violet-light">{finalScore} / 100</p>
          )}
          {report.overall_feedback && <p className="text-slate">{report.overall_feedback}</p>}
          {report.strengths?.length > 0 && (
            <div>
              <h3 className="font-semibold text-cloud">Strengths</h3>
              <ul className="mt-1 list-disc pl-5 text-sm text-slate">
                {report.strengths.map((s: string, i: number) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}
          {report.weaknesses?.length > 0 && (
            <div>
              <h3 className="font-semibold text-cloud">Areas to improve</h3>
              <ul className="mt-1 list-disc pl-5 text-sm text-slate">
                {report.weaknesses.map((s: string, i: number) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}
          {report.improvement_plan && (
            <div className="rounded-xl bg-navy-100 p-4">
              <h3 className="font-semibold text-cyan">Improvement plan</h3>
              <p className="mt-1 text-sm text-slate">{report.improvement_plan}</p>
            </div>
          )}
          <p className="text-xs text-slate">
            This score is saved. Open Dashboard or Insights to see updated averages and history.
          </p>
        </div>
        <div className="flex gap-3">
          <button className="btn-primary" onClick={() => navigate("/app/dashboard")}>
            Dashboard
          </button>
          <button className="btn-secondary" onClick={() => navigate("/app/history")}>
            History
          </button>
        </div>
      </div>
    );
  }

  const questionText =
    session?.current_question?.question_text || session?.interviewer_message || "…";

  const verdict = lastEval?.total != null ? verdictFromScore(lastEval.total, lastEval.verdict) : null;

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 lg:flex-row">
      {/* Left: Avatar + controls */}
      <div className="flex flex-1 flex-col items-center gap-6">
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-navy-100 px-3 py-1 text-sm text-slate">
              {formatTime(timer)}
            </span>
            {avgScore != null && (
              <span className="rounded-full bg-violet/20 px-3 py-1 text-sm text-violet-light">
                Avg so far: {avgScore}
              </span>
            )}
          </div>
          <button onClick={handleEnd} className="btn-ghost text-sm text-red-300">
            <Square size={14} /> End interview
          </button>
        </div>

        <VirtualInterviewer state={avatarState} name="Alex" />

        <div className="w-full max-w-md rounded-2xl border border-navy-200 bg-navy-50 p-4">
          <p className="text-xs uppercase tracking-wide text-slate">Current question</p>
          <p className="mt-2 text-cloud">{questionText}</p>
        </div>

        {/* Voice / text controls */}
        {!showFeedback && (
          <div className="flex flex-wrap items-center justify-center gap-3">
            {!textMode && sttOk && (
              <button
                className={listening ? "btn-primary bg-cyan text-navy" : "btn-primary"}
                onClick={() => {
                  if (listening) {
                    stop(); // stopping triggers auto-submit via useEffect
                  } else {
                    setTranscript("");
                    start();
                  }
                }}
                disabled={submitting || speaking}
              >
                {listening ? <MicOff size={18} /> : <Mic size={18} />}
                {listening ? "I'm done speaking" : "Answer with mic"}
              </button>
            )}
            <button
              className="btn-secondary"
              onClick={() => {
                setTextMode(!textMode);
                stop();
              }}
            >
              <Type size={16} /> {textMode ? "Voice mode" : "Text mode"}
            </button>
            <button
              className="btn-ghost"
              onClick={() => {
                setAvatarState("speaking");
                speak(questionText, () => setAvatarState("idle"));
              }}
              title="Replay question"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        )}
        {sttError && <p className="text-xs text-red-300">{sttError}</p>}
        {!sttOk && !textMode && (
          <p className="text-xs text-slate">Speech recognition not available — use text mode.</p>
        )}
        {!textMode && !showFeedback && (
          <p className="text-center text-xs text-slate">
            Speak your answer, then click <strong className="text-cloud">I&apos;m done speaking</strong>.
            It submits automatically.
          </p>
        )}
      </div>

      {/* Right: transcript + eval */}
      <div className="w-full space-y-4 lg:w-96">
        {!showFeedback && (
          <div className="card min-h-[140px]">
            <p className="text-xs uppercase tracking-wide text-slate">Your answer</p>
            {textMode ? (
              <>
                <textarea
                  className="input mt-2 min-h-[100px] resize-y"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit();
                    }
                  }}
                  placeholder="Type your answer… (Enter to submit)"
                  disabled={submitting}
                />
                {input.trim() && (
                  <button
                    className="btn-primary mt-3 w-full"
                    onClick={() => handleSubmit()}
                    disabled={submitting}
                  >
                    <Send size={16} /> {submitting ? "Evaluating…" : "Submit answer"}
                  </button>
                )}
              </>
            ) : (
              <p className="mt-2 min-h-[80px] text-sm text-cloud">
                {transcript ||
                  (listening
                    ? "Listening… speak clearly"
                    : submitting
                    ? "Evaluating your answer…"
                    : "Press “Answer with mic”, speak, then “I’m done speaking”")}
              </p>
            )}
          </div>
        )}

        {/* Explicit correct / partial / wrong feedback */}
        {showFeedback && lastEval && verdict && (
          <div className={`card space-y-3 border ${verdict.color}`}>
            <div className="flex items-center gap-2">
              <verdict.Icon size={22} />
              <p className="font-heading text-lg font-semibold">{verdict.label}</p>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate">Score</span>
              <span className="text-2xl font-bold text-cloud">
                {Math.round(lastEval.total ?? 0)}
                <span className="text-sm font-normal text-slate"> / 100</span>
              </span>
            </div>

            {lastEval.score_breakdown || lastEval.technical_correctness != null ? (
              <div className="grid grid-cols-2 gap-1 text-xs text-slate">
                <span>Technical: {Math.round(lastEval.technical_correctness ?? 0)}/40</span>
                <span>Concept: {Math.round(lastEval.conceptual_understanding ?? 0)}/20</span>
                <span>Complete: {Math.round(lastEval.completeness ?? 0)}/15</span>
                <span>Examples: {Math.round(lastEval.practical_examples ?? 0)}/10</span>
              </div>
            ) : null}

            {lastEval.explanation && (
              <p className="text-sm text-cloud">{lastEval.explanation}</p>
            )}

            {lastEval.missing_concepts?.length > 0 && (
              <div>
                <p className="text-xs font-medium text-slate">Missing concepts</p>
                <ul className="mt-1 list-disc pl-4 text-xs text-slate">
                  {lastEval.missing_concepts.map((c: string, i: number) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
            )}

            {lastEval.incorrect_statements?.length > 0 && (
              <div>
                <p className="text-xs font-medium text-red-300">Incorrect points</p>
                <ul className="mt-1 list-disc pl-4 text-xs text-slate">
                  {lastEval.incorrect_statements.map((c: string, i: number) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
            )}

            {lastEval.ideal_answer && (
              <div className="rounded-xl bg-navy-100 p-3">
                <p className="text-xs font-medium text-cyan">Ideal answer</p>
                <p className="mt-1 text-xs text-slate">{lastEval.ideal_answer}</p>
              </div>
            )}

            {lastEval.suggestions?.length > 0 && (
              <ul className="list-disc pl-4 text-xs text-slate">
                {lastEval.suggestions.map((s: string, i: number) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            )}

            <p className="text-center text-xs text-slate">Next question starting…</p>
          </div>
        )}

        <p className="text-center text-xs text-slate">
          Questions answered: {session?.questions_answered ?? scoresSoFar.length}
        </p>
      </div>
    </div>
  );
}
