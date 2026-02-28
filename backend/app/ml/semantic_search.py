"""Semantic search and clustering for journal entries."""
import logging
from typing import List, Dict, Any
import numpy as np

logger = logging.getLogger(__name__)

# Load model lazily
_model = None

def get_embedding_model():
    global _model
    if _model is None:
        logger.info("Loading sentence-transformers model...")
        try:
            from sentence_transformers import SentenceTransformer
            _model = SentenceTransformer("all-MiniLM-L6-v2")
        except ImportError:
            logger.error("sentence-transformers not installed. Embeddings disabled.")
            return None
    return _model

def generate_embedding(text: str) -> List[float]:
    """Generate a vector embedding for the given text."""
    model = get_embedding_model()
    if not model:
        return []
    return model.encode(text).tolist()

def extract_semantic_themes(entries: List[Dict[str, Any]], n_clusters: int = 3) -> List[Dict[str, Any]]:
    """Find semantic clusters in entries using KMeans.
    
    Expects entries to have 'id' and 'content' keys. 
    If they have 'embedding', it will use that, otherwise it generates them on the fly.
    """
    if not entries or len(entries) < max(2, n_clusters):
        return []

    try:
        from sklearn.cluster import KMeans
    except ImportError:
        logger.error("scikit-learn not installed. Clustering disabled.")
        return []

    model = get_embedding_model()
    if not model:
        return []

    texts = [e["content"] for e in entries]
    
    # Use existing embeddings if available, else generate
    embeddings = []
    for e in entries:
        if e.get("embedding") and len(e["embedding"]) > 0:
            embeddings.append(e["embedding"])
        else:
            embeddings.append(generate_embedding(e["content"]))
            
    X = np.array(embeddings)
    
    # Adjust n_clusters if we have fewer entries than requested clusters
    actual_clusters = min(n_clusters, len(entries))
    if actual_clusters < 2:
        actual_clusters = 1
        
    kmeans = KMeans(n_clusters=actual_clusters, random_state=42, n_init="auto")
    kmeans.fit(X)
    
    clusters = []
    for i in range(actual_clusters):
        cluster_indices = np.where(kmeans.labels_ == i)[0]
        if len(cluster_indices) == 0:
            continue
            
        # Find the document closest to the centroid to represent the theme
        centroid = kmeans.cluster_centers_[i]
        distances = np.linalg.norm(X[cluster_indices] - centroid, axis=1)
        best_doc_idx = cluster_indices[np.argmin(distances)]
        
        # Extract a short snippet to act as the "theme name"
        best_doc = texts[best_doc_idx]
        theme_name = best_doc.split(".")[0][:60]
        if len(best_doc.split(".")[0]) > 60:
            theme_name += "..."
            
        cluster_entries = [entries[idx] for idx in cluster_indices]
        
        clusters.append({
            "theme_name": theme_name,
            "entry_count": len(cluster_entries),
            "sample_entries": [e["id"] for e in cluster_entries]
        })
        
    # Sort clusters by size
    clusters.sort(key=lambda x: x["entry_count"], reverse=True)
    return clusters
