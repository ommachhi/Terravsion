import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardBody, CardHeader } from '../UI/Card';

interface UsageStatsProps {
  apiCallsThisMonth?: number;
  apiCallsLimit?: number;
  comparisonsCount?: number;
  reportsCount?: number;
  favoritesCount?: number;
  monthlyActivity?: { month: string; count: number }[];
}

export const UsageStats: React.FC<UsageStatsProps> = ({
  apiCallsThisMonth = 250,
  apiCallsLimit = 1000,
  comparisonsCount = 12,
  reportsCount = 8,
  favoritesCount = 5,
  monthlyActivity = [
    { month: 'Jan', count: 5 },
    { month: 'Feb', count: 8 },
    { month: 'Mar', count: 12 },
    { month: 'Apr', count: 9 },
    { month: 'May', count: 15 },
    { month: 'Jun', count: 18 },
  ],
}) => {
  const [fillWidth, setFillWidth] = useState(0);
  const usagePercentage = (apiCallsThisMonth / apiCallsLimit) * 100;

  useEffect(() => {
    // Animate the bar fill on load
    const timer = setTimeout(() => {
      setFillWidth(Math.min(usagePercentage, 100));
    }, 100);
    return () => clearTimeout(timer);
  }, [usagePercentage]);

  return (
    <div className="space-y-4">
      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardBody className="space-y-1">
            <p className="text-xs text-white/60 truncate">Comparisons</p>
            <p className="text-2xl font-bold text-green-400">{comparisonsCount}</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="space-y-1">
            <p className="text-xs text-white/60 truncate">Reports</p>
            <p className="text-2xl font-bold text-blue-400">{reportsCount}</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="space-y-1">
            <p className="text-xs text-white/60 truncate">Favorites</p>
            <p className="text-2xl font-bold text-yellow-400">{favoritesCount}</p>
          </CardBody>
        </Card>
      </div>

      {/* API Usage */}
      <Card>
        <CardHeader className="font-semibold text-white text-sm">API Usage</CardHeader>
        <CardBody className="space-y-3">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-white/70">This Month</span>
              <span className="text-xs text-white/50">
                {apiCallsThisMonth} / {apiCallsLimit}
              </span>
            </div>
            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-green-500 to-green-400 transition-all duration-1000 ease-out"
                style={{ width: `${fillWidth}%` }}
              />
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Activity Chart */}
      <Card>
        <CardHeader className="font-semibold text-white text-sm">Monthly Activity</CardHeader>
        <CardBody>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyActivity}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="month" stroke="rgba(255,255,255,0.6)" />
              <YAxis stroke="rgba(255,255,255,0.6)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#111118',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '8px',
                }}
                labelStyle={{ color: '#fff' }}
              />
              <Bar dataKey="count" fill="#4ade80" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardBody>
      </Card>
    </div>
  );
};
