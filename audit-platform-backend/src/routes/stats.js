/**
 * Stats API Routes
 */
import express from 'express';
import { contractQueries, auditQueries, paymentQueries, reportQueries } from '../database/db.js';

const router = express.Router();

/**
 * GET /api/users/:userId/stats
 * Get user statistics
 */
router.get('/:userId/stats', async (req, res) => {
  try {
    const { userId } = req.params;

    const contracts = contractQueries.getByUserId(userId);
    const pendingAudits = contracts.filter(c => c.status === 'pending').length;
    const completedAudits = contracts.filter(c => c.status === 'completed').length;

    // Calculate total spent (placeholder - would need to join with payments)
    const totalSpent = '0'; // Placeholder

    res.json({
      success: true,
      data: {
        totalSubmissions: contracts.length,
        pendingAudits: pendingAudits,
        completedAudits: completedAudits,
        totalSpent: totalSpent
      }
    });

  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/auditors/:auditorId/stats
 * Get auditor statistics
 */
router.get('/:auditorId/stats', async (req, res) => {
  try {
    const { auditorId } = req.params;

    const activeAudits = auditQueries.getByAuditorActive(auditorId);
    const completedAudits = auditQueries.getByAuditorCompleted(auditorId);
    const totalAudits = activeAudits.length + completedAudits.length;

    // Placeholder values
    const totalEarnings = '0';
    const averageRating = 4.8;
    const reputation = 95;

    res.json({
      success: true,
      data: {
        totalAudits: totalAudits,
        activeAudits: activeAudits.length,
        completedAudits: completedAudits.length,
        totalEarnings: totalEarnings,
        averageRating: averageRating,
        reputation: reputation
      }
    });

  } catch (error) {
    console.error('Error fetching auditor stats:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
