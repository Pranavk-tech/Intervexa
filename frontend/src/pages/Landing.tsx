import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Mic, Brain, BarChart3, FileText, Sparkles, ArrowRight } from "lucide-react";
import Logo from "../components/layout/Logo";
import VirtualInterviewer from "../components/avatar/VirtualInterviewer";

const features = [
  {
    icon: Mic,
    title: "Voice-first interviews",
    desc: "Speak naturally. The AI interviewer listens, evaluates, and responds in real time.",
  },
  {
    icon: Brain,
    title: "Adaptive AI engine",
    desc: "Follow-ups, difficulty adaptation, and topic-aware questions that feel like a real technical discussion.",
  },
  {
    icon: FileText,
    title: "Resume intelligence",
    desc: "Upload your PDF. Get project-specific and experience-based questions — never invented details.",
  },
  {
    icon: Sparkles,
    title: "Confidence Lab",
    desc: "Progressive levels from friendly practice to full mock interviews under realistic pressure.",
  },
  {
    icon: BarChart3,
    title: "Performance insights",
    desc: "Transparent scoring, weak-topic detection, and a personalized improvement plan.",
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-navy">
      {/* Nav */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Logo />
        <div className="flex items-center gap-3">
          <Link to="/login" className="btn-ghost text-sm">
            Log in
          </Link>
          <Link to="/signup" className="btn-primary text-sm">
            Start Practising
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-2 md:items-center md:py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p className="mb-3 text-sm font-medium uppercase tracking-widest text-cyan">
            AI Interviewer
          </p>
          <h1 className="font-heading text-4xl font-bold leading-tight text-cloud md:text-5xl">
            Face the interview.
            <br />
            <span className="text-violet-light">Own the opportunity.</span>
          </h1>
          <p className="mt-5 max-w-md text-lg text-slate">
            Practise with your personal AI interviewer, improve your technical knowledge, and build
            the confidence to succeed.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/signup" className="btn-primary">
              Start Practising <ArrowRight size={18} />
            </Link>
            <a href="#features" className="btn-secondary">
              Explore Features
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="flex justify-center"
        >
          <div className="card relative w-full max-w-sm border-violet/30 shadow-glow">
            <VirtualInterviewer state="speaking" name="Alex · AI Interviewer" statusText="Asking about overfitting…" />
            <div className="mt-4 rounded-xl bg-navy-100 p-3 text-sm text-slate">
              “Can you explain what overfitting means in machine learning?”
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-navy-200 bg-navy-50/50 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center font-heading text-3xl font-bold text-cloud">
            Built for serious interview prep
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-slate">
            Not a quiz bot. A realistic simulation platform with voice, evaluation, and growth tracking.
          </p>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="card hover:border-violet/40 transition">
                <div className="mb-4 inline-flex rounded-xl bg-violet/15 p-3 text-violet-light">
                  <f.icon size={22} />
                </div>
                <h3 className="font-heading text-lg font-semibold text-cloud">{f.title}</h3>
                <p className="mt-2 text-sm text-slate">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 text-center">
        <h2 className="font-heading text-3xl font-bold text-cloud">Ready when you are</h2>
        <p className="mt-3 text-slate">Create a free account and run your first mock interview in minutes.</p>
        <Link to="/signup" className="btn-primary mt-8 inline-flex">
          Get started free
        </Link>
      </section>

      <footer className="border-t border-navy-200 py-8 text-center text-sm text-slate">
        <Logo size="sm" />
        <p className="mt-3">AI interviewer that makes you interview-ready.</p>
        <p className="mt-1 text-slate-dark">© {new Date().getFullYear()} INTERVEXA</p>
      </footer>
    </div>
  );
}