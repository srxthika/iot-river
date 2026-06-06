import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface ChartData {
  time: string;
  pH: number;
  turbidity: number;
  temperature: number;
  conductivity: number;
  tds: number;
  dissolved_oxygen: number;
}

interface WaterQualityChartProps {
  data: ChartData[];
}

export function WaterQualityChart({ data }: WaterQualityChartProps) {
  return (
    <div className="grid grid-cols-1 gap-6">
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="bg-slate-100/50 p-1 rounded-xl border border-slate-200 overflow-x-auto">
          <TabsTrigger value="all">Overview</TabsTrigger>
          <TabsTrigger value="pH">pH</TabsTrigger>
          <TabsTrigger value="turbidity">Turbidity</TabsTrigger>
          <TabsTrigger value="temperature">Temperature</TabsTrigger>
          <TabsTrigger value="conductivity">Conductivity</TabsTrigger>
          <TabsTrigger value="tds">TDS</TabsTrigger>
          <TabsTrigger value="do">Oxygen (DO)</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-4">
          <Card className="border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Multi-Parameter Analytics</CardTitle>
              <CardDescription>Consolidated view of key water quality indicators</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend iconType="circle" />
                  <Line yAxisId="left" type="monotone" dataKey="pH" stroke="#3b82f6" strokeWidth={2.5} dot={false} name="pH Level" />
                  <Line yAxisId="right" type="monotone" dataKey="turbidity" stroke="#f59e0b" strokeWidth={2.5} dot={false} name="Turbidity (NTU)" />
                  <Line yAxisId="left" type="monotone" dataKey="temperature" stroke="#ef4444" strokeWidth={2.5} dot={false} name="Temp (°C)" />
                  <Line yAxisId="left" type="monotone" dataKey="dissolved_oxygen" stroke="#06b6d4" strokeWidth={2.5} dot={false} name="DO (mg/L)" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Detailed Individual Charts */}
        <TabsContent value="tds" className="mt-4">
          <DetailChart
            data={data}
            dataKey="tds"
            title="Total Dissolved Solids (TDS)"
            description="Measures concentration of dissolved substances in ppm"
            color="#0891b2"
            unit="ppm"
            domain={[0, 'auto']}
          />
        </TabsContent>

        <TabsContent value="do" className="mt-4">
          <DetailChart
            data={data}
            dataKey="dissolved_oxygen"
            title="Dissolved Oxygen (DO)"
            description="Amount of oxygen available to aquatic organisms in mg/L"
            color="#2563eb"
            unit="mg/L"
            domain={[0, 14]}
          />
        </TabsContent>

        <TabsContent value="pH" className="mt-4">
          <DetailChart
            data={data}
            dataKey="pH"
            title="pH level Concentration"
            description="Measure of acidity or alkalinity (Target: 6.5 - 8.5)"
            color="#3b82f6"
            unit="pH"
            domain={[6, 9]}
          />
        </TabsContent>

        <TabsContent value="turbidity" className="mt-4">
          <DetailChart
            data={data}
            dataKey="turbidity"
            title="Water Turbidity"
            description="Measure of relative clarity of the water in NTU"
            color="#f59e0b"
            unit="NTU"
            domain={[0, 'auto']}
          />
        </TabsContent>

        <TabsContent value="temperature" className="mt-4">
          <DetailChart
            data={data}
            dataKey="temperature"
            title="Water Temperature"
            description="Thermal state of the water body in Celsius"
            color="#ef4444"
            unit="°C"
            domain={[5, 40]}
          />
        </TabsContent>

        <TabsContent value="conductivity" className="mt-4">
          <DetailChart
            data={data}
            dataKey="conductivity"
            title="Electrical Conductivity"
            description="Water's ability to conduct electricity in μS/cm"
            color="#8b5cf6"
            unit="μS"
            domain={['auto', 'auto']}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function DetailChart({ data, dataKey, title, description, color, unit, domain }: any) {
  return (
    <Card className="border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id={`color-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
            <YAxis domain={domain} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} label={{ value: unit, angle: -90, position: 'insideLeft', style: { fill: '#94a3b8', fontSize: '10px' } }} />
            <Tooltip
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
            />
            <Area type="monotone" dataKey={dataKey} stroke={color} strokeWidth={3} fillOpacity={1} fill={`url(#color-${dataKey})`} />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
