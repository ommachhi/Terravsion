import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Layout/Navbar';
import { SavedCard, HistoryList, UsageStats } from '../components/Dashboard';
import { Input, Button } from '../components/UI';
import { Search, Filter } from 'lucide-react';
import { getSavedComparisons, getUsageStats, deleteComparison } from '../utils/storage';

export const DashboardPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [savedComparisons, setSavedComparisons] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({});
  const navigate = useNavigate();

  const loadData = () => {
    setSavedComparisons(getSavedComparisons());
    setStats(getUsageStats());
  };

  useEffect(() => {
    loadData();
    // Pre-populate some dummy data if empty for demo purposes
    const existing = getSavedComparisons();
    if (existing.length === 0) {
      const demoData = [
        {
          id: Date.now() + 1,
          location: 'Makarpura, Vadodara, India',
          yearA: 2004,
          yearB: 2024,
          stat: '+40% Urban Growth',
          statLabel: 'Highest Change',
          dateCreated: new Date().toISOString(),
          hasReport: true,
          isFavorite: true
        },
        {
          id: Date.now() + 2,
          location: 'Amazon Rainforest, Brazil',
          yearA: 2000,
          yearB: 2024,
          stat: '-18% Deforestation',
          statLabel: 'Vegetation Loss',
          dateCreated: new Date().toISOString(),
          hasReport: true,
          isFavorite: false
        }
      ];
      localStorage.setItem('saved_comparisons', JSON.stringify(demoData));
      loadData();
    }
  }, []);

  const handleDelete = (id: number) => {
    deleteComparison(id);
    loadData();
  };

  const handleNavigateToApp = () => {
    // In a real app we'd pass state to the router or use a global store
    navigate('/app');
  };

  const recentActivity = savedComparisons.slice(0, 5).map(c => ({
    id: String(c.id),
    location: c.location,
    yearA: c.yearA,
    yearB: c.yearB,
    timestamp: c.dateCreated,
    status: 'completed' as const
  }));

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <Navbar />
      <div className="pt-16 px-4 py-8 max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Dashboard</h1>
          <p className="text-white/60">Manage and analyze your satellite comparisons</p>
        </div>

        {/* Stats Bar */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Comparisons', value: stats.comparisons || 0 },
            { label: 'Saved Reports', value: stats.reports || 0 },
            { label: 'Favorite Locations', value: stats.favorites || 0 },
            { label: 'API Calls', value: '250/1000' },
          ].map((stat, i) => (
            <div key={i} className="p-4 rounded-lg bg-white/5 border border-white/10">
              <p className="text-white/60 text-sm mb-1">{stat.label}</p>
              <p className="text-2xl font-bold text-green-400">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Search & Filter */}
        <div className="flex gap-4 mb-8">
          <Input
            placeholder="Search comparisons..."
            icon={<Search size={16} />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1"
          />
          <Button variant="ghost" icon={<Filter size={16} />}>
            Filter
          </Button>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Saved Comparisons */}
          <div className="lg:col-span-2">
            <h2 className="text-xl font-semibold text-white mb-4">Saved Comparisons</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {savedComparisons
                .filter((item) =>
                  item.location.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .map((comparison) => (
                  <SavedCard
                    key={comparison.id}
                    {...comparison}
                    onView={() => handleNavigateToApp()}
                    onDownload={() => alert(`Downloading report for ${comparison.location}`)}
                    onDelete={() => handleDelete(comparison.id)}
                  />
                ))}
              {savedComparisons.length === 0 && (
                <div className="col-span-2 text-center py-12 text-white/50 border border-white/10 border-dashed rounded-lg">
                  No saved comparisons found.
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-white mb-4">Recent Activity</h2>
              <HistoryList
                items={recentActivity}
                onItemClick={() => handleNavigateToApp()}
              />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-white mb-4">Usage Statistics</h2>
              <UsageStats 
                comparisonsCount={stats.comparisons || 0}
                reportsCount={stats.reports || 0}
                favoritesCount={stats.favorites || 0}
                apiCallsThisMonth={250}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
