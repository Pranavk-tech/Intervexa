from typing import Dict, Any, Optional, List
from app.services.llm_service import llm_service
from app.prompts.evaluator import EVALUATOR_SYSTEM, EVALUATOR_USER_TEMPLATE


class EvaluationService:
    async def evaluate_answer(
        self,
        question: str,
        answer: str,
        expected_concepts: Optional[List[str]] = None,
    ) -> Dict[str, Any]:
        if not answer or not answer.strip():
            return {
                "technical_correctness": 0,
                "conceptual_understanding": 0,
                "completeness": 0,
                "practical_examples": 0,
                "communication_clarity": 0,
                "relevance": 0,
                "total": 0,
                "missing_concepts": expected_concepts or ["No answer provided"],
                "incorrect_statements": [],
                "explanation": "No answer was submitted.",
                "improved_answer": "",
                "ideal_answer": "",
                "suggestions": ["Take a moment to structure your thoughts before answering."],
                "follow_up_question": None,
            }

        concepts = ", ".join(expected_concepts) if expected_concepts else "general technical accuracy"
        user_prompt = EVALUATOR_USER_TEMPLATE.format(
            question=question,
            concepts=concepts,
            answer=answer.strip(),
        )
        result = await llm_service.generate_json(EVALUATOR_SYSTEM, user_prompt)

        # Normalize and clamp
        keys = [
            "technical_correctness",
            "conceptual_understanding",
            "completeness",
            "practical_examples",
            "communication_clarity",
            "relevance",
        ]
        maxes = [40, 20, 15, 10, 10, 5]
        for k, m in zip(keys, maxes):
            val = float(result.get(k, 0) or 0)
            result[k] = max(0, min(m, val))

        result["total"] = sum(result[k] for k in keys)
        result.setdefault("missing_concepts", [])
        result.setdefault("incorrect_statements", [])
        result.setdefault("explanation", "")
        result.setdefault("improved_answer", "")
        result.setdefault("ideal_answer", "")
        result.setdefault("suggestions", [])
        result.setdefault("follow_up_question", None)
        return result


evaluation_service = EvaluationService()