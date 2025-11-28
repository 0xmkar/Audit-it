import { z } from 'zod';
import { SUPPORTED_FILE_EXTENSIONS, UPLOAD_MAX_SIZE } from './constants';

// Contract Submission Schema
export const contractSubmissionSchema = z.object({
    name: z.string()
        .min(3, 'Contract name must be at least 3 characters')
        .max(100, 'Contract name must be less than 100 characters'),
    description: z.string()
        .min(10, 'Description must be at least 10 characters')
        .max(1000, 'Description must be less than 1000 characters'),
    blockchain: z.enum(['ethereum', 'polygon', 'solana', 'arbitrum', 'optimism', 'other']),
    urgency: z.enum(['normal', 'high', 'critical']),
    code: z.string()
        .min(10, 'Code must be at least 10 characters'),
});

export type ContractSubmissionSchema = z.infer<typeof contractSubmissionSchema>;

// Bug Entry Schema
export const bugEntrySchema = z.object({
    title: z.string()
        .min(5, 'Title must be at least 5 characters')
        .max(200, 'Title must be less than 200 characters'),
    severity: z.enum(['critical', 'high', 'medium', 'low', 'informational']),
    description: z.string()
        .min(20, 'Description must be at least 20 characters')
        .max(2000, 'Description must be less than 2000 characters'),
    codeSnippet: z.string().optional(),
    lineNumber: z.number().int().positive().optional(),
    remediation: z.string()
        .min(20, 'Remediation must be at least 20 characters')
        .max(2000, 'Remediation must be less than 2000 characters'),
});

export type BugEntrySchema = z.infer<typeof bugEntrySchema>;

// Publish Audit Schema
export const publishAuditSchema = z.object({
    price: z.string()
        .refine((val) => {
            const num = parseFloat(val);
            return !isNaN(num) && num > 0;
        }, 'Price must be a positive number'),
    summary: z.string()
        .min(50, 'Summary must be at least 50 characters')
        .max(500, 'Summary must be less than 500 characters'),
});

export type PublishAuditSchema = z.infer<typeof publishAuditSchema>;

// File validation
export function validateFile(file: File): { valid: boolean; error?: string } {
    // Check file size
    if (file.size > UPLOAD_MAX_SIZE) {
        return {
            valid: false,
            error: `File size must be less than ${UPLOAD_MAX_SIZE / 1024 / 1024}MB`,
        };
    }

    // Check file extension
    const fileName = file.name.toLowerCase();
    const hasValidExtension = SUPPORTED_FILE_EXTENSIONS.some(ext =>
        fileName.endsWith(ext.toLowerCase())
    );

    if (!hasValidExtension) {
        return {
            valid: false,
            error: `File type not supported. Supported types: ${SUPPORTED_FILE_EXTENSIONS.join(', ')}`,
        };
    }

    return { valid: true };
}

// Email validation (optional)
export const emailSchema = z.string().email('Invalid email address');

// Ethereum address validation
export const addressSchema = z.string().regex(
    /^0x[a-fA-F0-9]{40}$/,
    'Invalid Ethereum address'
);

// Custom validator for code content
export function validateCodeContent(code: string): { valid: boolean; error?: string } {
    // Check if code is not just whitespace
    if (code.trim().length === 0) {
        return { valid: false, error: 'Code cannot be empty' };
    }

    // Check for minimum meaningful content
    if (code.trim().length < 10) {
        return { valid: false, error: 'Code must contain at least 10 characters' };
    }

    return { valid: true };
}
