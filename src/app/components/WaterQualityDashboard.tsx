import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Badge } from "./ui/badge";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { SensorCard } from "./SensorCard";
import { WaterQualityChart } from "./WaterQualityChart";
import { AlertsPanel } from "./AlertsPanel";
import { SystemStatus } from "./SystemStatus";
import { Droplets, AlertTriangle, Wifi, WifiOff } from "lucide-react";

type SensorRow = {
  id: number;
  ph: number;
  turbidity: number;
  temperature: number;
  conductivity: number;
  tds: number;
  dissolved_oxygen: number;
  timestamp: string;
  wqi?: number;
};

const API_BASE_URL = "http://localhost:5000/api";

export function WaterQualityDashboard() {
  const [currentData, setCurrentData] = useState<SensorRow | null>(null);
  const [historicalData, setHistoricalData] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [connectionStatus, setConnectionStatus] = useState<"connected" | "disconnected">("connected");

  // Fetch latest sensor values
  const fetchLatest = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/latest`);
      if (!response.ok) throw new Error("Backend unreachable");
      const data = await response.json();

      setCurrentData(data);
      setConnectionStatus("connected");

      // Alert logic based on safe limits
      const newAlerts: any[] = [];

      if (data.ph < 6.5 || data.ph > 8.5) {
        newAlerts.push({
          id: `ph-${Date.now()}`,
          type: "critical",
          parameter: "pH",
          message: `pH ${data.ph.toFixed(1)} is outside safe range (6.5-8.5)`,
          timestamp: Date.now(),
        });
      }

      if (data.turbidity > 40) {
        newAlerts.push({
          id: `turb-${Date.now()}`,
          type: "warning",
          parameter: "Turbidity",
          message: `Turbidity ${data.turbidity.toFixed(1)} NTU exceeds warning level`,
          timestamp: Date.now(),
        });
      }

      if (data.dissolved_oxygen && data.dissolved_oxygen < 4) {
        newAlerts.push({
          id: `do-${Date.now()}`,
          type: "critical",
          parameter: "Dissolved Oxygen",
          message: `DO level ${data.dissolved_oxygen.toFixed(1)} mg/L is critically low`,
          timestamp: Date.now(),
        });
      }

      if (newAlerts.length > 0) {
        setAlerts((prev) => {
          const filteredPrev = prev.filter(p => !newAlerts.find(n => n.parameter === p.parameter));
          return [...newAlerts, ...filteredPrev].slice(0, 10);
        });
      }
    } catch (error) {
      setConnectionStatus("disconnected");
    }
  };

  // Fetch historical data for charts
  const fetchHistory = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/sensors?hours=24`);
      if (!response.ok) throw new Error("History fetch failed");
      const data = await response.json();

      const transformed = data.map((item: any) => ({
        time: new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        pH: item.ph,
        turbidity: item.turbidity,
        temperature: item.temperature,
        conductivity: item.conductivity,
        tds: item.tds,
        dissolved_oxygen: item.dissolved_oxygen
      }));

      setHistoricalData(transformed);
    } catch (error) {
      console.error("Historical data error:", error);
    }
  };

  useEffect(() => {
    fetchLatest();
    fetchHistory();
    const interval = setInterval(() => {
      fetchLatest();
      fetchHistory();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const overallStatus =
    connectionStatus === "disconnected"
      ? "offline"
      : alerts.some((a) => a.type === "critical")
        ? "critical"
        : alerts.some((a) => a.type === "warning")
          ? "warning"
          : "normal";

  // System status mapping
  const systemSensors = currentData ? {
    pH: { value: currentData.ph, unit: 'pH', status: currentData.ph < 6.5 || currentData.ph > 8.5 ? 'alert' : 'normal' },
    turbidity: { value: currentData.turbidity, unit: 'NTU', status: currentData.turbidity > 40 ? 'alert' : 'normal' },
    temperature: { value: currentData.temperature, unit: '°C', status: 'normal' },
    conductivity: { value: currentData.conductivity || 0, unit: 'μS/cm', status: 'normal' },
    tds: { value: currentData.tds || 0, unit: 'ppm', status: 'normal' },
    dissolved_oxygen: { value: currentData.dissolved_oxygen || 0, unit: 'mg/L', status: (currentData.dissolved_oxygen || 10) < 4 ? 'alert' : 'normal' }
  } : null;

  return (
    <div className="min-h-screen bg-slate-50/50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Modern Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-blue-600 rounded-2xl shadow-lg shadow-blue-200">
              <Droplets className="text-white w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">💧 AquaTrack</h1>
              <p className="text-slate-500 font-medium">Real-time River Water Quality Monitoring</p>
            </div>
          </div>

          <Badge
            className={`px-6 py-2 rounded-full text-sm font-bold gap-2 transition-all duration-300 ${connectionStatus === "connected"
              ? 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100'
              : 'bg-rose-50 text-rose-600 border-rose-100 hover:bg-rose-100'
              }`}
          >
            <span className={`w-2 h-2 rounded-full ${connectionStatus === "connected" ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
            {connectionStatus === "connected" ? 'SYSTEM ONLINE' : 'CONNECTION LOST'}
          </Badge>
        </div>

        {/* Actionable Alert Banner */}
        {overallStatus === "critical" && (
          <div className="bg-rose-50 border-l-8 border-rose-500 p-6 rounded-xl shadow-md flex items-start gap-5 animate-in slide-in-from-top-4 duration-500">
            <AlertTriangle className="h-8 w-8 text-rose-600 mt-1" />
            <div>
              <h3 className="text-xl font-bold text-rose-900">Critical Quality Alert</h3>
              <p className="text-rose-700 font-medium">Water parameters are outside safe biological limits. Urgent inspection required.</p>
            </div>
          </div>
        )}

        {/* Real-time Sensor Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {currentData ? (
            <>
              <SensorCard name="pH Level" value={currentData.ph} unit="pH" range={{ min: 6.5, max: 8.5 }} icon="droplet" color="blue" />
              <SensorCard name="Turbidity" value={currentData.turbidity} unit="NTU" range={{ min: 0, max: 40 }} icon="eye" color="amber" />
              <SensorCard name="Temperature" value={currentData.temperature} unit="°C" range={{ min: 5, max: 40 }} icon="thermometer" color="red" />
              <SensorCard name="Conductivity" value={currentData.conductivity || 0} unit="μS" range={{ min: 100, max: 1000 }} icon="zap" color="purple" />
              <SensorCard name="TDS" value={currentData.tds || 0} unit="ppm" range={{ min: 0, max: 500 }} icon="droplet" color="cyan" />
              <SensorCard name="Dissolved Oxygen" value={currentData.dissolved_oxygen || 0} unit="mg/L" range={{ min: 4, max: 12 }} icon="cloud" color="blue" />
            </>
          ) : (
            Array(6).fill(0).map((_, i) => (
              <div key={i} className="h-48 bg-slate-100 animate-pulse rounded-2xl" />
            ))
          )}
        </div>

        {/* Navigation Tabs */}
        <Tabs defaultValue="charts" className="w-full">
          <TabsList className="bg-white p-1.5 rounded-xl border border-slate-200 inline-flex shadow-sm">
            <TabsTrigger value="charts" className="px-8 py-2.5 rounded-lg data-[state=active]:bg-blue-600 data-[state=active]:text-white transition-all">Analytics</TabsTrigger>
            <TabsTrigger value="alerts" className="px-8 py-2.5 rounded-lg data-[state=active]:bg-blue-600 data-[state=active]:text-white transition-all">Security Logs</TabsTrigger>
            <TabsTrigger value="system" className="px-8 py-2.5 rounded-lg data-[state=active]:bg-blue-600 data-[state=active]:text-white transition-all">Health Dashboard</TabsTrigger>
          </TabsList>

          <TabsContent value="charts" className="mt-6 focus-visible:outline-none">
            <WaterQualityChart data={historicalData} />
          </TabsContent>

          <TabsContent value="alerts" className="mt-6 focus-visible:outline-none">
            <AlertsPanel alerts={alerts} onClearAlerts={() => setAlerts([])} />
          </TabsContent>

          <TabsContent value="system" className="mt-6 focus-visible:outline-none">
            {systemSensors && (
              <SystemStatus
                connectionStatus={connectionStatus}
                lastSync={Date.now()}
                sensors={systemSensors as any}
              />
            )}
          </TabsContent>
        </Tabs>

        {/* Technical Footer */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pb-8">
          {[
            { label: 'Edge Hardware', value: 'ESP32 IoT Node' },
            { label: 'Primary DB', value: 'MySQL (Relational)' },
            { label: 'Network Info', value: 'Secure WebSocket/REST' },
            { label: 'Uptime', value: '99.9% Operational' }
          ].map((item, idx) => (
            <div key={idx} className="bg-white p-4 rounded-xl border border-slate-100 flex flex-col items-center text-center">
              <span className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-1">{item.label}</span>
              <span className="text-sm font-semibold text-slate-700">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
