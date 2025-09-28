import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getLoopayClient, connectWithMnemonic, connectWithKmd, getCurrentAddress, isConnected, disconnect } from '@/lib/loopay';

interface WalletContextType {
  address: string | null;
  connected: boolean;
  connecting: boolean;
  connectWithMnemonic: (mnemonic: string) => Promise<void>;
  connectWithKmd: (accountIndex?: number) => Promise<void>;
  disconnect: () => void;
  client: any; // LoopayClient instance
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);

  const client = getLoopayClient();

  useEffect(() => {
    // Check if already connected on mount
    const currentAddress = getCurrentAddress();
    if (currentAddress) {
      setAddress(currentAddress);
      setConnected(true);
    }
  }, []);

  const handleConnectWithMnemonic = async (mnemonic: string) => {
    setConnecting(true);
    try {
      await connectWithMnemonic(mnemonic);
      const currentAddress = getCurrentAddress();
      setAddress(currentAddress);
      setConnected(true);
    } catch (error) {
      console.error('Failed to connect with mnemonic:', error);
      throw error;
    } finally {
      setConnecting(false);
    }
  };

  const handleConnectWithKmd = async (accountIndex: number = 0) => {
    setConnecting(true);
    try {
      await connectWithKmd(accountIndex);
      const currentAddress = getCurrentAddress();
      setAddress(currentAddress);
      setConnected(true);
    } catch (error) {
      console.error('Failed to connect with KMD:', error);
      throw error;
    } finally {
      setConnecting(false);
    }
  };

  const handleDisconnect = () => {
    disconnect();
    setAddress(null);
    setConnected(false);
  };

  const value: WalletContextType = {
    address,
    connected,
    connecting,
    connectWithMnemonic: handleConnectWithMnemonic,
    connectWithKmd: handleConnectWithKmd,
    disconnect: handleDisconnect,
    client,
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
}