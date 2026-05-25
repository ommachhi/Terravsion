import { useState } from 'react';

const sampleComparisons = [
  {
    id: '1',
    location: 'New York City',
    yearA: 2000,
    yearB: 2024,
    changePercent: 12.5,
    imageUrl: 'https://via.placeholder.com/300x200?text=NYC+2000+vs+2024',
    createdAt: '2024-05-01',
    status: 'completed',
  },
  {
    id: '2',
    location: 'Amazon Rainforest',
    yearA: 2010,
    yearB: 2024,
    changePercent: -8.3,
    imageUrl: 'https://via.placeholder.com/300x200?text=Amazon+2010+vs+2024',
    createdAt: '2024-04-28',
    status: 'completed',
  },
  {
    id: '3',
    location: 'Dubai',
    yearA: 2000,
    yearB: 2024,
    changePercent: 45.2,
    imageUrl: 'https://via.placeholder.com/300x200?text=Dubai+2000+vs+2024',
    createdAt: '2024-04-25',
    status: 'completed',
  },
];

export default function Dashboard() {
  const [comparisons] = useState(sampleComparisons);

  return (
    <div className="min-h-screen bg-dark">
      <div className="max-w-7xl mx-auto p-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-white">Your Comparisons</h1>
          <a
            href="/explore"
            className="bg-primary hover:bg-primary/90 text-white px-6 py-2 rounded font-semibold transition"
          >
            New Comparison
          </a>
        </div>

        {comparisons.length === 0 ? (
          <div className="bg-gray-800 rounded-lg border border-gray-700 p-12 text-center">
            <p className="text-gray-400 mb-4">No comparisons yet</p>
            <a href="/explore" className="text-primary hover:underline">Start exploring</a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {comparisons.map((comp) => (
              <div
                key={comp.id}
                className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden hover:border-primary transition cursor-pointer"
              >
                <div className="relative h-40 bg-gray-700 flex items-center justify-center text-gray-500">
                  <img
                    src={comp.imageUrl}
                    alt={comp.location}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition">
                    <span className="text-white text-center">
                      <div className="font-semibold">View Details</div>
                    </span>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="text-lg font-semibold text-white mb-2">{comp.location}</h3>
                  <div className="flex justify-between text-sm text-gray-400 mb-3">
                    <span>{comp.yearA}</span>
                    <span>→</span>
                    <span>{comp.yearB}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className={`text-xl font-bold ${comp.changePercent > 0 ? 'text-red-500' : 'text-green-500'}`}>
                      {comp.changePercent > 0 ? '+' : ''}{comp.changePercent}%
                    </div>
                    <span className="text-xs text-gray-500">{comp.createdAt}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
