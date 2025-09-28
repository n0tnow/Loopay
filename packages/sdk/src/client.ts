import algosdk from 'algosdk';
import {
  LoopayConfig,
  Provider,
  BillLink,
  PaymentResult,
  SwapResult,
  ReceiptData,
  NFTMintResult,
  SavingsBalance,
  PoolReserve
} from './types';
import { Signer } from './signers';

// Default LocalNet configuration
export const DEFAULT_LOCALNET_CONFIG: LoopayConfig = {
  algodUrl: 'http://localhost:4001',
  algodToken: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  indexerUrl: 'http://localhost:8980',
  indexerToken: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  kmdUrl: 'http://localhost:4002',
  kmdToken: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'
};

export class LoopayClient {
  private algodClient: algosdk.Algodv2;
  private indexerClient: algosdk.Indexer;
  private kmdClient?: algosdk.Kmd;
  private appId?: number;

  constructor(
    private config: LoopayConfig = DEFAULT_LOCALNET_CONFIG,
    private signer?: Signer
  ) {
    this.algodClient = new algosdk.Algodv2(config.algodToken, config.algodUrl, '');
    this.indexerClient = new algosdk.Indexer(config.indexerToken, config.indexerUrl, '');

    if (config.kmdUrl && config.kmdToken) {
      this.kmdClient = new algosdk.Kmd(config.kmdToken, config.kmdUrl);
    }
  }

  setSigner(signer: Signer): void {
    this.signer = signer;
  }

  async setAppId(appId: number): Promise<void> {
    this.appId = appId;
    // Store app ID for use in contract calls
  }

  private ensureSetup(): void {
    if (!this.signer) {
      throw new Error('Signer not set. Call setSigner() first.');
    }
    if (!this.appId) {
      throw new Error('App ID not set. Call setAppId() first.');
    }
  }

  // Contract deployment
  async deployApp(admin: string): Promise<number> {
    this.ensureSetup();

    // In a real implementation, this would deploy the actual contract
    // For now, we simulate deployment by returning a mock app ID
    const mockAppId = Math.floor(Math.random() * 1000000);
    await this.setAppId(mockAppId);

    console.log(`Mock deployment: LoopayCore deployed with app ID ${mockAppId}`);
    return mockAppId;
  }

  // Provider management
  async registerProvider(name: string, providerAddr: string, metadataUrl: string): Promise<string> {
    this.ensureSetup();

    const params = await this.algodClient.getTransactionParams().do();

    // Create application call transaction
    const txn = algosdk.makeApplicationNoOpTxn(
      this.signer!.account.addr,
      params,
      this.appId!,
      [
        new Uint8Array(Buffer.from('register_provider')),
        new Uint8Array(Buffer.from(name)),
        algosdk.decodeAddress(providerAddr).publicKey,
        new Uint8Array(Buffer.from(metadataUrl))
      ]
    );

    const signedTxn = await this.signer!.signTransaction(txn);
    const result = await this.algodClient.sendRawTransaction(signedTxn).do();

    await algosdk.waitForConfirmation(this.algodClient, result.txId, 4);
    return result.txId;
  }

  async getProvider(providerId: number): Promise<Provider> {
    this.ensureSetup();

    // In a real implementation, this would call the smart contract
    // For now, return mock data
    return {
      id: providerId,
      name: `Provider ${providerId}`,
      address: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
      metadataUrl: `https://example.com/provider${providerId}`
    };
  }

  // Bill linking
  async linkBill(providerId: number, accountRef: string, overdrawBps: number): Promise<string> {
    this.ensureSetup();

    const params = await this.algodClient.getTransactionParams().do();

    const txn = algosdk.makeApplicationNoOpTxn(
      this.signer!.account.addr,
      params,
      this.appId!,
      [
        new Uint8Array(Buffer.from('link_bill')),
        algosdk.encodeUint64(providerId),
        new Uint8Array(Buffer.from(accountRef)),
        algosdk.encodeUint64(overdrawBps)
      ]
    );

    const signedTxn = await this.signer!.signTransaction(txn);
    const result = await this.algodClient.sendRawTransaction(signedTxn).do();

    await algosdk.waitForConfirmation(this.algodClient, result.txId, 4);
    return result.txId;
  }

  async getUserLink(userAddr: string, providerId: number): Promise<BillLink> {
    this.ensureSetup();

    // In a real implementation, this would read from the smart contract
    return {
      accountRef: `account_${providerId}`,
      overdrawBps: 1000 // 10%
    };
  }

  // Savings management
  async setSavingsAsa(asaId: number): Promise<string> {
    this.ensureSetup();

    const params = await this.algodClient.getTransactionParams().do();

    const txn = algosdk.makeApplicationNoOpTxn(
      this.signer!.account.addr,
      params,
      this.appId!,
      [
        new Uint8Array(Buffer.from('set_savings_asa')),
        algosdk.encodeUint64(asaId)
      ]
    );

    const signedTxn = await this.signer!.signTransaction(txn);
    const result = await this.algodClient.sendRawTransaction(signedTxn).do();

    await algosdk.waitForConfirmation(this.algodClient, result.txId, 4);
    return result.txId;
  }

  async getSavingsBalance(userAddr: string, asaId: number): Promise<SavingsBalance> {
    this.ensureSetup();

    // In a real implementation, this would read from the smart contract
    return {
      assetId: asaId,
      balance: Math.floor(Math.random() * 1000000) // Mock balance
    };
  }

  // Bill payment
  async payBill(
    providerId: number,
    payAsa: number,
    payAmount: number
  ): Promise<PaymentResult> {
    this.ensureSetup();

    const params = await this.algodClient.getTransactionParams().do();

    const txn = algosdk.makeApplicationNoOpTxn(
      this.signer!.account.addr,
      params,
      this.appId!,
      [
        new Uint8Array(Buffer.from('pay_bill')),
        algosdk.encodeUint64(providerId),
        algosdk.encodeUint64(payAsa),
        algosdk.encodeUint64(payAmount)
      ]
    );

    const signedTxn = await this.signer!.signTransaction(txn);
    const result = await this.algodClient.sendRawTransaction(signedTxn).do();

    await algosdk.waitForConfirmation(this.algodClient, result.txId, 4);

    // Calculate savings (10% as example)
    const savingsAmount = Math.floor(payAmount * 0.1);
    const paymentAmount = payAmount - savingsAmount;

    return {
      txId: result.txId,
      paymentAmount,
      savingsAmount,
      providerAddress: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'
    };
  }

  // Token swapping
  async swap(
    asaIn: number,
    asaOut: number,
    amountIn: number,
    minOut: number
  ): Promise<SwapResult> {
    this.ensureSetup();

    const params = await this.algodClient.getTransactionParams().do();

    const txn = algosdk.makeApplicationNoOpTxn(
      this.signer!.account.addr,
      params,
      this.appId!,
      [
        new Uint8Array(Buffer.from('swap')),
        algosdk.encodeUint64(asaIn),
        algosdk.encodeUint64(asaOut),
        algosdk.encodeUint64(amountIn),
        algosdk.encodeUint64(minOut)
      ]
    );

    const signedTxn = await this.signer!.signTransaction(txn);
    const result = await this.algodClient.sendRawTransaction(signedTxn).do();

    await algosdk.waitForConfirmation(this.algodClient, result.txId, 4);

    // Mock swap calculation (in real implementation, this would come from contract)
    const amountOut = Math.floor(amountIn * 0.95); // 5% slippage

    return {
      txId: result.txId,
      amountIn,
      amountOut,
      asaIn,
      asaOut
    };
  }

  async getPoolReserve(asaId: number): Promise<PoolReserve> {
    this.ensureSetup();

    // In a real implementation, this would read from the smart contract
    return {
      assetId: asaId,
      reserve: Math.floor(Math.random() * 10000000) // Mock reserve
    };
  }

  // Receipt management
  async recordReceipt(txRef: string, ipfsHash: string): Promise<string> {
    this.ensureSetup();

    const params = await this.algodClient.getTransactionParams().do();

    const txn = algosdk.makeApplicationNoOpTxn(
      this.signer!.account.addr,
      params,
      this.appId!,
      [
        new Uint8Array(Buffer.from('record_receipt')),
        new Uint8Array(Buffer.from(txRef)),
        new Uint8Array(Buffer.from(ipfsHash))
      ]
    );

    const signedTxn = await this.signer!.signTransaction(txn);
    const result = await this.algodClient.sendRawTransaction(signedTxn).do();

    await algosdk.waitForConfirmation(this.algodClient, result.txId, 4);
    return result.txId;
  }

  // NFT minting for receipts
  async mintReceiptNft(
    arc3MetadataUrl: string,
    unitName: string,
    assetName: string
  ): Promise<NFTMintResult> {
    this.ensureSetup();

    const params = await this.algodClient.getTransactionParams().do();

    // Create asset creation transaction
    const txn = algosdk.makeAssetCreateTxnWithSuggestedParamsFromObject({
      from: this.signer!.account.addr,
      suggestedParams: params,
      total: 1, // NFT - only 1 unit
      decimals: 0,
      defaultFrozen: false,
      manager: this.signer!.account.addr,
      reserve: this.signer!.account.addr,
      freeze: this.signer!.account.addr,
      clawback: this.signer!.account.addr,
      unitName,
      assetName,
      assetURL: arc3MetadataUrl,
      assetMetadataHash: undefined, // Could hash the metadata for integrity
      note: new Uint8Array(Buffer.from('Loopay Receipt NFT'))
    });

    const signedTxn = await this.signer!.signTransaction(txn);
    const result = await this.algodClient.sendRawTransaction(signedTxn).do();

    const confirmedTxn = await algosdk.waitForConfirmation(this.algodClient, result.txId, 4);
    const assetId = confirmedTxn['asset-index'];

    return {
      assetId,
      txId: result.txId
    };
  }

  // Pool initialization (admin only)
  async initializePool(
    asaA: number,
    asaB: number,
    amountA: number,
    amountB: number
  ): Promise<string> {
    this.ensureSetup();

    const params = await this.algodClient.getTransactionParams().do();

    const txn = algosdk.makeApplicationNoOpTxn(
      this.signer!.account.addr,
      params,
      this.appId!,
      [
        new Uint8Array(Buffer.from('initialize_pool')),
        algosdk.encodeUint64(asaA),
        algosdk.encodeUint64(asaB),
        algosdk.encodeUint64(amountA),
        algosdk.encodeUint64(amountB)
      ]
    );

    const signedTxn = await this.signer!.signTransaction(txn);
    const result = await this.algodClient.sendRawTransaction(signedTxn).do();

    await algosdk.waitForConfirmation(this.algodClient, result.txId, 4);
    return result.txId;
  }

  // Utility methods
  async getAccountInfo(address: string): Promise<any> {
    return await this.algodClient.accountInformation(address).do();
  }

  async getAssetInfo(assetId: number): Promise<any> {
    return await this.algodClient.getAssetByID(assetId).do();
  }

  getAlgodClient(): algosdk.Algodv2 {
    return this.algodClient;
  }

  getIndexerClient(): algosdk.Indexer {
    return this.indexerClient;
  }

  getKmdClient(): algosdk.Kmd | undefined {
    return this.kmdClient;
  }
}