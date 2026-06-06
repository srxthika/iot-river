import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Badge } from './ui/badge';
import { AlertTriangle, AlertCircle, Info, Trash2 } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';

interface AlertItem {
  id: string;
  type: 'warning' | 'critical' | 'info';
  parameter: string;
  message: string;
  timestamp: number;
}

interface AlertsPanelProps {
  alerts: AlertItem[];
  onClearAlerts: () => void;
}

export function AlertsPanel({ alerts, onClearAlerts }: AlertsPanelProps) {
  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'critical':
        return <AlertTriangle className="h-5 w-5" />;
      case 'warning':
        return <AlertCircle className="h-5 w-5" />;
      default:
        return <Info className="h-5 w-5" />;
    }
  };

  const getAlertVariant = (type: string): "default" | "destructive" => {
    return type === 'critical' ? 'destructive' : 'default';
  };

  const criticalCount = alerts.filter(a => a.type === 'critical').length;
  const warningCount = alerts.filter(a => a.type === 'warning').length;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Alert History</CardTitle>
            <CardDescription>
              Recent water quality alerts and notifications
            </CardDescription>
          </div>
          {alerts.length > 0 && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onClearAlerts}
              className="flex items-center gap-2"
            >
              <Trash2 className="h-4 w-4" />
              Clear All
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {/* Alert Summary */}
        {alerts.length > 0 && (
          <div className="flex gap-3 mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2">
              <Badge variant="destructive" className="h-6">
                {criticalCount} Critical
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="h-6">
                {warningCount} Warning
              </Badge>
            </div>
            <div className="flex items-center gap-2 ml-auto text-sm text-gray-600">
              Total: {alerts.length} alerts
            </div>
          </div>
        )}

        {/* Alert List */}
        {alerts.length === 0 ? (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
              <Info className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Active Alerts</h3>
            <p className="text-gray-600">All water quality parameters are within safe ranges.</p>
          </div>
        ) : (
          <ScrollArea className="h-[500px] pr-4">
            <div className="space-y-3">
              {alerts.map((alert) => (
                <Alert 
                  key={alert.id} 
                  variant={getAlertVariant(alert.type)}
                  className="relative"
                >
                  <div className="flex items-start gap-3">
                    {getAlertIcon(alert.type)}
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <AlertTitle className="mb-1">
                          {alert.parameter} Alert
                        </AlertTitle>
                        <Badge 
                          variant={alert.type === 'critical' ? 'destructive' : 'outline'}
                          className="text-xs"
                        >
                          {alert.type.toUpperCase()}
                        </Badge>
                      </div>
                      <AlertDescription>{alert.message}</AlertDescription>
                      <div className="text-xs opacity-70 mt-2">
                        {formatTime(alert.timestamp)}
                      </div>
                    </div>
                  </div>
                </Alert>
              ))}
            </div>
          </ScrollArea>
        )}

        {/* Alert Guidelines */}
        <div className="mt-6 p-4 border rounded-lg bg-blue-50 border-blue-200">
          <h4 className="font-medium text-blue-900 mb-2">Alert Guidelines</h4>
          <ul className="space-y-1 text-sm text-blue-800">
            <li>• <strong>Critical:</strong> Immediate action required - water unsafe</li>
            <li>• <strong>Warning:</strong> Monitor closely - approaching unsafe levels</li>
            <li>• <strong>Info:</strong> System notifications and status updates</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
