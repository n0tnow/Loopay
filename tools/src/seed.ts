import { LoopayClient, MnemonicSigner, KmdSigner, generateAccount } from '@loopay/sdk';
import algosdk from 'algosdk';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '../.env' });

interface SeedConfig {
  useKmd: boolean;
  fundingAccount?: algosdk.Account;
}

const PROVIDERS = [
  {
    name: 'Netflix',
    category: 'Entertainment',
    website: 'https://netflix.com'
  },
  {
    name: 'Spotify',
    category: 'Entertainment',
    website: 'https://spotify.com'
  },
  {
    name: 'ElectricityCo',
    category: 'Utilities',
    website: 'https://electricityco.com'
  },
  {
    name: 'WaterWorks',
    category: 'Utilities',
    website: 'https://waterworks.com'
  },
  {
    name: 'InternetISP',
    category: 'Telecommunications',
    website: 'https://internetz.com'
  }
];

const TEST_ASSETS = [
  { name: 'USDt', unitName: 'USDT', decimals: 6, total: 10000000000 }, // 10B USDT
  { name: 'EURt', unitName: 'EURT', decimals: 6, total: 10000000000 }, // 10B EURT
  { name: 'TestCoin', unitName: 'TEST', decimals: 2, total: 1000000000 }, // 10M TEST
];

class LoopaySeeder {
  private client: LoopayClient;
  private signer?: MnemonicSigner | KmdSigner;
  private appId?: number;
  private createdAssets: number[] = [];

  constructor() {
    this.client = new LoopayClient();
  }

  async initialize(config: SeedConfig = { useKmd: true }): Promise<void> {
    console.log('Initializing Loopay seeder...');

    if (config.useKmd) {
      try {
        this.signer = await KmdSigner.create(
          'http://localhost:4002',
          'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
          'unencrypted-default-wallet',
          '',
          0 // Use first account
        );
        console.log('Connected with KMD signer');
      } catch (error) {
        console.error('Failed to connect with KMD, falling back to generated account');
        const account = generateAccount();
        this.signer = new MnemonicSigner(algosdk.secretKeyToMnemonic(account.sk));
      }
    } else if (config.fundingAccount) {
      const mnemonic = algosdk.secretKeyToMnemonic(config.fundingAccount.sk);
      this.signer = new MnemonicSigner(mnemonic);
    } else {
      // Generate a new account for testing
      const account = generateAccount();
      this.signer = new MnemonicSigner(algosdk.secretKeyToMnemonic(account.sk));
      console.log('Generated new account:', account.addr);
      console.log('Note: This account needs to be funded manually on LocalNet');
    }

    this.client.setSigner(this.signer);

    // Check account balance
    const accountInfo = await this.client.getAccountInfo(this.signer.account.addr);
    console.log(`Account address: ${this.signer.account.addr}`);
    console.log(`Account balance: ${accountInfo.amount} microAlgos`);

    if (accountInfo.amount < 100000) { // Less than 0.1 ALGO
      console.warn('Account balance is low. Consider funding the account before seeding.');
    }
  }

  async deployContracts(): Promise<void> {
    console.log('\n--- Deploying Contracts ---');

    try {
      // Deploy the main LoopayCore contract
      this.appId = await this.client.deployApp(this.signer!.account.addr);
      console.log(`✅ LoopayCore deployed with App ID: ${this.appId}`);

      // Set the app ID for the client
      await this.client.setAppId(this.appId);

    } catch (error) {
      console.error('❌ Failed to deploy contracts:', error);
      throw error;
    }
  }

  async createTestAssets(): Promise<void> {
    console.log('\n--- Creating Test Assets ---');

    for (const asset of TEST_ASSETS) {
      try {
        const algodClient = this.client.getAlgodClient();
        const params = await algodClient.getTransactionParams().do();

        const txn = algosdk.makeAssetCreateTxnWithSuggestedParamsFromObject({
          from: this.signer!.account.addr,
          suggestedParams: params,
          total: asset.total,
          decimals: asset.decimals,
          defaultFrozen: false,
          manager: this.signer!.account.addr,
          reserve: this.signer!.account.addr,
          freeze: this.signer!.account.addr,
          clawback: this.signer!.account.addr,
          unitName: asset.unitName,
          assetName: asset.name,
          assetURL: 'https://loopay.app',
          note: new Uint8Array(Buffer.from(`Loopay test asset: ${asset.name}`))
        });

        const signedTxn = await this.signer!.signTransaction(txn);
        const result = await algodClient.sendRawTransaction(signedTxn).do();
        const confirmedTxn = await algosdk.waitForConfirmation(algodClient, result.txId, 4);

        const assetId = confirmedTxn['asset-index'];
        this.createdAssets.push(assetId);

        console.log(`✅ Created ${asset.name} (${asset.unitName}) with Asset ID: ${assetId}`);

      } catch (error) {
        console.error(`❌ Failed to create asset ${asset.name}:`, error);
      }
    }
  }

  async registerProviders(): Promise<void> {
    console.log('\n--- Registering Providers ---');

    for (let i = 0; i < PROVIDERS.length; i++) {
      const provider = PROVIDERS[i];
      try {
        // Create a dummy provider account
        const providerAccount = generateAccount();

        const txId = await this.client.registerProvider(
          provider.name,
          providerAccount.addr,
          `ipfs://QmProvider${i}MetadataHash`
        );

        console.log(`✅ Registered ${provider.name} (${provider.category}) - TxID: ${txId}`);

      } catch (error) {
        console.error(`❌ Failed to register provider ${provider.name}:`, error);
      }
    }
  }

  async initializePools(): Promise<void> {
    console.log('\n--- Initializing Swap Pools ---');

    if (this.createdAssets.length < 2) {
      console.log('⚠️  Not enough assets created to initialize pools');
      return;
    }

    // Initialize pools between ALGO (0) and test assets
    for (const assetId of this.createdAssets.slice(0, 2)) {
      try {
        const txId = await this.client.initializePool(
          0, // ALGO
          assetId,
          1000000, // 1 ALGO reserve
          1000000  // 1M asset units reserve
        );

        console.log(`✅ Initialized ALGO/${assetId} pool - TxID: ${txId}`);

      } catch (error) {
        console.error(`❌ Failed to initialize pool for asset ${assetId}:`, error);
      }
    }

    // Initialize a pool between two test assets if we have enough
    if (this.createdAssets.length >= 2) {
      try {
        const txId = await this.client.initializePool(
          this.createdAssets[0],
          this.createdAssets[1],
          1000000, // 1M units
          1000000  // 1M units
        );

        console.log(`✅ Initialized ${this.createdAssets[0]}/${this.createdAssets[1]} pool - TxID: ${txId}`);

      } catch (error) {
        console.error(`❌ Failed to initialize cross-asset pool:`, error);
      }
    }
  }

  async createSampleBillLinks(): Promise<void> {
    console.log('\n--- Creating Sample Bill Links ---');

    const sampleLinks = [
      { providerId: 0, accountRef: 'netflix_user_12345', overdrawBps: 1000 }, // 10%
      { providerId: 1, accountRef: 'spotify_premium_67890', overdrawBps: 1500 }, // 15%
      { providerId: 2, accountRef: 'electric_account_abc123', overdrawBps: 500 }, // 5%
    ];

    for (const link of sampleLinks) {
      try {
        const txId = await this.client.linkBill(
          link.providerId,
          link.accountRef,
          link.overdrawBps
        );

        console.log(`✅ Linked bill for provider ${link.providerId} (${link.overdrawBps/100}% savings) - TxID: ${txId}`);

      } catch (error) {
        console.error(`❌ Failed to link bill for provider ${link.providerId}:`, error);
      }
    }
  }

  async printSummary(): Promise<void> {
    console.log('\n--- Seeding Summary ---');
    console.log(`🏦 App ID: ${this.appId}`);
    console.log(`👤 Admin Address: ${this.signer!.account.addr}`);
    console.log(`🪙 Created Assets: ${this.createdAssets.length}`);

    if (this.createdAssets.length > 0) {
      console.log('📋 Asset IDs:');
      this.createdAssets.forEach((assetId, index) => {
        const asset = TEST_ASSETS[index];
        console.log(`   ${asset.name} (${asset.unitName}): ${assetId}`);
      });
    }

    console.log(`🏪 Registered Providers: ${PROVIDERS.length}`);
    console.log('\n✅ Seeding completed! You can now:');
    console.log('   1. Start the web app: pnpm web:dev');
    console.log('   2. Connect with the same account used for seeding');
    console.log('   3. Test bill payments, swaps, and savings features');

    // Create .env.local for the web app if it doesn't exist
    try {
      const fs = require('fs');
      const path = require('path');
      const envLocalPath = path.join(__dirname, '../../apps/web/.env.local');

      if (!fs.existsSync(envLocalPath)) {
        const envContent = `NEXT_PUBLIC_APP_ID=${this.appId}\n`;
        fs.writeFileSync(envLocalPath, envContent);
        console.log(`📝 Created .env.local for web app with App ID`);
      }
    } catch (error) {
      console.log('⚠️  Could not create .env.local file. Please set NEXT_PUBLIC_APP_ID manually.');
    }
  }
}

async function main(): Promise<void> {
  const seeder = new LoopaySeeder();

  try {
    await seeder.initialize({ useKmd: true });
    await seeder.deployContracts();
    await seeder.createTestAssets();
    await seeder.registerProviders();
    await seeder.initializePools();
    await seeder.createSampleBillLinks();
    await seeder.printSummary();

    console.log('\n🎉 Loopay LocalNet seeding completed successfully!');

  } catch (error) {
    console.error('\n💥 Seeding failed:', error);
    process.exit(1);
  }
}

// Run seeding if this file is executed directly
if (require.main === module) {
  main().catch(console.error);
}

export { LoopaySeeder, main as seedLocalNet };