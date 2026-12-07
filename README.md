# INTERVEXA

**AI interviewer that makes you interview-ready.**

Portfolio full-stack app for realistic technical interview practice: voice answers, adaptive questions, transparent scoring, resume-based interviews, and a performance dashboard.

Built to help students and job seekers practice interviews with less stress and clearer feedback.

---

## Why this project

Most mock-interview tools are either static quizzes or expensive human coaches. INTERVEXA combines:

- A **virtual interviewer** with speaking / listening states  
- **Two-way voice** (browser speech recognition + speech synthesis)  
- **Answer evaluation** with Correct / Partially correct / Needs improvement / Skipped  
- **“I don’t know”** handling that moves to a different question instead of pressuring the same one  
- **Topic practice**, **resume intelligence**, **Confidence Lab**, and **analytics**  

Runs fully offline with a **mock LLM**, or with Gemini / OpenAI when you add API keys.

---

## Features

| Area | What you get |
|------|----------------|
| Auth | Sign up, login, JWT sessions, profile (role, experience, goals) |
| My Learning | 50+ topics (ML, DL, Stats, NLP, GenAI, Python) with completion tracking |
| Interview modes | Friendly, Strict, Advanced, Resume-based, HR, Full Mock, Confidence Lab |
| Voice | Mic answer → auto-submit when you stop → spoken feedback |
| Evaluation | Score out of 100 + explicit verdict + ideal answer hints |
| Dashboard | Interview count, averages, trends, improvement plan |
| Resume | PDF upload, structured extract, personalized questions |

---

## Tech stack

- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS, Framer Motion, Recharts  
- **Backend:** FastAPI, SQLAlchemy, Pydantic, JWT + bcrypt  
- **DB:** SQLite (PostgreSQL-ready via `DATABASE_URL`)  
- **AI:** Provider abstraction — `mock` | `gemini` | `openai`  
- **Voice / avatar:** Web Speech API + local SVG avatar (no paid avatar SDK)  

---

## Quick start (local)

### Backend

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env   # or: cp .env.example .env
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**

Default `LLM_PROVIDER=mock` needs **no API keys**.

Optional real AI in `backend/.env`:

```env
LLM_PROVIDER=gemini
GEMINI_API_KEY=your_key
```

---

## Interview flow

1. AI asks a clear technical question (and speaks it).  
2. You answer with mic or text.  
3. System scores the answer and shows **Correct / Partial / Needs improvement / Skipped**.  
4. If you say “I don’t know”, it moves to a **different** question.  
5. End interview → report saved → Dashboard / Insights update.  

---

## Free public deploy (share with friends)

### Option A — Render (recommended, free tier)

1. Push this repo to **GitHub**.  
2. Go to [https://render.com](https://render.com) → Sign up with GitHub.  
3. **New → Web Service** → connect the repo.  
4. Settings:
   - **Runtime:** Python 3  
   - **Build command:**
     ```bash
     pip install -r backend/requirements.txt && cd frontend && npm install && npm run build && cd ..
     ```
   - **Start command:**
     ```bash
     cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT
     ```
5. Environment variables:
   - `SECRET_KEY` = any long random string  
   - `LLM_PROVIDER` = `mock`  
   - `CORS_ORIGINS` = `*`  
   - `DATABASE_URL` = `sqlite:///./intervexa.db`  
6. Deploy. Render gives you a URL like:

   `https://intervexa-xxxx.onrender.com`

Share that link. Friends open it in Chrome/Edge, sign up, and practice — **no install, no payment**.

> Free tier may sleep after idle time; first load can take ~30–60s.

### Option B — Railway

Similar: new project from GitHub, set the same build/start commands and env vars. Railway may require a card for free credit — Render free tier does not require billing for basic use at the time of writing (check their current policy).

---

## Project structure

```
intervexa/
├── backend/          FastAPI app, models, interview engine, evaluation
├── frontend/         React SPA (interview room, dashboard, learning)
├── render.yaml       Optional Render blueprint
├── Procfile
└── README.md
```

---

## API (high level)

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/auth/register` | Sign up |
| POST | `/api/auth/login/json` | Login |
| POST | `/api/interviews/start` | Start session |
| POST | `/api/interviews/{id}/answer` | Submit answer + get evaluation |
| POST | `/api/interviews/{id}/end` | Finish + report |
| GET | `/api/analytics/dashboard` | Scores & history |
| POST | `/api/resume/upload` | Resume PDF |

Interactive docs (when backend is running): `/docs`

---

## Security notes

- Passwords hashed with bcrypt  
- JWT auth on protected routes  
- API keys only in server env (never in frontend)  
- Resume access scoped to the owning user  

---

## License

MIT — free to use for learning, portfolio, and demos.

---

## Author

Built as a full-stack + AI systems portfolio project: interview simulation that is usable without paid voice or avatar services, with transparent scoring and skip-friendly flow for real practice.
