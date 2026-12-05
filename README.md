# Underground — ML Event Recommender

[![Tests](https://github.com/valdcarl/underground-ml-event-recommender/actions/workflows/test.yml/badge.svg)](https://github.com/valdcarl/underground-ml-event-recommender/actions/workflows/test.yml)

**Live demo:** https://underground-ml-event-recommender.vercel.app/

A Denver music-event recommender. Pick two events you like, and Underground recommends five more you'll probably like too.

## Why?

Finding a good show/event curated to similar shows you can vouch for, a taste curated around your ideas, your pallet of music, Underground brings you one step closer without the constant scroll, you select, I deliver.

Finding a good show in Denver usually means scrolling through a dozen listings with no sense of what matches your taste. Underground turns that taste into something measurable: the genre and tags of the events you liked, compared against every other event in the list.

## How it works

This is content-based filtering, not collaborative filtering. There's no user history or ratings matrix here — and that's deliberate. With a small event list and a new user, collaborative filtering has nothing to work with (the cold-start problem). Content-based works from the first click.

1. **Load** — `data/events.csv` is read into Pandas, 24 Denver events with title, genre, venue, tags, and price.
2. **Turn words into numbers** — Each event's genre + tags become a TF-IDF vector. TF-IDF weighs words that are distinctive to an event (like "afro" or "vinyl") more than words that show up everywhere (like "live").
3. **Build a taste profile** — The vectors of your two liked events are averaged into one profile vector. That average is your taste, in numbers.
4. **Rank** — Every event is scored by cosine similarity to that profile, the two you liked are excluded, and the top 5 are returned.

Example: like Spektral Groove: Deep House Night (id 1) and House Classics: Vinyl Only (id 5), and you get five house events back — ids 11, 15, 23, 19, 9 — in similarity order.

## Architecture

```
data/events.csv
  → src/recommender.py (Pandas + TF-IDF + cosine similarity)
  → src/api.py (FastAPI)
  → frontend/ (React + Vite)
```

- **Backend:** Python, Pandas, scikit-learn, FastAPI, deployed on Render at https://underground-53qd.onrender.com/. The event list and TF-IDF matrix are loaded once at startup, not per request.
- **Frontend:** React + Vite, in `frontend/` in the same repo, deployed on Vercel. It fetches the event list, lets you pick exactly two liked events, calls the API, and shows the five recommendations as cards.
- **Tests:** pytest, 4 tests — recommender logic and the API endpoint, including the error case for an unknown event id. They run automatically on every push via GitHub Actions (`.github/workflows/test.yml`).

Note: the backend runs on Render's free tier, so the first load of the live demo can take up to a minute while it wakes up.

## API

- `GET /events` — all 24 events: `id`, `title`, `genre`, `venue`, `price`
- `GET /recommend?liked=1,5` — 5 recommended events, most similar first
    - Returns `400` for a missing, non-numeric, or unknown liked id, instead of crashing

## Run it locally

You need two terminals — one for the backend, one for the frontend.

**Backend** (project root):

```bash
py -m venv .venv
.venv\Scripts\activate.bat
pip install -r requirements.txt
py -m uvicorn src.api:app --reload
```

Backend runs at http://127.0.0.1:8000

**Frontend** (project root):

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at http://localhost:5173

**Tests:**

```bash
pytest
```

## Data

`data/events.csv` is a starter dataset I made for this project: 24 invented Denver events. The venues are real Denver venues, and a couple of the names are borrowed from shows I've actually been to, but the listings, prices, and tags are made up — there is no date column, so these aren't real upcoming shows.

I started with a small, clean dataset on purpose, so the recommender logic could be built and tested without dealing with API keys, rate limits, or messy real-world data first. The next step is swapping `load_events()` to pull from a real source (Ticketmaster / Eventbrite API, later Postgres). Only the data source changes — the recommender, API, and frontend stay the same.

## What's next

- **Real data** — swap the CSV for a live event source
- **v2, AI-native** — natural-language queries ("find me a chill house event this weekend"), RAG with embeddings + retrieval over the real event data, an LLM explaining *why* each event was recommended, and evaluation (precision@5) to show whether the AI layer actually helps