import { AlertTriangle, AlertCircle, Trash2 } from 'lucide-react';

interface Alert {
  id: string;
  type: 'critical' | 'warning';
  parameter: string;
  message: string;
  timestamp: number;
}

interface AlertsScreenProps {
  alerts: Alert[];
  onClearAlerts: () => void;
}

export function AlertsScreen({ alerts, onClearAlerts }: AlertsScreenProps) {
  const formatTime = (timestamp: number) => {
    const now = Date.now();
    const diff = Math.floor((now - timestamp) / 1000);
    
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return new Date(timestamp).toLocaleDateString();
  };

  const criticalAlerts = alerts.filter(a => a.type === 'critical');
  const warningAlerts = alerts.filter(a => a.type === 'warning');

  return (
    <div className="bg-gradient-to-br from-blue-50 to-cyan-50 min-h-full">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 px-4 pt-4 pb-6 rounded-b-3xl shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-white text-2xl font-bold">Alerts</h1>
            <p className="text-blue-100 text-sm mt-0.5">Pollution Warnings</p>
          </div>
          {alerts.length > 0 && (
            <button
              onClick={onClearAlerts}
              className="bg-white/20 backdrop-blur-sm px-3 py-2 rounded-xl text-white text-sm font-medium flex items-center gap-1.5 hover:bg-white/30 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Clear
            </button>
          )}
        </div>
        
        {/* Alert Summary */}
        <div className="flex gap-3">
          <div className="flex-1 bg-red-500/30 backdrop-blur-sm rounded-xl p-3 border border-red-400/30">
            <p className="text-red-100 text-xs font-medium">Critical</p>
            <p className="text-white text-2xl font-bold mt-1">{criticalAlerts.length}</p>
          </div>
          <div className="flex-1 bg-yellow-500/30 backdrop-blur-sm rounded-xl p-3 border border-yellow-400/30">
            <p className="text-yellow-100 text-xs font-medium">Warning</p>
            <p className="text-white text-2xl font-bold mt-1">{warningAlerts.length}</p>
          </div>
          <div className="flex-1 bg-white/20 backdrop-blur-sm rounded-xl p-3 border border-white/30">
            <p className="text-blue-100 text-xs font-medium">Total</p>
            <p className="text-white text-2xl font-bold mt-1">{alerts.length}</p>
          </div>
        </div>
      </div>

      {/* Alerts List */}
      <div className="px-4 py-4 space-y-3 pb-20">
        {alerts.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center shadow-md mt-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-gray-900 font-bold text-lg mb-2">No Active Alerts</h3>
            <p className="text-gray-600 text-sm">All water quality parameters are within safe ranges.</p>
          </div>
        ) : (
          alerts.map((alert) => (
            <div
              key={alert.id}
              className={`rounded-2xl p-4 shadow-md border-2 ${
                alert.type === 'critical'
                  ? 'bg-red-50 border-red-200'
                  : 'bg-yellow-50 border-yellow-200'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-xl mt-0.5 ${
                  alert.type === 'critical' ? 'bg-red-100' : 'bg-yellow-100'
                }`}>
                  {alert.type === 'critical' ? (
                    <AlertTriangle className={`w-5 h-5 text-red-600`} />
                  ) : (
                    <AlertCircle className={`w-5 h-5 text-yellow-600`} />
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-1">
                    <h3 className={`font-bold text-sm ${
                      alert.type === 'critical' ? 'text-red-900' : 'text-yellow-900'
                    }`}>
                      {alert.parameter}
                    </h3>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      alert.type === 'critical'
                        ? 'bg-red-200 text-red-800'
                        : 'bg-yellow-200 text-yellow-800'
                    }`}>
                      {alert.type.toUpperCase()}
                    </span>
                  </div>
                  
                  <p className={`text-sm mb-2 ${
                    alert.type === 'critical' ? 'text-red-700' : 'text-yellow-700'
                  }`}>
                    {alert.message}
                  </p>
                  
                  <div className="flex items-center gap-2">
                    <svg className={`w-3 h-3 ${
                      alert.type === 'critical' ? 'text-red-500' : 'text-yellow-500'
                    }`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className={`text-xs ${
                      alert.type === 'critical' ? 'text-red-600' : 'text-yellow-600'
                    }`}>
                      {formatTime(alert.timestamp)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}

        {/* Guidelines */}
        <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-4 mt-6">
          <h3 className="text-blue-900 font-bold text-sm mb-3">Alert Guidelines</h3>
          <div className="space-y-2 text-sm text-blue-800">
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 bg-red-500 rounded-full mt-1.5"></div>
              <div>
                <strong className="text-red-700">Critical:</strong> Immediate action required - water unsafe for use
              </div>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 bg-yellow-500 rounded-full mt-1.5"></div>
              <div>
                <strong className="text-yellow-700">Warning:</strong> Monitor closely - approaching unsafe levels
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
