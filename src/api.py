from fastapi import FastAPI, HTTPException
from src.recommender import load_events, build_features, recommend

app = FastAPI(title="Underground")

df = load_events()
_, matrix = build_features(df)

@app.get("/recommend")
def get_recommend(liked: str):
    try:
        liked_ids = [int(x) for x in liked.split(",") if x.strip()]
        
    except ValueError:
        raise HTTPException(status_code=400, detail="Liked must be comma-separated numbers, e.g. liked=1,5")

    if not liked_ids:
        raise HTTPException(status_code=400, detail="Liked is required, e.g. liked=1,5")
    
    unknown = [i for i in liked_ids if i not in df["id"].values]
    if unknown:
        raise HTTPException(status_code=400, detail=f"Unknown event IDs: {unknown}")
    
    recs = recommend(df, matrix, liked_ids)
    
    return [
        {"id": int(r.id), "title": r.title, "genre": r.genre, "venue": r.venue, "price": int(r.price)}
        for r in recs.itertuples()
    ]