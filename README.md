# Underground — ML Event Recommender

**Live demo:** https://underground-ml-event-recommender.vercel.app/

A Denver music-event recommender you actually want to use. Built in Python with Pandas + scikit-learn, served with FastAPI, with a React front end.

# WHY?
Finding a good show/event curated to similar shows you can vouch for, a taste curated around your ideas, your pallet of music, Underground brings you one step closer without the constant scroll, you select, I deliver.

## v1 — Plain recommender (build this first)
Content-based filtering: given events you liked, find similar events.
- Load `data/events.csv` with Pandas
- Turn genre + tags into features with TF-IDF
- Cosine similarity to rank recommendations
- FastAPI endpoint: `GET /recommend?liked=1,5`
- Done when: you can run it, pick 2 liked events, and get 5 sensible recommendations back, with tests passing.

## v2 — AI-native (after v1 works)
- Natural-language query: "find me a chill house event in Denver this weekend"
- RAG: embeddings + retrieval over the real event data, not hallucinated events
- LLM explains *why* each event was recommended
- Evaluation: precision@5 on held-out likes, plus a short note on what improved and what didn't
- Done when: you can explain the RAG flow out loud, and show the evaluation numbers in the README.

## Stack
Python, Pandas, scikit-learn, FastAPI, PostgreSQL later, React/Next.js later. PyTorch comes in v2 for embeddings.

## Setup
```bash
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
pytest
python -m src.recommender
```

## Step 1 — today
1. Create a GitHub repo called `underground-ml-event-recommender` and push this folder to it.
2. Run `pytest` — 1 test should pass, 1 is marked TODO for you to write.
3. Finish `recommend()` in `src/recommender.py` — it's stubbed with TODOs, the loading + TF-IDF part is done for you.
4. Paste your output / any error back here and we'll debug it together.

## Data
`data/events.csv` is a starter set of 24 Denver events — house, techno, indie, hip-hop, jazz — inspired by Spektral Groove / Quite Right style shows. Replace / expand it with real listings as you go, and note the source in the README.
