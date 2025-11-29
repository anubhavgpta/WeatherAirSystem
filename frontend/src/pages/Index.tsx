import { useSensorData } from '@/hooks/useSensorData';
import Logo from '@/components/Logo';
import HeaderStat from '@/components/HeaderStat';
import DataCard from '@/components/DataCard';
import StatusPanel from '@/components/StatusPanel';
import ErrorBoundary from '@/components/ErrorBoundary';
import { toast } from 'sonner';

const Index = () => {
  const { currentData, history } = useSensorData();

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-[1600px] mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Logo />
          <div className="text-sm text-muted-foreground">
            Live Updates • Every 2s
          </div>
        </div>

        {/* Main Content */}
        <div className="flex gap-6">
          {/* Left Column - Data Cards */}
          <div className="flex-1 space-y-6">
            <HeaderStat history={history}/>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              <DataCard
                title="Temperature"
                value={currentData.temperature}
                unit="°C"
                history={history.temperature}
                colorClass="bg-temp text-temp-foreground"
                chartColor="rgba(0, 0, 0, 0.3)"
              />
              
              <DataCard
                title="CO₂ Level"
                value={currentData.co2_ppm}
                unit="ppm"
                history={history.co2_ppm}
                colorClass="bg-co2 text-co2-foreground"
                chartColor="rgba(0, 0, 0, 0.3)"
              />
              
              <DataCard
                title="Dust Density"
                value={currentData.dust_density}
                unit="µg/m³"
                history={history.dust_density}
                colorClass="bg-dust text-dust-foreground"
                chartColor="rgba(0, 0, 0, 0.3)"
              />
            </div>
          </div>

          {/* Right Status Panel */}
          <ErrorBoundary>
            <StatusPanel
              lastUpdate={currentData.timestamp}
              co2={currentData.co2_ppm}
              dust={currentData.dust_density}
              temperature={currentData.temperature}
            />
          </ErrorBoundary>
        </div>
      </div>
    </div>
  );
};

export default Index;
