
"use client";
import { useState } from "react";

interface WeatherData {
  name: string;
  country: string;
  main: {
    temp: number;
    feels_like: number;
    humidity: number;
  };
  weather: Array<{
    main: string;
    description: string;
    icon: string;
  }>;
  wind: {
    speed: number;
  };
}

export default function Home() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setWeather(null);
    const q = city.trim();
    if (!q) {
      setError("Please enter a city name.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/weather?city=${encodeURIComponent(q)}`);
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.message || "Error fetching weather");
      }
      setWeather(json);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message || "Unknown error");
      } else {
        setError("Unknown error");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ padding: "2rem", fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial' }}>
      <h1>JAMstack Weather App</h1>
      <form onSubmit={handleSearch} style={{ marginBottom: "1rem" }}>
        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Enter city (e.g., London)"
          aria-label="city"
          style={{ padding: "0.5rem", marginRight: "0.5rem" }}
        />
        <button type="submit" disabled={loading} style={{ padding: "0.5rem 1rem" }}>
          {loading ? "Searching..." : "Search"}
        </button>
      </form>
      {error && <p style={{ color: "red" }}>{error}</p>}
      {weather && (
        <section style={{ border: "1px solid #eee", padding: "1rem", borderRadius: 8, maxWidth: 480 }}>
          <h2>
            {weather.name}, {weather.country}
          </h2>
          <p>
            <strong>{Math.round(weather.main.temp)}°C</strong> — {weather.weather?.[0]?.main} ({weather.weather?.[0]?.description})
          </p>
          <p>Feels like: {Math.round(weather.main.feels_like)}°C</p>
          <p>Humidity: {weather.main.humidity}%</p>
          <p>Wind: {weather.wind?.speed} m/s</p>
          {weather.weather?.[0]?.icon && (
            <img
              src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
              alt={weather.weather[0].description}
              width={100}
              height={100}
            />
          )}
        </section>
      )}
    </main>
  );
}
