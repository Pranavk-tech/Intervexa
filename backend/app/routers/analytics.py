from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models.user import User
from app.models.interview import Interview, InterviewQuestion, InterviewAnswer
from app.models.topic import UserTopic, Topic
from app.utils.security import get_current_user

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


@router.get("/dashboard")
def dashboard(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    interviews = (
        db.query(Interview)
        .filter(Interview.user_id == current_user.id, Interview.status == "completed")
        .all()
    )
    total = len(interviews)
    scores = [i.overall_score for i in interviews if i.overall_score is not None]
    avg_score = sum(scores) / len(scores) if scores else 0
    highest = max(scores) if scores else 0

    answered = (
        db.query(func.count(InterviewAnswer.id))
        .join(InterviewQuestion)
        .join(Interview)
        .filter(Interview.user_id == current_user.id)
        .scalar()
        or 0
    )

    # Topic performance
    user_topics = (
        db.query(UserTopic, Topic)
        .join(Topic, UserTopic.topic_id == Topic.id)
        .filter(UserTopic.user_id == current_user.id)
        .all()
    )
    topic_perf = [
        {
            "topic": t.topic_name,
            "category": t.category,
            "score": ut.performance_score,
            "completed": ut.completion_status,
            "practice_count": ut.practice_count,
        }
        for ut, t in user_topics
    ]
    topic_perf_sorted = sorted(topic_perf, key=lambda x: x["score"])
    weakest = topic_perf_sorted[:3] if topic_perf_sorted else []
    strongest = list(reversed(topic_perf_sorted[-3:])) if topic_perf_sorted else []

    # Recent history for trend
    history = [
        {
            "id": i.id,
            "mode": i.interview_mode,
            "score": i.overall_score,
            "date": i.start_time.isoformat() if i.start_time else None,
            "target_role": i.target_role,
        }
        for i in interviews[:20]
    ]

    improvement_plan = ""
    if weakest:
        names = ", ".join([w["topic"] for w in weakest])
        improvement_plan = f"Focus next on: {names}. Review core concepts and practise explaining them with examples."

    return {
        "total_interviews": total,
        "average_score": round(avg_score, 1),
        "highest_score": round(highest, 1),
        "total_questions_answered": answered,
        "topic_performance": topic_perf,
        "weakest_topics": weakest,
        "strongest_topics": strongest,
        "history": history,
        "improvement_plan": improvement_plan,
    }