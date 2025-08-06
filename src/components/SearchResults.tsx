import React, { useState } from 'react';
import { 
  CheckCircle, XCircle, AlertTriangle, ExternalLink, Clock, Shield, 
  TrendingUp, Users, Globe, Eye, ChevronDown, ChevronUp, Mail, Phone, MapPin, User
} from 'lucide-react';

interface SearchResultsProps {
  results: any;
}

const SearchResults: React.FC<SearchResultsProps> = ({ results }) => {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    summary: true,
    email: true,
    username: true,
    name: true,
    phone: true
  });

  if (!results) return null;

  if (!results.success) {
    return (
      <div className="bg-red-900/30 border border-red-600 rounded-lg p-6">
        <div className="flex items-center">
          <XCircle className="w-6 h-6 text-red-400 mr-3" />
          <div>
            <h3 className="text-red-400 font-semibold">Search Failed</h3>
            <p className="text-red-200">{results.error}</p>
          </div>
        </div>
      </div>
    );
  }

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  return (
    <div className="space-y-6">
      {/* Search Header */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white">Search Results</h2>
          <div className="flex items-center text-sm text-gray-400">
            <Clock className="w-4 h-4 mr-1" />
            {new Date(results.timestamp).toLocaleString()}
          </div>
        </div>
        
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-slate-700 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-white">{results.results.results.summary.totalFindings}</div>
            <div className="text-gray-400 text-sm">Platforms Found</div>
          </div>
          
          <div className="bg-slate-700 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-white">{results.results.results.summary.breachesFound}</div>
            <div className="text-gray-400 text-sm">Security Breaches</div>
          </div>
          
          <div className="bg-slate-700 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-white">{Object.keys(results.searchData).length}</div>
            <div className="text-gray-400 text-sm">Search Fields Used</div>
          </div>
        </div>
      </div>

      {/* Summary */}
      <CollapsibleSection
        title="Search Summary"
        icon={TrendingUp}
        expanded={expandedSections.summary}
        onToggle={() => toggleSection('summary')}
      >
        <div className="space-y-4">
          <div>
            <h4 className="text-white font-semibold mb-2">Search Criteria</h4>
            <div className="flex flex-wrap gap-2">
              {Object.entries(results.searchData).map(([key, value]) => (
                <span key={key} className="bg-blue-600 text-white px-3 py-1 rounded text-sm">
                  {key}: {value as string}
                </span>
              ))}
            </div>
          </div>
          
          {results.results.results.summary.platformsFound.length > 0 && (
            <div>
              <h4 className="text-white font-semibold mb-2">Platforms Found</h4>
              <div className="flex flex-wrap gap-2">
                {results.results.results.summary.platformsFound.map((platform: string, index: number) => (
                  <span key={index} className="bg-green-600 text-white px-3 py-1 rounded text-sm">
                    {platform}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </CollapsibleSection>

      {/* Email Results */}
      {results.results.results.email && (
        <CollapsibleSection
          title="Email Intelligence"
          icon={Mail}
          expanded={expandedSections.email}
          onToggle={() => toggleSection('email')}
        >
          <EmailResults data={results.results.results.email} />
        </CollapsibleSection>
      )}

      {/* Username Results */}
      {results.results.results.username && (
        <CollapsibleSection
          title="Username Search"
          icon={User}
          expanded={expandedSections.username}
          onToggle={() => toggleSection('username')}
        >
          <UsernameResults data={results.results.results.username} />
        </CollapsibleSection>
      )}

      {/* Name Results */}
      {results.results.results.name && (
        <CollapsibleSection
          title="Name Search"
          icon={Users}
          expanded={expandedSections.name}
          onToggle={() => toggleSection('name')}
        >
          <NameResults data={results.results.results.name} />
        </CollapsibleSection>
      )}

      {/* Phone Results */}
      {results.results.results.phone && (
        <CollapsibleSection
          title="Phone Intelligence"
          icon={Phone}
          expanded={expandedSections.phone}
          onToggle={() => toggleSection('phone')}
        >
          <PhoneResults data={results.results.results.phone} />
        </CollapsibleSection>
      )}
    </div>
  );
};

const CollapsibleSection: React.FC<{
  title: string;
  icon: any;
  children: React.ReactNode;
  expanded: boolean;
  onToggle: () => void;
}> = ({ title, icon: Icon, children, expanded, onToggle }) => (
  <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg border border-slate-700">
    <button
      onClick={onToggle}
      className="w-full p-6 flex items-center justify-between hover:bg-slate-700/30 transition-colors"
    >
      <div className="flex items-center">
        <Icon className="w-6 h-6 text-purple-400 mr-3" />
        <h3 className="text-lg font-semibold text-white">{title}</h3>
      </div>
      {expanded ? (
        <ChevronUp className="w-5 h-5 text-gray-400" />
      ) : (
        <ChevronDown className="w-5 h-5 text-gray-400" />
      )}
    </button>
    
    {expanded && (
      <div className="px-6 pb-6">
        {children}
      </div>
    )}
  </div>
);

const EmailResults: React.FC<{ data: any }> = ({ data }) => (
  <div className="space-y-4">
    <div className="bg-slate-700 rounded-lg p-4">
      <h4 className="text-white font-semibold mb-3">Email: {data.email}</h4>
      <p className="text-gray-300 text-sm mb-3">Domain: {data.domain}</p>
      
      {data.breaches.length > 0 && (
        <div className="bg-red-900/30 border border-red-600 rounded-lg p-3 mb-4">
          <div className="flex items-center mb-2">
            <AlertTriangle className="w-4 h-4 text-red-400 mr-2" />
            <span className="text-red-400 font-semibold">Security Breaches Found</span>
          </div>
          {data.breaches.map((breach: any, index: number) => (
            <div key={index} className="text-red-200 text-sm">
              <strong>{breach.name}</strong> ({breach.date})
              <p>{breach.description}</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {breach.dataTypes.map((type: string, i: number) => (
                  <span key={i} className="bg-red-600 text-white px-2 py-1 rounded text-xs">
                    {type}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      
      <div>
        <h5 className="text-white font-medium mb-2">Platform Results</h5>
        <div className="space-y-2">
          {data.platforms.map((platform: any, index: number) => (
            <div key={index} className="bg-slate-600 rounded p-3 flex items-center justify-between">
              <div>
                <span className="text-white font-medium">{platform.platform}</span>
                {platform.note && <p className="text-gray-400 text-xs">{platform.note}</p>}
              </div>
              <div className="flex items-center space-x-2">
                {platform.exists === true && <CheckCircle className="w-4 h-4 text-green-400" />}
                {platform.exists === false && <XCircle className="w-4 h-4 text-red-400" />}
                {platform.exists === null && <Eye className="w-4 h-4 text-yellow-400" />}
                <a href={platform.url} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300">
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const UsernameResults: React.FC<{ data: any }> = ({ data }) => (
  <div className="space-y-4">
    <div className="bg-slate-700 rounded-lg p-4">
      <h4 className="text-white font-semibold mb-3">Username: {data.username}</h4>
      
      <div className="grid gap-3">
        {data.platforms.map((platform: any, index: number) => (
          <div key={index} className="bg-slate-600 rounded p-3 flex items-center justify-between">
            <div>
              <span className="text-white font-medium">{platform.platform}</span>
              <div className="text-gray-400 text-xs">
                Status: {platform.status} | Confidence: {platform.confidence}
              </div>
              {platform.error && <p className="text-red-400 text-xs">{platform.error}</p>}
            </div>
            <div className="flex items-center space-x-2">
              {platform.exists && <CheckCircle className="w-4 h-4 text-green-400" />}
              {!platform.exists && <XCircle className="w-4 h-4 text-red-400" />}
              <a href={platform.url} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300">
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const NameResults: React.FC<{ data: any }> = ({ data }) => (
  <div className="space-y-4">
    <div className="bg-slate-700 rounded-lg p-4">
      <h4 className="text-white font-semibold mb-3">Name: {data.name}</h4>
      <p className="text-gray-300 text-sm mb-4">
        Generated {data.suggestions.length} search suggestions across multiple platforms
      </p>
      
      <div className="space-y-2">
        {data.suggestions.slice(0, 8).map((suggestion: any, index: number) => (
          <div key={index} className="bg-slate-600 rounded p-3 flex items-center justify-between">
            <div>
              <span className="text-white font-medium">{suggestion.platform}</span>
              <p className="text-gray-400 text-sm">Variation: {suggestion.variation}</p>
            </div>
            <a href={suggestion.url} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300">
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        ))}
        {data.suggestions.length > 8 && (
          <p className="text-gray-400 text-sm text-center">
            ... and {data.suggestions.length - 8} more suggestions
          </p>
        )}
      </div>
    </div>
  </div>
);

const PhoneResults: React.FC<{ data: any }> = ({ data }) => (
  <div className="space-y-4">
    <div className="bg-slate-700 rounded-lg p-4">
      <h4 className="text-white font-semibold mb-3">Phone: {data.phone}</h4>
      
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <h5 className="text-white font-medium mb-2">Analysis</h5>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Length:</span>
              <span className="text-white">{data.analysis.length} digits</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Valid:</span>
              <span className={data.analysis.isValid ? 'text-green-400' : 'text-red-400'}>
                {data.analysis.isValid ? 'Yes' : 'No'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Type:</span>
              <span className="text-white">{data.analysis.type}</span>
            </div>
          </div>
        </div>
        
        {data.location && (
          <div>
            <h5 className="text-white font-medium mb-2">Location</h5>
            <div className="space-y-1 text-sm">
              <div className="flex items-center">
                <MapPin className="w-3 h-3 text-gray-400 mr-1" />
                <span className="text-white">{data.location.city}, {data.location.state}</span>
              </div>
              <div className="text-gray-400">Region: {data.location.region}</div>
              {data.location.areaCode && (
                <div className="text-gray-400">Area Code: {data.location.areaCode}</div>
              )}
            </div>
          </div>
        )}
      </div>
      
      {data.carrier && (
        <div className="mt-4">
          <h5 className="text-white font-medium mb-2">Carrier Information</h5>
          <div className="bg-slate-600 rounded p-3">
            <div className="text-white">{data.carrier.name}</div>
            <div className="text-gray-400 text-sm">Type: {data.carrier.type}</div>
          </div>
        </div>
      )}
    </div>
  </div>
);

export default SearchResults;