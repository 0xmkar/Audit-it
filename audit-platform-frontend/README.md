# AuditVault - Smart Contract Audit Platform

A comprehensive audit management platform where developers can submit smart contracts for auditing, and auditors can review them and generate reports stored as blockchain assets with payment-gated access.

## Features

### For Users/Developers
- 🚀 **Submit Contracts**: Upload smart contracts for professional security audits
- 📊 **Track Submissions**: View real-time status updates for all submissions
- 📈 **Public Metadata**: Access free  summary statistics and severity distributions
- 🔓 **Unlock RePorts**: Purchase full detailed reports via Lightning Network payments
- 💎 **Blockchain Assets**: All reports stored as verifiable blockchain assets

### For Auditors
- 🔍 **Review Queue**: Access pending audit requests
- 🛠️ **Audit Workspace**: Split-pane interface for code review and bug tracking
- 📝 **Bug Documentation**: Categorize findings by severity with detailed remediation
- 💰 **Set Pricing**: Define custom pricing for each audit report
- 📄 **Publish Reports**: Generate comprehensive audit reports with public and private sections

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS + Custom Design System
- **Web3 Integration**: ethers.js + RainbowKit + wagmi
- **Charts**: Recharts
- **Forms**: React Hook Form + Zod validation
- **Code Display**: React Syntax Highlighter
- **Routing**: React Router DOM
- **Notifications**: React Hot Toast

## Prerequisites

- Node.js 18+ and npm
- A wallet (MetaMask, WalletConnect, etc.) for authentication

## Installation

```bash
# Navigate to the project directory
cd audit-platform-frontend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Start development server
npm run dev
```

The application will be available at `http://localhost:5173`

## Environment Variables

Create a `.env` file with the following variables:

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:3000/api

# WalletConnect Project ID (get from https://cloud.walletconnect.com/)
VITE_WALLET_CONNECT_PROJECT_ID=your_project_id_here
```

## Project Structure

```
src/
├── components/
│   └── shared/          # Reusable components (Button, Modal, Navigation, etc.)
├── config/              # Configuration files (Wagmi, RainbowKit)
├── context/             # React Context providers (Auth)
├── pages/               # Page components
│   ├── auditor/        # Auditor-specific pages
│   ├── Landing.tsx
│   ├── SubmissionPage.tsx
│   ├── UserDashboard.tsx
│   └── AuditDetailPage.tsx
├── services/            # API services and mock data
├── types/               # TypeScript type definitions
├── utils/               # Utility functions and constants
└── styles/              # Global styles and design system
```

## Usage

### As a User/Developer

1. **Connect Wallet**: Click "Connect Wallet" to authenticate
2. **Submit Contract**: Navigate to "Submit Contract" and upload your smart contract
3. **Track Progress**: View your submissions in the dashboard
4. **View Results**: Access public metadata for completed audits
5. **Unlock Reports**: Pay to unlock full detailed audit reports

### As an Auditor

1. **Connect as Auditor**: Use a registered auditor wallet address
2. **View Queue**: Check pending audits in the auditor dashboard
3. **Claim Audit**: Select and claim an audit to start working
4. **Review Code**: Use the workspace to review contract code
5. **Document Bugs**: Add findings with severity levels and remediation steps
6. **Publish Report**: Set pricing and publish the audit

## Mock Data

The application includes comprehensive mock data for testing:

- **Mock Users**: Regular users and auditors with demo wallets
- **Mock Contracts**: Sample contracts in different audit states
- **Mock Bugs**: Example security findings across all severity levels
- **Mock Reports**: Complete audit reports with public metadata

To use mock auditor account, connect with address:
- `0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199` (Bob Smith - Auditor)
- `0xdD2FD4581271e230360230F9337D5c0430Bf44C0` (Carol Williams - Auditor)

## Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

## Supported Blockchain Networks

- Ethereum Mainnet
- Polygon
- Arbitrum
- Optimism

## Supported Contract Languages

- Solidity (.sol)
- Rust (.rs)
- Go (.go)
- JavaScript/TypeScript (.js, .ts)
- Python (.py)
- Move (.move)

## Future Enhancements

- [ ] Real backend API integration
-  [ ] Actual LN402 payment gateway
- [ ] PDF report generation
- [ ] Real-time WebSocket updates
- [ ] Advanced data tables with sorting/filtering
- [ ] Complete PDF viewer component
- [ ] User profile management
- [ ] Auditor reputation system
- [ ] Multi-language support
- [ ] Dark mode toggle
- [ ] Mobile app (React Native)

## Contributing

This is a demo/prototype application. For production use, ensure:
- Backend API is implemented and secured
- Payment gateway is properly configured
- Smart contracts for asset storage are deployed
- Proper authentication and authorization
- Security audits of the platform itself

## License

MIT

## Support

For issues or questions, please open an issue on the GitHub repository.

---

**Built with ❤️ for the blockchain security community**
