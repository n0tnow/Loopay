interface ARC3Metadata {
  name: string;
  description?: string;
  image?: string;
  external_url?: string;
  attributes?: ARC3Attribute[];
  properties?: Record<string, any>;
}

interface ARC3Attribute {
  trait_type: string;
  value: string | number;
  display_type?: 'number' | 'date' | 'boost_number' | 'boost_percentage';
}

export function buildARC3Metadata(options: {
  name: string;
  description?: string;
  image?: string;
  external_url?: string;
  attributes?: ARC3Attribute[];
  properties?: Record<string, any>;
}): ARC3Metadata {
  return {
    name: options.name,
    description: options.description,
    image: options.image,
    external_url: options.external_url,
    attributes: options.attributes,
    properties: options.properties
  };
}

export function buildReceiptMetadata(details: {
  receiptId: number;
  provider: string;
  amount: number;
  asset: string;
  payer: string;
  payTxId: string;
  timestamp: string;
  savingsAmount?: number;
  ipfsImageUrl?: string;
}): ARC3Metadata {
  const {
    receiptId,
    provider,
    amount,
    asset,
    payer,
    payTxId,
    timestamp,
    savingsAmount = 0,
    ipfsImageUrl
  } = details;

  const attributes: ARC3Attribute[] = [
    {
      trait_type: 'Provider',
      value: provider
    },
    {
      trait_type: 'Amount',
      value: amount,
      display_type: 'number'
    },
    {
      trait_type: 'Asset',
      value: asset
    },
    {
      trait_type: 'Payment Date',
      value: timestamp,
      display_type: 'date'
    }
  ];

  if (savingsAmount > 0) {
    attributes.push({
      trait_type: 'Savings Amount',
      value: savingsAmount,
      display_type: 'number'
    });
  }

  const properties = {
    receipt_id: receiptId,
    provider: provider,
    amount: amount,
    asset: asset,
    payer_address: payer,
    payment_tx_id: payTxId,
    timestamp: timestamp,
    savings_amount: savingsAmount,
    net_payment: amount - savingsAmount,
    version: '1.0'
  };

  return buildARC3Metadata({
    name: `Loopay Receipt #${receiptId}`,
    description: `Payment receipt for ${provider} bill payment via Loopay. Amount: ${amount} ${asset}, Saved: ${savingsAmount} ${asset}`,
    image: ipfsImageUrl,
    external_url: 'https://loopay.app', // Placeholder
    attributes,
    properties
  });
}

export function buildProviderMetadata(details: {
  name: string;
  category: string;
  website?: string;
  logoUrl?: string;
  description?: string;
  supportedAssets?: string[];
}): ARC3Metadata {
  const {
    name,
    category,
    website,
    logoUrl,
    description,
    supportedAssets = []
  } = details;

  const attributes: ARC3Attribute[] = [
    {
      trait_type: 'Category',
      value: category
    },
    {
      trait_type: 'Supported Assets',
      value: supportedAssets.length
    }
  ];

  const properties = {
    provider_name: name,
    category: category,
    website: website,
    supported_assets: supportedAssets,
    version: '1.0'
  };

  return buildARC3Metadata({
    name: `${name} - Bill Provider`,
    description: description || `${name} bill payment provider in ${category} category`,
    image: logoUrl,
    external_url: website,
    attributes,
    properties
  });
}

// Example templates
export const EXAMPLE_RECEIPT = buildReceiptMetadata({
  receiptId: 1,
  provider: 'Netflix',
  amount: 15.99,
  asset: 'USD',
  payer: 'ABCD1234567890EFGHIJKLMNOPQRSTUVWXYZ',
  payTxId: 'TXN123456789',
  timestamp: '2024-01-15T10:30:00Z',
  savingsAmount: 1.60
});

export const EXAMPLE_PROVIDER = buildProviderMetadata({
  name: 'Netflix',
  category: 'Entertainment',
  website: 'https://netflix.com',
  description: 'Streaming entertainment service',
  supportedAssets: ['USD', 'ALGO', 'USDT']
});

// Validation function
export function validateARC3Metadata(metadata: ARC3Metadata): boolean {
  if (!metadata.name || typeof metadata.name !== 'string') {
    return false;
  }

  if (metadata.description && typeof metadata.description !== 'string') {
    return false;
  }

  if (metadata.image && typeof metadata.image !== 'string') {
    return false;
  }

  if (metadata.external_url && typeof metadata.external_url !== 'string') {
    return false;
  }

  if (metadata.attributes && !Array.isArray(metadata.attributes)) {
    return false;
  }

  if (metadata.properties && typeof metadata.properties !== 'object') {
    return false;
  }

  return true;
}

// JSON export function
export function metadataToJSON(metadata: ARC3Metadata): string {
  return JSON.stringify(metadata, null, 2);
}

// Test function
export function testARC3Templates(): void {
  console.log('Testing ARC-3 templates...');

  console.log('\n--- Example Receipt Metadata ---');
  console.log(metadataToJSON(EXAMPLE_RECEIPT));
  console.log('Valid:', validateARC3Metadata(EXAMPLE_RECEIPT));

  console.log('\n--- Example Provider Metadata ---');
  console.log(metadataToJSON(EXAMPLE_PROVIDER));
  console.log('Valid:', validateARC3Metadata(EXAMPLE_PROVIDER));

  // Test custom receipt
  const customReceipt = buildReceiptMetadata({
    receiptId: 42,
    provider: 'Spotify',
    amount: 9.99,
    asset: 'ALGO',
    payer: 'XYZT9876543210ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    payTxId: 'SPOTIFY_TXN_456',
    timestamp: new Date().toISOString(),
    savingsAmount: 2.00
  });

  console.log('\n--- Custom Receipt Metadata ---');
  console.log(metadataToJSON(customReceipt));
  console.log('Valid:', validateARC3Metadata(customReceipt));
}

// Run test if this file is executed directly
if (require.main === module) {
  testARC3Templates();
}