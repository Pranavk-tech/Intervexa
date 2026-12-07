"""Seed default topics on first startup."""
from sqlalchemy.orm import Session
from app.models.topic import Topic

DEFAULT_TOPICS = [
    # Machine Learning
    ("Supervised Learning", "Machine Learning", "medium"),
    ("Unsupervised Learning", "Machine Learning", "medium"),
    ("Classification", "Machine Learning", "easy"),
    ("Regression", "Machine Learning", "easy"),
    ("Decision Trees", "Machine Learning", "medium"),
    ("Random Forest", "Machine Learning", "medium"),
    ("KNN", "Machine Learning", "easy"),
    ("Naive Bayes", "Machine Learning", "medium"),
    ("SVM", "Machine Learning", "hard"),
    ("Clustering", "Machine Learning", "medium"),
    ("Model Evaluation", "Machine Learning", "medium"),
    ("Overfitting and Underfitting", "Machine Learning", "medium"),
    # Deep Learning
    ("Neural Networks", "Deep Learning", "medium"),
    ("CNN", "Deep Learning", "hard"),
    ("RNN", "Deep Learning", "hard"),
    ("LSTM", "Deep Learning", "hard"),
    ("Backpropagation", "Deep Learning", "hard"),
    ("Activation Functions", "Deep Learning", "medium"),
    ("Optimizers", "Deep Learning", "medium"),
    # Statistics
    ("Mean, Median, Mode", "Statistics", "easy"),
    ("Probability", "Statistics", "medium"),
    ("Hypothesis Testing", "Statistics", "hard"),
    ("Normal Distribution", "Statistics", "medium"),
    ("Standard Deviation", "Statistics", "easy"),
    ("Correlation", "Statistics", "medium"),
    ("Variance", "Statistics", "easy"),
    ("P-values", "Statistics", "hard"),
    # NLP
    ("Tokenization", "NLP", "easy"),
    ("Stemming", "NLP", "easy"),
    ("Lemmatization", "NLP", "easy"),
    ("Word Embeddings", "NLP", "medium"),
    ("TF-IDF", "NLP", "medium"),
    ("Attention", "NLP", "hard"),
    ("Transformers", "NLP", "hard"),
    # Generative AI
    ("LLMs", "Generative AI", "medium"),
    ("Prompt Engineering", "Generative AI", "medium"),
    ("Fine-tuning", "Generative AI", "hard"),
    ("RAG", "Generative AI", "hard"),
    ("Vector Databases", "Generative AI", "medium"),
    ("Embeddings", "Generative AI", "medium"),
    ("Hallucinations", "Generative AI", "medium"),
    ("Function Calling", "Generative AI", "hard"),
    ("Tool Calling", "Generative AI", "hard"),
    ("Agents", "Generative AI", "hard"),
    # Python
    ("Variables", "Python", "easy"),
    ("Functions", "Python", "easy"),
    ("OOP", "Python", "medium"),
    ("Lists and Dictionaries", "Python", "easy"),
    ("Exception Handling", "Python", "easy"),
    ("File Handling", "Python", "easy"),
    ("NumPy", "Python", "medium"),
    ("Pandas", "Python", "medium"),
]


def seed_topics(db: Session):
    existing = db.query(Topic).count()
    if existing > 0:
        return
    for name, category, difficulty in DEFAULT_TOPICS:
        db.add(Topic(topic_name=name, category=category, difficulty=difficulty))
    db.commit()
    print(f"[Seed] Inserted {len(DEFAULT_TOPICS)} topics")