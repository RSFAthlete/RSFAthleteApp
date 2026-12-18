import { useEffect, useState } from 'react';

// Local weather for the Home screen.
// Location: the device's location (browser geolocation on web; on phones, add expo-location in the native build).
// Forecast: Open-Meteo (free, no key). Place name: BigDataCloud's free client-side reverse geocoder.
// If location is denied or the network is blocked (as in the Claude preview), a clearly labelled sample is shown.

export type Weather = {
  temp: number; // °F
  feels: number;
  high: number;
  low: number;
  rain: number; // % chance today
  wind: number; // mph
  code: number; // WMO weather code
  isDay: boolean;
  place?: string;
  sample?: boolean;
};

const SAMPLE: Weather = { temp: 58, feels: 55, high: 64, low: 47, rain: 20, wind: 9, code: 2, isDay: true, place: 'Sample weather', sample: true };

// WMO weather codes -> short label and symbol.
export function describe(code: number, isDay = true): { label: string; icon: string } {
  if (code === 0) return { label: isDay ? 'Sunny' : 'Clear', icon: isDay ? '☀️' : '🌙' };
  if (code <= 2) return { label: 'Partly cloudy', icon: isDay ? '🌤️' : '☁️' };
  if (code === 3) return { label: 'Cloudy', icon: '☁️' };
  if (code === 45 || code === 48) return { label: 'Fog', icon: '🌫️' };
  if (code >= 51 && code <= 57) return { label: 'Drizzle', icon: '🌦️' };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { label: 'Rain', icon: '🌧️' };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { label: 'Snow', icon: '🌨️' };
  if (code >= 95) return { label: 'Thunderstorms', icon: '⛈️' };
  return { label: 'Mixed', icon: '🌤️' };
}

// One short, athlete-facing line about today's conditions.
export function athleteTip(w: Weather): string {
  if (w.code >= 95) return 'Storms around. If practice moves inside, get your mental reps in.';
  if (describe(w.code).label === 'Snow') return 'Snow today. Layer up and take a longer warm-up.';
  if (w.temp >= 85 || w.feels >= 88) return 'Hot one. Drink water before practice, not just during.';
  if (w.rain >= 60) return 'Rain likely. Bad weather is a chance to practice your 60 Second Comeback.';
  if (w.feels <= 40) return 'Cold out. Take a longer warm-up and slow your breathing before you start.';
  if (w.wind >= 20) return 'Windy today. Control what you can: your effort and your cue.';
  return 'Good day to train. Say your cue before your first rep.';
}

const withTimeout = <T,>(p: Promise<T>, ms: number) =>
  Promise.race([p, new Promise<T>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))]);

function position(): Promise<{ lat: number; lon: number }> {
  const geo = (globalThis as { navigator?: { geolocation?: Geolocation } }).navigator?.geolocation;
  if (!geo) return Promise.reject(new Error('no geolocation'));
  return new Promise((resolve, reject) =>
    geo.getCurrentPosition((p) => resolve({ lat: p.coords.latitude, lon: p.coords.longitude }), reject, { timeout: 8000, maximumAge: 30 * 60 * 1000 }),
  );
}

async function forecast(lat: number, lon: number): Promise<Weather> {
  const q = new URLSearchParams({
    latitude: lat.toFixed(3),
    longitude: lon.toFixed(3),
    current: 'temperature_2m,apparent_temperature,weather_code,wind_speed_10m,is_day',
    daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    temperature_unit: 'fahrenheit',
    wind_speed_unit: 'mph',
    timezone: 'auto',
    forecast_days: '1',
  });
  const r = await fetch(`https://api.open-meteo.com/v1/forecast?${q}`);
  if (!r.ok) throw new Error(`weather ${r.status}`);
  const j = await r.json();
  const c = j.current;
  const d = j.daily;
  return {
    temp: Math.round(c.temperature_2m),
    feels: Math.round(c.apparent_temperature),
    high: Math.round(d.temperature_2m_max[0]),
    low: Math.round(d.temperature_2m_min[0]),
    rain: Math.round(d.precipitation_probability_max?.[0] ?? 0),
    wind: Math.round(c.wind_speed_10m),
    code: c.weather_code,
    isDay: c.is_day === 1,
  };
}

async function placeName(lat: number, lon: number): Promise<string | undefined> {
  try {
    const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&localityLanguage=en`);
    if (!r.ok) return undefined;
    const j = await r.json();
    return j.city || j.locality || undefined;
  } catch {
    return undefined;
  }
}

let cache: { at: number; w: Weather } | null = null;

export function useWeather(): Weather | null {
  const [w, setW] = useState<Weather | null>(cache?.w ?? null);
  useEffect(() => {
    if (cache && Date.now() - cache.at < 30 * 60 * 1000) return;
    let live = true;
    (async () => {
      let next: Weather;
      try {
        const { lat, lon } = await withTimeout(position(), 10000);
        const [f, place] = await Promise.all([withTimeout(forecast(lat, lon), 8000), withTimeout(placeName(lat, lon), 5000).catch(() => undefined)]);
        next = { ...f, place };
        cache = { at: Date.now(), w: next };
      } catch {
        next = SAMPLE;
      }
      if (live) setW(next);
    })();
    return () => {
      live = false;
    };
  }, []);
  return w;
}
