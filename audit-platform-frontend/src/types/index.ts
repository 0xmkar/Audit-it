// User types
export interface User {
    id: string;
    address: string;
    role: 'user' | 'auditor';
    name?: string;
    email?: string;
    avatar?: string;
    createdAt: string;
}

// Audit Status
export const AuditStatus = {
    Pending: 'pending',
    InProgress: 'in_progress',
    Completed: 'completed'
} as const;

export type AuditStatus = typeof AuditStatus[keyof typeof AuditStatus];

// Bug Severity
export const BugSeverity = {
    Critical: 'critical',
    High: 'high',
    Medium: 'medium',
    Low: 'low',
    Informational: 'informational'
} as const;

export type BugSeverity = typeof BugSeverity[keyof typeof BugSeverity];

// Blockchain types
export type BlockchainType = 'ethereum' | 'polygon' | 'solana' | 'arbitrum' | 'optimism' | 'other';

// Urgency levels
export type UrgencyLevel = 'normal' | 'high' | 'critical';

// Contract submission
export interface Contract {
    id: string;
    name: string;
    code: string;
    description: string;
    blockchain: BlockchainType;
    urgency: UrgencyLevel;
    status: AuditStatus;
    userId: string;
    submittedBy: string; // Wallet address of submitter (UAL)
    submittedAt: string;
    auditorId?: string;
    fileName?: string;
    fileSize?: number;
    ual?: string; // DKG Universal Asset Locator
    explorerUrl?: string; // DKG explorer link
    operationId?: string; // For tracking async DKG publishing
    reportId?: string; // ID of the associated report if completed
}

// Bug finding
export interface Bug {
    id: string;
    severity: BugSeverity;
    title: string;
    description: string;
    codeSnippet?: string;
    lineNumber?: number;
    remediation: string;
    createdAt: string;
}

// Severity distribution for charts
export interface SeverityDistribution {
    critical: number;
    high: number;
    medium: number;
    low: number;
    informational: number;
}

// Public metadata (visible without payment)
export interface PublicMetadata {
    bugCounts: SeverityDistribution;
    totalBugs: number;
    auditorInfo: {
        id: string;
        name: string;
        address: string;
        reputation: number;
        totalAudits: number;
    };
    timestamp: string;
    submissionHash: string;
    summary: string;
}

// Audit report
export interface AuditReport {
    id: string;
    contractId: string;
    auditorId: string;
    auditorUAL: string; // Auditor's wallet address/UAL

    // Public Metadata (Always visible to everyone)
    publicMetadata: PublicMetadata;

    // Private Report (Locked, requires payment)
    privateReport: {
        reportHash: string; // Hash of the private report stored on backend
        isLocked: boolean; // Whether report is locked
        price: string; // Price in wei/sats to unlock
        bugs: Bug[]; // Full detailed bug list (only visible after unlock)
    };

    publishedAt: string;
    isPurchased: boolean; // Whether current user has purchased access
    ual?: string; // DKG Universal Asset Locator
    explorerUrl?: string; // DKG explorer link
    operationId?: string; // For tracking async DKG publishing
}

// Payment types
export const PaymentStatus = {
    Pending: 'pending',
    Processing: 'processing',
    Completed: 'completed',
    Failed: 'failed'
} as const;

export type PaymentStatus = typeof PaymentStatus[keyof typeof PaymentStatus];

export interface Payment {
    id: string;
    reportId: string;
    userId: string;
    amount: string;
    status: PaymentStatus;
    paymentHash?: string;
    invoice?: string;
    createdAt: string;
    completedAt?: string;
}

// Form data types
export interface ContractSubmissionForm {
    name: string;
    description: string;
    blockchain: BlockchainType;
    urgency: UrgencyLevel;
    code: string;
    file?: File;
}

export interface BugEntryForm {
    title: string;
    severity: BugSeverity;
    description: string;
    codeSnippet?: string;
    lineNumber?: number;
    remediation: string;
}

// API Response types
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
}

// Notification types
export interface Notification {
    id: string;
    userId: string;
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message: string;
    read: boolean;
    createdAt: string;
}

// Stats types
export interface UserStats {
    totalSubmissions: number;
    pendingAudits: number;
    completedAudits: number;
    totalSpent: string;
}

export interface AuditorStats {
    totalAudits: number;
    activeAudits: number;
    completedAudits: number;
    totalEarnings: string;
    averageRating: number;
    reputation: number;
}

// Filter and sort types
export interface ContractFilters {
    status?: AuditStatus;
    blockchain?: BlockchainType;
    urgency?: UrgencyLevel;
    search?: string;
    dateFrom?: string;
    dateTo?: string;
}

export type SortField = 'submittedAt' | 'name' | 'status' | 'urgency';
export type SortOrder = 'asc' | 'desc';

export interface SortConfig {
    field: SortField;
    order: SortOrder;
}

// Table column type
export interface TableColumn<T> {
    key: keyof T | string;
    label: string;
    sortable?: boolean;
    render?: (value: any, row: T) => React.ReactNode;
    className?: string;
}

// DKG Publishing Status
export type PublishingStatus = 'publishing' | 'completed' | 'failed';

export interface OperationStatus {
    status: PublishingStatus;
    message?: string;
    ual?: string;
    datasetRoot?: string;
    data?: any;
}

export interface ContractSubmissionResponse {
    id: string;
    operationId: string;
    status: PublishingStatus;
}

export interface ReportPublishResponse {
    id: string;
    operationId: string;
    status: PublishingStatus;
}

