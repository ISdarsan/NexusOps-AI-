"""TF-IDF cosine similarity for incident correlation."""
import numpy as np
from typing import List, Tuple


def compute_similarities(query: str, candidates: List[str]) -> List[float]:
    try:
        from sklearn.feature_extraction.text import TfidfVectorizer
        from sklearn.metrics.pairwise import cosine_similarity

        all_texts = [query] + candidates
        vectorizer = TfidfVectorizer(ngram_range=(1, 2), stop_words="english", max_features=5000)
        tfidf = vectorizer.fit_transform(all_texts)
        sims = cosine_similarity(tfidf[0:1], tfidf[1:])[0]
        return [float(s) for s in sims]
    except Exception:
        return [0.0] * len(candidates)


def find_similar_tickets(query_text: str, ticket_texts: List[Tuple[str, str]], threshold: float = 0.25) -> List[dict]:
    if not ticket_texts:
        return []
    ids = [t[0] for t in ticket_texts]
    texts = [t[1] for t in ticket_texts]
    sims = compute_similarities(query_text, texts)
    results = []
    for tid, sim in zip(ids, sims):
        if sim >= threshold:
            results.append({"ticket_id": tid, "similarity": round(sim, 3)})
    results.sort(key=lambda x: x["similarity"], reverse=True)
    return results[:10]


def detect_incident_cluster(ticket_texts: List[Tuple[str, str]], threshold: float = 0.3) -> List[List[str]]:
    """Find clusters of related tickets."""
    if len(ticket_texts) < 2:
        return []
    ids = [t[0] for t in ticket_texts]
    texts = [t[1] for t in ticket_texts]

    try:
        from sklearn.feature_extraction.text import TfidfVectorizer
        from sklearn.metrics.pairwise import cosine_similarity
        vectorizer = TfidfVectorizer(ngram_range=(1, 2), stop_words="english")
        tfidf = vectorizer.fit_transform(texts)
        sim_matrix = cosine_similarity(tfidf)

        clusters = []
        visited = set()
        for i in range(len(ids)):
            if i in visited:
                continue
            cluster = [ids[i]]
            visited.add(i)
            for j in range(i + 1, len(ids)):
                if j not in visited and sim_matrix[i][j] >= threshold:
                    cluster.append(ids[j])
                    visited.add(j)
            if len(cluster) >= 2:
                clusters.append(cluster)
        return clusters
    except Exception:
        return []
