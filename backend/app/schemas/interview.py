from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime


class InterviewCreate(BaseModel):
    interview_mode: str = Field(..., description="friendly|strict|advanced|resume|hr|full_mock|confidence")
    target_role: Optional[str] = None
    duration_minutes: int = 20
    topic_ids: Optional[List[int]] = None
    confidence_level: Optional[int] = None  # 1-6 for Confidence Lab
    resume_id: Optional[int] = None


class InterviewOut(BaseModel):
    id: int
    interview_mode: str
    target_role: Optional[str]
    duration_minutes: int
    status: str
    start_time: datetime
    end_time: Optional[datetime]
    overall_score: Optional[float]
    topic_ids: Optional[List[int]]
    confidence_level: Optional[int]

    class Config:
        from_attributes = True


class AnswerSubmit(BaseModel):
    transcript: str
    audio_path: Optional[str] = None
    filler_word_count: Optional[int] = None
    speaking_duration_sec: Optional[float] = None


class ScoreBreakdown(BaseModel):
    technical_correctness: float
    conceptual_understanding: float
    completeness: float
    practical_examples: float
    communication_clarity: float
    relevance: float
    total: float


class EvaluationDetail(BaseModel):
    score: ScoreBreakdown
    missing_concepts: List[str] = []
    incorrect_statements: List[str] = []
    explanation: str = ""
    improved_answer: str = ""
    ideal_answer: str = ""
    suggestions: List[str] = []
    follow_up_question: Optional[str] = None


class QuestionOut(BaseModel):
    id: int
    question_text: str
    question_type: str
    difficulty: str
    topic_name: Optional[str]
    order_index: int
    answer: Optional[Dict[str, Any]] = None

    class Config:
        from_attributes = True


class InterviewSessionOut(BaseModel):
    interview: InterviewOut
    current_question: Optional[QuestionOut] = None
    questions_answered: int = 0
    remaining_seconds: Optional[int] = None
    interviewer_message: Optional[str] = None
    avatar_state: str = "idle"  # idle | listening | thinking | speaking | feedback
    evaluation: Optional[Dict[str, Any]] = None  # last answer: score + correct/partial/wrong detail


class ReportOut(BaseModel):
    id: int
    interview_id: int
    strengths: Optional[List[str]]
    weaknesses: Optional[List[str]]
    improvement_plan: Optional[str]
    topic_scores: Optional[Dict[str, float]]
    overall_feedback: Optional[str]

    class Config:
        from_attributes = True