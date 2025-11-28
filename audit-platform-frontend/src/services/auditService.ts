import api, { handleApiError } from './api';
import type {
    Contract,
    ContractSubmissionForm,
    AuditReport,
    Bug,
    BugEntryForm,
    PublicMetadata,
    Payment,
    ApiResponse,
    PaginatedResponse,
    UserStats,
    AuditorStats,
    ContractFilters,
    SortConfig,
} from '../types';

/**
 * Submit a new contract for audit
 */
export async function submitContract(data: ContractSubmissionForm): Promise<ApiResponse<Contract>> {
    try {
        const response = await api.post('/contracts', data);
        return response.data;
    } catch (error) {
        throw new Error(handleApiError(error));
    }
}

/**
 * Get all contracts for a specific user
 */
export async function getUserContracts(
    userId: string,
    filters?: ContractFilters,
    sort?: SortConfig,
    page: number = 1,
    pageSize: number = 10
): Promise<PaginatedResponse<Contract>> {
    try {
        const response = await api.get(`/contracts/user/${userId}`, {
            params: { ...filters, ...sort, page, pageSize },
        });
        return response.data;
    } catch (error) {
        throw new Error(handleApiError(error));
    }
}

/**
 * Get a specific contract by ID
 */
export async function getContractById(contractId: string): Promise<ApiResponse<Contract>> {
    try {
        const response = await api.get(`/contracts/${contractId}`);
        return response.data;
    } catch (error) {
        throw new Error(handleApiError(error));
    }
}

/**
 * Get pending audits (for auditors)
 */
export async function getPendingAudits(
    page: number = 1,
    pageSize: number = 10
): Promise<PaginatedResponse<Contract>> {
    try {
        const response = await api.get('/audits/pending', {
            params: { page, pageSize },
        });
        return response.data;
    } catch (error) {
        throw new Error(handleApiError(error));
    }
}

/**
 * Claim an audit (auditor claims a pending audit)
 */
export async function claimAudit(auditId: string, auditorId: string): Promise<ApiResponse<Contract>> {
    try {
        const response = await api.post(`/audits/${auditId}/claim`, { auditorId });
        return response.data;
    } catch (error) {
        throw new Error(handleApiError(error));
    }
}

/**
 * Get auditor's active audits
 */
export async function getAuditorActiveAudits(
    auditorId: string,
    page: number = 1,
    pageSize: number = 10
): Promise<PaginatedResponse<Contract>> {
    try {
        const response = await api.get(`/audits/auditor/${auditorId}/active`, {
            params: { page, pageSize },
        });
        return response.data;
    } catch (error) {
        throw new Error(handleApiError(error));
    }
}

/**
 * Submit bugs for an audit
 */
export async function submitBugs(auditId: string, bugs: BugEntryForm[]): Promise<ApiResponse<Bug[]>> {
    try {
        const response = await api.post(`/audits/${auditId}/bugs`, { bugs });
        return response.data;
    } catch (error) {
        throw new Error(handleApiError(error));
    }
}

/**
 * Get bugs for a specific audit
 */
export async function getAuditBugs(auditId: string): Promise<ApiResponse<Bug[]>> {
    try {
        const response = await api.get(`/audits/${auditId}/bugs`);
        return response.data;
    } catch (error) {
        throw new Error(handleApiError(error));
    }
}

/**
 * Publish an audit report
 */
export async function publishAudit(
    auditId: string,
    price: string,
    summary: string
): Promise<ApiResponse<AuditReport>> {
    try {
        const response = await api.post(`/audits/${auditId}/publish`, {
            price,
            summary,
        });
        return response.data;
    } catch (error) {
        throw new Error(handleApiError(error));
    }
}

/**
 * Get public metadata for an audit
 */
export async function getPublicMetadata(auditId: string): Promise<ApiResponse<PublicMetadata>> {
    try {
        const response = await api.get(`/audits/${auditId}/metadata`);
        return response.data;
    } catch (error) {
        throw new Error(handleApiError(error));
    }
}

/**
 * Get audit report (includes private data if purchased)
 */
export async function getAuditReport(reportId: string): Promise<ApiResponse<AuditReport>> {
    try {
        const response = await api.get(`/reports/${reportId}`);
        return response.data;
    } catch (error) {
        throw new Error(handleApiError(error));
    }
}

/**
 * Request payment for a report (initialize LN402 payment)
 */
export async function requestPayment(reportId: string, userId: string): Promise<ApiResponse<Payment>> {
    try {
        const response = await api.post('/payments/request', {
            reportId,
            userId,
        });
        return response.data;
    } catch (error) {
        throw new Error(handleApiError(error));
    }
}

/**
 * Verify payment completion
 */
export async function verifyPayment(paymentId: string): Promise<ApiResponse<Payment>> {
    try {
        const response = await api.get(`/payments/${paymentId}/verify`);
        return response.data;
    } catch (error) {
        throw new Error(handleApiError(error));
    }
}

/**
 * Check payment status
 */
export async function checkPaymentStatus(paymentId: string): Promise<ApiResponse<Payment>> {
    try {
        const response = await api.get(`/payments/${paymentId}/status`);
        return response.data;
    } catch (error) {
        throw new Error(handleApiError(error));
    }
}

/**
 * Get user statistics
 */
export async function getUserStats(userId: string): Promise<ApiResponse<UserStats>> {
    try {
        const response = await api.get(`/users/${userId}/stats`);
        return response.data;
    } catch (error) {
        throw new Error(handleApiError(error));
    }
}

/**
 * Get auditor statistics
 */
export async function getAuditorStats(auditorId: string): Promise<ApiResponse<AuditorStats>> {
    try {
        const response = await api.get(`/auditors/${auditorId}/stats`);
        return response.data;
    } catch (error) {
        throw new Error(handleApiError(error));
    }
}

/**
 * Get auditor's completed audits
 */
export async function getAuditorCompletedAudits(
    auditorId: string,
    page: number = 1,
    pageSize: number = 10
): Promise<PaginatedResponse<AuditReport>> {
    try {
        const response = await api.get(`/audits/auditor/${auditorId}/completed`, {
            params: { page, pageSize },
        });
        return response.data;
    } catch (error) {
        throw new Error(handleApiError(error));
    }
}

/**
 * Download audit report PDF
 */
export async function downloadAuditReport(reportId: string): Promise<Blob> {
    try {
        const response = await api.get(`/reports/${reportId}/download`, {
            responseType: 'blob',
        });
        return response.data;
    } catch (error) {
        throw new Error(handleApiError(error));
    }
}
