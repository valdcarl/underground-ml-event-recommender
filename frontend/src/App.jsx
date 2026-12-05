import { useEffect, useState } from "react"

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"

export default function App() {
  const [events, setEvents] = useState([])
  const [liked, setLiked] = useState([])
  const [recs, setRecs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [gettingRecs, setGettingRecs] = useState(false)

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

  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: 24, fontFamily: "sans-serif", color: "#111", background: "white", minHeight: "100vh" }}>
      <h1>Underground</h1>
      <p>Pick 2 events you like, and we'll recommend 5 more.</p>

      {loading && <p>Loading events...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <div style={{ display: "grid", gap: 8 }}>
        {events.map((event) => {
          const isLiked = liked.includes(event.id)
          return (
            <button
              key={event.id}
              onClick={() => toggleLike(event.id)}
              style={{
                textAlign: "left",
                padding: 12,
                cursor: "pointer",
                color: "#111",
                background: isLiked ? "#dbeafe" : "white",
                border: isLiked ? "2px solid #2563eb" : "1px solid #ccc",
                borderRadius: 8,
              }}
            >
              <strong>{event.title}</strong>
              <br />
              {event.genre} · {event.venue} · ${event.price}
              {isLiked && " ✓ Liked"}
            </button>
          )
        })}
      </div>

      <button
        onClick={getRecs}
        disabled={liked.length !== 2 || gettingRecs}
        style={{ marginTop: 16, padding: "10px 16px", cursor: "pointer" }}
      >
        {gettingRecs ? "Finding..." : "Get Recommendations"}
      </button>
      {liked.length < 2 && <p>Pick {2 - liked.length} more event(s) first.</p>}

      {recs.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <h2>Recommended for you</h2>
          {recs.map((event) => (
            <div key={event.id} style={{ padding: 12, border: "1px solid #ccc", borderRadius: 8, marginBottom: 8 }}>
              <strong>{event.title}</strong>
              <br />
              {event.genre} · {event.venue} · ${event.price}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}