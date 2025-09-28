# Loopay Web Application

Next.js web application for the Loopay bill payment aggregation platform.

## Features

- 🔗 **Wallet Connection**: Connect via KMD or mnemonic import
- 🏪 **Provider Management**: View and manage bill providers
- 💳 **Bill Payments**: Pay bills with automatic savings allocation
- 🔄 **Token Swapping**: Exchange between different ASAs
- 🧾 **Receipt Tracking**: View NFT receipts with IPFS metadata
- 📧 **Email Notifications**: Automated payment confirmations
- 🤖 **AI Suggestions**: Smart recommendations for savings optimization

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm 8+
- Algorand LocalNet running

### Installation

```bash
cd apps/web
npm install
```

### Environment Setup

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Configure required environment variables:

```env
# Algorand LocalNet (auto-configured)
NEXT_PUBLIC_ALGOD_URL=http://localhost:4001
NEXT_PUBLIC_ALGOD_TOKEN=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
NEXT_PUBLIC_INDEXER_URL=http://localhost:8980
NEXT_PUBLIC_INDEXER_TOKEN=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
NEXT_PUBLIC_KMD_URL=http://localhost:4002
NEXT_PUBLIC_KMD_TOKEN=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa

# App configuration (set after contract deployment)
NEXT_PUBLIC_APP_ID=1234567890

# External services (optional)
PINATA_JWT=your_pinata_jwt_token
SMTP_HOST=smtp.gmail.com
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
SMTP_FROM=your_email@gmail.com
ANTHROPIC_API_KEY=your_anthropic_key
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build

```bash
npm run build
npm start
```

## Architecture

### Pages

- `/` - Dashboard with overview and quick actions
- `/providers` - View and manage bill providers
- `/pay` - Make bill payments with auto-savings
- `/swap` - Token swapping interface
- `/receipts` - View payment receipt NFTs

### API Routes

- `/api/pinata/upload` - Upload metadata to IPFS
- `/api/email/send` - Send payment confirmation emails
- `/api/ai/suggest` - Get AI-powered savings suggestions

### Components

#### Core Components

- `WalletConnect` - Wallet connection UI
- `Layout` - Main application layout with navigation
- `ProviderCard` - Display provider information
- `PaymentForm` - Bill payment interface
- `SwapInterface` - Token swapping UI
- `ReceiptList` - Display receipt NFTs

#### Utility Components

- `LoadingSpinner` - Loading indicators
- `ErrorBoundary` - Error handling
- `Toast` - Notification system

### Context

#### WalletContext

Manages wallet connection state:

```typescript
const {
  address,
  connected,
  connecting,
  connectWithKmd,
  connectWithMnemonic,
  disconnect,
  client
} = useWallet();
```

## Usage

### Wallet Connection

#### KMD Connection (Recommended)

1. Ensure AlgoKit LocalNet is running
2. Click "Connect with KMD"
3. Uses default LocalNet wallet

#### Mnemonic Import

1. Click "Import Mnemonic"
2. Enter 25-word recovery phrase
3. Click "Connect"

### Making Payments

1. Navigate to **Pay Bills**
2. Select a provider
3. Enter payment amount
4. Set savings percentage
5. Submit payment
6. Receive NFT receipt and email confirmation

### Token Swapping

1. Go to **Swap**
2. Select input and output tokens
3. Enter amount to swap
4. Review exchange rate
5. Execute swap

### Viewing Receipts

1. Navigate to **Receipts**
2. View all payment receipts as NFTs
3. Click receipts to view IPFS metadata
4. Download or share receipt details

## Styling

### Tailwind CSS

The app uses Tailwind CSS for styling with custom components:

```css
.btn {
  @apply px-4 py-2 rounded-lg font-medium transition-colors;
}

.btn-primary {
  @apply bg-primary-600 text-white hover:bg-primary-700;
}

.card {
  @apply bg-white rounded-lg shadow-md p-6 border;
}
```

### Responsive Design

- Mobile-first approach
- Breakpoints: `sm` (640px), `md` (768px), `lg` (1024px)
- Collapsible navigation for mobile

### Dark Mode

Currently uses light mode only. Dark mode can be added:

```typescript
// Add to tailwind.config.js
module.exports = {
  darkMode: 'class',
  // ...
}
```

## API Integration

### Pinata IPFS

Upload receipt metadata:

```typescript
const response = await fetch('/api/pinata/upload', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ metadata: receiptData })
});

const { ipfsHash, url } = await response.json();
```

### Email Notifications

Send payment confirmation:

```typescript
await fetch('/api/email/send', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    to: userEmail,
    subject: 'Payment Confirmation',
    paymentDetails: {
      provider: 'Netflix',
      amount: 15.99,
      asset: 'USD',
      savingsAmount: 1.60,
      txId: 'ABCD1234'
    }
  })
});
```

### AI Suggestions

Get savings recommendations:

```typescript
const response = await fetch('/api/ai/suggest', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    paymentHistory: userPayments,
    currentSavingsRate: 10,
    userGoals: ['save_more', 'diversify']
  })
});

const { suggestions, summary } = await response.json();
```

## State Management

### React Query

Data fetching and caching:

```typescript
const { data, isLoading, error } = useQuery(
  ['providers'],
  () => client.getProviders(),
  { enabled: connected }
);
```

### Local State

Component state with React hooks:

```typescript
const [paymentAmount, setPaymentAmount] = useState(0);
const [selectedProvider, setSelectedProvider] = useState(null);
const [savingsRate, setSavingsRate] = useState(10);
```

## Error Handling

### Error Boundaries

```typescript
class ErrorBoundary extends Component {
  componentDidCatch(error, errorInfo) {
    console.error('App error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <div>Something went wrong.</div>;
    }
    return this.props.children;
  }
}
```

### Toast Notifications

```typescript
import toast from 'react-hot-toast';

// Success
toast.success('Payment completed successfully!');

// Error
toast.error('Payment failed. Please try again.');

// Loading
const toastId = toast.loading('Processing payment...');
toast.success('Payment completed!', { id: toastId });
```

## Performance

### Code Splitting

```typescript
// Dynamic imports for large components
const HeavyComponent = dynamic(() => import('./HeavyComponent'), {
  loading: () => <LoadingSpinner />
});
```

### Image Optimization

```typescript
import Image from 'next/image';

<Image
  src="/provider-logo.png"
  alt="Provider Logo"
  width={100}
  height={100}
  priority={false}
/>
```

### Bundle Analysis

```bash
# Analyze bundle size
ANALYZE=true pnpm build
```

## Testing

### Playwright E2E Tests

```bash
cd ../../tests
npx playwright test
```

Test files:
- `e2e/dashboard.spec.ts` - Dashboard functionality
- `e2e/payments.spec.ts` - Payment flows
- `e2e/wallet.spec.ts` - Wallet connection

### Component Testing

```typescript
import { render, screen } from '@testing-library/react';
import WalletConnect from '../components/WalletConnect';

test('renders wallet connect button', () => {
  render(<WalletConnect />);
  expect(screen.getByText('Connect with KMD')).toBeInTheDocument();
});
```

## Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### Environment Variables

Production environment setup:

```env
# Update for production networks
NEXT_PUBLIC_ALGOD_URL=https://mainnet-api.algonode.cloud
NEXT_PUBLIC_INDEXER_URL=https://mainnet-idx.algonode.cloud

# Remove KMD for production
# NEXT_PUBLIC_KMD_URL=
# NEXT_PUBLIC_KMD_TOKEN=

# Production app ID
NEXT_PUBLIC_APP_ID=123456789

# Production services
PINATA_JWT=prod_jwt_token
SMTP_HOST=smtp.sendgrid.net
ANTHROPIC_API_KEY=prod_anthropic_key
```

## Security

### Environment Variables

- Never commit `.env.local` files
- Use different keys for different environments
- Rotate API keys regularly

### Wallet Security

- LocalNet only for development
- Production requires proper wallet connectors
- Validate all user inputs

### API Security

- Rate limit API routes
- Validate request bodies
- Sanitize user inputs

## Troubleshooting

### Common Issues

**LocalNet Connection Failed**
```bash
# Check LocalNet status
algokit localnet status

# Restart if needed
algokit localnet restart
```

**Wallet Connection Failed**
- Verify LocalNet is running
- Check KMD endpoint configuration
- Try refreshing the page

**Payment Failed**
- Check account balance
- Verify app ID is correct
- Ensure provider exists

**Build Errors**
```bash
# Clear Next.js cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules
npm install

# Rebuild
npm run build
```

### Debug Mode

Enable verbose logging:

```env
# .env.local
NEXT_PUBLIC_DEBUG=true
```

## Contributing

1. Follow the existing code style
2. Add tests for new features
3. Update documentation
4. Ensure TypeScript compliance
5. Test on multiple browsers