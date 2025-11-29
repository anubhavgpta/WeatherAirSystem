interface MiniChartProps {
  data: number[];
  color: string;
}

const MiniChart = ({ data, color }: MiniChartProps) => {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;

  return (
    <div className="flex items-end gap-[2px] h-16 w-full">
      {data.map((value, index) => {
        const height = ((value - min) / range) * 100;
        return (
          <div
            key={index}
            className="flex-1 rounded-t-sm transition-all duration-300"
            style={{
              height: `${height}%`,
              backgroundColor: color,
              minHeight: '4px',
            }}
          />
        );
      })}
    </div>
  );
};

export default MiniChart;
