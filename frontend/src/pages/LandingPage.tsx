import React from 'react';
import { Link } from 'react-router-dom';
import { Satellite, TrendingUp, Zap, Database, BarChart3, Globe } from 'lucide-react';
import { Button } from '../components/UI/Button';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white overflow-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 w-full h-16 border-b border-white/10 backdrop-blur-xl z-40 bg-[#0a0a0f]/80">
        <div className="max-w-6xl mx-auto h-full px-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <Satellite size={24} className="text-green-400" />
            <span className="font-bold">TerraVision</span>
          </Link>
          <div className="flex gap-4">
            <Link to="/app">
              <Button variant="primary">Launch App</Button>
            </Link>
          </div>
        </div>
      </nav>

      <div className="pt-16">
        {/* Hero Section */}
        <section className="satellite-grid min-h-screen flex items-center justify-center px-4">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <div className="space-y-4">
              <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-green-400 via-blue-400 to-green-400 bg-clip-text text-transparent">
                See How Earth Changes Over Time
              </h1>
              <p className="text-xl text-white/70 max-w-2xl mx-auto">
                Compare historical satellite imagery and analyze land use changes with AI-powered precision. Access 40 years of satellite data for any location on Earth.
              </p>
            </div>

            <div className="flex gap-4 justify-center flex-wrap">
              <Link to="/app">
                <Button variant="primary" size="lg">
                  Start Exploring →
                </Button>
              </Link>
              <Button variant="ghost" size="lg">
                View Demo
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-8">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-400">10K+</div>
                <p className="text-white/60 text-sm">Locations</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-green-400">40</div>
                <p className="text-white/60 text-sm">Years of Data</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-green-400">AI</div>
                <p className="text-white/60 text-sm">Powered</p>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 px-4 bg-white/[0.01]">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold text-center mb-16">Powerful Features</h2>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: Satellite,
                  title: 'Historical Imagery',
                  desc: 'Access 40 years of satellite data from Google Earth Engine',
                },
                {
                  icon: Zap,
                  title: 'AI Change Detection',
                  desc: 'Automatic urban, vegetation, and water analysis',
                },
                {
                  icon: BarChart3,
                  title: 'Visual Analytics',
                  desc: 'Charts, heatmaps, and detailed statistics',
                },
                {
                  icon: Database,
                  title: 'Save Reports',
                  desc: 'Download PDF reports of your comparisons',
                },
                {
                  icon: TrendingUp,
                  title: 'Multiple Modes',
                  desc: 'Side-by-side, swipe, and timeline comparison',
                },
                {
                  icon: Globe,
                  title: 'Global Coverage',
                  desc: 'Compare any location on Earth',
                },
              ].map((feature, i) => (
                <div
                  key={i}
                  className="p-6 rounded-lg bg-white/5 border border-white/10 hover:border-white/20 transition-all"
                >
                  <feature.icon className="w-8 h-8 text-green-400 mb-3" />
                  <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                  <p className="text-white/60 text-sm">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it Works */}
        <section className="py-20 px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold text-center mb-16">How It Works</h2>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { num: '1', title: 'Search Location', desc: 'Enter any location on Earth' },
                { num: '2', title: 'Select Years', desc: 'Choose two years to compare' },
                { num: '3', title: 'Get Analysis', desc: 'AI-powered change detection' },
              ].map((step, i) => (
                <div key={i} className="text-center">
                  <div className="w-16 h-16 rounded-full bg-green-500/20 border-2 border-green-500/50 flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl font-bold text-green-400">{step.num}</span>
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{step.title}</h3>
                  <p className="text-white/60">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 px-4">
          <div className="max-w-2xl mx-auto text-center space-y-6">
            <h2 className="text-3xl font-bold">Ready to explore Earth's history?</h2>
            <p className="text-white/70">
              Launch the application to start analyzing land use changes worldwide.
            </p>
            <Link to="/app">
              <Button variant="primary" size="lg">
                Launch Application
              </Button>
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-white/10 py-12 px-4">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-2">
              <Satellite size={20} className="text-green-400" />
              <span className="font-bold">TerraVision</span>
            </div>
            <div className="flex gap-8 text-sm text-white/60">
              <a href="#" className="hover:text-white transition-colors">
                About
              </a>
              <a href="#" className="hover:text-white transition-colors">
                API Docs
              </a>
              <a href="#" className="hover:text-white transition-colors">
                GitHub
              </a>
              <a href="#" className="hover:text-white transition-colors">
                Twitter
              </a>
            </div>
            <p className="text-sm text-white/60">© 2026 TerraVision. All rights reserved.</p>
          </div>
        </footer>
      </div>
    </div>
  );
};
