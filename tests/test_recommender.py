import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))

import pandas as pd
import pytest
from src.recommender import build_features, load_events, recommend


def test_load_events():
    df = load_events()
    assert len(df) == 24
    assert "text" in df.columns


def test_recommend_returns_five_new_events():
    # TODO for you: this test will fail until recommend() is finished.
    # It checks: 5 rows back, none of them are the liked ones.
    df = load_events()
    _, matrix = build_features(df)
    recs = recommend(df, matrix, liked_ids=[1, 5], top_n=5)
    assert len(recs) == 5
    assert 1 not in recs["id"].tolist()
    assert 5 not in recs["id"].tolist()
