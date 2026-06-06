import { useState, useEffect } from 'react';
import { DashboardScreen } from './mobile/DashboardScreen';
import { AlertsScreen } from './mobile/AlertsScreen';
import { HistoricalScreen } from './mobile/HistoricalScreen';
import { SettingsScreen } from './mobile/SettingsScreen';
import { Home, Bell, TrendingUp, Settings } from 'lucide-react';

export function MobileApp() {
  const [activeScreen, setActiveScreen] = useState<'dashboard' | 'alerts' | 'historical' | 'settings'>('dashboard');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected'>('connected');

  const [thresholds, setThresholds] = useState({
    pH: { min: 6.5, max: 8.5 },
    turbidity: { max: 40 },
    temperature: { min: 5, max: 40 },
    tds: { max: 500 },
    dissolved_oxygen: { min: 4 }
  });

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const [sensorData, setSensorData] = useState<{
    pH: { value: number; safe: boolean };
    turbidity: { value: number; safe: boolean };
    temperature: { value: number; safe: boolean };
    tds: { value: number; safe: boolean };
    dissolved_oxygen: { value: number; safe: boolean };
    wqi: number;
  } | null>(null);

  const [sparklineData, setSparklineData] = useState({
    pH: [] as number[],
    turbidity: [] as number[],
    temperature: [] as number[],
    tds: [] as number[],
    dissolved_oxygen: [] as number[],
  });

  const [recentHistoricalData, setRecentHistoricalData] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);

  const API_BASE_URL = "http://localhost:5000/api";

  const fetchData = async () => {
    try {
      const latestRes = await fetch(`${API_BASE_URL}/latest`);
      if (!latestRes.ok) throw new Error('API Error');
      const latest = await latestRes.json();

      const newData = {
        pH: { value: latest.ph, safe: latest.ph >= thresholds.pH.min && latest.ph <= thresholds.pH.max },
        turbidity: { value: latest.turbidity, safe: latest.turbidity <= thresholds.turbidity.max },
        temperature: { value: latest.temperature, safe: latest.temperature >= thresholds.temperature.min && latest.temperature <= thresholds.temperature.max },
        tds: { value: latest.tds || 0, safe: (latest.tds || 0) <= thresholds.tds.max },
        dissolved_oxygen: { value: latest.dissolved_oxygen || 0, safe: (latest.dissolved_oxygen || 10) >= thresholds.dissolved_oxygen.min },
        wqi: latest.wqi || 0
      };

      setSensorData(newData);
      setConnectionStatus('connected');

      setSparklineData(prev => ({
        pH: [...prev.pH, latest.ph].slice(-15),
        turbidity: [...prev.turbidity, latest.turbidity].slice(-15),
        temperature: [...prev.temperature, latest.temperature].slice(-15),
        tds: [...prev.tds, latest.tds || 0].slice(-15),
        dissolved_oxygen: [...prev.dissolved_oxygen, latest.dissolved_oxygen || 0].slice(-15),
      }));

      const historyRes = await fetch(`${API_BASE_URL}/sensors?hours=2`);
      if (historyRes.ok) {
        const historyData = await historyRes.json();
        const transformed = historyData.map((item: any) => ({
          time: new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          pH: item.ph,
          turbidity: item.turbidity,
          temperature: item.temperature
        }));
        setRecentHistoricalData(transformed);
      }

    } catch (error) {
      setConnectionStatus('disconnected');
      setSensorData(null);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [thresholds]); // Re-fetch or re-evaluate when thresholds change

  const overallSafe = sensorData
    ? sensorData.pH.safe && sensorData.turbidity.safe && sensorData.temperature.safe
    : false;

  return (
    <div className="min-h-screen w-full bg-gray-100 flex flex-col overflow-x-hidden md:max-w-3xl lg:max-w-5xl xl:max-w-7xl md:mx-auto md:shadow-2xl">
      {/* Status Bar */}
      <div className={`bg-gradient-to-r ${connectionStatus === 'connected' ? 'from-blue-700 to-cyan-600' : 'from-gray-700 to-slate-700'} text-white px-4 py-1.5 flex items-center justify-between text-xs`}>
        <span className="font-bold tracking-wide text-[11px]">💧 AquaTrack</span>
        <div className="flex items-center gap-2">
          <span className="text-[9px] font-bold opacity-80">
            {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
          <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold ${
            connectionStatus === 'connected'
              ? 'bg-green-400/30 text-green-200'
              : 'bg-red-400/30 text-red-200 animate-pulse'
          }`}>
            <div className={`w-1.5 h-1.5 rounded-full ${
              connectionStatus === 'connected' ? 'bg-green-400' : 'bg-red-400'
            }`} />
            {connectionStatus === 'connected' ? 'ONLINE' : 'OFFLINE'}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        {activeScreen === 'dashboard' && (
          <DashboardScreen
            sensorData={sensorData}
            overallSafe={overallSafe}
            alertCount={alerts.length}
            sparklineData={sparklineData}
            historicalData={recentHistoricalData}
            connectionStatus={connectionStatus}
          />
        )}
        {activeScreen === 'alerts' && <AlertsScreen alerts={alerts} onClearAlerts={() => setAlerts([])} />}
        {activeScreen === 'historical' && <HistoricalScreen />}
        {activeScreen === 'settings' && <SettingsScreen thresholds={thresholds} onUpdateThresholds={setThresholds} />}
      </div>

      <div className="bg-white border-t border-gray-200 px-2 py-2 flex items-center justify-around">
        {[
          { id: 'dashboard', icon: Home, label: 'Home' },
          { id: 'alerts', icon: Bell, label: 'Alerts', badge: alerts.length },
          { id: 'historical', icon: TrendingUp, label: 'History' },
          { id: 'settings', icon: Settings, label: 'Settings' }
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveScreen(item.id as any)}
            className={`flex flex-col items-center gap-1 py-2 px-2 rounded-lg transition-colors relative ${activeScreen === item.id ? 'bg-blue-50 text-blue-600' : 'text-gray-500'}`}
          >
            <item.icon className="w-5 h-5" />
            {item.badge ? (
              <div className="absolute top-1 right-1 bg-red-500 text-white text-[8px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                {item.badge}
              </div>
            ) : null}
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}