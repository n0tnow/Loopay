import algosdk from 'algosdk';

export interface Signer {
  account: algosdk.Account;
  signTransaction(txn: algosdk.Transaction): Promise<Uint8Array>;
  signTransactionGroup(txns: algosdk.Transaction[]): Promise<Uint8Array[]>;
}

export class MnemonicSigner implements Signer {
  public account: algosdk.Account;

  constructor(mnemonic: string) {
    this.account = algosdk.mnemonicToSecretKey(mnemonic);
  }

  async signTransaction(txn: algosdk.Transaction): Promise<Uint8Array> {
    return txn.signTxn(this.account.sk);
  }

  async signTransactionGroup(txns: algosdk.Transaction[]): Promise<Uint8Array[]> {
    return txns.map(txn => txn.signTxn(this.account.sk));
  }
}

export class KmdSigner implements Signer {
  public account: algosdk.Account;
  private kmdClient: algosdk.Kmd;
  private walletHandle: string;
  private password: string;

  constructor(
    account: algosdk.Account,
    kmdClient: algosdk.Kmd,
    walletHandle: string,
    password: string = ''
  ) {
    this.account = account;
    this.kmdClient = kmdClient;
    this.walletHandle = walletHandle;
    this.password = password;
  }

  static async create(
    kmdUrl: string,
    kmdToken: string,
    walletName: string = 'unencrypted-default-wallet',
    password: string = '',
    accountIndex: number = 0
  ): Promise<KmdSigner> {
    const kmdClient = new algosdk.Kmd(kmdToken, kmdUrl);

    // Get wallet handle
    const wallets = await kmdClient.listWallets();
    const wallet = wallets.wallets.find((w: any) => w.name === walletName);
    if (!wallet) {
      throw new Error(`Wallet '${walletName}' not found`);
    }

    const walletHandle = (await kmdClient.initWalletHandle(wallet.id, password)).wallet_handle_token;

    // Get account
    const addresses = await kmdClient.listKeys(walletHandle);
    if (addresses.addresses.length <= accountIndex) {
      throw new Error(`Account at index ${accountIndex} not found`);
    }

    const address = addresses.addresses[accountIndex];
    const privateKey = await kmdClient.exportKey(walletHandle, password, address);
    const account = algosdk.mnemonicToSecretKey(algosdk.secretKeyToMnemonic(privateKey.private_key));

    return new KmdSigner(account, kmdClient, walletHandle, password);
  }

  async signTransaction(txn: algosdk.Transaction): Promise<Uint8Array> {
    const signedTxn = await this.kmdClient.signTransaction(
      this.walletHandle,
      this.password,
      txn
    );
    return signedTxn.signed_transaction;
  }

  async signTransactionGroup(txns: algosdk.Transaction[]): Promise<Uint8Array[]> {
    const signedTxns: Uint8Array[] = [];
    for (const txn of txns) {
      const signedTxn = await this.signTransaction(txn);
      signedTxns.push(signedTxn);
    }
    return signedTxns;
  }
}

export class LuteConnector implements Signer {
  public account: algosdk.Account;

  constructor(account: algosdk.Account) {
    this.account = account;
  }

  async signTransaction(txn: algosdk.Transaction): Promise<Uint8Array> {
    // This would integrate with Lute wallet in a real implementation
    // For now, return a placeholder that would be replaced by actual Lute signing
    throw new Error('Lute connector not implemented - would integrate with Lute wallet');
  }

  async signTransactionGroup(txns: algosdk.Transaction[]): Promise<Uint8Array[]> {
    // This would integrate with Lute wallet in a real implementation
    throw new Error('Lute connector not implemented - would integrate with Lute wallet');
  }

  static async connect(): Promise<LuteConnector> {
    // This would show Lute connection dialog
    throw new Error('Lute connector not implemented - would show connection dialog');
  }
}