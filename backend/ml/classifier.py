"""TF-IDF + Logistic Regression ticket classifier."""
import os
import pickle
import numpy as np
from pathlib import Path

MODEL_DIR = Path(__file__).parent / "models"
MODEL_PATH = MODEL_DIR / "classifier.pkl"

CATEGORIES = [
    "Infrastructure", "Security", "Access", "Performance",
    "Database", "Email", "Hardware", "Software",
    "Integration", "Collaboration", "Data", "Mobile"
]

TRAINING_DATA = [
    ("Cannot connect to VPN from home network", "Access"),
    ("VPN authentication failing with error 691", "Access"),
    ("Unable to login to internal portal", "Access"),
    ("Password reset not working", "Access"),
    ("Lost access after password change", "Access"),
    ("Server down unable to connect", "Infrastructure"),
    ("File server inaccessible from all departments", "Infrastructure"),
    ("Network storage unavailable shared drives", "Infrastructure"),
    ("Data center connectivity issues", "Infrastructure"),
    ("Internal network outage multiple departments", "Infrastructure"),
    ("Database connection timeout errors", "Database"),
    ("SQL query running very slow", "Database"),
    ("Database backup failing nightly", "Database"),
    ("Connection pool exhausted DB errors", "Database"),
    ("Database service not responding", "Database"),
    ("Suspicious login attempts detected", "Security"),
    ("Security certificate expiring soon", "Security"),
    ("Potential data breach investigation needed", "Security"),
    ("Unauthorized access attempt firewall logs", "Security"),
    ("Malware detected on workstation", "Security"),
    ("Application response time very slow", "Performance"),
    ("System running 100% CPU after update", "Performance"),
    ("Memory leak causing system crashes", "Performance"),
    ("Disk I/O extremely slow affecting users", "Performance"),
    ("Latency high on all API calls", "Performance"),
    ("Email delivery delayed hours", "Email"),
    ("Cannot send or receive emails", "Email"),
    ("Spam filter blocking legitimate emails", "Email"),
    ("Email server not responding", "Email"),
    ("Distribution list not working", "Email"),
    ("Laptop not turning on hardware failure", "Hardware"),
    ("Monitor flickering display issues", "Hardware"),
    ("Printer not working driver issues", "Hardware"),
    ("USB ports not recognized", "Hardware"),
    ("Keyboard unresponsive hardware problem", "Hardware"),
    ("Software installation failing", "Software"),
    ("Application crashing on launch", "Software"),
    ("License expired software not opening", "Software"),
    ("Operating system update causing errors", "Software"),
    ("Browser extensions causing page load issues", "Software"),
    ("API integration returning errors", "Integration"),
    ("Webhook not triggering external service", "Integration"),
    ("Payment gateway connection failing", "Integration"),
    ("Third party API rate limiting", "Integration"),
    ("OAuth integration broken", "Integration"),
    ("Microsoft Teams audio dropping", "Collaboration"),
    ("Zoom video freezing during calls", "Collaboration"),
    ("SharePoint permissions not working", "Collaboration"),
    ("Teams screen sharing broken", "Collaboration"),
    ("Calendar sync not working", "Collaboration"),
    ("Data export corrupted file format", "Data"),
    ("Report generating wrong numbers", "Data"),
    ("CSV import failing data format error", "Data"),
    ("Business intelligence dashboard timeout", "Data"),
    ("Data migration incomplete records missing", "Data"),
    ("Mobile app crashing iOS update", "Mobile"),
    ("Android app not loading content", "Mobile"),
    ("Mobile push notifications not working", "Mobile"),
    ("App store update breaking features", "Mobile"),
    ("Mobile login session expiring too fast", "Mobile"),
]


def train_classifier():
    MODEL_DIR.mkdir(exist_ok=True)
    try:
        from sklearn.feature_extraction.text import TfidfVectorizer
        from sklearn.linear_model import LogisticRegression
        from sklearn.pipeline import Pipeline

        texts = [t for t, _ in TRAINING_DATA]
        labels = [l for _, l in TRAINING_DATA]

        pipeline = Pipeline([
            ("tfidf", TfidfVectorizer(ngram_range=(1, 2), max_features=5000, stop_words="english")),
            ("clf", LogisticRegression(max_iter=1000, C=1.0, multi_class="multinomial"))
        ])
        pipeline.fit(texts, labels)

        with open(MODEL_PATH, "wb") as f:
            pickle.dump(pipeline, f)

        return pipeline
    except ImportError:
        return None


def load_classifier():
    if MODEL_PATH.exists():
        try:
            with open(MODEL_PATH, "rb") as f:
                return pickle.load(f)
        except Exception:
            pass
    return train_classifier()


_classifier = None


def get_classifier():
    global _classifier
    if _classifier is None:
        _classifier = load_classifier()
    return _classifier


def classify_ticket(text: str) -> dict:
    clf = get_classifier()
    if clf is None:
        return {"category": "General IT", "confidence": 0.5, "ml_available": False}

    try:
        proba = clf.predict_proba([text])[0]
        classes = clf.classes_
        top_idx = np.argmax(proba)
        return {
            "category": classes[top_idx],
            "confidence": round(float(proba[top_idx]), 3),
            "ml_available": True,
            "top_categories": [
                {"category": classes[i], "confidence": round(float(proba[i]), 3)}
                for i in np.argsort(proba)[::-1][:3]
            ]
        }
    except Exception:
        return {"category": "General IT", "confidence": 0.5, "ml_available": False}
