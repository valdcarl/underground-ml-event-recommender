"""ML Event Recommender — v1 starter.

Step 1 for you: finish recommend().
The loading + TF-IDF part is done. Your job is the ranking logic.
Run: python -m src.recommender
"""
from pathlib import Path

import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

DATA_PATH = Path(__file__).parent.parent / "data" / "events.csv"


def load_events(path=DATA_PATH) -> pd.DataFrame:
    df = pd.read_csv(path)
    df["text"] = df["genre"] + " " + df["tags"]
    return df


def build_features(df: pd.DataFrame):
    vectorizer = TfidfVectorizer()
    matrix = vectorizer.fit_transform(df["text"])
    return vectorizer, matrix


def recommend(df: pd.DataFrame, matrix, liked_ids: list[int], top_n: int = 5) -> pd.DataFrame:
    """Return the top_n most similar events, excluding the liked ones.

    TODO for you:
    1. Find the row positions for liked_ids in df.
    2. Average their TF-IDF vectors to make a user profile vector.
    3. Compute cosine similarity between that profile and every event.
    4. Sort, drop the liked events themselves, return the top_n rows.
       Hint: cosine_similarity(profile, matrix) gives you scores.
    """
    # --- your code here ---
    raise NotImplementedError("Finish recommend() — see the TODO above")


def main():
    df = load_events()
    print(f"Loaded {len(df)} events")
    print(df[["id", "title", "genre"]].head())
    _, matrix = build_features(df)
    print(f"Feature matrix shape: {matrix.shape}")
    print("\nNow try: recommend(df, matrix, liked_ids=[1, 5])")
    try:
        recs = recommend(df, matrix, liked_ids=[1, 5])
        print(recs[["id", "title", "genre"]])
    except NotImplementedError as e:
        print(f"\nNext step: {e}")


if __name__ == "__main__":
    main()
