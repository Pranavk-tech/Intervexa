import os
import uuid
from typing import Dict, Any, Optional
from fastapi import UploadFile, HTTPException
from sqlalchemy.orm import Session
from app.config import get_settings
from app.models.resume import Resume
from app.services.llm_service import llm_service

settings = get_settings()


class ResumeService:
    def __init__(self):
        os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

    async def upload_and_parse(self, db: Session, user_id: int, file: UploadFile) -> Resume:
        if not file.filename or not file.filename.lower().endswith(".pdf"):
            raise HTTPException(status_code=400, detail="Only PDF files are supported")

        content = await file.read()
        max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
        if len(content) > max_bytes:
            raise HTTPException(status_code=400, detail=f"File exceeds {settings.MAX_UPLOAD_SIZE_MB}MB limit")

        safe_name = f"{user_id}_{uuid.uuid4().hex[:12]}.pdf"
        path = os.path.join(settings.UPLOAD_DIR, safe_name)
        with open(path, "wb") as f:
            f.write(content)

        raw_text = self._extract_text(path)
        extracted = await self._structure_with_llm(raw_text)

        resume = Resume(
            user_id=user_id,
            original_filename=file.filename,
            file_path=path,
            raw_text=raw_text[:50000] if raw_text else None,
            extracted_data=extracted,
            is_confirmed=0,
        )
        db.add(resume)
        db.commit()
        db.refresh(resume)
        return resume

    def _extract_text(self, path: str) -> str:
        try:
            import fitz  # PyMuPDF
            doc = fitz.open(path)
            pages = []
            for page in doc:
                pages.append(page.get_text())
            doc.close()
            return "\n".join(pages)
        except Exception as e:
            print(f"[Resume] PDF extract failed: {e}")
            return ""

    async def _structure_with_llm(self, raw_text: str) -> Dict[str, Any]:
        if not raw_text.strip():
            return {
                "name": "",
                "email": "",
                "phone": "",
                "education": [],
                "skills": [],
                "programming_languages": [],
                "projects": [],
                "experience": [],
                "certifications": [],
                "achievements": [],
            }

        system = (
            "Extract structured information from the resume text. "
            "Return ONLY valid JSON. Do not invent experience, projects, or skills that are not present. "
            "If a field is missing, use empty string or empty list."
        )
        user = f"""Resume text:
{raw_text[:12000]}

Return JSON with keys:
name, email, phone,
education (list of {{degree, institution, year}}),
skills (list of strings),
programming_languages (list of strings),
projects (list of {{title, description, technologies}}),
experience (list of {{title, company, duration, description}}),
certifications (list of strings),
achievements (list of strings)
"""
        data = await llm_service.generate_json(system, user)
        # Ensure keys exist
        for key in ["name", "email", "phone"]:
            data.setdefault(key, "")
        for key in ["education", "skills", "programming_languages", "projects", "experience", "certifications", "achievements"]:
            data.setdefault(key, [])
        return data

    def confirm(self, db: Session, resume: Resume, data: Dict[str, Any]) -> Resume:
        resume.extracted_data = data
        resume.is_confirmed = 1
        db.commit()
        db.refresh(resume)
        return resume

    def delete(self, db: Session, resume: Resume):
        try:
            if resume.file_path and os.path.exists(resume.file_path):
                os.remove(resume.file_path)
        except Exception:
            pass
        db.delete(resume)
        db.commit()


resume_service = ResumeService()