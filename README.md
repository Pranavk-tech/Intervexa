<div align="center">

# 🎙️ INTERVEXA

### AI interviewer that makes you interview-ready

Realistic technical interview practice with voice answers, adaptive questions, transparent scoring, resume-based interviews, and a performance dashboard.

</div>

---

## 📌 Overview

Most mock-interview tools are either static quizzes or expensive human coaches. **INTERVEXA** sits in between: a full-stack app that simulates a real interviewer, listens to your spoken answers, scores them, and tells you exactly how to improve.

It was built to help students and job seekers practice with less stress and clearer feedback, and it runs **fully offline with a mock LLM**, or with **Gemini / OpenAI** when you add an API key.

### Highlights

- 🧑‍💼 **Virtual interviewer** with distinct speaking and listening states
- 🎤 **Two-way voice**: browser speech recognition for answers, speech synthesis for questions and feedback
- ✅ **Transparent evaluation**: score out of 100 plus a clear verdict (Correct / Partially correct / Needs improvement / Skipped)
- 🙋 **"I don't know" handling**: moves on to a different question instead of pressuring you on the same one
- 📄 **Resume intelligence**: upload a PDF and get questions based on your own projects and skills
- 📊 **Analytics dashboard**: interview count, averages, score trends, and an improvement plan

---

## ✨ Features

| Area | What you get |
|------|--------------|
| **Authentication** | Sign up, login, JWT sessions, and a profile with role, experience, and goals |
| **My Learning** | 50+ topics across ML, DL, Statistics, NLP, GenAI, and Python with completion tracking |
| **Interview modes** | Friendly, Strict, Advanced, Resume-based, HR, Full Mock, and Confidence Lab |
| **Voice** | Answer with the mic, auto-submit when you stop speaking, hear spoken feedback |
| **Evaluation** | Score out of 100, an explicit verdict, and ideal-answer hints |
| **Dashboard** | Interview history, average scores, trends, and a personalized improvement plan |
| **Resume** | PDF upload, structured extraction, and personalized questions |

---

## 🔄 Interview Flow

```
 ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐
 │  AI asks a   │ →  │  You answer  │ →  │  Answer is   │ →  │  Feedback +  │
 │  question    │    │  (mic/text)  │    │  evaluated   │    │  next question│
 └──────────────┘    └──────────────┘    └──────────────┘    └──────────────┘
                                                                     │
                                       End interview → report saved → Dashboard updates
```

1. The AI asks a clear technical question and speaks it aloud.
2. You answer by voice or text.
3. The system scores the answer and shows **Correct / Partially correct / Needs improvement / Skipped**.
4. If you say "I don't know", it moves on to a **different** question.
5. When you end the interview, a report is saved and your Dashboard and Insights update.

---

## 🛠️ Tech Stack

| Layer | Technologies |
|-------|--------------|
| **Frontend** | React 18, Vite, TypeScript, Tailwind CSS, Framer Motion, Recharts |
| **Backend** | FastAPI, SQLAlchemy, Pydantic, JWT + bcrypt |
| **Database** | SQLite (PostgreSQL-ready via `DATABASE_URL`) |
| **AI** | Provider abstraction: `mock` \| `gemini` \| `openai` |
| **Voice / Avatar** | Web Speech API and a local SVG avatar (no paid avatar SDK) |

---

## 🚀 Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+
- Chrome or Edge (best support for the Web Speech API)

### 1. Clone the repository

```bash
git clone https://github.com/Pranavk-tech/Intervexa.git
cd Intervexa
```

### 2. Run the backend

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate
# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt

# Windows
copy .env.example .env
# macOS / Linux
cp .env.example .env

uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

The API runs at **http://127.0.0.1:8000** and interactive docs are at **http://127.0.0.1:8000/docs**.

### 3. Run the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## ⚙️ Configuration

The default `LLM_PROVIDER=mock` needs **no API keys**, so you can try everything right away.

To use a real model, edit `backend/.env`:

```env
# Google Gemini
LLM_PROVIDER=gemini
GEMINI_API_KEY=your_key_here

# or OpenAI
# LLM_PROVIDER=openai
# OPENAI_API_KEY=your_key_here
```

| Variable | Description |
|----------|-------------|
| `LLM_PROVIDER` | `mock`, `gemini`, or `openai` |
| `GEMINI_API_KEY` / `OPENAI_API_KEY` | Key for the chosen provider |
| `SECRET_KEY` | Secret used to sign JWT tokens |
| `DATABASE_URL` | Database connection string (default: local SQLite) |

---

## 📁 Project Structure

```
Intervexa/
├── backend/        FastAPI app, models, interview engine, evaluation
├── frontend/       React SPA (interview room, dashboard, learning)
└── README.md
```

---

## 🔌 API Overview

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/auth/register` | Sign up |
| POST | `/api/auth/login/json` | Log in |
| POST | `/api/interviews/start` | Start an interview session |
| POST | `/api/interviews/{id}/answer` | Submit an answer and get an evaluation |
| POST | `/api/interviews/{id}/end` | Finish the interview and generate a report |
| GET | `/api/analytics/dashboard` | Scores and history |
| POST | `/api/resume/upload` | Upload a resume PDF |

Full interactive documentation is available at `/docs` while the backend is running.

---

## 🔒 Security

- Passwords are hashed with bcrypt
- JWT authentication on protected routes
- API keys stay in server-side environment variables, never in the frontend
- Resume access is scoped to the owning user

---

## 🗺️ Roadmap

- [ ] Downloadable PDF interview reports
- [ ] More topic tracks and company-specific question sets
- [ ] Code-editor round for coding questions
- [ ] Richer speech-quality feedback (pace, filler words)

---

## 📄 License

Released under the **MIT License**. Free to use for learning, portfolio, and demos.

---

## 👤 Author

**Pranav Kumar**
M.Sc. Data Science, Dayananda Sagar University, Bengaluru
GitHub: [@Pranavk-tech](https://github.com/Pranavk-tech)

Built as a full-stack and AI systems portfolio project: an interview simulator that works without paid voice or avatar services, with transparent scoring and a skip-friendly flow for real practice.
