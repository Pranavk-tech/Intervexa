from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.user import User
from app.models.interview import Interview, InterviewQuestion, InterviewAnswer, InterviewReport
from app.schemas.interview import (
    InterviewCreate,
    InterviewOut,
    AnswerSubmit,
    InterviewSessionOut,
    QuestionOut,
    ReportOut,
)
from app.utils.security import get_current_user
from app.services.interview_service import interview_service

router = APIRouter(prefix="/api/interviews", tags=["interviews"])


@router.post("/start", response_model=InterviewSessionOut)
async def start_interview(
    payload: InterviewCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    interview = await interview_service.start_interview(
        db=db,
        user_id=current_user.id,
        mode=payload.interview_mode,
        target_role=payload.target_role,
        duration_minutes=payload.duration_minutes,
        topic_ids=payload.topic_ids,
        confidence_level=payload.confidence_level,
        resume_id=payload.resume_id,
    )
    first_q = (
        db.query(InterviewQuestion)
        .filter(InterviewQuestion.interview_id == interview.id)
        .order_by(InterviewQuestion.order_index)
        .first()
    )
    return InterviewSessionOut(
        interview=InterviewOut.model_validate(interview),
        current_question=QuestionOut.model_validate(first_q) if first_q else None,
        questions_answered=0,
        remaining_seconds=payload.duration_minutes * 60,
        interviewer_message=first_q.question_text if first_q else "Welcome. Let's begin.",
        avatar_state="speaking",
    )


@router.post("/{interview_id}/answer", response_model=InterviewSessionOut)
async def submit_answer(
    interview_id: int,
    payload: AnswerSubmit,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    interview = (
        db.query(Interview)
        .filter(Interview.id == interview_id, Interview.user_id == current_user.id)
        .first()
    )
    if not interview or interview.status != "in_progress":
        raise HTTPException(status_code=404, detail="Active interview not found")

    # Current unanswered question = last question without answer
    questions = (
        db.query(InterviewQuestion)
        .filter(InterviewQuestion.interview_id == interview.id)
        .order_by(InterviewQuestion.order_index.desc())
        .all()
    )
    current_q = None
    for q in questions:
        if q.answer is None:
            current_q = q
            break
    if not current_q:
        raise HTTPException(status_code=400, detail="No pending question")

    result = await interview_service.submit_answer(
        db=db,
        interview=interview,
        question=current_q,
        transcript=payload.transcript,
        filler_word_count=payload.filler_word_count,
        speaking_duration_sec=payload.speaking_duration_sec,
    )

    answered = (
        db.query(InterviewAnswer)
        .join(InterviewQuestion)
        .filter(InterviewQuestion.interview_id == interview.id)
        .count()
    )
    next_q = result["next_question"]
    return InterviewSessionOut(
        interview=InterviewOut.model_validate(interview),
        current_question=QuestionOut(
            id=next_q["id"],
            question_text=next_q["question_text"],
            question_type=next_q["question_type"],
            difficulty="medium",
            topic_name=None,
            order_index=next_q["order_index"],
        ),
        questions_answered=answered,
        interviewer_message=next_q["question_text"],
        avatar_state="feedback",
        evaluation=result.get("evaluation"),
    )


@router.post("/{interview_id}/end", response_model=ReportOut)
async def end_interview(
    interview_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    interview = (
        db.query(Interview)
        .filter(Interview.id == interview_id, Interview.user_id == current_user.id)
        .first()
    )
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")
    report = await interview_service.end_interview(db, interview)
    return ReportOut.model_validate(report)


@router.get("/", response_model=List[InterviewOut])
def list_interviews(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return (
        db.query(Interview)
        .filter(Interview.user_id == current_user.id)
        .order_by(Interview.created_at.desc())
        .all()
    )


@router.get("/{interview_id}", response_model=InterviewOut)
def get_interview(
    interview_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    interview = (
        db.query(Interview)
        .filter(Interview.id == interview_id, Interview.user_id == current_user.id)
        .first()
    )
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")
    return interview


@router.get("/{interview_id}/report", response_model=ReportOut)
def get_report(
    interview_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    interview = (
        db.query(Interview)
        .filter(Interview.id == interview_id, Interview.user_id == current_user.id)
        .first()
    )
    if not interview or not interview.report:
        raise HTTPException(status_code=404, detail="Report not found")
    return ReportOut.model_validate(interview.report)