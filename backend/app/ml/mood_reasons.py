"""Local AI Mood Reasons Extractor.

This module infers reasons behind user moods (e.g., Work, Health, Relationships)
by performing zero-shot classification on journal entries using the existing
SentenceTransformer embedding model.

It correlates the extracted themes with the dominant emotions for that time period.
"""
import logging
from typing import List, Dict, Any
import numpy as np

from .semantic_search import get_embedding_model, generate_embedding
from .emotion_detector import get_dominant_emotion

logger = logging.getLogger(__name__)

# Predefined life domains for zero-shot topic classification
LIFE_DOMAINS = [
    "Work & Career",
    "Family & Relationships",
    "Health & Fitness",
    "Finances & Money",
    "Sleep & Rest",
    "Hobbies & Leisure",
    "Social Life",
    "School & Education"
]

_domain_embeddings = None

def _get_domain_embeddings() -> Dict[str, np.ndarray]:
    """Cache and return embeddings for the predefined life domains."""
    global _domain_embeddings
    if _domain_embeddings is None:
        model = get_embedding_model()
        if not model:
            return {}
        
        logger.info("Generating embeddings for life domains...")
        _domain_embeddings = {}
        for domain in LIFE_DOMAINS:
            # Add a bit of context to the prompt to help the embedding model
            prompt = f"Sentences about {domain.lower()}"
            emb = np.array(model.encode(prompt))
            _domain_embeddings[domain] = emb / np.linalg.norm(emb) # Normalize
            
    return _domain_embeddings

def extract_mood_reasons(entries: List[Dict[str, Any]], emotion_records: List[Dict[str, Any]]) -> Dict[str, int]:
    """Correlate dominant emotions with inferred life domains.
    
    Returns a dictionary mapping dominant emotions to a list of life domains
    that frequently co-occurred in the same timeframe.
    """
    domain_embs = _get_domain_embeddings()
    if not domain_embs or not entries:
        return {}

    # 1. Map entries by date to correlate with emotion records
    entry_domains_by_date = {}
    
    for entry in entries:
        content = entry.get("content", "")
        if not content:
            continue
            
        created_at = entry.get("created_at")
        if not created_at:
            continue
            
        # Extract date string for grouping
        date_str = str(created_at).split(" ")[0].split("T")[0]
        
        # Get entry embedding
        embedding = entry.get("embedding")
        if embedding and len(embedding) > 0:
            entry_emb = np.array(embedding)
        else:
            entry_emb = np.array(generate_embedding(content))
            
        if entry_emb.size == 0:
            continue
            
        entry_emb = entry_emb / np.linalg.norm(entry_emb) # Normalize
        
        # Find closest domain (cosine similarity on normalized vectors is just dot product)
        best_domain = None
        best_score = -1
        
        for domain, d_emb in domain_embs.items():
            score = np.dot(entry_emb, d_emb)
            if score > best_score:
                best_score = score
                best_domain = domain
                
        # Must be somewhat confident (threshold tunings may vary based on model)
        if best_domain and best_score > 0.15: 
            if date_str not in entry_domains_by_date:
                entry_domains_by_date[date_str] = []
            entry_domains_by_date[date_str].append(best_domain)

    # 2. Correlate with emotion records
    emotion_reasons = {}
    
    for record in emotion_records:
        emotions = record.get("emotions", {})
        if not emotions:
            continue
            
        dominant_emotion = get_dominant_emotion(emotions)
        if dominant_emotion in ["neutral", "mixed"]:
            continue
            
        created_at = record.get("created_at")
        if not created_at:
            continue
            
        date_str = str(created_at).split(" ")[0].split("T")[0]
        
        # If there were journal entries mapping to domains on this date
        domains_on_date = entry_domains_by_date.get(date_str, [])
        for domain in domains_on_date:
            if dominant_emotion not in emotion_reasons:
                emotion_reasons[dominant_emotion] = {}
            
            if domain not in emotion_reasons[dominant_emotion]:
                emotion_reasons[dominant_emotion][domain] = 0
            emotion_reasons[dominant_emotion][domain] += 1

    # 3. Format output: return top 2 domains for each dominant emotion
    formatted_reasons = {}
    for emotion, domain_counts in emotion_reasons.items():
        # Sort domains by frequency count descending
        sorted_domains = sorted(domain_counts.items(), key=lambda x: x[1], reverse=True)
        # Keep just the names of the top 2
        formatted_reasons[emotion] = [d[0] for d in sorted_domains[:2]]
        
    return formatted_reasons
