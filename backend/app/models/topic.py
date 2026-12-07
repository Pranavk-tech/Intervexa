from sqlalchemy import Column, Integer, String, ForeignKey, Boolean, DateTime, Float
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base


class Topic(Base):
    __tablename__ = "topics"

    id = Column(Integer, primary_key=True, index=True)
    topic_name = Column(String(100), nullable=False, index=True)
    category = Column(String(50), nullable=False, index=True)  # ML, DL, Stats, NLP, GenAI, Python
    difficulty = Column(String(20), default="medium")
    description = Column(String(500), nullable=True)

    user_topics = relationship("UserTopic", back_populates="topic")


class UserTopic(Base):
    __tablename__ = "user_topics"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    topic_id = Column(Integer, ForeignKey("topics.id"), nullable=False)
    completion_status = Column(Boolean, default=False)
    performance_score = Column(Float, default=0.0)  # 0-100 average
    practice_count = Column(Integer, default=0)
    last_practiced = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="topics")
    topic = relationship("Topic", back_populates="user_topics")