# Loopay Smart Contracts

This directory contains the Algorand smart contracts for the Loopay bill payment aggregation system.

## Contracts

### LoopayCore (`loopay_core.py`)

The main stateful smart contract that handles:

- **Provider Management**: Registration and metadata storage for bill providers
- **User Bill Linking**: Associate user accounts with providers and set savings rates
- **Payment Processing**: Handle bill payments with automatic savings allocation
- **Token Swapping**: Simple constant-product AMM for multi-token conversions
- **Receipt Tracking**: On-chain anchoring of NFT receipt metadata

#### Key Methods

- `app_create(admin)`: Initialize contract with admin
- `register_provider(name, addr, metadata_url)`: Register new provider (admin only)
- `link_bill(provider_id, account_ref, overdraw_bps)`: Link user bill with savings rate
- `pay_bill(provider_id, pay_asa, pay_amount)`: Process payment with auto-savings
- `swap(asa_in, asa_out, amount_in, min_out)`: Exchange tokens via AMM
- `record_receipt(tx_ref, ipfs_hash)`: Anchor receipt metadata on-chain

#### State Management

**Global State:**
- `admin`: Contract administrator address
- `provider_count`: Number of registered providers
- `receipt_count`: Number of recorded receipts
- `asa_pool_count`: Number of initialized swap pools

**Box Storage:**
- Provider data: `provider_{id}` → name, address, metadata URL
- Bill links: `link_{user}_{provider_id}` → account reference, overdraw rate
- Savings balances: `balance_{user}_{asa_id}` → accumulated savings
- Pool reserves: `reserve_{asa_id}` → current pool liquidity
- Receipts: `receipt_{user}_{receipt_id}` → transaction reference, IPFS hash

### ARC-3 Helpers (`arc3.py`)

Utility functions for creating ARC-3 compliant NFT metadata:

- `create_arc3_metadata()`: Build basic ARC-3 metadata structure
- `create_receipt_metadata()`: Generate payment receipt metadata
- `validate_arc3_metadata()`: Verify metadata compliance
- `metadata_to_json()`: Serialize metadata for IPFS storage

## Deployment

### Prerequisites

```bash
pip install algopy algokit-utils
```

### Compile Contracts

```bash
algokit compile
```

### Deploy to LocalNet

```bash
python smart_contracts/deploy.py
```

### Using AlgoKit

```bash
algokit deploy localnet
```

## Testing

Run the contract test suite:

```bash
cd ../tests
pytest test_loopay_core.py -v
pytest test_arc3.py -v
```

## Contract Specifications

### Access Control

- **Admin Operations**: Provider registration, pool initialization
- **User Operations**: Bill linking, payments, swaps, receipt recording
- **View Operations**: Public read access to all data

### Economic Parameters

- **Overdraw Rate**: 0-10000 basis points (0-100%)
- **Swap Fee**: 0.3% (30 basis points)
- **Minimum Reserves**: 1 unit per asset in pools

### Security Features

- Input validation on all parameters
- Overflow protection on arithmetic operations
- Access control for administrative functions
- State consistency checks

### Gas Optimization

- Box storage for variable-length data
- Minimal global state usage
- Efficient inner transaction patterns
- Batch operations where possible

## Integration Guide

### SDK Integration

```typescript
import { LoopayClient } from '@loopay/sdk';

const client = new LoopayClient();
await client.setAppId(YOUR_APP_ID);

// Register provider (admin only)
await client.registerProvider('Netflix', providerAddress, metadataUrl);

// Link bill with 10% savings
await client.linkBill(providerId, 'account123', 1000);

// Pay bill
await client.payBill(providerId, assetId, amount);
```

### Direct Contract Calls

```python
from algosdk import transaction, account
from algosdk.v2client import algod

# Application call for bill payment
txn = transaction.ApplicationNoOpTxn(
    sender=user_address,
    sp=suggested_params,
    index=app_id,
    app_args=[
        "pay_bill",
        provider_id.to_bytes(8, 'big'),
        asset_id.to_bytes(8, 'big'),
        amount.to_bytes(8, 'big')
    ]
)
```

## Error Handling

Common error conditions and their handling:

- **Invalid Provider ID**: Assertion failure with clear message
- **Overdraw Rate > 100%**: Rejected during bill linking
- **Insufficient Balance**: Payment transaction fails
- **Pool Not Initialized**: Swap operations rejected
- **Unauthorized Access**: Admin-only operations blocked

## Upgrade Path

For future contract upgrades:

1. Deploy new contract version
2. Migrate critical state data
3. Update SDK with new app ID
4. Deprecate old contract gracefully

## Gas Costs

Estimated operation costs on LocalNet:

- Provider registration: ~1,000 µALGO
- Bill linking: ~1,000 µALGO
- Payment processing: ~2,000 µALGO (includes inner transactions)
- Token swap: ~2,500 µALGO
- Receipt recording: ~1,000 µALGO

## Limitations

Current implementation limitations:

- Simple constant-product AMM (not production-grade)
- No slippage protection beyond min_out parameter
- Basic access control (single admin)
- No emergency pause functionality
- LocalNet deployment only

## Future Enhancements

Potential improvements for production:

- Multi-signature admin control
- Advanced AMM algorithms (stable swaps, concentrated liquidity)
- Cross-chain bridge support
- Governance token integration
- Insurance fund for failed payments