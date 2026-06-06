import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { Droplet, Eye, Thermometer, Zap, Cloud, TrendingUp, TrendingDown } from 'lucide-react';

interface SensorCardProps {
  name: string;
  value: number;
  unit: string;
  range: { min: number; max: number };
  icon: 'droplet' | 'eye' | 'thermometer' | 'zap' | 'cloud';
  color: 'blue' | 'amber' | 'red' | 'purple' | 'cyan';
  previousValue?: number;
}

const iconMap = {
  droplet: Droplet,
  eye: Eye,
  thermometer: Thermometer,
  zap: Zap,
  cloud: Cloud,
};

const colorMap = {
  blue: {
    bg: 'bg-blue-100',
    text: 'text-blue-600',
    border: 'border-blue-200',
    progress: 'bg-blue-500',
  },
  amber: {
    bg: 'bg-amber-100',
    text: 'text-amber-600',
    border: 'border-amber-200',
    progress: 'bg-amber-500',
  },
  red: {
    bg: 'bg-red-100',
    text: 'text-red-600',
    border: 'border-red-200',
    progress: 'bg-red-500',
  },
  purple: {
    bg: 'bg-purple-100',
    text: 'text-purple-600',
    border: 'border-purple-200',
    progress: 'bg-purple-500',
  },
  cyan: {
    bg: 'bg-cyan-100',
    text: 'text-cyan-600',
    border: 'border-cyan-200',
    progress: 'bg-cyan-500',
  },
};

export function SensorCard({ name, value, unit, range, icon, color, previousValue }: SensorCardProps) {
  const Icon = iconMap[icon];
  const colors = colorMap[color];
  
  // Calculate percentage within range
  const percentage = ((value - range.min) / (range.max - range.min)) * 100;
  const normalizedPercentage = Math.max(0, Math.min(100, percentage));
  
  // Determine status
  const isOutOfRange = value < range.min || value > range.max;
  const isWarning = value < range.min * 1.1 || value > range.max * 0.9;
  
  // Calculate trend
  const trend = previousValue !== undefined ? value - previousValue : 0;
  const showTrend = Math.abs(trend) > 0.01;
  
  return (
    <Card className={`border-2 ${isOutOfRange ? 'border-red-300 bg-red-50' : isWarning ? 'border-yellow-300' : colors.border} transition-all hover:shadow-lg`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className={`p-2 rounded-lg ${colors.bg}`}>
            <Icon className={`w-5 h-5 ${colors.text}`} />
          </div>
          {isOutOfRange && (
            <Badge variant="destructive" className="text-xs">Alert</Badge>
          )}
        </div>
        <CardTitle className="text-sm font-medium text-gray-600 mt-2">{name}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-gray-900">
            {value.toFixed(1)}
          </span>
          <span className="text-sm text-gray-500">{unit}</span>
        </div>
        
        {showTrend && (
          <div className={`flex items-center gap-1 text-xs ${trend > 0 ? 'text-orange-600' : 'text-green-600'}`}>
            {trend > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            <span>{Math.abs(trend).toFixed(2)} {unit}</span>
          </div>
        )}
        
        <div className="space-y-1">
          <Progress 
            value={normalizedPercentage} 
            className={`h-2 ${isOutOfRange ? 'bg-red-200' : 'bg-gray-200'}`}
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>{range.min}</span>
            <span className="text-gray-400">Safe Range</span>
            <span>{range.max}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
