import React, { useCallback, useEffect, useState } from 'react';
import { CloudRain, Loader2, Search, Thermometer, Wind } from 'lucide-react';
import { ModuleHeader } from '../ui/MotionPrimitives';

interface WeatherDay {
  date: string;
  tempMax: number;
  tempMin: number;
  rainProb: number;
  windMax: number;
}

interface WeatherData {
  city: string;
  currentTemp: number;
  currentWind: number;
  humidity: number;
  precipitation: number;
  days: WeatherDay[];
}

export const WeatherModule: React.FC = () => {
  const [queryCity, setQueryCity] = useState('Hyderabad');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);

  const fetchWeather = useCallback(async (city: string) => {
    setLoading(true);
    setError(null);
    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
      );
      const geoJson = await geoRes.json();
      const loc = geoJson?.results?.[0];
      if (!loc) {
        setError(`Could not locate "${city}". Try a major city name like Mumbai, Bengaluru, Delhi, or Pune.`);
        setLoading(false);
        return;
      }

      const wxRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&timezone=auto`
      );
      const wx = await wxRes.json();
      const days: WeatherDay[] = (wx.daily?.time || []).slice(0, 7).map((date: string, i: number) => ({
        date,
        tempMax: Math.round(wx.daily.temperature_2m_max[i]),
        tempMin: Math.round(wx.daily.temperature_2m_min[i]),
        rainProb: Math.round(wx.daily.precipitation_probability_max[i] || 0),
        windMax: Math.round(wx.daily.wind_speed_10m_max[i] || 0),
      }));

      setWeather({
        city: `${loc.name}${loc.admin1 ? `, ${loc.admin1}` : ''}`,
        currentTemp: Math.round(wx.current?.temperature_2m || 0),
        currentWind: Math.round(wx.current?.wind_speed_10m || 0),
        humidity: Math.round(wx.current?.relative_humidity_2m || 0),
        precipitation: Number(wx.current?.precipitation || 0),
        days,
      });
    } catch {
      setError('Unable to reach live weather service (Open-Meteo). Check network connectivity.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWeather('Hyderabad');
  }, [fetchWeather]);

  const buildSiteRecommendations = (w: WeatherData) => {
    const tips: { topic: string; status: 'Good' | 'Caution' | 'Hold'; advice: string }[] = [];
    const todayRain = w.days[0]?.rainProb || 0;
    const peakWind = Math.max(w.currentWind, w.days[0]?.windMax || 0);

    tips.push({
      topic: 'Concrete Pouring & Slab Casting',
      status: todayRain > 60 ? 'Hold' : todayRain > 30 ? 'Caution' : 'Good',
      advice:
        todayRain > 60
          ? 'High rain probability today. Postpone open slab pours or arrange waterproof tarpaulins and standby drainage.'
          : w.currentTemp > 35
          ? 'Hot conditions accelerate evaporation. Pour during cooler morning/evening hours and start curing immediately.'
          : 'Suitable temperature and rain window for routine RCC placement with standard curing.',
    });

    tips.push({
      topic: 'Crane, Scaffolding & Work at Height',
      status: peakWind > 40 ? 'Hold' : peakWind > 28 ? 'Caution' : 'Good',
      advice:
        peakWind > 40
          ? `High gusts (${peakWind} km/h). Suspend tower crane lifts and check scaffold tie-ins immediately.`
          : peakWind > 28
          ? `Moderate wind (${peakWind} km/h). Secure loose sheets, formwork ply, and edge materials.`
          : `Wind speed (${peakWind} km/h) is within typical safe operating limits for height work.`,
    });

    tips.push({
      topic: 'Exterior Painting & Waterproofing',
      status: w.humidity > 85 || todayRain > 40 ? 'Hold' : 'Good',
      advice:
        w.humidity > 85 || todayRain > 40
          ? 'High humidity/rain risk can cause blistering or poor coating adhesion. Prioritize interior finishes.'
          : 'Favorable drying conditions for primer, exterior paint, and waterproofing membranes.',
    });

    tips.push({
      topic: 'Worker Hydration & Heat Safety',
      status: w.currentTemp >= 36 ? 'Caution' : 'Good',
      advice:
        w.currentTemp >= 36
          ? 'Provide shaded rest breaks, drinking water stations, and rotate heavy manual tasks out of midday sun.'
          : 'Comfortable working range; keep routine hydration stations stocked on every active floor.',
    });

    return tips;
  };

  return (
    <div>
      <ModuleHeader
        title="Weather Intelligence"
        description="Live city weather forecasts powered by Open-Meteo (real-time, free API) translated into practical construction recommendations for concreting, curing, cranes, painting, and worker safety."
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (queryCity.trim()) fetchWeather(queryCity.trim());
        }}
        className="flex gap-2.5 max-w-lg mb-6"
      >
        <input
          value={queryCity}
          onChange={(e) => setQueryCity(e.target.value)}
          placeholder="Enter construction site city (e.g., Bengaluru, Mumbai, Pune)..."
          className="flex-1 px-4 py-2.5 rounded-lg bg-[#0B1424] border border-[#21D4FD]/30 text-sm text-white focus:outline-none focus:border-[#21D4FD]"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#087BFF] hover:bg-[#21D4FD] text-[#050A14] font-display font-bold text-sm"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          <span>Check Site</span>
        </button>
      </form>

      {error && (
        <div className="mb-6 rounded-xl border border-[#FFB547]/40 bg-[#FFB547]/10 p-4 text-sm text-[#FFE2B2]">{error}</div>
      )}

      {weather && (
        <div className="space-y-6">
          {/* Current readings */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glow-surface rounded-xl p-5">
              <p className="text-xs text-[#94A9BF] font-mono">Site Location</p>
              <p className="font-display text-lg font-semibold text-[#F4FAFF] mt-1">{weather.city}</p>
            </div>
            <div className="glow-surface rounded-xl p-5">
              <p className="text-xs text-[#94A9BF] font-mono flex items-center gap-1"><Thermometer className="w-3.5 h-3.5 text-[#21D4FD]" /> Temperature</p>
              <p className="font-hero text-3xl font-bold text-[#21D4FD] mt-1 tabular-nums">{weather.currentTemp}°C</p>
            </div>
            <div className="glow-surface rounded-xl p-5">
              <p className="text-xs text-[#94A9BF] font-mono flex items-center gap-1"><Wind className="w-3.5 h-3.5 text-[#8CEBFF]" /> Wind · Humidity</p>
              <p className="font-mono text-2xl font-semibold text-[#F4FAFF] mt-1 tabular-nums">{weather.currentWind} km/h · {weather.humidity}%</p>
            </div>
            <div className="glow-surface rounded-xl p-5">
              <p className="text-xs text-[#94A9BF] font-mono flex items-center gap-1"><CloudRain className="w-3.5 h-3.5 text-[#21D4FD]" /> Rain Chance Today</p>
              <p className="font-mono text-2xl font-semibold text-[#F4FAFF] mt-1 tabular-nums">{weather.days[0]?.rainProb ?? 0}%</p>
            </div>
          </div>

          {/* Construction Recommendations */}
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F4FAFF] mb-3">Weather-Aware Construction Recommendations</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {buildSiteRecommendations(weather).map((rec) => (
                <div key={rec.topic} className="glow-surface rounded-xl p-5">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="font-display text-base font-semibold text-[#F4FAFF]">{rec.topic}</h3>
                    <span className={`font-mono text-xs font-semibold ${rec.status === 'Hold' ? 'text-[#FF5268]' : rec.status === 'Caution' ? 'text-[#FFB547]' : 'text-[#39D98A]'}`}>
                      {rec.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#94A9BF] leading-relaxed">{rec.advice}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 7-day Forecast */}
          <div className="glow-surface rounded-xl p-6">
            <h2 className="font-display text-base font-semibold text-[#F4FAFF] mb-4">7-Day Site Forecast (Open-Meteo Live)</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {weather.days.map((d) => (
                <div key={d.date} className="rounded-lg bg-[#050A14] border border-slate-800 p-3 text-center">
                  <p className="font-mono text-[11px] text-[#21D4FD]">{d.date.slice(5)}</p>
                  <p className="font-mono text-lg font-bold text-[#F4FAFF] mt-1 tabular-nums">{d.tempMax}°</p>
                  <p className="font-mono text-xs text-[#94A9BF] tabular-nums">Low {d.tempMin}°</p>
                  <p className="font-mono text-[11px] text-[#8CEBFF] mt-1.5">Rain {d.rainProb}%</p>
                  <p className="font-mono text-[10px] text-[#94A9BF]">Wind {d.windMax} km/h</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
