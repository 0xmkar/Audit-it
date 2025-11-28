/**
 * Audits API Routes
 */
import express from 'express';
import { auditQueries, contractQueries, bugQueries } from '../database/db.js';
import { validateBugData } from '../utils/validators.js';

const router = express.Router();

/**
 * GET /api/audits/pending
 * Get all pending audits for auditors to claim
 */
router.get('/pending', async (req, res) => {
  try {
    const { page = 1, pageSize = 10 } = req.query;

    const pendingAudits = auditQueries.getPending();

    // Enrich with contract data
    const enrichedAudits = pendingAudits.map(audit => {
      const contract = contractQueries.getById(audit.contract_id);
      return {
        ...audit,
        contract: contract ? {
          id: contract.id.toString(),
          name: contract.name,
          description: contract.description,
          blockchain: contract.blockchain,
          urgency: contract.urgency,
          submittedAt: contract.submitted_at
        } : null
      };
    });

    // Pagination
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + parseInt(pageSize);
    const paginatedAudits = enrichedAudits.slice(startIndex, endIndex);

    res.json({
      data: paginatedAudits.map(a => ({
        id: a.id.toString(),
        contractId: a.contract_id.toString(),
        status: a.status,
        createdAt: a.created_at,
        contract: a.contract
      })),
      total: enrichedAudits.length,
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      totalPages: Math.ceil(enrichedAudits.length / pageSize)
    });

  } catch (error) {
    console.error('Error fetching pending audits:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/audits/:id/claim
 * Auditor claims an audit
 */
router.post('/:id/claim', async (req, res) => {
  try {
    const { id } = req.params;
    const { auditorId } = req.body;

    if (!auditorId) {
      return res.status(400).json({
        success: false,
        error: 'Auditor ID is required'
      });
    }

    const audit = auditQueries.getById(parseInt(id));

    if (!audit) {
      return res.status(404).json({
        success: false,
        error: 'Audit not found'
      });
    }

    if (audit.status !== 'pending') {
      return res.status(400).json({
        success: false,
        error: 'Audit is not available for claiming'
      });
    }

    // Claim the audit
    auditQueries.claimAudit(parseInt(id), auditorId, auditorId);

    // Update contract status
    contractQueries.updateStatus(audit.contract_id, 'in_progress');
    contractQueries.updateAuditor(audit.contract_id, auditorId);

    const updatedAudit = auditQueries.getById(parseInt(id));
    const contract = contractQueries.getById(audit.contract_id);

    res.json({
      success: true,
      message: 'Audit claimed successfully',
      data: {
        id: updatedAudit.id.toString(),
        contractId: updatedAudit.contract_id.toString(),
        auditorId: updatedAudit.auditor_id,
        status: updatedAudit.status,
        claimedAt: updatedAudit.claimed_at,
        contract: {
          id: contract.id.toString(),
          name: contract.name,
          description: contract.description,
          code: contract.code,
          blockchain: contract.blockchain
        }
      }
    });

  } catch (error) {
    console.error('Error claiming audit:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/audits/auditor/:auditorId/active
 * Get auditor's active audits
 */
router.get('/auditor/:auditorId/active', async (req, res) => {
  try {
    const { auditorId } = req.params;
    const { page = 1, pageSize = 10 } = req.query;

    const activeAudits = auditQueries.getByAuditorActive(auditorId);

    // Enrich with contract data
    const enrichedAudits = activeAudits.map(audit => {
      const contract = contractQueries.getById(audit.contract_id);
      return {
        ...audit,
        contract
      };
    });

    // Pagination
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + parseInt(pageSize);
    const paginatedAudits = enrichedAudits.slice(startIndex, endIndex);

    res.json({
      data: paginatedAudits.map(a => ({
        id: a.id.toString(),
        contractId: a.contract_id.toString(),
        status: a.status,
        claimedAt: a.claimed_at,
        contract: a.contract ? {
          id: a.contract.id.toString(),
          name: a.contract.name,
          description: a.contract.description,
          code: a.contract.code,
          blockchain: a.contract.blockchain,
          urgency: a.contract.urgency
        } : null
      })),
      total: enrichedAudits.length,
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      totalPages: Math.ceil(enrichedAudits.length / pageSize)
    });

  } catch (error) {
    console.error('Error fetching active audits:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/audits/auditor/:auditorId/completed
 * Get auditor's completed audits
 */
router.get('/auditor/:auditorId/completed', async (req, res) => {
  try {
    const { auditorId } = req.params;
    const { page = 1, pageSize = 10 } = req.query;

    const completedAudits = auditQueries.getByAuditorCompleted(auditorId);

    // Enrich with contract data
    const enrichedAudits = completedAudits.map(audit => {
      const contract = contractQueries.getById(audit.contract_id);
      return {
        ...audit,
        contract
      };
    });

    // Pagination
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + parseInt(pageSize);
    const paginatedAudits = enrichedAudits.slice(startIndex, endIndex);

    res.json({
      data: paginatedAudits.map(a => ({
        id: a.id.toString(),
        contractId: a.contract_id.toString(),
        status: a.status,
        claimedAt: a.claimed_at,
        completedAt: a.completed_at,
        contract: a.contract ? {
          id: a.contract.id.toString(),
          name: a.contract.name,
          blockchain: a.contract.blockchain
        } : null
      })),
      total: enrichedAudits.length,
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      totalPages: Math.ceil(enrichedAudits.length / pageSize)
    });

  } catch (error) {
    console.error('Error fetching completed audits:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/audits/:id/bugs
 * Submit bugs for an audit
 */
router.post('/:id/bugs', async (req, res) => {
  try {
    const { id } = req.params;
    const { bugs } = req.body;

    if (!bugs || !Array.isArray(bugs) || bugs.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Bugs array is required'
      });
    }

    const audit = auditQueries.getById(parseInt(id));

    if (!audit) {
      return res.status(404).json({
        success: false,
        error: 'Audit not found'
      });
    }

    // Validate all bugs
    const validationErrors = [];
    bugs.forEach((bug, index) => {
      const validation = validateBugData(bug);
      if (!validation.valid) {
        validationErrors.push({
          index,
          errors: validation.errors
        });
      }
    });

    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Validation errors',
        details: validationErrors
      });
    }

    // Insert all bugs
    const insertedBugs = bugs.map(bug => {
      const result = bugQueries.insert({
        audit_id: parseInt(id),
        severity: bug.severity,
        title: bug.title,
        description: bug.description,
        code_snippet: bug.codeSnippet || null,
        line_number: bug.lineNumber || null,
        remediation: bug.remediation
      });
      return result.lastInsertRowid;
    });

    res.json({
      success: true,
      message: `${insertedBugs.length} bugs added successfully`,
      data: insertedBugs.map(id => bugQueries.getById(id)).map(b => ({
        id: b.id.toString(),
        severity: b.severity,
        title: b.title,
        description: b.description,
        codeSnippet: b.code_snippet,
        lineNumber: b.line_number,
        remediation: b.remediation,
        createdAt: b.created_at
      }))
    });

  } catch (error) {
    console.error('Error submitting bugs:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/audits/:id/bugs
 * Get bugs for an audit
 */
router.get('/:id/bugs', async (req, res) => {
  try {
    const { id } = req.params;

    const audit = auditQueries.getById(parseInt(id));

    if (!audit) {
      return res.status(404).json({
        success: false,
        error: 'Audit not found'
      });
    }

    const bugs = bugQueries.getByAuditId(parseInt(id));

    res.json({
      success: true,
      data: bugs.map(b => ({
        id: b.id.toString(),
        severity: b.severity,
        title: b.title,
        description: b.description,
        codeSnippet: b.code_snippet,
        lineNumber: b.line_number,
        remediation: b.remediation,
        createdAt: b.created_at
      }))
    });

  } catch (error) {
    console.error('Error fetching bugs:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
