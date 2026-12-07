from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Float, Text, Boolean, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base


class Interview(Base):
    __tablename__ = "interviews"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    interview_mode = Column(String(50), nullable=False)  # friendly | strict | advanced | resume | hr | full_mock | confidence
    target_role = Column(String(100), nullable=True)
    duration_minutes = Column(Integer, default=20)
    status = Column(String(20), default="in_progress")  # in_progress | completed | abandoned
    start_time = Column(DateTime, default=datetime.utcnow)
    end_time = Column(DateTime, nullable=True)
    overall_score = Column(Float, nullable=True)
    topic_ids = Column(JSON, nullable=True)  # list of topic ids selected
    confidence_level = Column(Integer, nullable=True)  # for Confidence Lab 1-6
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="interviews")
    questions = relationship("InterviewQuestion", back_populates="interview", cascade="all, delete-orphan")
    report = relationship("InterviewReport", back_populates="interview", uselist=False, cascade="all, delete-orphan")


class InterviewQuestion(Base):
    __tablename__ = "interview_questions"

    id = Column(Integer, primary_key=True, index=True)
    interview_id = Column(Integer, ForeignKey("interviews.id"), nullable=False)
    question_text = Column(Text, nullable=False)
    question_type = Column(String(30), default="technical")  # technical | followup | hr | project
    expected_concepts = Column(JSON, nullable=True)
    difficulty = Column(String(20), default="medium")
    topic_name = Column(String(100), nullable=True)
    order_index = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    interview = relationship("Interview", back_populates="questions")
    answer = relationship("InterviewAnswer", back_populates="question", uselist=False, cascade="all, delete-orphan")


class InterviewAnswer(Base):
    __tablename__ = "interview_answers"

    id = Column(Integer, primary_key=True, index=True)
    question_id = Column(Integer, ForeignKey("interview_questions.id"), nullable=False)
    transcript = Column(Text, nullable=True)
    audio_path = Column(String(500), nullable=True)
    score_total = Column(Float, nullable=True)
    score_breakdown = Column(JSON, nullable=True)  # {technical: x, conceptual: y, ...}
    evaluation = Column(JSON, nullable=True)  # detailed evaluation object
    filler_word_count = Column(Integer, nullable=True)
    speaking_duration_sec = Column(Float, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    question = relationship("InterviewQuestion", back_populates="answer")


class InterviewReport(Base):
    __tablename__ = "interview_reports"

    id = Column(Integer, primary_key=True, index=True)
    interview_id = Column(Integer, ForeignKey("interviews.id"), unique=True, nullable=False)
    strengths = Column(JSON, nullable=True)
    weaknesses = Column(JSON, nullable=True)
    improvement_plan = Column(Text, nullable=True)
    topic_scores = Column(JSON, nullable=True)
    overall_feedback = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    interview = relationship("Interview", back_populates="report")