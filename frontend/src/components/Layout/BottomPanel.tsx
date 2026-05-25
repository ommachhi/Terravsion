import React from 'react';
import clsx from 'clsx';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { AISummary, ChangeMetrics, StatsChart } from '../Analysis';
import { Tabs } from '../UI/Tabs';

interface BottomPanelProps {
  isOpen?: boolean;
  onToggle?: (open: boolean) => void;
  yearA?: number;
  yearB?: number;
  analysisData?: {
    urbanGrowth: number;
    vegetationChange: number;
    waterChange: number;
    bareLandChange: number;
    confidence: number;
    summary: string;
    findings: string[];
    latitude: number;
    longitude: number;
    chartsData?: any[];
  };
}

export const BottomPanel: React.FC<BottomPanelProps> = ({
  isOpen = false,
  onToggle,
  yearA = 2000,
  yearB = 2024,
  analysisData,
}) => {
  const chartData = [
    {
      name: 'Urban',
      [yearA]: 15,
      [yearB]: 55,
    },
    {
      name: 'Vegetation',
      [yearA]: 65,
      [yearB]: 47,
    },
    {
      name: 'Water',
      [yearA]: 10,
      [yearB]: 15,
    },
    {
      name: 'Bare Land',
      [yearA]: 10,
      [yearB]: 8,
    },
  ];

  const pieData = [
    { name: 'Urban', value: 55 },
    { name: 'Vegetation', value: 47 },
    { name: 'Water', value: 15 },
    { name: 'Bare Land', value: 8 },
  ];

  const tabs = analysisData
    ? [
        {
          label: 'Overview',
          value: 'overview',
          content: (
            <ChangeMetrics
              urbanGrowth={analysisData.urbanGrowth}
              vegetationChange={analysisData.vegetationChange}
              waterChange={analysisData.waterChange}
              bareLandChange={analysisData.bareLandChange}
              confidenceScore={analysisData.confidence}
            />
          ),
        },
        {
          label: 'Charts',
          value: 'charts',
          content: (
            <div className="space-y-4">
              <StatsChart
                chartType="bar"
                title="Land Use Comparison"
                data={chartData}
                categories={[String(yearA), String(yearB)]}
              />
              <StatsChart chartType="pie" title={`Land Composition (${yearB})`} data={pieData} />
            </div>
          ),
        },
        {
          label: 'AI Report',
          value: 'report',
          content: (
            <AISummary
              summary={analysisData.summary}
              findings={analysisData.findings}
              confidenceScore={analysisData.confidence}
            />
          ),
        },
      ]
    : [];

  return (
    <div
      className={clsx(
        'z-30 flex w-full flex-col border-t border-white/10 bg-[#111827]/95 backdrop-blur-xl transition-all duration-300',
        isOpen ? 'h-[360px]' : 'h-12'
      )}
    >
      <div
        className="flex h-12 cursor-pointer items-center justify-between border-b border-white/10 px-4"
        onClick={() => onToggle?.(!isOpen)}
      >
        <h3 className="text-sm font-semibold text-[#f0f0f0]">Analysis Results</h3>
        <button type="button" className="rounded-lg p-1 transition-colors hover:bg-white/[0.06]">
          {isOpen ? (
            <ChevronDown size={18} className="text-[#9ca3af]" />
          ) : (
            <ChevronUp size={18} className="text-[#9ca3af]" />
          )}
        </button>
      </div>

      {isOpen && analysisData && tabs.length > 0 && (
        <div className="h-[calc(100%-48px)] overflow-y-auto p-4">
          <Tabs tabs={tabs} />
        </div>
      )}
    </div>
  );
};
