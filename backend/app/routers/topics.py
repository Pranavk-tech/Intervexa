from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.user import User
from app.models.topic import Topic, UserTopic
from app.schemas.topic import TopicOut, UserTopicOut, UserTopicUpdate
from app.utils.security import get_current_user

router = APIRouter(prefix="/api/topics", tags=["topics"])


@router.get("/", response_model=List[TopicOut])
def list_topics(db: Session = Depends(get_db)):
    return db.query(Topic).order_by(Topic.category, Topic.topic_name).all()


@router.get("/my", response_model=List[UserTopicOut])
def my_topics(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return (
        db.query(UserTopic)
        .filter(UserTopic.user_id == current_user.id)
        .all()
    )


@router.post("/my/{topic_id}/toggle", response_model=UserTopicOut)
def toggle_topic(topic_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")

    ut = (
        db.query(UserTopic)
        .filter(UserTopic.user_id == current_user.id, UserTopic.topic_id == topic_id)
        .first()
    )
    if ut:
        ut.completion_status = not ut.completion_status
    else:
        ut = UserTopic(user_id=current_user.id, topic_id=topic_id, completion_status=True)
        db.add(ut)
    db.commit()
    db.refresh(ut)
    return ut


@router.put("/my/{topic_id}", response_model=UserTopicOut)
def update_user_topic(
    topic_id: int,
    payload: UserTopicUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ut = (
        db.query(UserTopic)
        .filter(UserTopic.user_id == current_user.id, UserTopic.topic_id == topic_id)
        .first()
    )
    if not ut:
        ut = UserTopic(user_id=current_user.id, topic_id=topic_id)
        db.add(ut)
    if payload.completion_status is not None:
        ut.completion_status = payload.completion_status
    if payload.performance_score is not None:
        ut.performance_score = payload.performance_score
    db.commit()
    db.refresh(ut)
    return ut