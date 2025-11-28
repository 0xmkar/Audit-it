/**
 * Reports API Routes
 */
import express from 'express';
import crypto from 'crypto';
import { reportQueries, auditQueries, contractQueries, bugQueries, purchaseQueries } from '../database/db.js';
import dkgjsService from '../services/dkgjs-service.js';
import { reportToJSONLD } from '../utils/jsonld-converter.js';
import { validateReportData } from '../utils/validators.js';

const router = express.Router();

// Store in-flight operations
const publishOperations = new Map();

/**
 * POST /api/audits/:id/publish
 * Publish an audit report to DKG
 */
router.post('/:id/publish', async (req, res) => {
  try {
    const { id } = req.params;
    const { price, summary } = req.body;

    // Validate input
    const validation = validateReportData({ price, summary });
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        errors: validation.errors
      });
    }

    const audit = auditQueries.getById(parseInt(id));

    if (!audit) {
      return res.status(404).json({
        success: false,
        error: 'Audit not found'
      });
    }

    if (audit.status !== 'in_progress') {
      return res.status(400).json({
        success: false,
        error: 'Audit must be in progress to publish'
      });
    }

    const contract = contractQueries.getById(audit.contract_id);
    const bugs = bugQueries.getByAuditId(parseInt(id));

    // Generate report hash
    const reportContent = JSON.stringify({ bugs, summary, auditId: id });
    const reportHash = crypto.createHash('sha256').update(reportContent).digest('hex');

    console.log(`\n📝 Publishing audit report for contract: ${contract.name}`);

    // Generate operation ID
    const operationId = `report-${Date.now()}-${id}`;

    // Save report to database
    const dbReport = {
      contract_id: contract.id,
      audit_id: parseInt(id),
      auditor_id: audit.auditor_id,
      auditor_ual: audit.auditor_ual || audit.auditor_id,
      summary: summary,
      price: price,
      report_hash: reportHash,
      is_locked: 1,
      publish_status: 'publishing',
      operation_id: operationId
    };

    const result = reportQueries.insert(dbReport);
    const reportId = result.lastInsertRowid;

    // Prepare data for JSON-LD
    const reportData = {
      id: reportId,
      auditId: parseInt(id),
      auditorUal: audit.auditor_ual || audit.auditor_id,
      summary: summary,
      price: price,
      reportHash: reportHash,
      isLocked: true,
      publishedAt: new Date().toISOString()
    };

    // Convert to JSON-LD
    const jsonldContent = reportToJSONLD(reportData, contract, bugs);
    console.log('📄 JSON-LD generated');

    // Start async DKG publish
    const publishResult = await dkgjsService.publishAssetAsync(jsonldContent, 6);

    if (!publishResult.success) {
      reportQueries.updatePublishStatus(reportId, 'failed');
      return res.status(500).json({
        success: false,
        error: 'Failed to start DKG publishing: ' + publishResult.error
      });
    }

    // Store the promise for status checking
    publishOperations.set(operationId, {
      promise: publishResult.promise,
      reportId: reportId,
      startedAt: new Date().toISOString()
    });

    console.log(`✅ Report saved with ID: ${reportId}`);
    console.log(`⏳ DKG publishing in progress. Operation ID: ${operationId}\n`);

    // Return immediately
    res.json({
      success: true,
      message: 'Audit report published, DKG publishing in progress',
      data: {
        id: reportId.toString(),
        operationId: operationId,
        status: 'publishing'
      }
    });

    // Handle publish completion in background
    dkgjsService.waitForAssetPublish(publishResult.promise).then(publishComplete => {
      if (publishComplete.success) {
        reportQueries.updatePublishStatus(
          reportId,
          'completed',
          publishComplete.ual,
          publishComplete.datasetRoot
        );
        // Update audit and contract status
        auditQueries.completeAudit(parseInt(id));
        contractQueries.updateStatus(contract.id, 'completed');
        console.log(`✅ Report ${reportId} published successfully. UAL: ${publishComplete.ual}`);
      } else {
        reportQueries.updatePublishStatus(reportId, 'failed');
        console.error(`❌ Report ${reportId} publishing failed:`, publishComplete.error);
      }
      publishOperations.delete(operationId);
    }).catch(error => {
      reportQueries.updatePublishStatus(reportId, 'failed');
      console.error(`❌ Report ${reportId} publishing error:`, error.message);
      publishOperations.delete(operationId);
    });

  } catch (error) {
    console.error('Error publishing report:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/reports/status/:operationId
 * Check report DKG publishing status
 */
router.get('/status/:operationId', async (req, res) => {
  try {
    const { operationId } = req.params;

    const report = reportQueries.getByOperationId(operationId);

    if (!report) {
      return res.status(404).json({
        success: false,
        error: 'Operation not found'
      });
    }

    if (report.publish_status === 'completed') {
      return res.json({
        success: true,
        status: 'completed',
        ual: report.ual,
        datasetRoot: report.dataset_root,
        data: {
          id: report.id.toString(),
          ual: report.ual
        }
      });
    }

    if (report.publish_status === 'failed') {
      return res.json({
        success: false,
        status: 'failed',
        error: 'Asset publishing failed'
      });
    }

    res.json({
      success: true,
      status: 'publishing',
      message: 'DKG asset publishing in progress',
      data: {
        id: report.id.toString()
      }
    });

  } catch (error) {
    console.error('Error checking status:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/reports/:id
 * Get report (includes full data if user has purchased, otherwise public metadata only)
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.query.userId || req.headers['x-user-id']; // Support both methods

    const report = reportQueries.getById(parseInt(id));

    if (!report) {
      return res.status(404).json({
        success: false,
        error: 'Report not found'
      });
    }

    const audit = auditQueries.getById(report.audit_id);
    const contract = contractQueries.getById(report.contract_id);
    const bugs = bugQueries.getByAuditId(report.audit_id);
    const severityDistribution = bugQueries.getSeverityDistribution(report.audit_id);

    // Check if user has purchased
    const isPurchased = userId ? purchaseQueries.hasPurchased(parseInt(id), userId) : false;

    // Public metadata (always visible)
    const publicMetadata = {
      bugCounts: severityDistribution,
      totalBugs: bugs.length,
      auditorInfo: {
        id: report.auditor_id,
        name: 'Auditor', // In a real app, fetch from user profile
        address: report.auditor_ual,
        reputation: 95, // Placeholder
        totalAudits: 10 // Placeholder
      },
      timestamp: report.published_at,
      submissionHash: contract.ual || '',
      summary: report.summary
    };

    // Response structure
    const response = {
      success: true,
      data: {
        id: report.id.toString(),
        contractId: report.contract_id.toString(),
        auditorId: report.auditor_id,
        auditorUAL: report.auditor_ual,
        publicMetadata: publicMetadata,
        privateReport: {
          reportHash: report.report_hash,
          isLocked: !isPurchased,
          price: report.price,
          bugs: isPurchased ? bugs.map(b => ({
            id: b.id.toString(),
            severity: b.severity,
            title: b.title,
            description: b.description,
            codeSnippet: b.code_snippet,
            lineNumber: b.line_number,
            remediation: b.remediation,
            createdAt: b.created_at
          })) : []
        },
        publishedAt: report.published_at,
        isPurchased: isPurchased,
        ual: report.ual,
        explorerUrl: report.ual ? `https://dkg-testnet.origintrail.io/explore?ual=${encodeURIComponent(report.ual)}` : null
      }
    };

    res.json(response);

  } catch (error) {
    console.error('Error fetching report:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/audits/:id/metadata
 * Get public metadata only for an audit
 */
router.get('/:id/metadata', async (req, res) => {
  try {
    const { id } = req.params;

    const audit = auditQueries.getById(parseInt(id));

    if (!audit) {
      return res.status(404).json({
        success: false,
        error: 'Audit not found'
      });
    }

    const report = reportQueries.getByAuditId(parseInt(id));

    if (!report) {
      return res.status(404).json({
        success: false,
        error: 'Report not found'
      });
    }

    const contract = contractQueries.getById(audit.contract_id);
    const bugs = bugQueries.getByAuditId(parseInt(id));
    const severityDistribution = bugQueries.getSeverityDistribution(parseInt(id));

    const publicMetadata = {
      bugCounts: severityDistribution,
      totalBugs: bugs.length,
      auditorInfo: {
        id: report.auditor_id,
        name: 'Auditor',
        address: report.auditor_ual,
        reputation: 95,
        totalAudits: 10
      },
      timestamp: report.published_at,
      submissionHash: contract.ual || '',
      summary: report.summary
    };

    res.json({
      success: true,
      data: publicMetadata
    });

  } catch (error) {
    console.error('Error fetching metadata:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/reports/:id/download
 * Download report PDF (placeholder)
 */
router.get('/:id/download', async (req, res) => {
  try {
    const { id } = req.params;

    // Placeholder - in production, generate PDF
    res.status(501).json({
      success: false,
      error: 'PDF generation not implemented yet'
    });

  } catch (error) {
    console.error('Error downloading report:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
