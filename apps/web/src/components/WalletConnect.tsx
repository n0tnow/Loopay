import { useState } from 'react';
import { useWallet } from '@/contexts/WalletContext';
import { Wallet, LogOut, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function WalletConnect() {
  const { address, connected, connecting, connectWithMnemonic, connectWithKmd, disconnect } = useWallet();
  const [showMnemonicInput, setShowMnemonicInput] = useState(false);
  const [mnemonic, setMnemonic] = useState('');

  const handleMnemonicConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mnemonic.trim()) {
      toast.error('Please enter a valid mnemonic');
      return;
    }

    try {
      await connectWithMnemonic(mnemonic);
      toast.success('Connected successfully!');
      setShowMnemonicInput(false);
      setMnemonic('');
    } catch (error) {
      toast.error('Failed to connect with mnemonic');
      console.error(error);
    }
  };

  const handleKmdConnect = async () => {
    try {
      await connectWithKmd(0);
      toast.success('Connected to KMD successfully!');
    } catch (error) {
      toast.error('Failed to connect to KMD. Make sure LocalNet is running.');
      console.error(error);
    }
  };

  const handleDisconnect = () => {
    disconnect();
    toast.success('Disconnected successfully');
  };

  if (connected && address) {
    return (
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 bg-success-50 text-success-700 px-3 py-2 rounded-lg">
          <Wallet className="w-4 h-4" />
          <span className="font-medium">
            {address.slice(0, 6)}...{address.slice(-4)}
          </span>
        </div>
        <button
          onClick={handleDisconnect}
          className="btn btn-secondary flex items-center gap-2"
        >
          <LogOut className="w-4 h-4" />
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <button
          onClick={handleKmdConnect}
          disabled={connecting}
          className="btn btn-primary flex items-center gap-2"
        >
          {connecting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Wallet className="w-4 h-4" />
          )}
          Connect with KMD
        </button>

        <button
          onClick={() => setShowMnemonicInput(!showMnemonicInput)}
          className="btn btn-secondary"
        >
          Import Mnemonic
        </button>
      </div>

      {showMnemonicInput && (
        <form onSubmit={handleMnemonicConnect} className="space-y-4 animate-slide-in">
          <div>
            <label className="label">
              Mnemonic Phrase (25 words)
            </label>
            <textarea
              value={mnemonic}
              onChange={(e) => setMnemonic(e.target.value)}
              placeholder="Enter your 25-word mnemonic phrase..."
              className="input h-24 resize-none"
              required
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={connecting}
              className="btn btn-primary"
            >
              {connecting ? 'Connecting...' : 'Connect'}
            </button>
            <button
              type="button"
              onClick={() => setShowMnemonicInput(false)}
              className="btn btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {!connected && (
        <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
          <p className="font-medium mb-1">Demo Connection Options:</p>
          <ul className="space-y-1 text-sm">
            <li>• <strong>KMD:</strong> Connect to LocalNet default wallet</li>
            <li>• <strong>Mnemonic:</strong> Import a 25-word recovery phrase</li>
          </ul>
        </div>
      )}
    </div>
  );
}