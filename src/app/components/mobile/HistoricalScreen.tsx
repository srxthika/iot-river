import { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Calendar, TrendingUp, Download } from 'lucide-react';


export function HistoricalScreen() {
  const [selectedParameter, setSelectedParameter] = useState<'pH' | 'turbidity' | 'temperature'>('pH');
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d'>('24h');

  // Generate mock historical data
  const historicalData = useMemo(() => {
    const data = [];
    const points = timeRange === '24h' ? 24 : timeRange === '7d' ? 7 : 30;
    const now = Date.now();

    for (let i = points; i >= 0; i--) {
      const time = new Date(now - i * (timeRange === '24h' ? 3600000 : 86400000));
      data.push({
        time: timeRange === '24h'
          ? time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
          : time.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        pH: 7.2 + (Math.random() - 0.5) * 0.8,
        turbidity: 15 + Math.random() * 20,
        temperature: 25 + (Math.random() - 0.5) * 5,
      });
    }
    return data;
  }, [timeRange]);

  const downloadCSV = () => {
    const headers = ['Time', 'pH', 'Turbidity (NTU)', 'Temperature (°C)'];
    const rows = historicalData.map(d => [d.time, d.pH.toFixed(2), d.turbidity.toFixed(2), d.temperature.toFixed(2)]);

    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `river_monitor_report_${timeRange}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  const parameterConfig = {
    pH: {
      color: '#3b82f6',
      name: 'pH Level',
      unit: 'pH',
      range: '6.5-8.5',
      domain: [6, 9],
    },
    turbidity: {
      color: '#f59e0b',
      name: 'Turbidity',
      unit: 'NTU',
      range: '<50',
      domain: [0, 60],
    },
    temperature: {
      color: '#ef4444',
      name: 'Temperature',
      unit: '°C',
      range: '10-35',
      domain: [15, 35],
    },
  };

  const config = parameterConfig[selectedParameter];
  const currentValue = historicalData[historicalData.length - 1]?.[selectedParameter] || 0;
  const previousValue = historicalData[historicalData.length - 2]?.[selectedParameter] || 1; // Default to 1 to avoid div by zero
  const change = currentValue - previousValue;
  const changePercent = previousValue !== 0 ? ((change / previousValue) * 100).toFixed(1) : "0.0";

  return (
    <div className="bg-gradient-to-br from-blue-50 to-cyan-50 min-h-full">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 px-4 pt-4 pb-6 rounded-b-3xl shadow-lg">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h1 className="text-white text-2xl font-bold">Historical Data</h1>
            <p className="text-blue-100 text-sm mt-0.5">Trend Analysis</p>
          </div>
          <button
            onClick={downloadCSV}
            className="p-2 bg-white/20 hover:bg-white/30 rounded-xl transition-colors border border-white/20"
            title="Download CSV report"
          >
            <Download className="w-5 h-5 text-white" />
          </button>
        </div>


        {/* Time Range Selector */}
        <div className="flex gap-2 bg-white/10 backdrop-blur-sm rounded-xl p-1">
          {(['24h', '7d', '30d'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${timeRange === range
                ? 'bg-white text-blue-600 shadow-md'
                : 'text-white/80 hover:text-white'
                }`}
            >
              {range === '24h' ? '24 Hours' : range === '7d' ? '7 Days' : '30 Days'}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 py-4 pb-20">
        {/* Parameter Selector */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          {(Object.keys(parameterConfig) as Array<keyof typeof parameterConfig>).map((param) => (
            <button
              key={param}
              onClick={() => setSelectedParameter(param)}
              className={`p-3 rounded-xl font-medium text-sm transition-all ${selectedParameter === param
                ? 'bg-white shadow-md border-2'
                : 'bg-white/50 border-2 border-transparent'
                }`}
              style={{
                borderColor: selectedParameter === param ? parameterConfig[param].color : 'transparent',
              }}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-gray-700">{parameterConfig[param].name}</span>
                {selectedParameter === param && (
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: parameterConfig[param].color }}
                  ></div>
                )}
              </div>
              <div className="text-xs text-gray-500">Safe: {parameterConfig[param].range}</div>
            </button>
          ))}
        </div>

        {/* Current Value Card */}
        <div className="bg-white rounded-2xl p-4 shadow-md mb-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-gray-600 text-sm font-medium">Current {config.name}</h3>
            <div className={`flex items-center gap-1 text-xs font-medium ${change >= 0 ? 'text-orange-600' : 'text-green-600'
              }`}>
              <TrendingUp className={`w-3 h-3 ${change < 0 ? 'rotate-180' : ''}`} />
              {Math.abs(parseFloat(changePercent))}%
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold text-gray-900">
              {currentValue.toFixed(1)}
            </span>
            <span className="text-gray-500 text-lg">{config.unit}</span>
          </div>
        </div>

        {/* Chart */}
        <div className="bg-white rounded-2xl p-4 shadow-md mb-4">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-4 h-4 text-gray-600" />
            <h3 className="text-gray-900 font-bold text-sm">
              {config.name} Trend - {timeRange === '24h' ? 'Last 24 Hours' : timeRange === '7d' ? 'Last 7 Days' : 'Last 30 Days'}
            </h3>
          </div>

          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={historicalData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 10 }}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={config.domain}
                tick={{ fontSize: 10 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #ccc',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Line
                type="monotone"
                dataKey={selectedParameter}
                stroke={config.color}
                strokeWidth={3}
                dot={false}
                name={config.name}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Statistics */}
        <div className="bg-white rounded-2xl p-4 shadow-md">
          <h3 className="text-gray-900 font-bold text-sm mb-3">Statistics</h3>
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center p-3 bg-blue-50 rounded-xl">
              <p className="text-xs text-gray-600 mb-1">Average</p>
              <p className="text-lg font-bold text-gray-900">
                {(historicalData.reduce((sum, d) => sum + d[selectedParameter], 0) / historicalData.length).toFixed(1)}
              </p>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-xl">
              <p className="text-xs text-gray-600 mb-1">Minimum</p>
              <p className="text-lg font-bold text-gray-900">
                {Math.min(...historicalData.map(d => d[selectedParameter])).toFixed(1)}
              </p>
            </div>
            <div className="text-center p-3 bg-red-50 rounded-xl">
              <p className="text-xs text-gray-600 mb-1">Maximum</p>
              <p className="text-lg font-bold text-gray-900">
                {Math.max(...historicalData.map(d => d[selectedParameter])).toFixed(1)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}