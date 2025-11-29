import {
  Clock,
  MapPin,
  Wind,
  Sun,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudFog,
  CloudLightning,
} from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';

interface StatusPanelProps {
  lastUpdate?: Date;
  co2?: number;
  dust?: number;
  temperature?: number;
}

interface WeatherData {
  temperature: number;
  condition: string;
  icon: JSX.Element;
  location: string;
}

const StatusPanel = ({
  lastUpdate,
  co2 = 0,
  dust = 0,
  temperature = 0,
}: StatusPanelProps) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [weather, setWeather] = useState<WeatherData | null>(null);

  // Safe debug logging
  useEffect(() => {
    console.log('StatusPanel mounted:', { co2, dust, temperature, lastUpdate });
  }, [co2, dust, temperature, lastUpdate]);

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch weather safely
  useEffect(() => {
    try {
      getWeather();
      const interval = setInterval(getWeather, 10 * 60 * 1000);
      return () => clearInterval(interval);
    } catch (err) {
      console.error('Weather fetch error (outer):', err);
    }
  }, []);

  const getWeather = async () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const res = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
          );
          const data = await res.json();

          if (!data?.current_weather) {
            console.warn('No weather data received:', data);
            return;
          }

          const code = data.current_weather.weathercode;
          const condition = weatherCodeToText(code);
          const icon = weatherCodeToIcon(code);
          const city = `Lat ${latitude.toFixed(2)}, Lon ${longitude.toFixed(2)}`;

          setWeather({
            temperature: data.current_weather.temperature,
            condition,
            icon,
            location: city,
          });
        } catch (err) {
          console.error('Weather fetch inner error:', err);
        }
      },
      (err) => console.warn('Geolocation error:', err)
    );
  };

  const weatherCodeToText = (code: number): string => {
    const map: Record<number, string> = {
      0: 'Clear Sky',
      1: 'Mainly Clear',
      2: 'Partly Cloudy',
      3: 'Overcast',
      45: 'Fog',
      48: 'Depositing Rime Fog',
      51: 'Light Drizzle',
      53: 'Moderate Drizzle',
      55: 'Dense Drizzle',
      56: 'Freezing Drizzle: Light',
      57: 'Freezing Drizzle: Dense',
      61: 'Slight Rain',
      63: 'Moderate Rain',
      65: 'Heavy Rain',
      66: 'Freezing Rain: Light',
      67: 'Freezing Rain: Heavy',
      71: 'Slight Snowfall',
      73: 'Moderate Snowfall',
      75: 'Heavy Snowfall',
      77: 'Snow Grains',
      80: 'Slight Rain Showers',
      81: 'Moderate Rain Showers',
      82: 'Violent Rain Showers',
      85: 'Slight Snow Showers',
      86: 'Heavy Snow Showers',
      95: 'Thunderstorm',
      96: 'Thunderstorm with Slight Hail',
      99: 'Thunderstorm with Heavy Hail',
    };

    return map[code] || 'Unknown';
  };


  const weatherCodeToIcon = (code: number): JSX.Element => {
    const iconProps = { className: 'w-8 h-8 text-primary' };

    if ([0, 1].includes(code)) return <Sun {...iconProps} />;
    if ([2, 3].includes(code)) return <Cloud {...iconProps} />;
    if ([45, 48].includes(code)) return <CloudFog {...iconProps} />;
    if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code))
      return <CloudRain {...iconProps} />;
    if ([66, 67, 71, 73, 75, 77, 85, 86].includes(code))
      return <CloudSnow {...iconProps} />;
    if ([95, 96, 99].includes(code)) return <CloudLightning {...iconProps} />;
      return <Wind {...iconProps} />;
  };

  const formatTime = (date: Date) =>
    date?.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

  const formatDate = (date: Date) =>
    date?.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });

  // Compute air quality safely
  const airQuality = useMemo(() => {
    try {
      let score = 0;
      if (co2 > 2000 || dust > 150 || temperature > 33 || temperature < 18)
        score = 2;
      else if (co2 > 1000 || dust > 75 || temperature > 28) score = 1;

      const states = [
        {
          label: 'Air Quality: Safe',
          color: 'bg-green-500',
          text: 'text-green-900',
          icon: <Wind className="w-5 h-5 text-green-700" />,
        },
        {
          label: 'Air Quality: Moderate',
          color: 'bg-yellow-400',
          text: 'text-yellow-900',
          icon: <Wind className="w-5 h-5 text-yellow-700" />,
        },
        {
          label: 'Air Quality: Unsafe',
          color: 'bg-red-500',
          text: 'text-red-900',
          icon: <Wind className="w-5 h-5 text-red-700" />,
        },
      ];

      return states[score];
    } catch (err) {
      console.error('Air quality calculation failed:', err);
      return {
        label: 'Air Quality: Unknown',
        color: 'bg-gray-400',
        text: 'text-gray-800',
        icon: <Wind className="w-5 h-5 text-gray-700" />,
      };
    }
  }, [co2, dust, temperature]);

  return (
    <div className="bg-card rounded-[32px] p-6 flex flex-col gap-6 min-w-[280px] border-2 border-border">
      <div>
        <div className="inline-block px-4 py-1.5 border-2 border-foreground rounded-full mb-4">
          <span className="text-sm font-bold">System Status</span>
        </div>

        <div className="space-y-6 mt-6">
          {/* Weather */}
          {weather ? (
            <div className="flex items-start gap-3">
              {weather.icon}
              <div>
                <div className="font-bold text-sm mb-1">Local Weather</div>
                <div className="text-lg font-semibold">
                  {weather.temperature}°C • {weather.condition}
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                  <MapPin className="w-3 h-3" />
                  <span>{weather.location}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3 text-muted-foreground text-sm">
              <Wind className="w-6 h-6 text-primary" />
              <span>Fetching weather...</span>
            </div>
          )}

          {/* Air Quality */}
          <div
            className={`flex items-center gap-3 p-3 rounded-2xl border ${airQuality.color} bg-opacity-20`}
          >
            {airQuality.icon}
            <div>
              <div className={`font-semibold ${airQuality.text}`}>
                {airQuality.label}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                CO₂: {co2.toFixed(0)} ppm • Dust: {dust.toFixed(1)} µg/m³
              </div>
            </div>
          </div>

          {/* Current Time */}
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-primary mt-1" />
            <div>
              <div className="font-bold text-sm mb-1">Current Time</div>
              <div className="text-2xl font-bold font-mono">
                {formatTime(currentTime)}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {formatDate(currentTime)}
              </div>
            </div>
          </div>

          {/* Last Update */}
          {lastUpdate && (
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-primary mt-1" />
              <div>
                <div className="font-bold text-sm mb-1">Last Update</div>
                <div className="text-muted-foreground font-mono text-sm">
                  {formatTime(lastUpdate)}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatusPanel;
