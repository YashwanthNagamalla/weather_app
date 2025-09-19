import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const city = searchParams.get("city");

  if (!city || typeof city !== "string" || city.trim().length === 0) {
    return NextResponse.json({ message: 'Missing or invalid "city" query parameter' }, { status: 400 });
  }

  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ message: 'Server configuration error: missing OpenWeather API key' }, { status: 500 });
  }

  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${apiKey}`;
    const response = await fetch(url);
    if (!response.ok) {
      const text = await response.text();
      return NextResponse.json({ message: `OpenWeather error: ${text}` }, { status: response.status });
    }
    const data = await response.json();
    const payload = {
      name: data.name,
      country: data.sys?.country,
      coord: data.coord,
      weather: data.weather,
      main: data.main,
      wind: data.wind,
      dt: data.dt,
    };
    const res = NextResponse.json(payload, { status: 200 });
    res.headers.set('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
    return res;
  } catch (err) {
    console.error('Weather API error:', err);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
