"""
Provider-independent LLM service.
Supports: Gemini, OpenAI, and a deterministic mock for offline/demo use.
"""
import json
import re
import random
from typing import Optional, Dict, Any, List
from app.config import get_settings

settings = get_settings()

GENERIC_QUESTIONS = [
    "Can you explain what overfitting means in machine learning?",
    "What is the difference between supervised and unsupervised learning?",
    "How does a decision tree make predictions?",
    "What is the bias-variance tradeoff?",
    "Explain precision and recall. When would you prefer one over the other?",
    "What is gradient descent and why do we use it?",
    "Can you describe how a neural network learns during training?",
    "What is the purpose of an activation function?",
    "Explain the difference between bagging and boosting.",
    "What is cross-validation and why is it useful?",
    "How would you handle missing values in a dataset?",
    "What is regularization and name two common techniques?",
    "Explain what a confusion matrix shows.",
    "What is the difference between a parameter and a hyperparameter?",
    "Can you explain how K-means clustering works at a high level?",
    "What is TF-IDF used for in NLP?",
    "What problem does the attention mechanism solve in Transformers?",
    "Explain Retrieval-Augmented Generation (RAG) in simple terms.",
    "What is the difference between a list and a dictionary in Python?",
    "Explain the concept of inheritance in object-oriented programming.",
    "What is the difference between correlation and causation?",
    "How do you detect underfitting in a model?",
    "What is an embedding in the context of LLMs?",
    "Tell me about a technical project you worked on and the main challenge you faced.",
    "How would you evaluate a classification model beyond accuracy?",
]


class LLMService:
    def __init__(self):
        self.provider = settings.LLM_PROVIDER.lower()
        self._client = None
        self._q_index = 0

    def _ensure_client(self):
        if self.provider == "gemini" and settings.GEMINI_API_KEY:
            try:
                import google.generativeai as genai
                genai.configure(api_key=settings.GEMINI_API_KEY)
                self._client = genai.GenerativeModel(settings.GEMINI_MODEL)
            except Exception as e:
                print(f"[LLM] Gemini init failed: {e}. Falling back to mock.")
                self.provider = "mock"
        elif self.provider == "openai" and settings.OPENAI_API_KEY:
            try:
                from openai import OpenAI
                kwargs = {"api_key": settings.OPENAI_API_KEY}
                if settings.OPENAI_BASE_URL:
                    kwargs["base_url"] = settings.OPENAI_BASE_URL
                self._client = OpenAI(**kwargs)
            except Exception as e:
                print(f"[LLM] OpenAI init failed: {e}. Falling back to mock.")
                self.provider = "mock"
        else:
            self.provider = "mock"

    async def generate(self, system_prompt: str, user_prompt: str, temperature: float = 0.4) -> str:
        self._ensure_client()
        if self.provider == "mock":
            return self._mock_generate(system_prompt, user_prompt)

        try:
            if self.provider == "gemini":
                full = f"{system_prompt}\n\n{user_prompt}"
                response = self._client.generate_content(
                    full,
                    generation_config={"temperature": temperature, "max_output_tokens": 2048},
                )
                return response.text or ""
            elif self.provider == "openai":
                response = self._client.chat.completions.create(
                    model=settings.OPENAI_MODEL,
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt},
                    ],
                    temperature=temperature,
                    max_tokens=2048,
                )
                return response.choices[0].message.content or ""
        except Exception as e:
            print(f"[LLM] Generation error: {e}. Using mock.")
            return self._mock_generate(system_prompt, user_prompt)

    async def generate_json(self, system_prompt: str, user_prompt: str) -> Dict[str, Any]:
        raw = await self.generate(
            system_prompt, user_prompt + "\n\nRespond with valid JSON only.", temperature=0.2
        )
        return self._parse_json(raw)

    def _parse_json(self, text: str) -> Dict[str, Any]:
        text = text.strip()
        match = re.search(r"```(?:json)?\s*([\s\S]*?)```", text)
        if match:
            text = match.group(1).strip()
        try:
            return json.loads(text)
        except json.JSONDecodeError:
            start = text.find("{")
            end = text.rfind("}")
            if start != -1 and end != -1:
                try:
                    return json.loads(text[start : end + 1])
                except json.JSONDecodeError:
                    pass
            return {}

    def _mock_generate(self, system_prompt: str, user_prompt: str) -> str:
        lower = (system_prompt + " " + user_prompt).lower()

        # Evaluation
        if "evaluate" in lower or "score" in lower or "candidate answer" in lower:
            answer_match = re.search(r"candidate answer:\s*(.+?)(?:\n\nreturn|\n\nrespond|$)", user_prompt, re.I | re.S)
            answer = (answer_match.group(1).strip() if answer_match else "").lower()
            q_match = re.search(r"question:\s*(.+?)(?:\n|expected)", user_prompt, re.I | re.S)
            question = (q_match.group(1).strip() if q_match else "").lower()

            dont_know = any(
                p in answer
                for p in ["don't know", "do not know", "not sure", "no idea", "idk", "skip", "no clue"]
            ) or len(answer) < 8

            if dont_know:
                return json.dumps({
                    "technical_correctness": 0,
                    "conceptual_understanding": 0,
                    "completeness": 0,
                    "practical_examples": 0,
                    "communication_clarity": 5,
                    "relevance": 2,
                    "total": 7,
                    "missing_concepts": ["Full answer on this topic"],
                    "incorrect_statements": [],
                    "explanation": "You indicated you don't know this topic. We will move to another question.",
                    "improved_answer": "",
                    "ideal_answer": "A solid interview answer would define the concept, give an example, and mention when it matters.",
                    "suggestions": ["Review this topic and practise explaining it out loud in 30–60 seconds."],
                    "follow_up_question": None,
                })

            # Heuristic scoring from keyword overlap
            keywords = set(re.findall(r"[a-z]{4,}", question))
            hits = sum(1 for k in keywords if k in answer)
            ratio = hits / max(len(keywords), 1)
            length_bonus = min(len(answer.split()) / 40.0, 1.0)

            tech = min(40, int(18 + ratio * 18 + length_bonus * 8))
            concept = min(20, int(8 + ratio * 8 + length_bonus * 4))
            complete = min(15, int(5 + length_bonus * 8))
            examples = 8 if any(w in answer for w in ["example", "for instance", "such as", "like"]) else 3
            clarity = min(10, int(5 + length_bonus * 5))
            relevance = 5 if ratio > 0.15 or len(answer) > 40 else 2
            total = tech + concept + complete + examples + clarity + relevance

            if total >= 75:
                expl = "Strong answer. You covered the main idea clearly with enough detail."
                follow = "Can you give a practical example of when you applied this?"
            elif total >= 50:
                expl = "Partially correct. Core idea is present but some important points are missing or vague."
                follow = "Can you go a bit deeper on the key concept and add one example?"
            else:
                expl = "The answer is incomplete or off-target. Review the definition and try a structured response."
                follow = None

            return json.dumps({
                "technical_correctness": tech,
                "conceptual_understanding": concept,
                "completeness": complete,
                "practical_examples": examples,
                "communication_clarity": clarity,
                "relevance": relevance,
                "total": total,
                "missing_concepts": ["More precise definition", "Concrete example"] if total < 75 else [],
                "incorrect_statements": [],
                "explanation": expl,
                "improved_answer": "Start with a one-sentence definition, then 1–2 key points, then a short example.",
                "ideal_answer": "Define the concept clearly, explain why it matters, and give one practical example or use case.",
                "suggestions": [
                    "Use a structure: definition → why it matters → example",
                    "Name specific techniques or metrics when relevant",
                ],
                "follow_up_question": follow,
            })

        # Next interview question
        if "question" in lower or "ask" in lower or "interview" in lower or "generate the next" in lower:
            # Avoid repeating last question if present in prompt
            q = GENERIC_QUESTIONS[self._q_index % len(GENERIC_QUESTIONS)]
            self._q_index += 1
            # Prefer topic-aligned question when possible
            for topic_key, options in [
                ("overfit", ["Can you explain what overfitting means in machine learning?",
                             "How would you detect and prevent overfitting?"]),
                ("supervised", ["What is the difference between supervised and unsupervised learning?"]),
                ("neural", ["Can you describe how a neural network learns during training?"]),
                ("transformer", ["What problem does the attention mechanism solve in Transformers?"]),
                ("rag", ["Explain Retrieval-Augmented Generation (RAG) in simple terms."]),
                ("python", ["What is the difference between a list and a dictionary in Python?"]),
                ("statistic", ["What is the difference between correlation and causation?"]),
            ]:
                if topic_key in lower:
                    q = random.choice(options)
                    break
            if "different" in lower or "don't know" in lower or "could not answer" in lower:
                q = GENERIC_QUESTIONS[self._q_index % len(GENERIC_QUESTIONS)]
                self._q_index += 1
            return q

        if "report" in lower or "improvement" in lower or "summary" in lower:
            return json.dumps({
                "strengths": ["Willingness to attempt answers", "Clear communication when concepts are known"],
                "weaknesses": ["Some topics need more depth", "Add examples when explaining concepts"],
                "improvement_plan": "Review weak topics, practise 60-second explanations, and always add one example.",
                "overall_feedback": "Solid practice session. Focus next on structuring answers: definition, why it matters, example.",
            })

        if "resume" in lower or "extract" in lower:
            return json.dumps({
                "name": "Candidate",
                "email": "",
                "phone": "",
                "education": [],
                "skills": [],
                "programming_languages": [],
                "projects": [],
                "experience": [],
                "certifications": [],
                "achievements": [],
            })

        return GENERIC_QUESTIONS[self._q_index % len(GENERIC_QUESTIONS)]


llm_service = LLMService()
