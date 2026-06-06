import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import {
  Wifi,
  WifiOff,
  Database,
  HardDrive,
  Radio,
  Battery,
  Signal,
  Clock,
  MapPin,
  Settings
} from 'lucide-react';

interface Sensor {
  value: number;
  unit: string;
  status: string;
}

interface SystemStatusProps {
  connectionStatus: string;
  lastSync: number;
  sensors: {
    pH: Sensor;
    turbidity: Sensor;
    temperature: Sensor;
    conductivity: Sensor;
    tds: Sensor;
    dissolved_oxygen: Sensor;
  };
}

export function SystemStatus({ connectionStatus, lastSync, sensors }: SystemStatusProps) {
  const formatTimeSince = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return `${seconds} seconds ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
  };

  // Mock system metrics
  const systemMetrics = {
    batteryLevel: 85,
    signalStrength: 78,
    storageUsed: 42,
    dataTransmitted: 1247,
    uptime: '15 days, 7 hours',
    firmwareVersion: 'v2.3.1',
  };

  const activeSensors = Object.keys(sensors).length;
  const healthySensors = Object.values(sensors).filter(s => s.status === 'normal').length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Connection Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {connectionStatus === 'connected' ? (
              <>
                <Wifi className="h-5 w-5 text-green-600" />
                Connection Status
              </>
            ) : (
              <>
                <WifiOff className="h-5 w-5 text-red-600" />
                Connection Status
              </>
            )}
          </CardTitle>
          <CardDescription>Network and communication status</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Primary Link</span>
            <Badge variant={connectionStatus === 'connected' ? 'default' : 'destructive'}>
              {connectionStatus === 'connected' ? 'Wi-Fi Connected' : 'Disconnected'}
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Backup Link</span>
            <Badge variant="outline">GSM Standby</Badge>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Signal Strength</span>
              <span className="font-medium">{systemMetrics.signalStrength}%</span>
            </div>
            <Progress value={systemMetrics.signalStrength} className="h-2" />
          </div>
          <div className="flex items-center justify-between pt-2 border-t">
            <span className="text-sm text-gray-600">Last Sync</span>
            <span className="text-sm font-medium">{formatTimeSince(lastSync)}</span>
          </div>
        </CardContent>
      </Card>

      {/* Sensor Health */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-blue-600" />
            Sensor Health
          </CardTitle>
          <CardDescription>Individual sensor status</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Active Sensors</span>
            <Badge>{activeSensors} / {activeSensors}</Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Healthy Sensors</span>
            <Badge variant={healthySensors === activeSensors ? 'default' : 'destructive'}>
              {healthySensors} / {activeSensors}
            </Badge>
          </div>
          <div className="space-y-2 pt-2">
            {Object.entries(sensors).map(([name, sensor]) => (
              <div key={name} className="flex items-center justify-between text-sm">
                <span className="text-gray-600 capitalize">{name}</span>
                <Badge
                  variant={sensor.status === 'normal' ? 'outline' : 'destructive'}
                  className="text-xs"
                >
                  {sensor.status === 'normal' ? 'Normal' : 'Alert'}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Power & Battery */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Battery className="h-5 w-5 text-green-600" />
            Power Status
          </CardTitle>
          <CardDescription>Battery and power management</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Battery Level</span>
              <span className="font-medium">{systemMetrics.batteryLevel}%</span>
            </div>
            <Progress value={systemMetrics.batteryLevel} className="h-2" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Power Source</span>
            <Badge variant="outline">Solar + Battery</Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Estimated Runtime</span>
            <span className="text-sm font-medium">~24 hours</span>
          </div>
          <div className="flex items-center justify-between pt-2 border-t">
            <span className="text-sm text-gray-600">System Uptime</span>
            <span className="text-sm font-medium">{systemMetrics.uptime}</span>
          </div>
        </CardContent>
      </Card>

      {/* Data Storage */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5 text-purple-600" />
            Data Management
          </CardTitle>
          <CardDescription>Storage and transmission metrics</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Local Storage</span>
              <span className="font-medium">{systemMetrics.storageUsed}%</span>
            </div>
            <Progress value={systemMetrics.storageUsed} className="h-2" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Data Transmitted Today</span>
            <span className="text-sm font-medium">{systemMetrics.dataTransmitted} MB</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Cloud Sync</span>
            <Badge variant="default">Active</Badge>
          </div>
          <div className="flex items-center justify-between pt-2 border-t">
            <span className="text-sm text-gray-600">Backup Status</span>
            <Badge variant="outline">Up to date</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Location & Device Info */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-red-600" />
            Station Information
          </CardTitle>
          <CardDescription>Device location and configuration details</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900">Location</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Station ID</span>
                  <span className="font-medium">WQM-001</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">River</span>
                  <span className="font-medium">Sample River</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Coordinates</span>
                  <span className="font-medium">28.6°N, 77.2°E</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium text-gray-900">Configuration</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Firmware</span>
                  <span className="font-medium">{systemMetrics.firmwareVersion}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Sampling Rate</span>
                  <span className="font-medium">3 seconds</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Mode</span>
                  <span className="font-medium">Continuous</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium text-gray-900">Budget & Cost</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">System Cost</span>
                  <span className="font-medium">₹7,850</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Monthly Op. Cost</span>
                  <span className="font-medium">₹150</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Data Plan</span>
                  <span className="font-medium">500 MB/month</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
