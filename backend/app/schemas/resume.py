from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime


class ResumeOut(BaseModel):
    id: int
    original_filename: str
    extracted_data: Optional[Dict[str, Any]]
    uploaded_at: datetime
    is_confirmed: int

    class Config:
        from_attributes = True


class ResumeConfirm(BaseModel):
    extracted_data: Dict[str, Any]