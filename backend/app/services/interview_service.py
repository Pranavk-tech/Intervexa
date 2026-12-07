from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from datetime import datetime
import re
from app.models.interview import Interview, InterviewQuestion, InterviewAnswer, InterviewReport
from app.models.topic import Topic
from app.models.resume import Resume
from app.services.llm_service import llm_service
from app.services.evaluation_service import evaluation_service
from app.prompts.interviewer import INTERVIEWER_SYSTEM, build_question_prompt, MODE_INSTRUCTIONS


DONT_KNOW_PATTERNS = [
    r"\bi\s+don'?t\s+know\b",
    r"\bi\s+do\s+not\s+know\b",
    r"\bno\s+idea\b",
    r"\bnot\s+sure\b",
    r"\bi'?m\s+not\s+sure\b",
    r"\bskip\b",
    r"\bpass\b",
    r"\bno\s+clue\b",
    r"\bi\s+have\s+no\s+idea\b",
    r"\bcan'?t\s+answer\b",
    r"\bcannot\s+answer\b",
    r"\bidk\b",
    r"\bna\b",
    r"\bn/?a\b",
]


def is_dont_know(text: str) -> bool:
    t = (text or "").strip().lower()
    if not t or len(t) < 2:
        return True
    # Very short non-answers
    if t in {"no", "yes", "ok", "okay", "hmm", "uh", "um", "...", "idk", "dk"}:
        return True
    for pat in DONT_KNOW_PATTERNS:
        if re.search(pat, t):
            return True
    return False


class InterviewService:
    async def start_interview(
        self,
        db: Session,
        user_id: int,
        mode: str,
        target_role: Optional[str],
        duration_minutes: int,
        topic_ids: Optional[List[int]],
        confidence_level: Optional[int] = None,
        resume_id: Optional[int] = None,
    ) -> Interview:
        interview = Interview(
            user_id=user_id,
            interview_mode=mode,
            target_role=target_role,
            duration_minutes=duration_minutes,
            topic_ids=topic_ids or [],
            confidence_level=confidence_level,
            status="in_progress",
        )
        db.add(interview)
        db.commit()
        db.refresh(interview)

        topics = self._resolve_topics(db, topic_ids)
        resume_summary = self._resume_summary(db, resume_id) if mode in ("resume", "full_mock") else ""
        question_text = await self._generate_question(
            mode=mode,
            target_role=target_role or "Software Engineer",
            topics=topics,
            previous_qa=[],
            resume_summary=resume_summary,
        )
        q = InterviewQuestion(
            interview_id=interview.id,
            question_text=question_text,
            question_type="technical" if mode not in ("hr",) else "hr",
            difficulty="medium",
            topic_name=topics[0] if topics else None,
            order_index=0,
        )
        db.add(q)
        db.commit()
        db.refresh(interview)
        return interview

    async def submit_answer(
        self,
        db: Session,
        interview: Interview,
        question: InterviewQuestion,
        transcript: str,
        filler_word_count: Optional[int] = None,
        speaking_duration_sec: Optional[float] = None,
    ) -> Dict[str, Any]:
        dont_know = is_dont_know(transcript)

        if dont_know:
            # Score as skipped / unknown — do not dig with follow-ups
            evaluation = {
                "technical_correctness": 0,
                "conceptual_understanding": 0,
                "completeness": 0,
                "practical_examples": 0,
                "communication_clarity": 5,
                "relevance": 2,
                "total": 7,
                "missing_concepts": ["Candidate indicated they do not know this topic"],
                "incorrect_statements": [],
                "explanation": "You said you don't know this one. That's okay — we'll move to a different question.",
                "improved_answer": "",
                "ideal_answer": "",
                "suggestions": ["Review this topic later and try explaining it in your own words."],
                "follow_up_question": None,
                "verdict": "skipped",
            }
        else:
            evaluation = await evaluation_service.evaluate_answer(
                question=question.question_text,
                answer=transcript,
                expected_concepts=question.expected_concepts,
            )
            total = evaluation.get("total") or 0
            if total >= 75:
                evaluation["verdict"] = "correct"
            elif total >= 50:
                evaluation["verdict"] = "partial"
            else:
                evaluation["verdict"] = "incorrect"

        answer = InterviewAnswer(
            question_id=question.id,
            transcript=transcript,
            score_total=evaluation.get("total"),
            score_breakdown={
                "technical_correctness": evaluation.get("technical_correctness"),
                "conceptual_understanding": evaluation.get("conceptual_understanding"),
                "completeness": evaluation.get("completeness"),
                "practical_examples": evaluation.get("practical_examples"),
                "communication_clarity": evaluation.get("communication_clarity"),
                "relevance": evaluation.get("relevance"),
            },
            evaluation=evaluation,
            filler_word_count=filler_word_count,
            speaking_duration_sec=speaking_duration_sec,
        )
        db.add(answer)
        db.commit()

        # Decide next step
        # - "I don't know" / skip → always a NEW different question
        # - low score → prefer new question (optional soft follow-up only if model suggests and not dont_know)
        # - strong answer → may follow up once, else new question
        follow_up = evaluation.get("follow_up_question")
        move_on = dont_know or not follow_up or follow_up in (None, "null", "NEXT_QUESTION") or (evaluation.get("total") or 0) < 40

        topics = self._resolve_topics(db, interview.topic_ids)
        previous_qa = self._get_history(db, interview.id)

        if move_on:
            next_question_text = await self._generate_question(
                mode=interview.interview_mode,
                target_role=interview.target_role or "Software Engineer",
                topics=topics,
                previous_qa=previous_qa,
                force_different=True,
            )
            if dont_know:
                # Soft transition line + new question
                next_question_text = (
                    f"No problem — let's try a different one. {next_question_text}"
                )
            q_type = "technical"
        else:
            next_question_text = follow_up
            q_type = "followup"

        next_q = InterviewQuestion(
            interview_id=interview.id,
            question_text=next_question_text,
            question_type=q_type,
            difficulty="medium",
            order_index=question.order_index + 1,
        )
        db.add(next_q)
        db.commit()
        db.refresh(next_q)

        return {
            "evaluation": evaluation,
            "next_question": {
                "id": next_q.id,
                "question_text": next_q.question_text,
                "question_type": next_q.question_type,
                "order_index": next_q.order_index,
            },
        }

    async def end_interview(self, db: Session, interview: Interview) -> InterviewReport:
        interview.status = "completed"
        interview.end_time = datetime.utcnow()

        questions = db.query(InterviewQuestion).filter(InterviewQuestion.interview_id == interview.id).all()
        scores = []
        for q in questions:
            if q.answer and q.answer.score_total is not None:
                scores.append(q.answer.score_total)

        interview.overall_score = sum(scores) / len(scores) if scores else None
        db.commit()

        history = self._get_history(db, interview.id)
        history_text = "\n".join(
            [f"Q: {h['q']}\nA: {h['a']}\nScore: {h.get('score')}" for h in history]
        )
        report_data = await llm_service.generate_json(
            "You are an interview coach. Summarize strengths, weaknesses and give a concrete improvement plan.",
            f"Interview mode: {interview.interview_mode}\nOverall score: {interview.overall_score}\n\nHistory:\n{history_text}\n\nReturn JSON with keys: strengths (list), weaknesses (list), improvement_plan (string), overall_feedback (string).",
        )

        report = InterviewReport(
            interview_id=interview.id,
            strengths=report_data.get("strengths", []),
            weaknesses=report_data.get("weaknesses", []),
            improvement_plan=report_data.get("improvement_plan", ""),
            overall_feedback=report_data.get("overall_feedback", ""),
            topic_scores={},
        )
        db.add(report)
        db.commit()
        db.refresh(report)
        return report

    def _resolve_topics(self, db: Session, topic_ids: Optional[List[int]]) -> List[str]:
        if not topic_ids:
            return ["Machine Learning fundamentals"]
        topics = db.query(Topic).filter(Topic.id.in_(topic_ids)).all()
        return [t.topic_name for t in topics] or ["General technical"]

    def _resume_summary(self, db: Session, resume_id: Optional[int]) -> str:
        if not resume_id:
            return ""
        resume = db.query(Resume).filter(Resume.id == resume_id).first()
        if not resume or not resume.extracted_data:
            return ""
        data = resume.extracted_data
        parts = []
        if data.get("name"):
            parts.append(f"Name: {data['name']}")
        if data.get("skills"):
            parts.append(f"Skills: {', '.join(data['skills'][:15])}")
        if data.get("projects"):
            for p in data["projects"][:5]:
                title = p.get("title") or p.get("name") or "Project"
                parts.append(f"Project: {title} — {p.get('description', '')[:120]}")
        if data.get("experience"):
            for e in data["experience"][:3]:
                parts.append(f"Experience: {e.get('title', '')} at {e.get('company', '')}")
        return "\n".join(parts)

    def _get_history(self, db: Session, interview_id: int) -> List[Dict]:
        qs = (
            db.query(InterviewQuestion)
            .filter(InterviewQuestion.interview_id == interview_id)
            .order_by(InterviewQuestion.order_index)
            .all()
        )
        history = []
        for q in qs:
            if q.answer:
                history.append({
                    "q": q.question_text,
                    "a": q.answer.transcript or "",
                    "score": q.answer.score_total,
                })
        return history

    async def _generate_question(
        self,
        mode: str,
        target_role: str,
        topics: List[str],
        previous_qa: List[Dict],
        resume_summary: str = "",
        force_different: bool = False,
    ) -> str:
        prompt = build_question_prompt(
            mode=mode,
            target_role=target_role,
            topics=topics,
            previous_qa=previous_qa,
            resume_summary=resume_summary,
        )
        if force_different and previous_qa:
            last_q = previous_qa[-1].get("q", "")
            prompt += (
                f"\n\nIMPORTANT: The candidate could not answer the previous question. "
                f"Ask a DIFFERENT question on another subtopic. Do NOT repeat or rephrase: {last_q[:180]}"
            )
        text = await llm_service.generate(INTERVIEWER_SYSTEM, prompt, temperature=0.5)
        return text.strip().strip('"') or "Can you tell me about a technical project you worked on recently?"


interview_service = InterviewService()
