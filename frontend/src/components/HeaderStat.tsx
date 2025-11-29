import { useState, useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface HeaderStatProps {
  history: {
    temperature?: number[];
    co2_ppm?: number[];
    dust_density?: number[];
  };
}

const HeaderStat = ({ history }: HeaderStatProps) => {
  const keys: Array<'temperature' | 'co2_ppm' | 'dust_density'> = [
    'temperature',
    'co2_ppm',
    'dust_density',
  ];
  const [index, setIndex] = useState(0);

  const selected = keys[index];
  const chartData = useMemo(() => {
    const series = history?.[selected] ?? [];
    return series.map((value, i) => ({ index: i, value }));
  }, [history, selected]);

  const labels: Record<string, string> = {
    temperature: 'Temperature (°C)',
    co2_ppm: 'CO₂ Level (ppm)',
    dust_density: 'Dust Density (µg/m³)',
  };

  const handlePrev = () => setIndex((prev) => (prev === 0 ? keys.length - 1 : prev - 1));
  const handleNext = () => setIndex((prev) => (prev === keys.length - 1 ? 0 : prev + 1));

  return (
    <div className="bg-muted rounded-[32px] p-8 mb-6 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="inline-block px-4 py-1.5 border-2 border-foreground rounded-full">
          <span className="text-sm font-bold">Current Status</span>
        </div>

        {/* Navigation controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={handlePrev}
            className="p-2 rounded-full border border-foreground hover:bg-primary hover:text-white transition-all"
            aria-label="Previous graph"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1">
            {keys.map((_, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full transition-all ${
                  i === index ? 'bg-primary' : 'bg-muted-foreground/40'
                }`}
              />
            ))}
          </div>

          <button
            onClick={handleNext}
            className="p-2 rounded-full border border-foreground hover:bg-primary hover:text-white transition-all"
            aria-label="Next graph"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Chart visualization */}
      <div className="h-56 w-full">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <XAxis dataKey="index" hide />
              <YAxis domain={['auto', 'auto']} />
              <Tooltip
                formatter={(value: number) => value.toFixed(1)}
                labelFormatter={() => ''}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#2563eb"
                strokeWidth={3}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
            Waiting for data...
          </div>
        )}
      </div>

      {/* Label */}
      <div className="text-center text-muted-foreground text-sm mt-4 font-medium">
        {labels[selected]}
      </div>
    </div>
  );
};

export default HeaderStat;
