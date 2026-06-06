import { Droplet, Eye, Thermometer, Wifi, RefreshCw, TrendingUp, TrendingDown, Signal, BatteryFull, WifiOff } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { MiniSparkline } from './MiniSparkline';

interface SensorData {
  pH: { value: number; safe: boolean };
  turbidity: { value: number; safe: boolean };
  temperature: { value: number; safe: boolean };
  tds?: { value: number; safe: boolean };
  dissolved_oxygen?: { value: number; safe: boolean };
  wqi?: number;
}

interface DashboardScreenProps {
  sensorData: SensorData | null;
  overallSafe: boolean;
  alertCount: number;
  connectionStatus: 'connected' | 'disconnected';
  historicalData?: Array<{
    time: string;
    pH: number;
    turbidity: number;
    temperature: number;
  }>;
  sparklineData?: {
    pH: number[];
    turbidity: number[];
    temperature: number[];
    tds?: number[];
    dissolved_oxygen?: number[];
  };
}

interface SensorCardProps {
  icon: React.ReactNode;
  name: string;
  value: number;
  unit: string;
  safe: boolean;
  safeRange: string;
  color: string;
  sparklineData?: number[];
  trend?: number;
}

function SensorCard({ icon, name, value, unit, safe, safeRange, color, sparklineData, trend }: SensorCardProps) {
  return (
    <div className={`bg-white rounded-2xl p-4 shadow-md border-2 transition-all ${safe ? 'border-green-200' : 'border-red-300'}`}>
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2.5 rounded-xl ${safe ? 'bg-green-100' : 'bg-red-100'}`}>
          <div className={safe ? 'text-green-600' : 'text-red-600'}>{icon}</div>
        </div>
        <div className={`px-2.5 py-1 rounded-full text-xs font-bold ${safe ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {safe ? 'SAFE' : 'UNSAFE'}
        </div>
      </div>
      <div className="mb-2">
        <h3 className="text-gray-600 text-sm font-medium">{name}</h3>
        <div className="flex items-baseline gap-1 mt-1">
          <span className="text-3xl font-bold text-gray-900">{value.toFixed(2)}</span>
          <span className="text-gray-500 text-sm font-medium">{unit}</span>
        </div>
      </div>
      {sparklineData && sparklineData.length > 0 && (
        <div className="mb-2 -mx-2">
          <MiniSparkline data={sparklineData} color={color} safe={safe} />
        </div>
      )}
      {trend !== undefined && Math.abs(trend) > 0.01 && (
        <div className={`flex items-center gap-1 text-xs mb-2 ${trend > 0 ? 'text-orange-600' : 'text-green-600'}`}>
          {trend > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          <span>{Math.abs(trend).toFixed(2)} {unit}</span>
        </div>
      )}
      <div className="text-xs text-gray-500">Safe: {safeRange}</div>
    </div>
  );
}

export function DashboardScreen({
  sensorData,
  overallSafe,
  alertCount,
  connectionStatus,
  historicalData,
  sparklineData,
}: DashboardScreenProps) {

  const recentData = historicalData || [];
  const isConnected = connectionStatus === 'connected' && sensorData !== null;

  return (
    <div className="bg-gradient-to-br from-blue-50 to-cyan-50 min-h-full pb-6">

      {/* ───── Header ───── */}
      <div className="bg-gradient-to-r from-blue-700 to-cyan-600 px-4 pt-4 pb-6 rounded-b-3xl shadow-lg">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-white text-2xl font-extrabold tracking-tight">💧 AquaTrack</h1>
          </div>

          <div className="flex flex-col items-end gap-1 text-white">
            <div className="flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full border border-white/20">
              <span className="text-[10px] font-bold">River_Monitor_5G</span>
              <Wifi className="w-3.5 h-3.5" />
            </div>
            <div className="flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full border border-white/20">
              <span className="text-[10px] font-bold">SIM800L LTE</span>
              <Signal className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>

        {/* Live Status Bar */}
        <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-xl px-3 py-2 mb-4">
          <div className="flex items-center gap-1.5">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
            <span className="text-white text-[11px] font-medium tracking-wide">
              {isConnected ? 'ESP32 CONNECTED' : 'ESP32 OFFLINE'}
            </span>
          </div>
          {isConnected && (
            <>
              <div className="h-4 w-[1px] bg-white/20 mx-1" />
              <div className="flex items-center gap-1.5">
                <BatteryFull className="w-3.5 h-3.5 text-green-400" />
                <span className="text-white text-[11px] font-bold">92%</span>
              </div>
              <div className="flex items-center gap-1 text-white/80 text-[10px] ml-auto">
                <RefreshCw className="w-3 h-3" />
                <span>Updated {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
              </div>
            </>
          )}
        </div>

        {/* WQI Score Card */}
        <div className="bg-white/20 backdrop-blur-md rounded-2xl p-4 border border-white/30 flex items-center justify-between">
          <div>
            <span className="text-white/80 text-xs uppercase font-bold tracking-wider">Water Quality Index</span>
            <div className="flex items-baseline gap-1 mt-1">
              <h2 className="text-white text-3xl font-black">{isConnected ? (sensorData!.wqi ?? '--') : '--'}</h2>
              <span className="text-white/60 text-sm">/ 100</span>
            </div>
          </div>
          <div className="relative w-16 h-16">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-white/10" />
              <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="6" fill="transparent"
                strokeDasharray={176}
                strokeDashoffset={isConnected ? 176 - (176 * (sensorData!.wqi ?? 0)) / 100 : 176}
                strokeLinecap="round"
                className={isConnected ? ((sensorData!.wqi ?? 0) > 80 ? "text-green-400" : (sensorData!.wqi ?? 0) > 50 ? "text-yellow-400" : "text-red-400") : "text-white/30"} />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-white text-[10px] font-bold">WQI</span>
            </div>
          </div>
        </div>
      </div>

      {/* ───── Main Content ───── */}
      <div className="px-4 -mt-4">

        {/* ── ESP NOT CONNECTED STATE ── */}
        {!isConnected && (
          <div className="mt-6 bg-white rounded-3xl shadow-lg border-2 border-orange-200 p-6 flex flex-col items-center text-center gap-4">
            <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center">
              <WifiOff className="w-10 h-10 text-orange-500" />
            </div>
            <div>
              <h2 className="text-gray-900 font-extrabold text-xl mb-1">Device Not Connected</h2>
              <p className="text-gray-500 text-sm leading-relaxed">
                AquaTrack is waiting for the ESP32 sensor node to come online. Please ensure the device is powered and connected to Wi‑Fi.
              </p>
            </div>
            <div className="w-full bg-orange-50 rounded-2xl p-4 text-left space-y-2">
              {[
                { step: '1', text: 'Power on the ESP32 sensor node' },
                { step: '2', text: 'Ensure it joins the correct Wi‑Fi network' },
                { step: '3', text: 'Verify the backend server is running' },
                { step: '4', text: 'Data will appear here automatically' },
              ].map(({ step, text }) => (
                <div key={step} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-orange-400 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {step}
                  </div>
                  <span className="text-gray-700 text-sm">{text}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 text-orange-600 text-xs font-medium animate-pulse">
              <RefreshCw className="w-3.5 h-3.5" />
              Checking connection every 5 seconds…
            </div>
          </div>
        )}

        {/* ── LIVE DATA (only when ESP connected) ── */}
        {isConnected && sensorData && (
          <>
            {/* Sensor Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mt-4 mb-4">
              <div className="grid grid-cols-2 gap-3 md:col-span-2 lg:col-span-1">
                <SensorCard
                  icon={<Droplet className="w-6 h-6" />}
                  name="pH Level"
                  value={sensorData.pH.value}
                  unit="pH"
                  safe={sensorData.pH.safe}
                  safeRange="6.5–8.5"
                  color="#3b82f6"
                  sparklineData={sparklineData?.pH}
                  trend={sparklineData?.pH ? sparklineData.pH[sparklineData.pH.length - 1] - sparklineData.pH[sparklineData.pH.length - 2] : undefined}
                />
                <SensorCard
                  icon={<Eye className="w-6 h-6" />}
                  name="Turbidity"
                  value={sensorData.turbidity.value}
                  unit="NTU"
                  safe={sensorData.turbidity.safe}
                  safeRange="< 40 NTU"
                  color="#f59e0b"
                  sparklineData={sparklineData?.turbidity}
                  trend={sparklineData?.turbidity ? sparklineData.turbidity[sparklineData.turbidity.length - 1] - sparklineData.turbidity[sparklineData.turbidity.length - 2] : undefined}
                />
              </div>
              <SensorCard
                icon={<Thermometer className="w-6 h-6" />}
                name="Temperature"
                value={sensorData.temperature.value}
                unit="°C"
                safe={sensorData.temperature.safe}
                safeRange="10–35 °C"
                color="#ef4444"
                sparklineData={sparklineData?.temperature}
                trend={sparklineData?.temperature ? sparklineData.temperature[sparklineData.temperature.length - 1] - sparklineData.temperature[sparklineData.temperature.length - 2] : undefined}
              />
            </div>

            {/* Real-time Trends Graph */}
            <div className="bg-white rounded-2xl p-4 shadow-md mb-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-gray-900 font-bold text-sm">Real-time Trends</h3>
                  <p className="text-gray-500 text-xs">Last 10 readings</p>
                </div>
                <div className="bg-green-100 px-2.5 py-1 rounded-full">
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-xs font-bold text-green-700">LIVE</span>
                  </div>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={recentData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="time" tick={{ fontSize: 9 }} interval="preserveStartEnd" />
                  <YAxis tick={{ fontSize: 9 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'rgba(255,255,255,0.98)', border: '1px solid #ccc', borderRadius: '8px', fontSize: '11px', padding: '6px' }}
                  />
                  <Line type="monotone" dataKey="pH" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} name="pH" />
                  <Line type="monotone" dataKey="turbidity" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} name="Turbidity" />
                </LineChart>
              </ResponsiveContainer>
              <div className="flex items-center justify-center gap-4 mt-3 text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-0.5 bg-blue-500 rounded" />
                  <span className="text-gray-600">pH</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-0.5 bg-amber-500 rounded" />
                  <span className="text-gray-600">Turbidity</span>
                </div>
              </div>
            </div>

            {/* Temperature Graph */}
            <div className="bg-white rounded-2xl p-4 shadow-md mb-4">
              <div className="mb-4">
                <h3 className="text-gray-900 font-bold text-sm">Water Temperature</h3>
                <p className="text-gray-500 text-xs">Environmental parameter</p>
              </div>
              <ResponsiveContainer width="100%" height={160}>
                <AreaChart data={recentData}>
                  <defs>
                    <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="time" tick={{ fontSize: 9 }} interval="preserveStartEnd" />
                  <YAxis tick={{ fontSize: 9 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'rgba(255,255,255,0.98)', border: '1px solid #ccc', borderRadius: '8px', fontSize: '11px', padding: '6px' }}
                  />
                  <Area type="monotone" dataKey="temperature" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorTemp)" name="Temp (°C)" />
                </AreaChart>
              </ResponsiveContainer>
              <div className="flex items-center justify-center gap-4 mt-3 text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-0.5 bg-red-500 rounded" />
                  <span className="text-gray-600">Temperature</span>
                </div>
              </div>
            </div>

            {/* Alert Summary */}
            {alertCount > 0 && (
              <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-4 mb-4">
                <div className="flex items-center gap-3">
                  <div className="bg-red-100 p-2 rounded-full">
                    <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-red-900 font-bold text-sm">Active Alerts</h3>
                    <p className="text-red-700 text-xs mt-0.5">{alertCount} parameter{alertCount !== 1 ? 's' : ''} require attention</p>
                  </div>
                </div>
              </div>
            )}

            {/* ── Water Quality Result Box (in normal flow, aligned properly) ── */}
            <div className={`w-full rounded-2xl shadow-xl p-5 mb-2 transition-all ${overallSafe
              ? 'bg-gradient-to-r from-green-500 to-emerald-500'
              : 'bg-gradient-to-r from-red-500 to-rose-500'
            }`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/90 text-xs font-medium uppercase tracking-wide mb-1">
                    Water Quality Status
                  </p>
                  <h2 className="text-white text-3xl font-bold">
                    {overallSafe ? '✅ SAFE' : '⚠️ UNSAFE'}
                  </h2>
                  <p className="text-white/90 text-xs mt-2">
                    {overallSafe ? 'All parameters within safe limits' : 'One or more parameters outside safe range'}
                  </p>
                </div>
                <div className="w-16 h-16 rounded-full flex items-center justify-center bg-white/20">
                  {overallSafe ? (
                    <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

      </div>
    </div>
  );
}