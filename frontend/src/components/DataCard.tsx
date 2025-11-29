import MiniChart from './MiniChart';

interface DataCardProps {
  title: string;
  value: number;
  unit: string;
  history: number[];
  colorClass: string;
  chartColor: string;
}

const DataCard = ({ title, value, unit, history, colorClass, chartColor }: DataCardProps) => {
  return (
    <div 
      className={`${colorClass} rounded-[32px] p-6 flex flex-col justify-between min-h-[280px] transition-all duration-300 hover:scale-[1.02]`}
    >
      <div>
        <div className="inline-block px-4 py-1.5 border-2 border-current rounded-full mb-4">
          <span className="text-sm font-bold">{title}</span>
        </div>
        
        <div className="mt-6 mb-2">
          <div className="text-6xl font-bold leading-none mb-1">
            {value.toFixed(1)}
          </div>
          <div className="text-lg font-bold opacity-70">{unit}</div>
        </div>
      </div>
    </div>
  );
};

export default DataCard;
