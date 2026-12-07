from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from contextlib import asynccontextmanager
import os
from pathlib import Path

from app.config import get_settings
from app.database import init_db, SessionLocal
from app.utils.seed import seed_topics
from app.routers import auth, users, topics, interviews, resume, analytics

settings = get_settings()

# Possible locations of the Vite build output
_CANDIDATE_STATIC = [
    Path(__file__).resolve().parent.parent.parent / "frontend" / "dist",  # repo_root/frontend/dist
    Path(__file__).resolve().parent.parent / "frontend" / "dist",
    Path("../frontend/dist").resolve(),
    Path("frontend/dist").resolve(),
]


@asynccontextmanager
async def lifespan(app: FastAPI):
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    init_db()
    db = SessionLocal()
    try:
        seed_topics(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="INTERVEXA API",
    description="AI Interviewer that makes you interview-ready",
    version="1.0.0",
    lifespan=lifespan,
)

origins = settings.cors_origins_list or ["*"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if "*" in origins else origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(topics.router)
app.include_router(interviews.router)
app.include_router(resume.router)
app.include_router(analytics.router)


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "product": "INTERVEXA",
        "llm_provider": settings.LLM_PROVIDER,
    }


def _static_root():
    for p in _CANDIDATE_STATIC:
        try:
            if p.exists() and (p / "index.html").exists():
                return p
        except Exception:
            continue
    return None


static_root = _static_root()
if static_root:
    assets = static_root / "assets"
    if assets.exists():
        app.mount("/assets", StaticFiles(directory=str(assets)), name="assets")

    @app.get("/{full_path:path}")
    async def spa_fallback(full_path: str):
        if full_path.startswith("api"):
            return {"detail": "Not found"}
        candidate = static_root / full_path
        if full_path and candidate.is_file():
            return FileResponse(candidate)
        return FileResponse(static_root / "index.html")
