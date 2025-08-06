import React, { useState } from 'react';
import { Search, Shield, AlertTriangle, Info } from 'lucide-react';
import SearchForm from './components/SearchForm';
import SearchResults from './components/SearchResults';
import DisclaimerModal from './components/DisclaimerModal';

function App() {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showDisclaimer, setShowDisclaimer] = useState(true);

  const handleSearch = async (searchData) => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:3001/api/search/comprehensive`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ searchData }),
      });

      const data = await response.json();
      setResults(data);
    } catch (error) {
      console.error('Search error:', error);
      setResults({
        success: false,
        error: 'Failed to perform search. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {showDisclaimer && (
        <DisclaimerModal onAccept={() => setShowDisclaimer(false)} />
      )}
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="bg-purple-600 p-4 rounded-full mr-4">
              <Search className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white">
              Advanced Intelligence Platform
            </h1>
          </div>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Comprehensive OSINT platform with multi-field correlation and advanced matching algorithms. 
            Use responsibly and in compliance with applicable laws and regulations.
          </p>
        </div>

        {/* Warning Banner */}
        <div className="bg-amber-900/30 border border-amber-600 rounded-lg p-4 mb-8 max-w-4xl mx-auto">
          <div className="flex items-start">
            <AlertTriangle className="w-6 h-6 text-amber-400 mr-3 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="text-amber-400 font-semibold mb-2">Ethical Use Notice</h3>
              <p className="text-amber-200 text-sm">
                This tool is designed for legitimate research, security assessment, and educational purposes only. 
                Users are responsible for ensuring compliance with all applicable laws, regulations, and ethical guidelines.
              </p>
            </div>
          </div>
        </div>

        {/* Search Interface */}
        <div className="max-w-6xl mx-auto">
          <SearchForm onSearch={handleSearch} loading={loading} />
          
          {results && (
            <SearchResults results={results} />
          )}
        </div>

        {/* Enhanced Features */}
        <div className="mt-16 max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-white text-center mb-8">
            Advanced Intelligence Capabilities
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
              <div className="bg-blue-600 p-3 rounded-full w-fit mb-4">
                <Search className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-3">Multi-Field Correlation</h3>
              <p className="text-gray-300 text-sm">
                Cross-reference multiple data points for highly accurate identity matching and verification.
              </p>
            </div>
            
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
              <div className="bg-green-600 p-3 rounded-full w-fit mb-4">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-3">Smart Matching</h3>
              <p className="text-gray-300 text-sm">
                Advanced algorithms find connections even with partial information across platforms.
              </p>
            </div>
            
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
              <div className="bg-purple-600 p-3 rounded-full w-fit mb-4">
                <Info className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-3">Comprehensive Analysis</h3>
              <p className="text-gray-300 text-sm">
                Analyze professional networks, social media, and public records simultaneously.
              </p>
            </div>

            <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
              <div className="bg-orange-600 p-3 rounded-full w-fit mb-4">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-3">Risk Assessment</h3>
              <p className="text-gray-300 text-sm">
                Evaluate digital footprint patterns and potential security risks automatically.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-16 text-center text-gray-400">
          <p className="text-sm">
            © 2025 Advanced Intelligence Platform. For educational and legitimate research purposes only.
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;