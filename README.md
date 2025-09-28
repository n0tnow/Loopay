# Loopay

A stable, LocalNet-only, monorepo project for bill payment aggregation with automatic savings, multi-token swaps, AI-assisted suggestions, NFT receipt issuance, and email notifications. Built on Algorand LocalNet using AlgoKit.

## Features

- 🏦 **Bill Payment Aggregation**: Connect and pay multiple service providers (Netflix, Spotify, utilities)
- 💰 **Auto-Savings**: Automatically save a percentage of every payment
- 🔄 **Multi-Token Swaps**: Convert between different ASAs with built-in DEX
- 🤖 **AI Suggestions**: Get smart recommendations for savings optimization (powered by Anthropic)
- 🧾 **NFT Receipts**: Immutable payment receipts stored on IPFS and minted as NFTs
- 📧 **Email Notifications**: Automated payment confirmations via email
- ⚛️ **Atomic Groups**: Secure transaction validation using atomic group transactions (gtxn)
- 📦 **Box Storage**: Efficient on-chain data storage with MBR management
- 🌐 **LocalNet Only**: Runs entirely on Algorand LocalNet for development and testing

## Project Structure

```
loopay/
├── contracts/           # Algopy smart contracts
│   ├── loopay_core.py   # Main contract for payments, savings, and swaps
│   └── arc3.py          # ARC-3 NFT metadata helpers
├── packages/sdk/        # TypeScript SDK
│   └── src/             # Client wrappers, signers (KMD/Mnemonic/Lute)
├── apps/web/            # Next.js web application
│   ├── src/pages/       # Dashboard, providers, payments, swaps, receipts
│   └── src/api/         # API routes for Pinata, email, AI
├── tools/               # Development tools
│   └── src/             # Seeding, IPFS upload, email utilities
├── infra/               # Infrastructure configuration
├── tests/               # Test suites (pytest for contracts, Playwright for web)
└── Makefile             # Convenience commands
```

## Quick Start

### Prerequisites

- [Node.js 18+](https://nodejs.org/)
- [npm 8+](https://npmjs.com/) (comes with Node.js)
- [AlgoKit](https://github.com/algorandfoundation/algokit-cli)
- [Python 3.10+](https://python.org/)

### 1. Start Algorand LocalNet

```bash
algokit localnet start
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Build All Packages

```bash
npm run build
```

### 4. Deploy and Seed

```bash
# Build and deploy contracts
npm run contracts:build
npm run contracts:deploy

# Seed with demo data (atomic group examples)
npm run seed
```

### 5. Start Web Application

```bash
npm run web:dev
```

Visit [http://localhost:3000](http://localhost:3000) and connect your wallet to start using Loopay!

## Group Transaction Requirements

Loopay uses **atomic group transactions** for secure validation. All operations must be submitted as properly structured transaction groups:

### 📋 Required Group Structures

#### Bill Payment (`pay_bill`)
```
Group Transaction Structure:
├─ Transaction 1: user → provider (payment amount - savings)
├─ Transaction 2: user → app (savings amount)
└─ Transaction 3: app call pay_bill(provider_id, asset_id, total_amount)
   └─ boxes: [link_key, balance_key]
```

#### Token Swap (`swap`)
```
Group Transaction Structure:
├─ Transaction 1: user → app (input asset, input amount)
└─ Transaction 2: app call swap(asa_in, asa_out, amount_in, min_out)
   └─ boxes: [pool_key]
```

#### Pool Initialization (`initialize_pool`) - Admin Only
```
Group Transaction Structure:
├─ Transaction 1: admin → app (asset A, reserve A)
├─ Transaction 2: admin → app (asset B, reserve B)
└─ Transaction 3: app call initialize_pool(asa_a, asa_b, reserve_a, reserve_b)
   └─ boxes: [pool_key]
```

#### App Funding (`fund_app`)
```
Group Transaction Structure:
├─ Transaction 1: user/admin → app (minimum 0.05 ALGO for MBR)
└─ Transaction 2: app call fund_app()
```

### 🔑 Box Key Reference

| Operation | Box Key Format | Description |
|-----------|----------------|-------------|
| **Provider** | `prv\|{provider_id}` | Provider metadata (name, address, URL) |
| **Bill Link** | `link\|{user_addr}{provider_id}` | User's bill configuration |
| **Savings Balance** | `bal\|{user_addr}{asset_id}` | User's savings by asset |
| **Pool Reserves** | `pool\|{asa_a}\|{asa_b}` | Swap pool reserves (canonical order) |
| **Receipt** | `rcp\|{user_addr}{receipt_id}` | Receipt metadata anchor |
| **User Savings ASA** | `sav\|{user_addr}` | User's preferred savings asset |

*Note: All numeric values are 8-byte big-endian encoded*

### ⚠️ Important Notes

- **Fee Pooling**: App call transactions must have sufficient fees to cover inner transactions
- **ASA Opt-in**: App must be opted into ASAs before receiving them (use `optin_asset`)
- **Box References**: All app calls must include required `boxes[]` parameter
- **MBR Management**: Box creation requires sufficient app balance for MBR increases

## Configuration

### Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
# Required for IPFS storage
PINATA_JWT=your_pinata_jwt_token

# Required for email notifications
SMTP_HOST=smtp.gmail.com
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
SMTP_FROM=your_email@gmail.com

# Optional for AI suggestions (fallback to mock if not provided)
ANTHROPIC_API_KEY=your_anthropic_key

# Auto-configured by AlgoKit LocalNet
ALGOD_URL=http://localhost:4001
ALGOD_TOKEN=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
INDEXER_URL=http://localhost:8980
INDEXER_TOKEN=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
```

### LocalNet Configuration

The project automatically connects to AlgoKit LocalNet with these default settings:
- **Algod**: http://localhost:4001
- **Indexer**: http://localhost:8980
- **KMD**: http://localhost:4002

## Usage

### Connecting Your Wallet

1. **KMD Connection**: Connect to LocalNet's default wallet (recommended for development)
2. **Mnemonic Import**: Import a 25-word recovery phrase for testing

### Core Workflows

#### 1. Bill Payment with Auto-Savings

1. Navigate to **Providers** and view available bill providers
2. Go to **Pay Bills** and link your account with a provider
3. Set your auto-savings rate (e.g., 10% of each payment)
4. Make a payment - savings are automatically allocated
5. Receive an NFT receipt and email confirmation

#### 2. Token Swapping

1. Go to **Swap** to exchange between different assets
2. Select input and output tokens (ALGO, USDT, EURT, etc.)
3. Enter amount and execute the swap
4. Utilize built-in constant-product AMM

#### 3. Savings Management

- View your accumulated savings in the dashboard
- Convert savings between different asset types
- Track savings performance over time

#### 4. Receipt Management

- View all your payment receipts as NFTs
- Access IPFS metadata for each receipt
- Download or share receipt details

## Development

### Available Commands

```bash
# Development
make install              # Install all dependencies
make dev                 # Start development mode
make build               # Build all packages

# LocalNet Management
make localnet-start      # Start AlgoKit LocalNet
make localnet-stop       # Stop AlgoKit LocalNet
make localnet-reset      # Reset LocalNet state

# Deployment & Seeding
make deploy              # Deploy contracts only
make seed                # Seed with demo data
make full-setup          # Complete setup: localnet + install + build + deploy + seed

# Testing
make test                # Run all tests
pytest tests/            # Run contract tests only
pnpm --filter web test   # Run web app tests only
```

### Contract Development

The smart contracts are written in Algopy:

- **LoopayCore**: Main contract handling providers, payments, savings, and swaps
- **ARC-3 Helpers**: Utilities for creating compliant NFT metadata

To modify contracts:

1. Edit files in `contracts/`
2. Run `npm run contracts:build` to compile
3. Run `npm run contracts:deploy` to deploy to LocalNet

### SDK Development

The TypeScript SDK provides high-level interfaces:

- **Signers**: KMD, Mnemonic, and Lute wallet support
- **Client**: Wrapper for all contract interactions
- **Types**: TypeScript definitions for all data structures

### Web App Development

Built with Next.js, React, and Tailwind CSS:

- **Pages**: Dashboard, providers, payments, swaps, receipts
- **API Routes**: Server-side integration with Pinata, email, and AI services
- **Components**: Reusable UI components with wallet integration

## Testing

### Contract Tests

```bash
cd tests
pytest test_loopay_core.py    # Core contract functionality
pytest test_arc3.py           # ARC-3 metadata helpers
```

### Web App Tests

```bash
cd tests
npx playwright test           # E2E tests for web application
```

### Integration Tests

The seeding process serves as integration testing:

1. Deploys contracts
2. Creates test assets
3. Registers providers
4. Initializes swap pools
5. Creates sample bill links

## Architecture

### Smart Contract Layer

- **LoopayCore**: Stateful application managing all core logic
- **Global State**: Provider registry, counters, pool reserves
- **Local State**: User savings, linked bills, preferences
- **Box Storage**: Efficient storage for variable-length data

### SDK Layer

- **LoopayClient**: Main interface for contract interactions
- **Signers**: Multiple wallet connection options
- **Type Safety**: Full TypeScript support with validation

### Web Application Layer

- **Next.js**: Server-side rendering and API routes
- **React Context**: Wallet state management
- **Tailwind CSS**: Responsive, utility-first styling

### External Integrations

- **Pinata**: IPFS storage for NFT metadata
- **SMTP**: Email notifications via configurable providers
- **Anthropic**: AI-powered savings and spending suggestions

## Production Considerations

This is a **LocalNet-only** demonstration project. For production deployment:

1. **Network Configuration**: Update to TestNet/MainNet endpoints
2. **Wallet Integration**: Implement production wallet connectors
3. **Security Audits**: Review smart contract security
4. **Scalability**: Consider state optimization for larger user bases
5. **Monitoring**: Add logging, metrics, and error tracking

## Troubleshooting

### Common Issues

**LocalNet Connection Failed**
```bash
# Restart LocalNet
algokit localnet reset
algokit localnet start
```

**Contract Deployment Failed**
```bash
# Check account funding
algokit goal account list

# Re-run deployment
npm run contracts:deploy
```

**Web App Build Failed**
```bash
# Clear build cache
rm -rf apps/web/.next
npm run web:build
```

### Debug Mode

Set environment variable for verbose logging:
```bash
export DEBUG=loopay:*
npm run web:dev
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## License

MIT License - see [LICENSE](LICENSE) for details.

## Support

- **Documentation**: See individual package READMEs
- **Issues**: Report bugs via GitHub Issues
- **LocalNet**: [AlgoKit Documentation](https://github.com/algorandfoundation/algokit-cli)

---

**Built with ❤️ for the Algorand ecosystem**