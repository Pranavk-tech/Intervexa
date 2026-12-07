import { motion } from "framer-motion";
import { AvatarState } from "../../hooks/useSpeech";

interface Props {
  state: AvatarState;
  name?: string;
  statusText?: string;
}

/**
 * Lightweight local 2D avatar with:
 * - Eye blinking
 * - Mouth movement while speaking
 * - State-driven expressions (idle / listening / thinking / speaking / feedback)
 * No paid avatar service required. Architecture allows later swap to 3D/video.
 */
export default function VirtualInterviewer({ state, name = "Alex", statusText }: Props) {
  const isSpeaking = state === "speaking";
  const isListening = state === "listening";
  const isThinking = state === "thinking";

  const statusMap: Record<AvatarState, string> = {
    idle: "Ready",
    listening: "Listening…",
    thinking: "Thinking…",
    speaking: "Speaking…",
    feedback: "Reviewing",
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        {/* Soft glow ring */}
        <div
          className={`absolute -inset-3 rounded-full blur-xl transition-opacity duration-500 ${
            isSpeaking
              ? "bg-violet/40 opacity-100"
              : isListening
              ? "bg-cyan/30 opacity-100"
              : "bg-violet/20 opacity-60"
          }`}
        />
        <div className="relative h-56 w-56 overflow-hidden rounded-full border-2 border-violet/40 bg-gradient-to-b from-navy-100 to-navy-200 shadow-glow">
          {/* Face canvas */}
          <svg viewBox="0 0 200 200" className="h-full w-full">
            {/* Head shape */}
            <ellipse cx="100" cy="105" rx="72" ry="80" fill="#2A3350" />
            {/* Hair */}
            <path
              d="M40 90 Q40 30 100 28 Q160 30 160 90 Q155 55 100 50 Q45 55 40 90"
              fill="#1A2238"
            />
            {/* Ears */}
            <ellipse cx="32" cy="105" rx="10" ry="16" fill="#2A3350" />
            <ellipse cx="168" cy="105" rx="10" ry="16" fill="#2A3350" />

            {/* Eyes */}
            <g className={isThinking ? "" : "origin-center"}>
              <ellipse
                cx="72"
                cy="95"
                rx="12"
                ry={isThinking ? 4 : 10}
                fill="#F5F7FF"
                style={{ transformOrigin: "72px 95px" }}
                className={!isThinking ? "animate-blink" : ""}
              />
              <ellipse
                cx="128"
                cy="95"
                rx="12"
                ry={isThinking ? 4 : 10}
                fill="#F5F7FF"
                style={{ transformOrigin: "128px 95px" }}
                className={!isThinking ? "animate-blink" : ""}
              />
              {/* Pupils */}
              {!isThinking && (
                <>
                  <circle cx="74" cy="96" r="5" fill="#090D1B" />
                  <circle cx="130" cy="96" r="5" fill="#090D1B" />
                  <circle cx="76" cy="94" r="1.5" fill="#fff" />
                  <circle cx="132" cy="94" r="1.5" fill="#fff" />
                </>
              )}
            </g>

            {/* Brows */}
            <path
              d={isThinking ? "M58 78 Q72 72 86 78" : "M58 80 Q72 74 86 80"}
              stroke="#A99CFF"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d={isThinking ? "M114 78 Q128 72 142 78" : "M114 80 Q128 74 142 80"}
              stroke="#A99CFF"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
            />

            {/* Nose */}
            <path d="M100 105 L95 122 L105 122" stroke="#5A647A" strokeWidth="2" fill="none" strokeLinecap="round" />

            {/* Mouth – animated height when speaking */}
            <motion.ellipse
              cx="100"
              cy="145"
              rx="18"
              animate={{
                ry: isSpeaking ? [3, 10, 4, 12, 3, 8, 3] : state === "feedback" ? 6 : 3,
              }}
              transition={
                isSpeaking
                  ? { duration: 0.7, repeat: Infinity, ease: "easeInOut" }
                  : { duration: 0.3 }
              }
              fill={isSpeaking ? "#1A2238" : "#5A647A"}
            />
            {/* Soft smile when idle / feedback */}
            {!isSpeaking && state !== "thinking" && (
              <path
                d="M85 142 Q100 152 115 142"
                stroke="#A99CFF"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                opacity={0.7}
              />
            )}
          </svg>

          {/* Listening pulse ring */}
          {isListening && (
            <motion.div
              className="absolute inset-0 rounded-full border-2 border-cyan"
              animate={{ scale: [1, 1.08, 1], opacity: [0.6, 0.2, 0.6] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          )}
        </div>
      </div>

      <div className="text-center">
        <p className="font-heading text-lg font-semibold text-cloud">{name}</p>
        <p className="text-sm text-cyan">{statusText || statusMap[state]}</p>
      </div>
    </div>
  );
}