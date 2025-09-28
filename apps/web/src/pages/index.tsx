import { useWallet } from '@/contexts/WalletContext';
import { useState, useEffect } from 'react';
import {
  CreditCard,
  PiggyBank,
  ArrowRightLeft,
  Receipt,
  Wallet,
  TrendingUp,
  Clock,
  AlertCircle,
  Building
} from 'lucide-react';
import Link from 'next/link';

interface DashboardStats {
  totalSavings: number;
  monthlyBills: number;
  recentPayments: number;
  swapVolume: number;
}

export default function Dashboard() {
  const { connected, address, client } = useWallet();
  const [stats, setStats] = useState<DashboardStats>({
    totalSavings: 0,
    monthlyBills: 0,
    recentPayments: 0,
    swapVolume: 0
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (connected && address) {
      loadDashboardData();
    }
  }, [connected, address]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // In a real app, fetch actual data from the smart contract
      // For demo, use mock data
      setStats({
        totalSavings: 1250.75,
        monthlyBills: 3,
        recentPayments: 12,
        swapVolume: 856.32
      });
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!connected) {
    return (
      <div className="text-center py-16">
        <div className="max-w-md mx-auto">
          <div className="w-24 h-24 mx-auto mb-6 bg-primary-100 rounded-full flex items-center justify-center">
            <Wallet className="w-12 h-12 text-primary-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Welcome to Loopay
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            Aggregate your bill payments, save automatically, and earn with multi-token swaps on Algorand LocalNet.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <div className="card text-left">
              <PiggyBank className="w-8 h-8 text-primary-600 mb-3" />
              <h3 className="font-semibold mb-2">Auto-Savings</h3>
              <p className="text-sm text-gray-600">
                Automatically save a percentage of every bill payment
              </p>
            </div>
            <div className="card text-left">
              <ArrowRightLeft className="w-8 h-8 text-primary-600 mb-3" />
              <h3 className="font-semibold mb-2">Token Swaps</h3>
              <p className="text-sm text-gray-600">
                Convert between different ASAs with built-in DEX
              </p>
            </div>
            <div className="card text-left">
              <Receipt className="w-8 h-8 text-primary-600 mb-3" />
              <h3 className="font-semibold mb-2">NFT Receipts</h3>
              <p className="text-sm text-gray-600">
                Get immutable receipt NFTs for all your payments
              </p>
            </div>
            <div className="card text-left">
              <TrendingUp className="w-8 h-8 text-primary-600 mb-3" />
              <h3 className="font-semibold mb-2">AI Insights</h3>
              <p className="text-sm text-gray-600">
                Get smart suggestions for savings and spending
              </p>
            </div>
          </div>

          <div className="bg-warning-50 border border-warning-200 rounded-lg p-4">
            <div className="flex items-start">
              <AlertCircle className="w-5 h-5 text-warning-600 mt-0.5 mr-3 flex-shrink-0" />
              <div className="text-left">
                <p className="font-medium text-warning-800">LocalNet Demo</p>
                <p className="text-sm text-warning-700 mt-1">
                  This is a demonstration running on Algorand LocalNet. Make sure you have AlgoKit LocalNet running before connecting.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">
          Welcome back! Here's an overview of your Loopay activity.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Savings</p>
              <p className="text-2xl font-bold text-gray-900">
                ${stats.totalSavings.toFixed(2)}
              </p>
            </div>
            <PiggyBank className="w-8 h-8 text-success-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Linked Bills</p>
              <p className="text-2xl font-bold text-gray-900">{stats.monthlyBills}</p>
            </div>
            <CreditCard className="w-8 h-8 text-primary-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Recent Payments</p>
              <p className="text-2xl font-bold text-gray-900">{stats.recentPayments}</p>
            </div>
            <Clock className="w-8 h-8 text-warning-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Swap Volume</p>
              <p className="text-2xl font-bold text-gray-900">
                ${stats.swapVolume.toFixed(2)}
              </p>
            </div>
            <ArrowRightLeft className="w-8 h-8 text-primary-600" />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link href="/providers" className="btn btn-primary text-center">
            <Building className="w-5 h-5 mx-auto mb-2" />
            View Providers
          </Link>
          <Link href="/pay" className="btn btn-primary text-center">
            <CreditCard className="w-5 h-5 mx-auto mb-2" />
            Pay Bill
          </Link>
          <Link href="/swap" className="btn btn-primary text-center">
            <ArrowRightLeft className="w-5 h-5 mx-auto mb-2" />
            Swap Tokens
          </Link>
          <Link href="/receipts" className="btn btn-primary text-center">
            <Receipt className="w-5 h-5 mx-auto mb-2" />
            View Receipts
          </Link>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Recent Activity</h2>
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
            <p className="text-gray-600 mt-2">Loading activity...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Mock recent activities */}
            <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-success-100 rounded-full flex items-center justify-center">
                  <CreditCard className="w-4 h-4 text-success-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Netflix Payment</p>
                  <p className="text-sm text-gray-600">Paid $15.99 • Saved $1.60</p>
                </div>
              </div>
              <span className="text-sm text-gray-500">2 hours ago</span>
            </div>

            <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                  <ArrowRightLeft className="w-4 h-4 text-primary-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Token Swap</p>
                  <p className="text-sm text-gray-600">100 USDT → 98.5 ALGO</p>
                </div>
              </div>
              <span className="text-sm text-gray-500">1 day ago</span>
            </div>

            <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-warning-100 rounded-full flex items-center justify-center">
                  <Receipt className="w-4 h-4 text-warning-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Receipt NFT Minted</p>
                  <p className="text-sm text-gray-600">Spotify payment receipt</p>
                </div>
              </div>
              <span className="text-sm text-gray-500">2 days ago</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}