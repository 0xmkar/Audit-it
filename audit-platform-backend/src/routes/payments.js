/**
 * Payments API Routes (LN402 Integration Placeholder)
 */
import express from 'express';
import { paymentQueries, reportQueries, purchaseQueries } from '../database/db.js';
import { validatePaymentData } from '../utils/validators.js';

const router = express.Router();

/**
 * POST /api/payments/request
 * Initialize payment request for a report
 */
router.post('/request', async (req, res) => {
  try {
    const { reportId, userId } = req.body;

    // Validate input
    const validation = validatePaymentData({ reportId, userId });
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        errors: validation.errors
      });
    }

    const report = reportQueries.getById(parseInt(reportId));

    if (!report) {
      return res.status(404).json({
        success: false,
        error: 'Report not found'
      });
    }

    // Check if already purchased
    if (purchaseQueries.hasPurchased(parseInt(reportId), userId)) {
      return res.status(400).json({
        success: false,
        error: 'Report already purchased'
      });
    }

    // Create payment record
    // In production, integrate with LN402 or payment provider
    const invoice = `lnbc${Date.now()}`; // Placeholder invoice

    const result = paymentQueries.insert({
      report_id: parseInt(reportId),
      user_id: userId,
      amount: report.price,
      status: 'pending',
      invoice: invoice
    });

    const paymentId = result.lastInsertRowid;
    const payment = paymentQueries.getById(paymentId);

    res.json({
      success: true,
      message: 'Payment requested',
      data: {
        id: payment.id.toString(),
        reportId: payment.report_id.toString(),
        userId: payment.user_id,
        amount: payment.amount,
        status: payment.status,
        invoice: payment.invoice,
        createdAt: payment.created_at
      }
    });

  } catch (error) {
    console.error('Error requesting payment:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/payments/:id/verify
 * Verify payment completion
 */
router.get('/:id/verify', async (req, res) => {
  try {
    const { id } = req.params;

    const payment = paymentQueries.getById(parseInt(id));

    if (!payment) {
      return res.status(404).json({
        success: false,
        error: 'Payment not found'
      });
    }

    // In production, verify payment with LN402 or payment provider
    // For now, simulate successful payment
    const paymentHash = `hash_${Date.now()}`;

    paymentQueries.updateStatus(parseInt(id), 'completed', paymentHash);

    // Create purchase record
    purchaseQueries.insert({
      report_id: payment.report_id,
      user_id: payment.user_id,
      payment_id: parseInt(id)
    });

    const updatedPayment = paymentQueries.getById(parseInt(id));

    res.json({
      success: true,
      message: 'Payment verified',
      data: {
        id: updatedPayment.id.toString(),
        reportId: updatedPayment.report_id.toString(),
        userId: updatedPayment.user_id,
        amount: updatedPayment.amount,
        status: updatedPayment.status,
        paymentHash: updatedPayment.payment_hash,
        completedAt: updatedPayment.completed_at
      }
    });

  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/payments/:id/status
 * Check payment status
 */
router.get('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;

    const payment = paymentQueries.getById(parseInt(id));

    if (!payment) {
      return res.status(404).json({
        success: false,
        error: 'Payment not found'
      });
    }

    res.json({
      success: true,
      data: {
        id: payment.id.toString(),
        reportId: payment.report_id.toString(),
        userId: payment.user_id,
        amount: payment.amount,
        status: payment.status,
        invoice: payment.invoice,
        paymentHash: payment.payment_hash,
        createdAt: payment.created_at,
        completedAt: payment.completed_at
      }
    });

  } catch (error) {
    console.error('Error checking payment status:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
