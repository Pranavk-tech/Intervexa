from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime


class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=6)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    username: str
    email: str
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    education: Optional[str] = None
    experience_level: Optional[str] = None
    target_role: Optional[str] = None
    preferred_difficulty: Optional[str] = None
    technical_skills: Optional[str] = None
    career_goals: Optional[str] = None
    bio: Optional[str] = None


class ProfileOut(BaseModel):
    id: int
    user_id: int
    full_name: Optional[str]
    education: Optional[str]
    experience_level: Optional[str]
    target_role: Optional[str]
    preferred_difficulty: Optional[str]
    technical_skills: Optional[str]
    career_goals: Optional[str]
    bio: Optional[str]

    class Config:
        from_attributes = True