import { useState, useEffect } from 'react'
import algosdk, { AtomicTransactionComposer } from 'algosdk'
import { algod, getSp } from './lib/algod'
import { getAccount, getTxnSigner } from './lib/wallet'
import { uploadToPinata, createARC3Metadata } from './lib/pinata'
import { contract } from './lib/contract'
import { providerKey, linkKey, balanceKey, poolKey } from './lib/utils'

// Global config constants
const APP_ID = 1292
const APP_ADDR = "W2DJMGZ6X6FTU26WLR4K32IXLM6IGYYCAS4OAVXW5EMNUBUUXIJQZ6EDEI"
const USDT_ASSET_ID = 1296

function App() {
  const [txIds, setTxIds] = useState<string[]>([])
  const [providerAddr, setProviderAddr] = useState<string>('')
  const [address, setAddress] = useState<string>('')
  const [connected, setConnected] = useState<boolean>(false)
  const [lastPayTxId, setLastPayTxId] = useState<string>('')

  useEffect(() => {
    const acc = getAccount();
    if (acc?.addr) {
      setAddress(acc.addr);
      setConnected(true);
    } else {
      setAddress("");
      setConnected(false);
    }
  }, []);

  const addTxId = (txId: string) => {
    setTxIds(prev => [...prev, txId])
  }

  const fundMBR = async () => {
    try {
      const sp = await getSp()
      const signer = getTxnSigner()
      
      const atc = new AtomicTransactionComposer()
      
      // Payment to app (0.1 ALGO)
      const paymentTxn = algosdk.makePaymentTxnWithSuggestedParamsFromObject({
        from: address,
        to: APP_ADDR,
        amount: 100000, // 0.1 ALGO
        suggestedParams: sp
      })
      
      atc.addTransaction({ txn: paymentTxn, signer })
      
      // Method call fund_app()
      atc.addMethodCall({
        appID: APP_ID,
        method: contract.getMethodByName('fund_app'),
        methodArgs: [],
        sender: address,
        suggestedParams: sp,
        signer
      })
      
      const result = await atc.execute(algod, 4)
      console.log("[ui] fundMBR OK txIds:", result.txIDs)
      addTxId(result.txIDs[0])
    } catch (error) {
      console.error('[ui] Fund MBR error:', error)
    }
  }

  const registerProvider = async () => {
    try {
      const randomAccount = algosdk.generateAccount()
      setProviderAddr(randomAccount.addr)
      
      const sp = await getSp()
      const signer = getTxnSigner()
      const providerId = 0 // First provider
      
      const atc = new AtomicTransactionComposer()
      
      // Method call register_provider with provider box
      atc.addMethodCall({
        appID: APP_ID,
        method: contract.getMethodByName('register_provider'),
        methodArgs: [
          'Netflix Streaming',
          randomAccount.addr,
          'https://api.netflix.com/billing'
        ],
        sender: address,
        suggestedParams: sp,
        signer,
        boxes: [{ appIndex: APP_ID, name: providerKey(providerId) }]
      })
      
      const result = await atc.execute(algod, 4)
      console.log("[ui] registerProvider OK txIds:", result.txIDs)
      addTxId(result.txIDs[0])
    } catch (error) {
      console.error('[ui] Register Provider error:', error)
    }
  }

  const linkBill = async () => {
    try {
      const sp = await getSp()
      const signer = getTxnSigner()
      const providerId = 0
      
      const atc = new AtomicTransactionComposer()
      
      // Method call link_bill with link box
      atc.addMethodCall({
        appID: APP_ID,
        method: contract.getMethodByName('link_bill'),
        methodArgs: [
          providerId,
          'user@example.com',
          1000 // overdraw_bps
        ],
        sender: address,
        suggestedParams: sp,
        signer,
        boxes: [{ appIndex: APP_ID, name: linkKey(address, providerId) }]
      })
      
      const result = await atc.execute(algod, 4)
      console.log("[ui] linkBill OK txIds:", result.txIDs)
      addTxId(result.txIDs[0])
    } catch (error) {
      console.error('[ui] Link Bill error:', error)
    }
  }

  const payBill = async () => {
    try {
      if (!providerAddr) {
        alert('Please register provider first')
        return
      }

      const sp = await getSp()
      const signer = getTxnSigner()
      const providerId = 0
      const payAsa = 0 // ALGO
      const payAmount = 2500000 // 2.5 ALGO
      const savingsBps = 1000 // 10%
      const savings = Math.floor(payAmount * savingsBps / 10000)
      const toProvider = payAmount - savings

      const atc = new AtomicTransactionComposer()
      
      // Payment 1: user → providerAddr
      const payment1Txn = algosdk.makePaymentTxnWithSuggestedParamsFromObject({
        from: address,
        to: providerAddr,
        amount: toProvider,
        suggestedParams: sp
      })
      atc.addTransaction({ txn: payment1Txn, signer })

      // Payment 2: user → APP_ADDR (savings)
      const payment2Txn = algosdk.makePaymentTxnWithSuggestedParamsFromObject({
        from: address,
        to: APP_ADDR,
        amount: savings,
        suggestedParams: sp
      })
      atc.addTransaction({ txn: payment2Txn, signer })

      // Method call pay_bill with all required boxes
      atc.addMethodCall({
        appID: APP_ID,
        method: contract.getMethodByName('pay_bill'),
        methodArgs: [providerId, payAsa, payAmount],
        sender: address,
        suggestedParams: sp,
        signer,
        appAccounts: [providerAddr],
        boxes: [
          { appIndex: APP_ID, name: providerKey(providerId) },
          { appIndex: APP_ID, name: linkKey(address, providerId) },
          { appIndex: APP_ID, name: balanceKey(address, payAsa) }
        ]
      })
      
      const result = await atc.execute(algod, 4)
      console.log("[ui] payBill OK txIds:", result.txIDs)
      addTxId(result.txIDs[0])
      setLastPayTxId(result.txIDs[0]) // Store the last pay transaction ID
    } catch (error) {
      console.error('[ui] Pay Bill error:', error)
    }
  }

  const initializePool = async () => {
    try {
      const sp = await getSp()
      const signer = getTxnSigner()
      
      const asaA = 0 // ALGO
      const asaB = USDT_ASSET_ID // USDT
      const reserveA = 3000000 // 3 ALGO
      const reserveB = 4000000 // 4 USDT

      const atc = new AtomicTransactionComposer()
      
      // Payment ALGO to app
      const paymentTxn = algosdk.makePaymentTxnWithSuggestedParamsFromObject({
        from: address,
        to: APP_ADDR,
        amount: reserveA,
        suggestedParams: sp
      })
      atc.addTransaction({ txn: paymentTxn, signer })

      // Asset transfer USDT to app
      const assetTransferTxn = algosdk.makeAssetTransferTxnWithSuggestedParamsFromObject({
        from: address,
        to: APP_ADDR,
        amount: reserveB,
        assetIndex: asaB,
        suggestedParams: sp
      })
      atc.addTransaction({ txn: assetTransferTxn, signer })

      // Method call initialize_pool
      atc.addMethodCall({
        appID: APP_ID,
        method: contract.getMethodByName('initialize_pool'),
        methodArgs: [asaA, asaB, reserveA, reserveB],
        sender: address,
        suggestedParams: sp,
        signer,
        appForeignAssets: [asaB],
        boxes: [{ appIndex: APP_ID, name: poolKey(asaA, asaB) }]
      })
      
      const result = await atc.execute(algod, 4)
      console.log("[ui] initializePool OK txIds:", result.txIDs)
      addTxId(result.txIDs[0])
    } catch (error) {
      console.error('[ui] Initialize Pool error:', error)
    }
  }

  const swap = async () => {
    try {
      const sp = await getSp()
      const signer = getTxnSigner()
      
      const asaIn = 0 // ALGO
      const asaOut = USDT_ASSET_ID // USDT
      const amountIn = 5000000 // 5 ALGO
      const minOut = 4500000 // 4.5 USDT

      const atc = new AtomicTransactionComposer()
      
      // Payment ALGO to app
      const paymentTxn = algosdk.makePaymentTxnWithSuggestedParamsFromObject({
        from: address,
        to: APP_ADDR,
        amount: amountIn,
        suggestedParams: sp
      })
      atc.addTransaction({ txn: paymentTxn, signer })

      // Method call swap
      atc.addMethodCall({
        appID: APP_ID,
        method: contract.getMethodByName('swap'),
        methodArgs: [asaIn, asaOut, amountIn, minOut],
        sender: address,
        suggestedParams: sp,
        signer,
        appForeignAssets: [asaOut],
        boxes: [{ appIndex: APP_ID, name: poolKey(asaIn, asaOut) }]
      })
      
      const result = await atc.execute(algod, 4)
      console.log("[ui] swap OK txIds:", result.txIDs)
      addTxId(result.txIDs[0])
    } catch (error) {
      console.error('[ui] Swap error:', error)
    }
  }

  const recordReceipt = async () => {
    try {
      if (!lastPayTxId) {
        alert('Please make a payment first to generate a receipt')
        return
      }

      // Create ARC-3 metadata
      const metadata = createARC3Metadata(lastPayTxId)
      
      // Upload to Pinata (stub)
      const cid = await uploadToPinata(metadata)
      const ipfsHash = `ipfs://${cid}#arc3`

      const sp = await getSp()
      const signer = getTxnSigner()
      
      const atc = new AtomicTransactionComposer()
      
      // Note: record_receipt method not in contract definition, using direct app call
      const appCallTxn = algosdk.makeApplicationCallTxnFromObject({
        from: address,
        appIndex: APP_ID,
        onComplete: algosdk.OnApplicationComplete.NoOpOC,
        appArgs: [
          new TextEncoder().encode(lastPayTxId), // tx_ref
          new TextEncoder().encode(ipfsHash) // ipfs_hash
        ],
        suggestedParams: sp
      })
      
      atc.addTransaction({ txn: appCallTxn, signer })
      
      const result = await atc.execute(algod, 4)
      console.log("[ui] recordReceipt OK txIds:", result.txIDs)
      addTxId(result.txIDs[0])
      
      console.log('Receipt recorded with ID:', result.txIDs[0])
      console.log('IPFS Hash:', ipfsHash)
    } catch (error) {
      console.error('[ui] Record Receipt error:', error)
    }
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>Loopay Web Demo</h1>
      <p><strong>Connected Address:</strong> {address}</p>
      <p><strong>App ID:</strong> {APP_ID}</p>
      <p><strong>Wallet:</strong> {connected ? 'Using dev account (LocalNet)' : 'No dev account'}</p>
      {lastPayTxId && <p><strong>Last Pay TX:</strong> {lastPayTxId}</p>}
      
      <div style={{ marginTop: '20px' }}>
        <button onClick={fundMBR} style={{ margin: '5px', padding: '10px' }}>
          Fund MBR
        </button>
        <button onClick={registerProvider} style={{ margin: '5px', padding: '10px' }}>
          Register Provider
        </button>
        <button onClick={linkBill} style={{ margin: '5px', padding: '10px' }}>
          Link Bill
        </button>
        <button onClick={payBill} style={{ margin: '5px', padding: '10px' }}>
          Pay Bill
        </button>
        <button onClick={initializePool} style={{ margin: '5px', padding: '10px' }}>
          Initialize Pool
        </button>
        <button onClick={swap} style={{ margin: '5px', padding: '10px' }}>
          Swap (ALGO → USDT)
        </button>
        <button onClick={recordReceipt} style={{ margin: '5px', padding: '10px' }}>
          Record Receipt
        </button>
      </div>

      {txIds.length > 0 && (
        <div style={{ marginTop: '20px' }}>
          <h3>Transaction IDs:</h3>
          <pre style={{ background: '#f5f5f5', padding: '10px', overflow: 'auto' }}>
            {txIds.join('\n')}
          </pre>
        </div>
      )}
    </div>
  )
}

export default App
