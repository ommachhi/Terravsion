import { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const defaultIcon = L.icon({
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

export default function Explore() {
  const [location, setLocation] = useState('New York');
  const [lat, setLat] = useState(40.7128);
  const [lon, setLon] = useState(-74.0060);
  const [yearA, setYearA] = useState(2004);
  const [yearB, setYearB] = useState(2024);
  const [comparisonMode, setComparisonMode] = useState('sidebyside');
  const [analyzing, setAnalyzing] = useState(false);

  const handleAnalyze = async () => {
    setAnalyzing(true);
    // Simulate analysis
    setTimeout(() => {
      setAnalyzing(false);
      alert(`Comparison queued for ${location}\n${yearA} vs ${yearB}`);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-dark">
      <div className="max-w-7xl mx-auto p-8">
        <h1 className="text-4xl font-bold mb-8 text-white">Explore Satellite Imagery</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Control Panel */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
              <h3 className="text-lg font-semibold text-white mb-4">Search & Compare</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm focus:outline-none focus:border-primary"
                    placeholder="City or coordinates"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1">Latitude</label>
                    <input
                      type="number"
                      value={lat}
                      onChange={(e) => setLat(parseFloat(e.target.value))}
                      step="0.0001"
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-xs focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1">Longitude</label>
                    <input
                      type="number"
                      value={lon}
                      onChange={(e) => setLon(parseFloat(e.target.value))}
                      step="0.0001"
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-xs focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1">Year From</label>
                    <input
                      type="number"
                      value={yearA}
                      onChange={(e) => setYearA(parseInt(e.target.value))}
                      min="1984"
                      max={new Date().getFullYear()}
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-xs focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1">Year To</label>
                    <input
                      type="number"
                      value={yearB}
                      onChange={(e) => setYearB(parseInt(e.target.value))}
                      min="1984"
                      max={new Date().getFullYear()}
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-xs focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Comparison Mode</label>
                  <select
                    value={comparisonMode}
                    onChange={(e) => setComparisonMode(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm focus:outline-none focus:border-primary"
                  >
                    <option value="sidebyside">Side by Side</option>
                    <option value="swipe">Swipe</option>
                    <option value="timeline">Timeline</option>
                  </select>
                </div>

                <button
                  onClick={handleAnalyze}
                  disabled={analyzing}
                  className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 text-white font-semibold py-3 rounded transition"
                >
                  {analyzing ? 'Analyzing...' : 'Run Comparison'}
                </button>
              </div>
            </div>
          </div>

          {/* Map */}
          <div className="lg:col-span-3">
            <div className="bg-gray-800 rounded-lg border border-gray-700 h-96">
              <MapContainer center={[lat, lon]} zoom={10} style={{ height: '100%', borderRadius: '0.5rem' }}>
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; OpenStreetMap contributors'
                />
                <Marker position={[lat, lon]} icon={defaultIcon}>
                  <Popup>{location}<br/>{yearA} - {yearB}</Popup>
                </Marker>
              </MapContainer>
            </div>
            
            {/* Info Cards */}
            <div className="grid grid-cols-3 gap-4 mt-6">
              <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                <div className="text-gray-400 text-sm">Urban Growth</div>
                <div className="text-2xl font-bold text-primary">+12.5%</div>
              </div>
              <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                <div className="text-gray-400 text-sm">Vegetation Loss</div>
                <div className="text-2xl font-bold text-yellow-500">-8.3%</div>
              </div>
              <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                <div className="text-gray-400 text-sm">Confidence</div>
                <div className="text-2xl font-bold text-green-500">94%</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
