# Audit Platform Backend - API Documentation

## Base URL
```
http://localhost:3000/api
```

## Response Format

All responses follow this structure:

**Success:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional message"
}
```

**Error:**
```json
{
  "success": false,
  "error": "Error message",
  "errors": ["Validation error 1", "Validation error 2"]
}
```

---

## Contracts API

### Submit Contract for Audit

**POST** `/api/contracts`

Submit a smart contract for security audit. Creates a DKG asset asynchronously.

**Request Body:**
```json
{
  "name": "MyToken",
  "description": "ERC20 token contract for...",
  "code": "pragma solidity ^0.8.0; contract MyToken { ... }",
  "blockchain": "ethereum",
  "urgency": "normal",
  "userId": "user_wallet_address",
  "submittedBy": "user_wallet_address",
  "fileName": "MyToken.sol",
  "fileSize": 1024
}
```

**Fields:**
- `name` (required) - Contract name (min 2 chars)
- `description` (required) - Description (min 10 chars)
- `code` (required) - Contract source code
- `blockchain` (required) - One of: `ethereum`, `polygon`, `solana`, `arbitrum`, `optimism`, `other`
- `urgency` (required) - One of: `normal`, `high`, `critical`
- `userId` (required) - User identifier
- `submittedBy` (required) - Wallet address
- `fileName` (optional) - Original filename
- `fileSize` (optional) - File size in bytes

**Response (Immediate):**
```json
{
  "success": true,
  "message": "Contract submitted, DKG publishing in progress",
  "data": {
    "id": "1",
    "operationId": "contract-1732812345000-mytoken",
    "status": "publishing"
  }
}
```

### Check Publishing Status

**GET** `/api/contracts/status/:operationId`

Poll this endpoint to check if DKG publishing is complete.

**Response (Publishing):**
```json
{
  "success": true,
  "status": "publishing",
  "message": "DKG asset publishing in progress",
  "data": {
    "id": "1"
  }
}
```

**Response (Completed):**
```json
{
  "success": true,
  "status": "completed",
  "ual": "did:dkg:otp:20430/0x123.../456",
  "datasetRoot": "0xabc...",
  "data": {
    "id": "1",
    "name": "MyToken",
    "ual": "did:dkg:otp:20430/0x123.../456"
  }
}
```

### Get Contract by ID

**GET** `/api/contracts/:id`

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "1",
    "name": "MyToken",
    "code": "pragma solidity...",
    "description": "ERC20 token contract",
    "blockchain": "ethereum",
    "urgency": "normal",
    "status": "pending",
    "userId": "user123",
    "submittedBy": "0x123...",
    "submittedAt": "2025-11-28T10:00:00.000Z",
    "ual": "did:dkg:otp:20430/0x123.../456",
    "explorerUrl": "https://dkg-testnet.origintrail.io/explore?ual=..."
  }
}
```

### Get User's Contracts

**GET** `/api/contracts/user/:userId?page=1&pageSize=10`

**Response:**
```json
{
  "data": [
    {
      "id": "1",
      "name": "MyToken",
      "description": "...",
      "blockchain": "ethereum",
      "urgency": "normal",
      "status": "completed",
      "submittedAt": "2025-11-28T10:00:00.000Z",
      "ual": "did:dkg:otp:20430/0x123.../456"
    }
  ],
  "total": 15,
  "page": 1,
  "pageSize": 10,
  "totalPages": 2
}
```

---

## Audits API

### Get Pending Audits

**GET** `/api/audits/pending?page=1&pageSize=10`

List of audits available for claiming by auditors.

**Response:**
```json
{
  "data": [
    {
      "id": "1",
      "contractId": "1",
      "status": "pending",
      "createdAt": "2025-11-28T10:00:00.000Z",
      "contract": {
        "id": "1",
        "name": "MyToken",
        "description": "...",
        "blockchain": "ethereum",
        "urgency": "normal",
        "submittedAt": "2025-11-28T10:00:00.000Z"
      }
    }
  ],
  "total": 5,
  "page": 1,
  "pageSize": 10,
  "totalPages": 1
}
```

### Claim Audit

**POST** `/api/audits/:id/claim`

Auditor claims an audit for review.

**Request Body:**
```json
{
  "auditorId": "auditor_wallet_address"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Audit claimed successfully",
  "data": {
    "id": "1",
    "contractId": "1",
    "auditorId": "0xauditor...",
    "status": "in_progress",
    "claimedAt": "2025-11-28T10:30:00.000Z",
    "contract": {
      "id": "1",
      "name": "MyToken",
      "description": "...",
      "code": "pragma solidity...",
      "blockchain": "ethereum"
    }
  }
}
```

### Get Active Audits

**GET** `/api/audits/auditor/:auditorId/active?page=1&pageSize=10`

Get auditor's currently active audits.

### Get Completed Audits

**GET** `/api/audits/auditor/:auditorId/completed?page=1&pageSize=10`

Get auditor's completed audits.

### Submit Bugs

**POST** `/api/audits/:id/bugs`

Submit bug findings for an audit.

**Request Body:**
```json
{
  "bugs": [
    {
      "severity": "critical",
      "title": "Reentrancy Vulnerability",
      "description": "The contract is vulnerable to reentrancy attacks...",
      "codeSnippet": "function withdraw() public { ... }",
      "lineNumber": 42,
      "remediation": "Use checks-effects-interactions pattern and add reentrancy guard"
    },
    {
      "severity": "high",
      "title": "Integer Overflow",
      "description": "...",
      "remediation": "Use SafeMath library"
    }
  ]
}
```

**Bug Fields:**
- `severity` (required) - One of: `critical`, `high`, `medium`, `low`, `informational`
- `title` (required) - Bug title (min 3 chars)
- `description` (required) - Description (min 10 chars)
- `remediation` (required) - How to fix (min 10 chars)
- `codeSnippet` (optional) - Vulnerable code
- `lineNumber` (optional) - Line number

**Response:**
```json
{
  "success": true,
  "message": "2 bugs added successfully",
  "data": [
    {
      "id": "1",
      "severity": "critical",
      "title": "Reentrancy Vulnerability",
      "description": "...",
      "codeSnippet": "...",
      "lineNumber": 42,
      "remediation": "...",
      "createdAt": "2025-11-28T11:00:00.000Z"
    }
  ]
}
```

### Get Audit Bugs

**GET** `/api/audits/:id/bugs`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "severity": "critical",
      "title": "Reentrancy Vulnerability",
      "description": "...",
      "codeSnippet": "...",
      "lineNumber": 42,
      "remediation": "...",
      "createdAt": "2025-11-28T11:00:00.000Z"
    }
  ]
}
```

---

## Reports API

### Publish Audit Report

**POST** `/api/audits/:id/publish`

Publish audit report to DKG. Creates a knowledge asset with public/private data.

**Request Body:**
```json
{
  "summary": "Security audit completed. Found 2 critical and 3 high severity issues...",
  "price": "1000000000000000000"
}
```

**Fields:**
- `summary` (required) - Executive summary (min 20 chars)
- `price` (required) - Price in wei/smallest unit

**Response (Immediate):**
```json
{
  "success": true,
  "message": "Audit report published, DKG publishing in progress",
  "data": {
    "id": "1",
    "operationId": "report-1732812345000-1",
    "status": "publishing"
  }
}
```

### Check Report Publishing Status

**GET** `/api/reports/status/:operationId`

Same pattern as contract status polling.

### Get Report

**GET** `/api/reports/:id?userId=user123`

Returns full report if user has purchased, otherwise public metadata only.

**Headers (Alternative):**
```
X-User-Id: user_wallet_address
```

**Response (Not Purchased):**
```json
{
  "success": true,
  "data": {
    "id": "1",
    "contractId": "1",
    "auditorId": "0xauditor...",
    "auditorUAL": "0xauditor...",
    "publicMetadata": {
      "bugCounts": {
        "critical": 2,
        "high": 3,
        "medium": 1,
        "low": 0,
        "informational": 2
      },
      "totalBugs": 8,
      "auditorInfo": {
        "id": "0xauditor...",
        "name": "Auditor",
        "address": "0xauditor...",
        "reputation": 95,
        "totalAudits": 10
      },
      "timestamp": "2025-11-28T12:00:00.000Z",
      "submissionHash": "did:dkg:otp:20430/0x123.../456",
      "summary": "Security audit completed. Found issues..."
    },
    "privateReport": {
      "reportHash": "0xreport...",
      "isLocked": true,
      "price": "1000000000000000000",
      "bugs": []
    },
    "publishedAt": "2025-11-28T12:00:00.000Z",
    "isPurchased": false,
    "ual": "did:dkg:otp:20430/0x789.../012",
    "explorerUrl": "https://dkg-testnet.origintrail.io/explore?ual=..."
  }
}
```

**Response (Purchased):**
Same structure but `isPurchased: true` and `bugs` array contains full bug details.

### Get Public Metadata

**GET** `/api/audits/:id/metadata`

Returns only public metadata without access control check.

---

## Payments API

### Request Payment

**POST** `/api/payments/request`

Initialize payment for a report.

**Request Body:**
```json
{
  "reportId": "1",
  "userId": "user_wallet_address"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment requested",
  "data": {
    "id": "1",
    "reportId": "1",
    "userId": "user123",
    "amount": "1000000000000000000",
    "status": "pending",
    "invoice": "lnbc1732812345000",
    "createdAt": "2025-11-28T12:30:00.000Z"
  }
}
```

### Verify Payment

**GET** `/api/payments/:id/verify`

Verify payment completion (currently simulated).

**Response:**
```json
{
  "success": true,
  "message": "Payment verified",
  "data": {
    "id": "1",
    "reportId": "1",
    "userId": "user123",
    "amount": "1000000000000000000",
    "status": "completed",
    "paymentHash": "hash_1732812345000",
    "completedAt": "2025-11-28T12:31:00.000Z"
  }
}
```

### Check Payment Status

**GET** `/api/payments/:id/status`

---

## Statistics API

### Get User Statistics

**GET** `/api/users/:userId/stats`

**Response:**
```json
{
  "success": true,
  "data": {
    "totalSubmissions": 5,
    "pendingAudits": 2,
    "completedAudits": 3,
    "totalSpent": "0"
  }
}
```

### Get Auditor Statistics

**GET** `/api/auditors/:auditorId/stats`

**Response:**
```json
{
  "success": true,
  "data": {
    "totalAudits": 10,
    "activeAudits": 2,
    "completedAudits": 8,
    "totalEarnings": "0",
    "averageRating": 4.8,
    "reputation": 95
  }
}
```

---

## Frontend Integration Example

```typescript
// Submit contract
const submitContract = async (contractData) => {
  const response = await fetch('http://localhost:3000/api/contracts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(contractData)
  });
  
  const { data } = await response.json();
  
  // Poll for status
  const pollStatus = async () => {
    const statusRes = await fetch(
      `http://localhost:3000/api/contracts/status/${data.operationId}`
    );
    const status = await statusRes.json();
    
    if (status.status === 'completed') {
      console.log('UAL:', status.ual);
      return status;
    } else if (status.status === 'failed') {
      throw new Error('Publishing failed');
    } else {
      // Still publishing, poll again in 5 seconds
      await new Promise(resolve => setTimeout(resolve, 5000));
      return pollStatus();
    }
  };
  
  return pollStatus();
};
```

---

## Error Codes

- `400` - Bad Request (validation errors)
- `404` - Not Found
- `500` - Internal Server Error
- `501` - Not Implemented (PDF download)

---

## DKG Integration

All contracts and reports are published to the OriginTrail DKG as verifiable knowledge assets:

- **UAL Format**: `did:dkg:otp:20430/0xcontract.../tokenId`
- **Explorer**: https://dkg-testnet.origintrail.io/explore
- **Publishing Time**: 30-60 seconds typically
- **Status Polling**: Poll every 5 seconds while status is "publishing"

## Notes

- All timestamps are in ISO 8601 format (UTC)
- IDs are returned as strings
- Pagination defaults: page=1, pageSize=10
- DKG publishing is asynchronous - always use status polling
- Payment integration uses placeholders - ready for LN402 integration
