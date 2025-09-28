# Loopay SDK

TypeScript SDK for interacting with Loopay smart contracts on Algorand LocalNet.

## Installation

```bash
npm install @loopay/sdk
# or
pnpm add @loopay/sdk
```

## Quick Start

```typescript
import { LoopayClient, KmdSigner } from '@loopay/sdk';

// Initialize client
const client = new LoopayClient();

// Connect with KMD (LocalNet)
const signer = await KmdSigner.create(
  'http://localhost:4002',
  'kmd_token',
  'unencrypted-default-wallet'
);
client.setSigner(signer);

// Set app ID
await client.setAppId(YOUR_APP_ID);

// Make a payment
const result = await client.payBill(0, 0, 1000000); // provider 0, ALGO, 1 ALGO
console.log('Payment completed:', result.txId);
```

## Architecture

### Core Components

- **LoopayClient**: Main interface for all contract interactions
- **Signers**: Wallet connection and transaction signing
- **Types**: TypeScript definitions for all data structures

### Signers

#### KmdSigner

Connect to AlgoKit LocalNet KMD:

```typescript
const signer = await KmdSigner.create(
  'http://localhost:4002',
  'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  'unencrypted-default-wallet',
  '', // password
  0   // account index
);
```

#### MnemonicSigner

Import account from mnemonic:

```typescript
const signer = new MnemonicSigner(
  'abandon abandon abandon ... art' // 25-word mnemonic
);
```

#### LuteConnector (Placeholder)

Future wallet connector:

```typescript
// Will integrate with Lute wallet when available
const connector = await LuteConnector.connect();
```

## API Reference

### LoopayClient

#### Configuration

```typescript
interface LoopayConfig {
  algodUrl: string;
  algodToken: string;
  indexerUrl: string;
  indexerToken: string;
  kmdUrl?: string;
  kmdToken?: string;
}

const client = new LoopayClient(config, signer);
```

#### Contract Deployment

```typescript
// Deploy new contract instance
const appId = await client.deployApp(adminAddress);
```

#### Provider Management

```typescript
// Register provider (admin only)
const txId = await client.registerProvider(
  'Netflix',
  providerAddress,
  'ipfs://QmProviderMetadata'
);

// Get provider info
const provider = await client.getProvider(providerId);
```

#### Bill Management

```typescript
// Link bill with auto-savings
const txId = await client.linkBill(
  providerId,
  'netflix_account_123',
  1000 // 10% savings rate
);

// Get user's bill link
const link = await client.getUserLink(userAddress, providerId);

// Set preferred savings asset
await client.setSavingsAsa(assetId);
```

#### Payments

```typescript
// Pay bill with auto-savings
const result = await client.payBill(
  providerId,
  paymentAssetId,
  paymentAmount
);

console.log('Payment amount:', result.paymentAmount);
console.log('Savings amount:', result.savingsAmount);
console.log('Transaction ID:', result.txId);
```

#### Token Swapping

```typescript
// Swap tokens
const result = await client.swap(
  assetIdIn,
  assetIdOut,
  amountIn,
  minAmountOut
);

// Get pool reserves
const reserve = await client.getPoolReserve(assetId);

// Initialize pool (admin only)
await client.initializePool(asaA, asaB, amountA, amountB);
```

#### Receipt Management

```typescript
// Record receipt metadata
await client.recordReceipt(transactionId, ipfsHash);

// Mint receipt NFT
const nft = await client.mintReceiptNft(
  'ipfs://QmReceiptMetadata',
  'RCP001',
  'Loopay Receipt #1'
);
```

#### Savings

```typescript
// Get savings balance
const balance = await client.getSavingsBalance(userAddress, assetId);
```

## Types

### Core Types

```typescript
interface Provider {
  id: number;
  name: string;
  address: string;
  metadataUrl: string;
}

interface BillLink {
  accountRef: string;
  overdrawBps: number; // Basis points (100 = 1%)
}

interface PaymentResult {
  txId: string;
  paymentAmount: number;
  savingsAmount: number;
  providerAddress: string;
}

interface SwapResult {
  txId: string;
  amountIn: number;
  amountOut: number;
  asaIn: number;
  asaOut: number;
}

interface NFTMintResult {
  assetId: number;
  txId: string;
}
```

## Error Handling

```typescript
try {
  await client.payBill(providerId, assetId, amount);
} catch (error) {
  if (error.message.includes('insufficient balance')) {
    console.log('Not enough funds for payment');
  } else if (error.message.includes('invalid provider')) {
    console.log('Provider not found');
  } else {
    console.log('Payment failed:', error.message);
  }
}
```

## Configuration Examples

### LocalNet (Default)

```typescript
import { DEFAULT_LOCALNET_CONFIG } from '@loopay/sdk';

const client = new LoopayClient(DEFAULT_LOCALNET_CONFIG);
```

### Custom Configuration

```typescript
const customConfig = {
  algodUrl: 'https://testnet-api.algonode.cloud',
  algodToken: '',
  indexerUrl: 'https://testnet-idx.algonode.cloud',
  indexerToken: '',
};

const client = new LoopayClient(customConfig);
```

## Best Practices

### Connection Management

```typescript
// Check connection before operations
if (!client.isConnected()) {
  throw new Error('Wallet not connected');
}

// Verify sufficient balance
const account = await client.getAccountInfo(userAddress);
if (account.amount < paymentAmount) {
  throw new Error('Insufficient balance');
}
```

### Transaction Confirmation

```typescript
const result = await client.payBill(providerId, assetId, amount);

// Wait for confirmation
await client.waitForConfirmation(result.txId);

console.log('Payment confirmed!');
```

### Batch Operations

```typescript
// Process multiple payments efficiently
const payments = [
  { provider: 0, amount: 1000000 },
  { provider: 1, amount: 500000 },
];

const results = await Promise.all(
  payments.map(p => client.payBill(p.provider, 0, p.amount))
);
```

## Testing

```typescript
import { LoopayClient, MnemonicSigner } from '@loopay/sdk';

describe('Loopay SDK', () => {
  let client: LoopayClient;
  let signer: MnemonicSigner;

  beforeEach(async () => {
    client = new LoopayClient();
    signer = new MnemonicSigner('test mnemonic...');
    client.setSigner(signer);
    await client.setAppId(12345);
  });

  it('should make payments', async () => {
    const result = await client.payBill(0, 0, 1000000);
    expect(result.txId).toBeTruthy();
    expect(result.savingsAmount).toBeGreaterThan(0);
  });
});
```

## Migration Guide

### From v1.0 to v2.0

```typescript
// v1.0
const client = new LoopayClient();
await client.connect(mnemonic);
await client.setApp(appId);

// v2.0
const client = new LoopayClient();
const signer = new MnemonicSigner(mnemonic);
client.setSigner(signer);
await client.setAppId(appId);
```

## Troubleshooting

### Common Issues

**Connection Failed**
```typescript
// Check LocalNet is running
try {
  const status = await client.getAlgodClient().status().do();
  console.log('Node status:', status);
} catch (error) {
  console.log('LocalNet not running');
}
```

**Transaction Failed**
```typescript
// Check account balance and app state
const account = await client.getAccountInfo(address);
const appInfo = await client.getAlgodClient().getApplicationByID(appId).do();
```

**Invalid App ID**
```typescript
// Verify app exists
try {
  const app = await client.getAlgodClient().getApplicationByID(appId).do();
  console.log('App found:', app);
} catch (error) {
  console.log('App not found, check deployment');
}
```

## Contributing

1. Make changes to `src/` files
2. Run tests: `npm test`
3. Build: `npm run build`
4. Verify types: `npm run type-check`