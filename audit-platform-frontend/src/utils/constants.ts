import { AuditStatus, BugSeverity, BlockchainType, UrgencyLevel } from '../types';

// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
export const UPLOAD_MAX_SIZE = 10 * 1024 * 1024; // 10MB

// Supported file extensions
export const SUPPORTED_FILE_EXTENSIONS = [
    '.sol',   // Solidity
    '.rs',    // Rust
    '.go',    // Go
    '.js',    // JavaScript
    '.ts',    // TypeScript
    '.py',    // Python
    '.move',  // Move
];

// Audit Status Labels
export const AUDIT_STATUS_LABELS: Record<AuditStatus, string> = {
    [AuditStatus.Pending]: 'Pending',
    [AuditStatus.InProgress]: 'In Progress',
    [AuditStatus.Completed]: 'Completed',
};

// Audit Status Colors (Tailwind)
export const AUDIT_STATUS_COLORS: Record<AuditStatus, string> = {
    [AuditStatus.Pending]: 'bg-warning-100 text-warning-800 dark:bg-warning-900 dark:text-warning-200',
    [AuditStatus.InProgress]: 'bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200',
    [AuditStatus.Completed]: 'bg-success-100 text-success-800 dark:bg-success-900 dark:text-success-200',
};

// Bug Severity Labels
export const BUG_SEVERITY_LABELS: Record<BugSeverity, string> = {
    [BugSeverity.Critical]: 'Critical',
    [BugSeverity.High]: 'High',
    [BugSeverity.Medium]: 'Medium',
    [BugSeverity.Low]: 'Low',
    [BugSeverity.Informational]: 'Informational',
};

// Bug Severity Colors
export const BUG_SEVERITY_COLORS: Record<BugSeverity, string> = {
    [BugSeverity.Critical]: '#dc2626',
    [BugSeverity.High]: '#f97316',
    [BugSeverity.Medium]: '#eab308',
    [BugSeverity.Low]: '#3b82f6',
    [BugSeverity.Informational]: '#8b5cf6',
};

// Bug Severity Classes (Tailwind)
export const BUG_SEVERITY_CLASSES: Record<BugSeverity, string> = {
    [BugSeverity.Critical]: 'severity-critical',
    [BugSeverity.High]: 'severity-high',
    [BugSeverity.Medium]: 'severity-medium',
    [BugSeverity.Low]: 'severity-low',
    [BugSeverity.Informational]: 'severity-info',
};

// Blockchain Labels
export const BLOCKCHAIN_LABELS: Record<BlockchainType, string> = {
    ethereum: 'Ethereum',
    polygon: 'Polygon',
    solana: 'Solana',
    arbitrum: 'Arbitrum',
    optimism: 'Optimism',
    other: 'Other',
};

// Blockchain Options for Select
export const BLOCKCHAIN_OPTIONS = Object.entries(BLOCKCHAIN_LABELS).map(([value, label]) => ({
    value,
    label,
}));

// Urgency Labels
export const URGENCY_LABELS: Record<UrgencyLevel, string> = {
    normal: 'Normal',
    high: 'High',
    critical: 'Critical',
};

// Urgency Colors
export const URGENCY_COLORS: Record<UrgencyLevel, string> = {
    normal: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
    high: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
    critical: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
};

// Urgency Options for Select
export const URGENCY_OPTIONS = Object.entries(URGENCY_LABELS).map(([value, label]) => ({
    value,
    label,
}));

// Pagination
export const DEFAULT_PAGE_SIZE = 10;
export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

// Date formats
export const DATE_FORMAT = 'MMM dd, yyyy';
export const DATE_TIME_FORMAT = 'MMM dd, yyyy HH:mm';

// Local Storage Keys
export const STORAGE_KEYS = {
    AUTH_TOKEN: 'audit_auth_token',
    USER_ROLE: 'audit_user_role',
    THEME: 'audit_theme',
    WALLET_ADDRESS: 'audit_wallet_address',
} as const;

// Route Paths
export const ROUTES = {
    HOME: '/',
    SUBMIT: '/submit',
    DASHBOARD: '/dashboard',
    AUDIT_DETAIL: '/audit/:id',
    AUDITOR_DASHBOARD: '/auditor/dashboard',
    AUDITOR_WORKSPACE: '/auditor/workspace/:id',
    PAYMENT: '/payment/:id',
    NOT_FOUND: '/404',
} as const;

// External Links
export const EXTERNAL_LINKS = {
    DOCS: 'https://docs.auditplatform.com',
    SUPPORT: 'https://support.auditplatform.com',
    GITHUB: 'https://github.com/auditplatform',
    TWITTER: 'https://twitter.com/auditplatform',
} as const;

// Messages
export const MESSAGES = {
    SUCCESS: {
        CONTRACT_SUBMITTED: 'Contract submitted successfully!',
        AUDIT_CLAIMED: 'Audit claimed successfully!',
        AUDIT_PUBLISHED: 'Audit published successfully!',
        PAYMENT_COMPLETED: 'Payment completed! Unlocking report...',
        BUG_ADDED: 'Bug added successfully!',
    },
    ERROR: {
        GENERIC: 'Something went wrong. Please try again.',
        FILE_TOO_LARGE: `File size must be less than ${UPLOAD_MAX_SIZE / 1024 / 1024}MB`,
        INVALID_FILE_TYPE: 'Invalid file type. Please upload a smart contract file.',
        WALLET_NOT_CONNECTED: 'Please connect your wallet first.',
        UNAUTHORIZED: 'You are not authorized to perform this action.',
        PAYMENT_FAILED: 'Payment failed. Please try again.',
    },
    INFO: {
        CREATING_ASSET: 'Creating blockchain asset...',
        PROCESSING_PAYMENT: 'Processing payment...',
        LOADING: 'Loading...',
    },
} as const;

// RainbowKit Configuration
export const WALLET_CONNECT_PROJECT_ID = import.meta.env.VITE_WALLET_CONNECT_PROJECT_ID || '';

// Chain IDs (for ethers.js and wagmi)
export const SUPPORTED_CHAINS = {
    ETHEREUM: 1,
    POLYGON: 137,
    ARBITRUM: 42161,
    OPTIMISM: 10,
} as const;
