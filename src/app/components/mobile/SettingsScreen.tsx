import { useState } from 'react';
import { Settings, Droplet, Eye, Thermometer, Save, RotateCcw, Info, Zap, Beaker } from 'lucide-react';

interface Thresholds {
  pH: { min: number; max: number };
  turbidity: { max: number };
  temperature: { min: number; max: number };
  tds: { max: number };
  dissolved_oxygen: { min: number };
}

interface SettingsScreenProps {
  thresholds: Thresholds;
  onUpdateThresholds: (thresholds: Thresholds) => void;
}

export function SettingsScreen({ thresholds, onUpdateThresholds }: SettingsScreenProps) {
  const [localThresholds, setLocalThresholds] = useState(thresholds);
  const [showSaved, setShowSaved] = useState(false);

  const handleSave = () => {
    onUpdateThresholds(localThresholds);
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 2000);
  };

  const handleReset = () => {
    const defaultThresholds = {
      pH: { min: 6.5, max: 8.5 },
      turbidity: { max: 40 },
      temperature: { min: 5, max: 40 },
      tds: { max: 500 },
      dissolved_oxygen: { min: 4 }
    };
    setLocalThresholds(defaultThresholds);
  };

  return (
    <div className="bg-gradient-to-br from-blue-50 to-cyan-50 min-h-full">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-700 to-cyan-600 px-4 pt-4 pb-6 rounded-b-3xl shadow-lg">
        <div className="mb-4">
          <h1 className="text-white text-2xl font-extrabold tracking-tight">⚙️ Settings</h1>
          <p className="text-blue-100 text-sm mt-0.5">AquaTrack – Threshold Configuration</p>
        </div>
      </div>

      <div className="px-4 py-4 pb-20 space-y-4">
        {/* Info Banner */}
        <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-4">
          <div className="flex gap-3">
            <div className="bg-blue-100 p-2 rounded-lg h-fit">
              <Info className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-blue-900 font-bold text-sm mb-1">About Thresholds</h3>
              <p className="text-blue-800 text-xs leading-relaxed">
                Configure safe ranges for water quality parameters. The system will generate alerts when values fall outside these thresholds.
              </p>
            </div>
          </div>
        </div>

        {/* pH Settings */}
        <div className="bg-white rounded-2xl p-4 shadow-md">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-blue-100 p-2 rounded-lg">
              <Droplet className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="text-gray-900 font-bold text-sm">pH Level</h3>
              <p className="text-gray-500 text-xs">Safe range threshold</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-600 font-medium mb-1 block">Min pH</label>
              <input
                type="number" step="0.1"
                value={localThresholds.pH.min}
                onChange={(e) => setLocalThresholds({...localThresholds, pH: {...localThresholds.pH, min: parseFloat(e.target.value)}})}
                className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg text-sm font-medium focus:border-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-gray-600 font-medium mb-1 block">Max pH</label>
              <input
                type="number" step="0.1"
                value={localThresholds.pH.max}
                onChange={(e) => setLocalThresholds({...localThresholds, pH: {...localThresholds.pH, max: parseFloat(e.target.value)}})}
                className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg text-sm font-medium focus:border-blue-500 outline-none"
              />
            </div>
          </div>
        </div>

        {/* Turbidity & Temp */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl p-4 shadow-md">
            <div className="flex items-center gap-2 mb-3">
              <Eye className="w-4 h-4 text-amber-600" />
              <h3 className="text-gray-900 font-bold text-xs uppercase">Max Turbidity</h3>
            </div>
            <input
              type="number"
              value={localThresholds.turbidity.max}
              onChange={(e) => setLocalThresholds({...localThresholds, turbidity: {max: parseFloat(e.target.value)}})}
              className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg text-sm font-medium focus:border-amber-500 outline-none"
            />
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-md">
            <div className="flex items-center gap-2 mb-3">
              <Thermometer className="w-4 h-4 text-red-600" />
              <h3 className="text-gray-900 font-bold text-xs uppercase">Max Temp</h3>
            </div>
            <input
              type="number"
              value={localThresholds.temperature.max}
              onChange={(e) => setLocalThresholds({...localThresholds, temperature: {...localThresholds.temperature, max: parseFloat(e.target.value)}})}
              className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg text-sm font-medium focus:border-red-500 outline-none"
            />
          </div>
        </div>

        {/* TDS */}
        <div className="bg-white rounded-2xl p-4 shadow-md">
            <div className="flex items-center gap-2 mb-3">
              <Beaker className="w-4 h-4 text-cyan-600" />
              <h3 className="text-gray-900 font-bold text-xs uppercase">Max TDS</h3>
            </div>
            <input
              type="number"
              value={localThresholds.tds.max}
              onChange={(e) => setLocalThresholds({...localThresholds, tds: {max: parseFloat(e.target.value)}})}
              className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg text-sm font-medium focus:border-cyan-500 outline-none"
            />
          </div>

        {/* Dissolved Oxygen */}
        <div className="bg-white rounded-2xl p-4 shadow-md">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-emerald-100 p-2 rounded-lg">
              <Beaker className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h3 className="text-gray-900 font-bold text-sm">Dissolved Oxygen</h3>
              <p className="text-gray-500 text-xs">Minimum safe value (mg/L)</p>
            </div>
          </div>
          <input
            type="number" step="0.1"
            value={localThresholds.dissolved_oxygen.min}
            onChange={(e) => setLocalThresholds({...localThresholds, dissolved_oxygen: {min: parseFloat(e.target.value)}})}
            className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg text-sm font-medium focus:border-emerald-500 outline-none"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={handleReset}
            className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
          <button
            onClick={handleSave}
            className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-md"
          >
            <Save className="w-4 h-4" /> Save
          </button>
        </div>

        {/* System Info */}
        <div className="bg-white rounded-2xl p-4 shadow-md">
          <h3 className="text-gray-900 font-bold text-sm mb-3">System Information</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Application</span>
              <span className="text-gray-900 font-medium">💧 AquaTrack</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Hardware</span>
              <span className="text-gray-900 font-medium">ESP32 IoT Node</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}