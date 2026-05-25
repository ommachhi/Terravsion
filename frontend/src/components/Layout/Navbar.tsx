import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Menu, X, Satellite } from 'lucide-react';
import { getSavedComparisons } from '../../utils/storage';

export const Navbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isBellOpen, setIsBellOpen] = useState(false);
  const [recent, setRecent] = useState<any[]>([]);
  const navigate = useNavigate();
  const bellRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load recent activity for notifications
    const items = getSavedComparisons().slice(0, 3);
    setRecent(items);

    const handleClickOutside = (event: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(event.target as Node)) {
        setIsBellOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 bg-[#0a0a0f]/80 border-b border-white/10 backdrop-blur-xl z-[500]">
      <div className="h-full px-4 md:px-6 flex items-center justify-between max-w-[1600px] mx-auto w-full">
        {/* Logo */}
        <Link to="/app" className="flex items-center gap-2 flex-shrink-0">
          <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-green-600 rounded-lg flex items-center justify-center">
            <Satellite size={20} className="text-white" />
          </div>
          <span className="font-bold text-white hidden sm:inline">TerraVision</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          <Link
            to="/app"
            className="text-white/70 hover:text-white transition-colors text-sm font-medium"
          >
            Explore
          </Link>
          <Link
            to="/dashboard"
            className="text-white/70 hover:text-white transition-colors text-sm font-medium"
          >
            Dashboard
          </Link>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-4">
          <div className="relative" ref={bellRef}>
            <button 
              onClick={() => setIsBellOpen(!isBellOpen)}
              className="relative p-2 text-white/60 hover:text-white transition-colors md:flex hidden"
            >
              <Bell size={20} />
              {recent.length > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-green-500 rounded-full"></span>}
            </button>
            
            {/* Bell Dropdown */}
            {isBellOpen && (
              <div className="absolute right-0 top-full mt-2 w-72 bg-[#111118] border border-white/10 rounded-lg shadow-xl overflow-hidden z-[500]">
                <div className="p-3 border-b border-white/10 bg-[#1a1a24]">
                  <h4 className="text-xs font-semibold text-white/70 uppercase">Recent Activity</h4>
                </div>
                <div className="max-h-60 overflow-y-auto">
                  {recent.length > 0 ? recent.map((item: any, i) => (
                    <button 
                      key={i} 
                      onClick={() => { setIsBellOpen(false); navigate('/app'); }}
                      className="w-full text-left p-3 border-b border-white/5 hover:bg-white/5 transition-colors"
                    >
                      <p className="text-sm font-medium text-white truncate">{item.location}</p>
                      <p className="text-xs text-white/50">{new Date(item.dateCreated).toLocaleDateString()}</p>
                    </button>
                  )) : (
                    <div className="p-4 text-center text-xs text-white/40">No recent activity</div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 text-white/60 hover:text-white"
          >
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden absolute top-16 left-0 right-0 bg-[#111118] border-b border-white/10 z-[500]">
          <div className="p-4 space-y-2">
            <Link
              to="/app"
              className="block px-4 py-2 text-white/70 hover:text-white transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              Explore
            </Link>
            <Link
              to="/dashboard"
              className="block px-4 py-2 text-white/70 hover:text-white transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              Dashboard
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};
