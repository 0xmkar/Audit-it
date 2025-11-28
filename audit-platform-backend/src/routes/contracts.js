/**
 * Contracts API Routes
 */
import express from 'express';
import { contractQueries, auditQueries, reportQueries } from '../database/db.js';
import dkgjsService from '../services/dkgjs-service.js';
import { contractToJSONLD } from '../utils/jsonld-converter.js';
import { validateContractData } from '../utils/validators.js';

const router = express.Router();

// Store in-flight operations (in production, use Redis or database)
const publishOperations = new Map();

/**
 * POST /api/contracts
 * Submit a new contract for audit
 */
router.post('/', async (req, res) => {
  try {
    const contractData = req.body;

    // Validate input data
    const validation = validateContractData(contractData);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        errors: validation.errors
      });
    }

    console.log(`\n📝 Creating contract: ${contractData.name}`);

    // Generate operation ID
    const operationId = `contract-${Date.now()}-${contractData.name.toLowerCase().replace(/\s+/g, '-')}`;

    // Save to database with pending status
    const dbContract = {
      name: contractData.name,
      description: contractData.description,
      code: contractData.code,
      blockchain: contractData.blockchain,
      urgency: contractData.urgency,
      status: 'pending',
      user_id: contractData.userId || contractData.submittedBy,
      submitted_by: contractData.submittedBy || contractData.userId,
      file_name: contractData.fileName || null,
      file_size: contractData.fileSize || null,
      publish_status: 'publishing',
      operation_id: operationId
    };

    const result = contractQueries.insert(dbContract);
    const contractId = result.lastInsertRowid;

    // Add ID to contract data for JSON-LD
    contractData.id = contractId;
    contractData.submittedAt = new Date().toISOString();

    // Convert to JSON-LD
    const jsonldContent = contractToJSONLD(contractData);
    console.log('📄 JSON-LD generated');

    // Start async DKG publish
    const publishResult = await dkgjsService.publishAssetAsync(jsonldContent, 6);

    if (!publishResult.success) {
      contractQueries.updatePublishStatus(contractId, 'failed');
      return res.status(500).json({
        success: false,
        error: 'Failed to start DKG publishing: ' + publishResult.error
      });
    }

    // Create audit entry
    auditQueries.insert({
      contract_id: contractId,
      status: 'pending'
    });

    // Store the promise for status checking
    publishOperations.set(operationId, {
      promise: publishResult.promise,
      contractId: contractId,
      startedAt: new Date().toISOString()
    });

    console.log(`✅ Contract saved with ID: ${contractId}`);
    console.log(`⏳ DKG publishing in progress. Operation ID: ${operationId}\n`);

    // Return immediately
    res.json({
      success: true,
      message: 'Contract submitted, DKG publishing in progress',
      data: {
        id: contractId.toString(),
        operationId: operationId,
        status: 'publishing'
      }
    });

    // Handle publish completion in background
    dkgjsService.waitForAssetPublish(publishResult.promise).then(publishComplete => {
      if (publishComplete.success) {
        contractQueries.updatePublishStatus(
          contractId,
          'completed',
          publishComplete.ual,
          publishComplete.datasetRoot
        );
        console.log(`✅ Contract ${contractId} published successfully. UAL: ${publishComplete.ual}`);
      } else {
        contractQueries.updatePublishStatus(contractId, 'failed');
        console.error(`❌ Contract ${contractId} publishing failed:`, publishComplete.error);
      }
      publishOperations.delete(operationId);
    }).catch(error => {
      contractQueries.updatePublishStatus(contractId, 'failed');
      console.error(`❌ Contract ${contractId} publishing error:`, error.message);
      publishOperations.delete(operationId);
    });

  } catch (error) {
    console.error('Error creating contract:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/contracts/status/:operationId
 * Check contract DKG publishing status
 */
router.get('/status/:operationId', async (req, res) => {
  try {
    const { operationId } = req.params;

    // Check database for contract
    const contract = contractQueries.getByOperationId(operationId);

    if (!contract) {
      return res.status(404).json({
        success: false,
        error: 'Operation not found'
      });
    }

    // If already completed or failed, return from DB
    if (contract.publish_status === 'completed') {
      return res.json({
        success: true,
        status: 'completed',
        ual: contract.ual,
        datasetRoot: contract.dataset_root,
        data: {
          id: contract.id.toString(),
          name: contract.name,
          ual: contract.ual
        }
      });
    }

    if (contract.publish_status === 'failed') {
      return res.json({
        success: false,
        status: 'failed',
        error: 'Asset publishing failed'
      });
    }

    // Still publishing
    res.json({
      success: true,
      status: 'publishing',
      message: 'DKG asset publishing in progress',
      data: {
        id: contract.id.toString()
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
 * GET /api/contracts/:id
 * Get contract by ID
 */
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const contract = contractQueries.getById(parseInt(id));

    if (!contract) {
      return res.status(404).json({
        success: false,
        error: 'Contract not found'
      });
    }

    const report = reportQueries.getByContractId(contract.id);

    res.json({
      success: true,
      data: {
        id: contract.id.toString(),
        name: contract.name,
        code: contract.code,
        description: contract.description,
        blockchain: contract.blockchain,
        urgency: contract.urgency,
        status: contract.status,
        userId: contract.user_id,
        submittedBy: contract.submitted_by,
        submittedAt: contract.submitted_at,
        auditorId: contract.auditor_id,
        fileName: contract.file_name,
        fileSize: contract.file_size,
        ual: contract.ual,
        explorerUrl: contract.ual ? `https://dkg-testnet.origintrail.io/explore?ual=${encodeURIComponent(contract.ual)}` : null,
        reportId: report ? report.id.toString() : null
      }
    });

  } catch (error) {
    console.error('Error fetching contract:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/contracts/user/:userId
 * Get all contracts for a user with pagination
 */
router.get('/user/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, pageSize = 10 } = req.query;

    const contracts = contractQueries.getByUserId(userId);

    // Simple pagination
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + parseInt(pageSize);
    const paginatedContracts = contracts.slice(startIndex, endIndex);

    res.json({
      data: paginatedContracts.map(c => ({
        id: c.id.toString(),
        name: c.name,
        description: c.description,
        blockchain: c.blockchain,
        urgency: c.urgency,
        status: c.status,
        submittedAt: c.submitted_at,
        ual: c.ual
      })),
      total: contracts.length,
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      totalPages: Math.ceil(contracts.length / pageSize)
    });

  } catch (error) {
    console.error('Error fetching user contracts:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
