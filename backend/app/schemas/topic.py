from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class TopicOut(BaseModel):
    id: int
    topic_name: str
    category: str
    difficulty: str
    description: Optional[str] = None

    class Config:
        from_attributes = True


class UserTopicUpdate(BaseModel):
    completion_status: Optional[bool] = None
    performance_score: Optional[float] = None


class UserTopicOut(BaseModel):
    id: int
    topic_id: int
    completion_status: bool
    performance_score: float
    practice_count: int
    last_practiced: Optional[datetime]
    topic: TopicOut

    class Config:
        from_attributes = True