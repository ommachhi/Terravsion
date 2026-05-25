import React from 'react';
import { Card, CardBody, CardHeader } from '../UI/Card';
import { ArrowRight, Clock } from 'lucide-react';

interface HistoryItem {
  id: string;
  location: string;
  yearA: number;
  yearB: number;
  timestamp: string;
  status: 'completed' | 'processing' | 'failed';
}

interface HistoryListProps {
  items: HistoryItem[];
  onItemClick?: (id: string) => void;
}

export const HistoryList: React.FC<HistoryListProps> = ({ items, onItemClick }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-400';
      case 'processing':
        return 'text-blue-400 animate-pulse';
      case 'failed':
        return 'text-red-400';
      default:
        return 'text-white/60';
    }
  };

  return (
    <Card>
      <CardHeader className="font-semibold text-white">Recent Activity</CardHeader>
      <CardBody>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {items.length === 0 ? (
            <p className="text-sm text-white/60 py-8 text-center">No activity yet</p>
          ) : (
            items.map((item) => (
              <button
                key={item.id}
                onClick={() => onItemClick?.(item.id)}
                className="w-full text-left p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors border border-white/10"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-white text-sm">{item.location}</p>
                    <div className="flex items-center gap-1 text-xs text-white/60 mt-1">
                      <Clock size={12} />
                      <span>{item.yearA}</span>
                      <ArrowRight size={12} />
                      <span>{item.yearB}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-xs font-medium ${getStatusColor(item.status)}`}>
                      {item.status === 'completed' ? '✓' : item.status === 'processing' ? '⟳' : '✕'}
                    </div>
                    <p className="text-xs text-white/50 mt-1">
                      {new Date(item.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </CardBody>
    </Card>
  );
};
