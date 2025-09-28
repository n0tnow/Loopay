import { useWallet } from '@/contexts/WalletContext';
import { useState, useEffect } from 'react';
import { Building, ExternalLink, Plus, Settings } from 'lucide-react';

interface Provider {
  id: number;
  name: string;
  category: string;
  website: string;
  logoUrl?: string;
  description: string;
}

const DEMO_PROVIDERS: Provider[] = [
  {
    id: 0,
    name: 'Netflix',
    category: 'Entertainment',
    website: 'https://netflix.com',
    description: 'Streaming entertainment service with movies and TV shows'
  },
  {
    id: 1,
    name: 'Spotify',
    category: 'Entertainment',
    website: 'https://spotify.com',
    description: 'Music streaming service with millions of songs'
  },
  {
    id: 2,
    name: 'ElectricityCo',
    category: 'Utilities',
    website: 'https://electricityco.com',
    description: 'Local electricity utility provider'
  },
  {
    id: 3,
    name: 'WaterWorks',
    category: 'Utilities',
    website: 'https://waterworks.com',
    description: 'Municipal water and sewage services'
  },
  {
    id: 4,
    name: 'InternetISP',
    category: 'Telecommunications',
    website: 'https://internetz.com',
    description: 'High-speed internet service provider'
  }
];

export default function Providers() {
  const { connected, client } = useWallet();
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  useEffect(() => {
    loadProviders();
  }, [connected]);

  const loadProviders = async () => {
    setLoading(true);
    try {
      // In a real app, fetch from smart contract
      // For demo, use static data
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate loading
      setProviders(DEMO_PROVIDERS);
    } catch (error) {
      console.error('Failed to load providers:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['All', ...Array.from(new Set(providers.map(p => p.category)))];
  const filteredProviders = selectedCategory === 'All'
    ? providers
    : providers.filter(p => p.category === selectedCategory);

  if (!connected) {
    return (
      <div className="text-center py-16">
        <Building className="w-16 h-16 mx-auto text-gray-400 mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Providers</h1>
        <p className="text-gray-600">Connect your wallet to view bill providers.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Bill Providers</h1>
          <p className="text-gray-600 mt-2">
            Connect with service providers to automate your bill payments and savings.
          </p>
        </div>

        {/* Admin can add providers - placeholder for future */}
        <button className="btn btn-primary flex items-center gap-2" disabled>
          <Plus className="w-4 h-4" />
          Add Provider
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map(category => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedCategory === category
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Providers Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="card animate-pulse">
              <div className="w-12 h-12 bg-gray-200 rounded-lg mb-4"></div>
              <div className="h-6 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded mb-4"></div>
              <div className="h-10 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProviders.map(provider => (
            <div key={provider.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                    <Building className="w-6 h-6 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{provider.name}</h3>
                    <span className="text-sm text-gray-500">{provider.category}</span>
                  </div>
                </div>

                {provider.website && (
                  <a
                    href={provider.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>

              <p className="text-gray-600 text-sm mb-4">
                {provider.description}
              </p>

              <div className="flex gap-2">
                <button className="btn btn-primary flex-1 flex items-center justify-center gap-2">
                  <Settings className="w-4 h-4" />
                  Link Bill
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {filteredProviders.length === 0 && !loading && (
        <div className="text-center py-16">
          <Building className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No providers found</h3>
          <p className="text-gray-600">
            {selectedCategory === 'All'
              ? 'No providers are currently available.'
              : `No providers found in the ${selectedCategory} category.`
            }
          </p>
        </div>
      )}

      {/* Info Card */}
      <div className="bg-primary-50 border border-primary-200 rounded-lg p-6">
        <h3 className="font-semibold text-primary-900 mb-2">About Bill Providers</h3>
        <div className="text-primary-800 space-y-2 text-sm">
          <p>• <strong>Link Bills:</strong> Connect your accounts with providers to enable automatic payments</p>
          <p>• <strong>Set Savings:</strong> Configure what percentage of each payment goes to savings</p>
          <p>• <strong>Auto-Pay:</strong> Set up recurring payments with built-in savings allocation</p>
          <p>• <strong>NFT Receipts:</strong> Get immutable proof of every payment as an NFT</p>
        </div>
      </div>
    </div>
  );
}