# Underground — ML Event Recommender

[![Tests](https://github.com/valdcarl/underground-ml-event-recommender/actions/workflows/test.yml/badge.svg)](https://github.com/valdcarl/underground-ml-event-recommender/actions/workflows/test.yml)

**Live demo:** https://underground-ml-event-recommender.vercel.app/

Video provided for those who are unable to access.

https://github.com/user-attachments/assets/6fbf3b49-0797-44d2-a1a0-d4a61d212499



A Denver music-event recommender. Pick two events you like, and Underground recommends five more you'll probably like too.

## Why?

Finding a good show/event curated to similar shows you can vouch for, a taste curated around your ideas, your pallet of music, Underground brings you one step closer without the constant scroll, you select, I deliver.

## How it works --- with explanations <3

This is content-based filtering, not collaborative filtering. There's no user history or ratings matrix here and that's deliberate. With a small event list and a new user, collaborative filtering has nothing to work with and being content-based allows it to work from the initial first glance/click.

1. **Load** — `data/events.csv` is read into Pandas, 24 Denver events with title, genre, venue, tags, and price.  Simple enough, we use a Dataframe, add a new column, text, by combining 'genre' and 'tags' to each row, and our Machine Learning prowess part reads this in order to build features, this is explained further below.
2. **Turn words into numbers** — Each event's genre + tags become a TF-IDF vector. TF-IDF weighs words that are distinctive to an event (like "afro" or "vinyl") more than words that show up everywhere (like "live"). TF-IDF is Term Frequency-Inverse Document Frequency it is a concept found a lot in NLP, it is just a fancy term that lets you consider the importance or 'frequency' of a word existing in a document regardless of how big the document is.  In the case of a music event recommender, words like "house" have a lot of frequency but little to no emphasis on importance, a term associated with a tag like "afro" associated with house or "progressive" would carry much more weight/value!
3. **Build a taste profile** — The vectors of your two liked events are averaged into one profile vector. That average is your taste, in numbers.  This is the recommending aspect of our app.
4. **Rank** — Every event is scored by cosine similarity to that profile, the two you liked are excluded intentionally by scoring the liked events to -1, thus allowing for a top 5 are returned instead of a top 7 (with your two events liked attached).

For myself, a collective named Spektral Groove who are very much unknown and run by a group of friends of mine would benefit greatly if people sought events like theres as alternative options to much more globalized/popular events that may cost a lot of money or not exactly hit the mark of what a user is looking for.
Example: if you liked Spektral Groove: Deep House Night (id 1) and House Classics: Vinyl Only (id 5),  you in turn are recommended five house events back — ids 11, 15, 23, 19, 9 — in similarity order.

## Architecture

```
data/events.csv
  → src/recommender.py (Pandas + TF-IDF + cosine similarity)
  → src/api.py (FastAPI)
  → frontend/ (React + Vite)
```

- **Backend:** Python, Pandas, scikit-learn, FastAPI, deployed on Render at https://underground-53qd.onrender.com/. The event list and TF-IDF matrix are loaded once at startup, not per request.
- **Frontend:** React + Vite, in `frontend/` in the same repo, deployed on Vercel. It fetches the event list, lets you search and filter by genre, pick exactly two liked events, calls the API, and shows the five recommendations as cards, each with its tags and what it matched on.
- **Tests:** pytest, 4 tests — recommender logic and the API endpoint, including the error case for an unknown event id. They run automatically on every push via GitHub Actions (`.github/workflows/test.yml`).

Important Note: the backend runs on Render's `free tier`, so the first load of the live demo can take up to a minute while it wakes up.

## API

- `GET /events` — all 24 events: `id`, `title`, `genre`, `venue`, `tags`, `price`
- `GET /recommend?liked=1,5` — 5 recommended events, most similar first, each with `tags`
    - Returns `400` for a missing, non-numeric, or unknown liked id, instead of crashing

## If you wish to run it locally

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

`data/events.csv` is a starter dataset I made for this project: 24 invented Denver events. The venues are real Denver venues, and a couple of the names are borrowed from shows I've actually been to, but the listings, prices, and tags are made up, notice there is no date column, so these aren't real upcoming shows.

I started with a small, clean dataset on purpose, so the recommender logic could be built and tested without dealing with API keys, rate limits, or messy real-world data first. The next step is swapping `load_events()` to pull from a real source (Ticketmaster / Eventbrite API, later Postgres). Only the data source changes — the recommender, API, and frontend stay the same.

## So what's next? Or how could I carry this project further.

In college, I had a professor that would go on and on about different algorithms and there implementations and at the end of each lesson he would say "but can we do better?"  This has always stuck with me and I mention this at the end of every project README in these exact words, can we do better?  What would come next?

- **Using real data** — Initially, you will notice my CSV file is using fake events, this is intentional to showcase skills using Python, Pandas, scikit-learn.  So naturally the next step would be to swap the CSV for some live event source or sources, in Colorado, that would be Shotgun, LiveNation, AXS, TicketMaster, with a heavy emphasis on Shotgun or AXS.  Shotgun's native API is restricted to event organizers who want to sync their event or ticketing data with external tooling.
- **Incorporating what I would call v2 - AI inclusion** — Incorporating natural-language queries like, "hey underground, find me a progressive house event this weekend"), RAG (Retrieval Augmented Generation) over real event data and perhaps an LLM that can give thorough, robust explanations as to *why* particular events are recommended with some evaluation to show whether the AI layer actually helps could benefit a lot.


NOTES: Built by Carlos Valdez with AI-assisted development. I wrote, reviewed, and tested the code and can walk through every part — the TF-IDF recommender, the FastAPI backend, the React front end, and the Render/Vercel deployment.

