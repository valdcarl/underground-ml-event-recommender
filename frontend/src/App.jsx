import { useEffect, useState } from "react"

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"

export default function App() {
  const [events, setEvents] = useState([])
  const [liked, setLiked] = useState([])
  const [recs, setRecs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [gettingRecs, setGettingRecs] = useState(false)
  const [search, setSearch] = useState("")
  const [genre, setGenre] = useState("All")

  useEffect(() => {
    fetch(`${API}/events`)
      .then((r) => {
        if (!r.ok) throw new Error("events failed")
        return r.json()
      })
      .then(setEvents)
      .catch(() => setError("Could not load events. Is the backend running on port 8000?"))
      .finally(() => setLoading(false))
  }, [])

  function toggleLike(id) {
    setRecs([])
    setLiked((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length < 2
          ? [...prev, id]
          : prev
    )
  }

  async function getRecs() {
    if (liked.length !== 2) return
    setGettingRecs(true)
    setError("")
    try {
      const res = await fetch(`${API}/recommend?liked=${liked.join(",")}`)
      if (!res.ok) throw new Error("recommend failed")
      setRecs(await res.json())
    } catch {
      setError("Could not get recommendations. Is the backend running?")
    } finally {
      setGettingRecs(false)
    }
  }

  const genres = [...new Set(events.map((e) => e.genre))].sort()


  function sharedTags(rec) {
    const likedEvents = events.filter((e) => liked.includes(e.id))
    const likedTags = new Set(likedEvents.flatMap((e) => e.tags.split(" ")))
    const matched = rec.tags.split(" ").filter((t) => likedTags.has(t))
    return matched.slice(0, 3)
  }

  const filtered = events.filter((e) => {
    const matchesSearch = [e.title, e.venue, e.genre, e.tags].join(" ").toLowerCase().includes(search.toLowerCase())
    const matchesGenre = genre === "All" || e.genre === genre
    return matchesSearch && matchesGenre
    })

  return (
    /* Background dark */
    <div className="app">
      <h1>UNDERGROUND</h1>
      <p>Pick 2 events you like, and we'll recommend 5 more.</p>

      {loading && <p>Loading events...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <div className="search-row">
        <input
          className="search-input"
          placeholder="Search events, venues, tags..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {["All", ...genres].map((g) => (
            <button
                key={g}
                className={genre === g ? "genre-btn active" : "genre-btn"}
                onClick={() => setGenre(g)}
            >
                {g}
            </button>
        ))}
      </div>

      <div className="event-grid">
        {filtered.map((event) => {
          const isLiked = liked.includes(event.id)
          return (
            <button
              key={event.id}
              onClick={() => toggleLike(event.id)}
              
              className={isLiked ? "event-card liked" : "event-card"}
            >
              <strong>{event.title}</strong>
              <div className="event-meta">
                {event.genre} · {event.venue} · ${event.price}
              </div>
              <div>
                {event.tags.split(" ").map((t) => (
                    <span key={t} className="tag">{t}</span>
                ))}
              </div>
              {isLiked && <div className="liked-badge">✓ Liked</div>}
            </button>
          )
        })}
      </div>

      <button
        onClick={getRecs}
        disabled={liked.length !== 2 || gettingRecs}
        className="btn-primary"
      >
        {gettingRecs ? "Finding..." : "Get Recommendations"}
      </button>
      {liked.length < 2 && <p>Pick {2 - liked.length} more event(s) first.</p>}

      {recs.length > 0 && (
        <div>
          <h2>Recommended for you</h2>
          {recs.map((event) => (
            <div key={event.id} className="rec-card">
                <strong>{event.title}</strong>
                <div className="event-meta">
                    {event.genre} · {event.venue} · ${event.price}
                    <div className="event-meta">Matched on: {sharedTags(event).join(", ")}</div>
                </div>
                <div>
                    {event.tags.split(" ").map((t) => (
                        <span key={t} className="tag">{t}</span>
                    ))}
                </div>
            </div> 
          ))}
        </div>
      )}
    </div>
  )
}