export interface LoopayConfig {
  algodUrl: string;
  algodToken: string;
  indexerUrl: string;
  indexerToken: string;
  kmdUrl?: string;
  kmdToken?: string;
}

export interface Provider {
  id: number;
  name: string;
  address: string;
  metadataUrl: string;
}

export interface BillLink {
  accountRef: string;
  overdrawBps: number;
}

export interface PaymentResult {
  txId: string;
  paymentAmount: number;
  savingsAmount: number;
  providerAddress: string;
}

export interface SwapResult {
  txId: string;
  amountIn: number;
  amountOut: number;
  asaIn: number;
  asaOut: number;
}

export interface ReceiptData {
  receiptId: number;
  txRef: string;
  ipfsHash: string;
}

export interface NFTMintResult {
  assetId: number;
  txId: string;
}

export interface SavingsBalance {
  assetId: number;
  balance: number;
}

export interface PoolReserve {
  assetId: number;
  reserve: number;
}