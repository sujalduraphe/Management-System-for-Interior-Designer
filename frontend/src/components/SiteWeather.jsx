import { useEffect, useState } from "react";
import { api, query } from "../api";

export default function SiteWeather({ location }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!location) return;
    setData(null);
    setError("");
    api("/external/weather" + query({ location }))
      .then(setData)
      .catch((err) => setError(err.message));
  }, [location]);

  return (
    <div className="card">
      <h2>Site weather, next 7 days</h2>
      {!location && <p className="muted">Add a location to the project to see the forecast.</p>}
      {location && !data && !error && <p className="muted">Loading forecast...</p>}
      {error && <p className="alert-error">{error}</p>}
      {data && (
        <>
          <p className="small muted mb-3">{data.place}</p>
          <div className="weather-row">
            {data.days.map((day) => (
              <div key={day.date} className={day.rainChance >= 50 ? "weather-day wet" : "weather-day"}>
                <p className="bold">{new Date(day.date).toLocaleDateString("en-IN", { weekday: "short", day: "numeric" })}</p>
                <p className="small">{day.weather}</p>
                <p>{day.max}° / {day.min}°</p>
                <p className="small">Rain {day.rainChance}%</p>
              </div>
            ))}
          </div>
          <p className="small muted mt-2">Days with 50% or more chance of rain are highlighted. Plan painting, polishing and deliveries on dry days.</p>
        </>
      )}
    </div>
  );
}
