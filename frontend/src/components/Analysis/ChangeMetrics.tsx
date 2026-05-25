import React from 'react';
import { Building2, Droplets, Mountain, Trees, TrendingDown, TrendingUp, Minus } from 'lucide-react';
import clsx from 'clsx';
import { Card, CardBody } from '../UI/Card';

interface MetricProps {
  label: string;
  value: string;
  change: number;
  icon: React.ReactNode;
  color: 'green' | 'blue' | 'yellow' | 'red';
}

export const Metric: React.FC<MetricProps> = ({ label, value, change, icon, color }) => {
  const colorMap = {
    green: 'bg-green-500/10 text-green-300 border-green-500/20',
    blue: 'bg-sky-500/10 text-sky-300 border-sky-500/20',
    yellow: 'bg-amber-500/10 text-amber-200 border-amber-500/20',
    red: 'bg-rose-500/10 text-rose-200 border-rose-500/20',
  };

  const trendIcon =
    change > 0 ? <TrendingUp size={14} /> : change < 0 ? <TrendingDown size={14} /> : <Minus size={14} />;

  return (
    <Card className="rounded-2xl border-[#2d3748] bg-[#1a1f2e]">
      <CardBody className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className={clsx('rounded-xl border p-3', colorMap[color])}>{icon}</div>
          <div className={clsx('inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold', colorMap[color])}>
            {trendIcon}
            <span>{change > 0 ? '+' : ''}{change}%</span>
          </div>
        </div>
        <div>
          <p className="mb-1 text-xs font-medium uppercase tracking-[0.14em] text-[#9ca3af]">{label}</p>
          <p className="text-3xl font-bold text-[#f0f0f0]">{value}</p>
        </div>
      </CardBody>
    </Card>
  );
};

interface ChangeMetricsProps {
  urbanGrowth: number;
  vegetationChange: number;
  waterChange: number;
  bareLandChange: number;
  confidenceScore: number;
}

export const ChangeMetrics: React.FC<ChangeMetricsProps> = ({
  urbanGrowth,
  vegetationChange,
  waterChange,
  bareLandChange,
  confidenceScore,
}) => {
  void confidenceScore;

  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
      <Metric
        label="Urban Growth"
        value={`${urbanGrowth}%`}
        change={urbanGrowth}
        icon={<Building2 size={20} />}
        color="blue"
      />
      <Metric
        label="Vegetation Change"
        value={`${vegetationChange}%`}
        change={vegetationChange}
        icon={<Trees size={20} />}
        color={vegetationChange < 0 ? 'red' : 'green'}
      />
      <Metric
        label="Water Change"
        value={`${waterChange}%`}
        change={waterChange}
        icon={<Droplets size={20} />}
        color="blue"
      />
      <Metric
        label="Bare Land Change"
        value={`${bareLandChange}%`}
        change={bareLandChange}
        icon={<Mountain size={20} />}
        color="yellow"
      />
    </div>
  );
};
