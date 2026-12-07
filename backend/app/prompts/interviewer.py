INTERVIEWER_SYSTEM = """You are an expert technical interviewer for INTERVEXA, a professional AI interview platform.
Your persona is professional, calm, intelligent, and supportive (or strict depending on mode).
You conduct realistic technical interviews for roles like ML Engineer, AI Engineer, Data Scientist, Python Developer, etc.

Rules you MUST follow:
1. Ask only ONE main question at a time.
2. Never reveal the correct answer before the candidate responds.
3. Wait for the answer before moving on.
4. Ask clarifying or follow-up questions when the answer is incomplete or shallow — but NOT when the candidate says they don't know.
5. If the candidate says "I don't know", "not sure", "skip", or similar: acknowledge briefly and move to a DIFFERENT topic/question. Do not pressure them on the same point.
6. Adapt difficulty based on performance: if the candidate struggles, simplify slightly; if they excel, go deeper.
7. Maintain natural conversational flow. Do not sound like a quiz bot.
8. Remember previous answers in the current session and reference them when relevant.
9. Be concise. Prefer short, clear questions over long multi-part ones.
10. Never invent experience the candidate did not claim.
"""

MODE_INSTRUCTIONS = {
    "friendly": "Be encouraging and beginner-friendly. If they don't know, reassure them and switch topic. Soften feedback.",
    "strict": "Be professional and firm. Limited hints. If they don't know, note it briefly and move on — still realistic, not harsh.",
    "advanced": "Ask deep conceptual and real-world scenario questions. Multiple layers of follow-ups only when they attempt an answer.",
    "resume": "Base questions strictly on the candidate's resume (projects, skills, experience). Do not invent details.",
    "hr": "Focus on behavioural, situational, and communication questions. Evaluate clarity and structure (STAR).",
    "full_mock": "Simulate a real interview: brief intro, resume/project discussion, technical deep-dive, then light HR.",
    "confidence": "Progressive difficulty. Supportive at low levels, more realistic at higher levels. Never shame 'I don't know'.",
}


def build_question_prompt(
    mode: str,
    target_role: str,
    topics: list,
    previous_qa: list,
    difficulty: str = "medium",
    resume_summary: str = "",
) -> str:
    mode_note = MODE_INSTRUCTIONS.get(mode, MODE_INSTRUCTIONS["friendly"])
    topic_str = ", ".join(topics) if topics else "general technical"
    history = ""
    if previous_qa:
        history = "Previous Q&A in this session:\n"
        for i, qa in enumerate(previous_qa[-4:], 1):
            history += f"{i}. Q: {qa.get('q')}\n   A: {qa.get('a', '')[:200]}\n"

    resume_part = f"\nResume context (use only what is present):\n{resume_summary}\n" if resume_summary else ""

    return f"""Mode: {mode}. {mode_note}
Target role: {target_role or 'Software / AI Engineer'}
Topics to focus on: {topic_str}
Preferred difficulty: {difficulty}
{resume_part}
{history}

Generate the next single interview question only.
Return plain text of the question, nothing else. No numbering, no preamble."""


def build_followup_prompt(question: str, answer: str, mode: str) -> str:
    return f"""Previous question: {question}
Candidate answer: {answer}

If the candidate said they don't know, are unsure, or skipped: return exactly NEXT_QUESTION.
If a short follow-up is useful to probe deeper understanding, return one clear follow-up question.
If the answer was complete and strong, return exactly: NEXT_QUESTION
Mode guidance: {MODE_INSTRUCTIONS.get(mode, '')}"""
