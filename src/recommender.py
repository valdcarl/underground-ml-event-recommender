"""ML Event Recommender — v1 starter."""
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
    """Return the top_n most similar events, excluding the liked ones."""
    liked_idx = df.index[df["id"].isin(liked_ids)].tolist()
    profile = np.asarray(matrix[liked_idx].mean(axis=0))
    scores = cosine_similarity(profile, matrix).flatten()
    scores[liked_idx] = -1
    top_idx = scores.argsort()[::-1][:top_n]
    return df.iloc[top_idx]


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
