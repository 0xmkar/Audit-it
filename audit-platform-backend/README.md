# Audit Platform Backend

Backend API for the Audit Platform with OriginTrail DKG integration for verifiable smart contract audits.

## Features

- 📝 **Contract Submission** - Submit smart contracts for security audits with DKG asset creation
- 🔍 **Audit Management** - Auditors can claim, review, and submit findings
- 📊 **Report Publishing** - Publish audit reports to DKG with public/private metadata
- 💰 **Payment Integration** - LN402 payment placeholders for report access
- 📈 **Statistics** - Track user and auditor performance metrics
- 🔗 **DKG Integration** - All contracts and reports published as verifiable knowledge assets

## Tech Stack

- **Framework**: Express.js
- **Database**: SQLite (better-sqlite3)
- **Blockchain**: OriginTrail DKG (via dkg.js SDK)
- **Standards**: JSON-LD, Schema.org

## Prerequisites

- Node.js 18+ 
- npm or pnpm
- OriginTrail DKG testnet tokens (get from [faucet](https://faucet.origintrail.io/))

## Installation

1. **Clone and navigate to the project**
   ```bash
   cd audit-platform-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and update:
   - `PUBLIC_KEY` - Your wallet public key
   - `PRIVATE_KEY` - Your wallet private key
   - `DKG_NODE_ENDPOINT` - DKG node endpoint (default testnet provided)

4. **Initialize database**
   ```bash
   npm run setup-db
   ```

## Usage

### Development Mode
```bash
npm run dev
```

Server will start on `http://localhost:3000`

### Production Mode
```bash
npm start
```

## API Endpoints

### Contracts
- `POST /api/contracts` - Submit contract for audit
- `GET /api/contracts/:id` - Get contract details
- `GET /api/contracts/user/:userId` - Get user's contracts
- `GET /api/contracts/status/:operationId` - Check DKG publishing status

### Audits
- `GET /api/audits/pending` - List pending audits
- `POST /api/audits/:id/claim` - Claim an audit
- `GET /api/audits/auditor/:auditorId/active` - Get active audits
- `GET /api/audits/auditor/:auditorId/completed` - Get completed audits
- `POST /api/audits/:id/bugs` - Submit bug findings
- `GET /api/audits/:id/bugs` - Get audit bugs

### Reports
- `POST /api/audits/:id/publish` - Publish audit report to DKG
- `GET /api/reports/:id` - Get report (full if purchased)
- `GET /api/audits/:id/metadata` - Get public metadata
- `GET /api/reports/status/:operationId` - Check report publishing status

### Payments
- `POST /api/payments/request` - Initialize payment
- `GET /api/payments/:id/verify` - Verify payment
- `GET /api/payments/:id/status` - Check payment status

### Statistics
- `GET /api/users/:userId/stats` - Get user statistics
- `GET /api/auditors/:auditorId/stats` - Get auditor statistics

## DKG Integration

All contracts and audit reports are published to the OriginTrail Decentralized Knowledge Graph as JSON-LD assets:

- **Contracts**: Published as `SoftwareSourceCode` entities
- **Reports**: Published as `Report` entities with public/private data separation
- **Async Publishing**: DKG publishing happens asynchronously with status polling
- **Verifiable**: All assets have unique UALs (Universal Asset Locators)

### Example: Contract Submission Flow

```javascript
// 1. Submit contract
const response = await fetch('/api/contracts', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'MyToken',
    description: 'ERC20 Token Contract',
    code: '// Solidity code...',
    blockchain: 'ethereum',
    urgency: 'normal',
    userId: 'user123'
  })
});

const { data } = await response.json();
// Returns: { id, operationId, status: 'publishing' }

// 2. Poll for status
const statusRes = await fetch(`/api/contracts/status/${data.operationId}`);
const status = await statusRes.json();
// When complete: { status: 'completed', ual: 'did:dkg:...' }
```

## Database Schema

- **contracts** - Submitted smart contracts
- **audits** - Audit assignments and tracking
- **bugs** - Security findings from audits  
- **reports** - Published audit reports
- **payments** - Payment transactions
- **purchases** - Report purchase records

## Environment Variables

See `.env.example` for all configuration options.

## Frontend Integration

Update your frontend `.env` to point to this backend:

```bash
VITE_API_BASE_URL=http://localhost:3000/api
```

## Development

The backend follows the same DKG integration pattern as BuilderGraph:

- Async publishing with operation IDs
- Status polling endpoints
- JSON-LD conversion for schema.org compliance
- SQLite for local development, easily portable to PostgreSQL

## License

MIT
