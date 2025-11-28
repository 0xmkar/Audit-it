import type {
    Contract,
    AuditStatus,
    Bug,
    BugSeverity,
    AuditReport,
    PublicMetadata,
    User,
    UserStats,
    AuditorStats,
} from '../types';
import { AuditStatus as AuditStatusEnum, BugSeverity as BugSeverityEnum } from '../types';

// Mock Users
export const mockUsers: Record<string, User> = {
    user1: {
        id: 'user-1',
        address: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
        role: 'user',
        name: 'Alice Johnson',
        email: 'alice@example.com',
        createdAt: '2024-01-15T10:00:00Z',
    },
    auditor1: {
        id: 'auditor-1',
        address: '0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199',
        role: 'auditor',
        name: 'Bob Smith',
        email: 'bob@auditsec.com',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob',
        createdAt: '2023-06-10T08:00:00Z',
    },
    auditor2: {
        id: 'auditor-2',
        address: '0xdD2FD4581271e230360230F9337D5c0430Bf44C0',
        role: 'auditor',
        name: 'Carol Williams',
        email: 'carol@secureaudit.io',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Carol',
        createdAt: '2023-08-20T09:00:00Z',
    },
};

// Mock Contracts
export const mockContracts: Contract[] = [
    {
        id: 'contract-1',
        name: 'DeFi Token Contract',
        code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract Token {
    mapping(address => uint256) public balances;
    
    function transfer(address to, uint256 amount) public {
        require(balances[msg.sender] >= amount, "Insufficient balance");
        balances[msg.sender] -= amount;
        balances[to] += amount;
    }
}`,
        description: 'A simple ERC20-like token contract for our DeFi platform',
        blockchain: 'ethereum',
        urgency: 'high',
        status: AuditStatusEnum.Completed,
        userId: 'user-1',
        submittedBy: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
        auditorId: 'auditor-1',
        submittedAt: '2024-11-20T14:30:00Z',
        fileName: 'Token.sol',
        fileSize: 1024,
    },
    {
        id: 'contract-2',
        name: 'NFT Marketplace',
        code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract NFTMarketplace {
    // Marketplace logic here
}`,
        description: 'NFT marketplace smart contract with auction functionality',
        blockchain: 'polygon',
        urgency: 'normal',
        status: AuditStatusEnum.InProgress,
        userId: 'user-1',
        submittedBy: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
        auditorId: 'auditor-2',
        submittedAt: '2024-11-25T10:00:00Z',
        fileName: 'NFTMarketplace.sol',
        fileSize: 2048,
    },
    {
        id: 'contract-3',
        name: 'Staking Contract',
        code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract Staking {
    // Staking logic
}`,
        description: 'Token staking contract with rewards mechanism',
        blockchain: 'ethereum',
        urgency: 'critical',
        status: AuditStatusEnum.Pending,
        userId: 'user-1',
        submittedBy: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
        submittedAt: '2024-11-28T08:00:00Z',
        fileName: 'Staking.sol',
        fileSize: 1536,
    },
];

// Mock Bugs
export const mockBugs: Bug[] = [
    {
        id: 'bug-1',
        severity: BugSeverityEnum.Critical,
        title: 'Reentrancy Vulnerability in Transfer Function',
        description: 'The transfer function is vulnerable to reentrancy attacks due to external calls before state changes.',
        codeSnippet: `function transfer(address to, uint256 amount) public {
    require(balances[msg.sender] >= amount);
    balances[msg.sender] -= amount; // State change after external call
    balances[to] += amount;
}`,
        lineNumber: 8,
        remediation: 'Use the Checks-Effects-Interactions pattern. Update state before making external calls, or use ReentrancyGuard from OpenZeppelin.',
        createdAt: '2024-11-21T10:00:00Z',
    },
    {
        id: 'bug-2',
        severity: BugSeverityEnum.High,
        title: 'Integer Overflow in Balance Calculation',
        description: 'Potential integer overflow when adding to user balances without using SafeMath.',
        codeSnippet: 'balances[to] += amount;',
        lineNumber: 10,
        remediation: 'Use Solidity 0.8.x built-in overflow checks or explicitly use SafeMath library.',
        createdAt: '2024-11-21T10:15:00Z',
    },
    {
        id: 'bug-3',
        severity: BugSeverityEnum.Medium,
        title: 'Missing Event Emission',
        description: 'The transfer function does not emit an event, making it difficult to track transfers off-chain.',
        codeSnippet: 'function transfer(address to, uint256 amount) public { ... }',
        lineNumber: 7,
        remediation: 'Add an event Transfer(address indexed from, address indexed to, uint256 value) and emit it after successful transfers.',
        createdAt: '2024-11-21T10:30:00Z',
    },
    {
        id: 'bug-4',
        severity: BugSeverityEnum.Low,
        title: 'Missing Zero Address Check',
        description: 'The function does not check if the recipient address is the zero address.',
        codeSnippet: 'function transfer(address to, uint256 amount) public {',
        lineNumber: 7,
        remediation: 'Add require(to != address(0), "Cannot transfer to zero address");',
        createdAt: '2024-11-21T10:45:00Z',
    },
    {
        id: 'bug-5',
        severity: BugSeverityEnum.Informational,
        title: 'Code Style: Function Visibility',
        description: 'Consider making internal functions explicit for better code clarity.',
        remediation: 'Use explicit visibility modifiers for all functions.',
        createdAt: '2024-11-21T11:00:00Z',
    },
];

// Mock Public Metadata
export const mockPublicMetadata: PublicMetadata = {
    bugCounts: {
        critical: 1,
        high: 1,
        medium: 1,
        low: 1,
        informational: 1,
    },
    totalBugs: 5,
    auditorInfo: {
        id: 'auditor-1',
        name: 'Bob Smith',
        address: '0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199',
        reputation: 98,
        totalAudits: 127,
    },
    timestamp: '2024-11-21T12:00:00Z',
    submissionHash: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
    summary: 'This audit identified 5 issues across all severity levels. The most critical issue is a reentrancy vulnerability that should be addressed immediately. Overall, the contract structure is sound but requires important security fixes.',
};

// Mock Audit Report
export const mockAuditReport: AuditReport = {
    id: 'report-1',
    contractId: 'contract-1',
    auditorId: 'auditor-1',
    auditorUAL: '0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199',
    publicMetadata: mockPublicMetadata,
    privateReport: {
        reportHash: '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
        isLocked: true,
        price: '0.05', // 0.05 ETH
        bugs: mockBugs,
    },
    publishedAt: '2024-11-21T12:00:00Z',
    isPurchased: false,
};

// Mock User Stats
export const mockUserStats: UserStats = {
    totalSubmissions: 3,
    pendingAudits: 1,
    completedAudits: 1,
    totalSpent: '0.05',
};

// Mock Auditor Stats
export const mockAuditorStats: AuditorStats = {
    totalAudits: 127,
    activeAudits: 2,
    completedAudits: 125,
    totalEarnings: '6.35',
    averageRating: 4.8,
    reputation: 98,
};

// Helper function to get mock contract by ID
export function getMockContractById(id: string): Contract | undefined {
    return mockContracts.find(c => c.id === id);
}

// Helper function to get mock bugs for a contract
export function getMockBugsByContractId(contractId: string): Bug[] {
    if (contractId === 'contract-1') {
        return mockBugs;
    }
    return [];
}
