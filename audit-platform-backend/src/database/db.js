/**
 * Database initialization and query functions for Audit Platform
 */
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = process.env.DATABASE_PATH || path.join(__dirname, '../../database/audit-platform.db');
const dbDir = path.dirname(dbPath);

// Ensure database directory exists
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

let db;

/**
 * Initialize database and create tables
 */
export function initializeDatabase() {
  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');

  // Create contracts table
  db.exec(`
    CREATE TABLE IF NOT EXISTS contracts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      code TEXT NOT NULL,
      blockchain TEXT NOT NULL,
      urgency TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      user_id TEXT NOT NULL,
      submitted_by TEXT NOT NULL,
      file_name TEXT,
      file_size INTEGER,
      ual TEXT UNIQUE,
      dataset_root TEXT,
      publish_status TEXT DEFAULT 'pending',
      operation_id TEXT,
      submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create audits table
  db.exec(`
    CREATE TABLE IF NOT EXISTS audits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      contract_id INTEGER NOT NULL,
      auditor_id TEXT,
      auditor_ual TEXT,
      status TEXT DEFAULT 'pending',
      claimed_at DATETIME,
      completed_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (contract_id) REFERENCES contracts(id)
    )
  `);

  // Create bugs table
  db.exec(`
    CREATE TABLE IF NOT EXISTS bugs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      audit_id INTEGER NOT NULL,
      severity TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      code_snippet TEXT,
      line_number INTEGER,
      remediation TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (audit_id) REFERENCES audits(id)
    )
  `);

  // Create reports table
  db.exec(`
    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      contract_id INTEGER NOT NULL,
      audit_id INTEGER NOT NULL,
      auditor_id TEXT NOT NULL,
      auditor_ual TEXT NOT NULL,
      summary TEXT NOT NULL,
      price TEXT NOT NULL,
      report_hash TEXT NOT NULL,
      is_locked INTEGER DEFAULT 1,
      ual TEXT UNIQUE,
      dataset_root TEXT,
      publish_status TEXT DEFAULT 'pending',
      operation_id TEXT,
      published_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (contract_id) REFERENCES contracts(id),
      FOREIGN KEY (audit_id) REFERENCES audits(id)
    )
  `);

  // Create payments table
  db.exec(`
    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      report_id INTEGER NOT NULL,
      user_id TEXT NOT NULL,
      amount TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      payment_hash TEXT,
      invoice TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      completed_at DATETIME,
      FOREIGN KEY (report_id) REFERENCES reports(id)
    )
  `);

  // Create purchases table (track who has purchased which reports)
  db.exec(`
    CREATE TABLE IF NOT EXISTS purchases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      report_id INTEGER NOT NULL,
      user_id TEXT NOT NULL,
      payment_id INTEGER NOT NULL,
      purchased_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (report_id) REFERENCES reports(id),
      FOREIGN KEY (payment_id) REFERENCES payments(id)
    )
  `);

  console.log('✅ Database initialized at:', dbPath);
  return db;
}

/**
 * Contract queries
 */
export const contractQueries = {
  insert: (contract) => {
    const stmt = db.prepare(`
      INSERT INTO contracts (
        name, description, code, blockchain, urgency, status,
        user_id, submitted_by, file_name, file_size,
        publish_status, operation_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    return stmt.run(
      contract.name,
      contract.description,
      contract.code,
      contract.blockchain,
      contract.urgency,
      contract.status || 'pending',
      contract.user_id,
      contract.submitted_by,
      contract.file_name || null,
      contract.file_size || null,
      contract.publish_status || 'pending',
      contract.operation_id || null
    );
  },

  getById: (id) => {
    const stmt = db.prepare('SELECT * FROM contracts WHERE id = ?');
    return stmt.get(id);
  },

  getByUserId: (userId) => {
    const stmt = db.prepare('SELECT * FROM contracts WHERE user_id = ? ORDER BY submitted_at DESC');
    return stmt.all(userId);
  },

  getByOperationId: (operationId) => {
    const stmt = db.prepare('SELECT * FROM contracts WHERE operation_id = ?');
    return stmt.get(operationId);
  },

  getAll: () => {
    const stmt = db.prepare('SELECT * FROM contracts ORDER BY submitted_at DESC');
    return stmt.all();
  },

  updatePublishStatus: (id, status, ual = null, datasetRoot = null) => {
    const stmt = db.prepare(`
      UPDATE contracts 
      SET publish_status = ?, ual = COALESCE(?, ual), dataset_root = COALESCE(?, dataset_root), updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `);
    return stmt.run(status, ual, datasetRoot, id);
  },

  updateStatus: (id, status) => {
    const stmt = db.prepare('UPDATE contracts SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    return stmt.run(status, id);
  },

  updateAuditor: (id, auditorId) => {
    const stmt = db.prepare('UPDATE contracts SET auditor_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    return stmt.run(auditorId, id);
  }
};

/**
 * Audit queries
 */
export const auditQueries = {
  insert: (audit) => {
    const stmt = db.prepare(`
      INSERT INTO audits (contract_id, auditor_id, auditor_ual, status)
      VALUES (?, ?, ?, ?)
    `);

    return stmt.run(
      audit.contract_id,
      audit.auditor_id || null,
      audit.auditor_ual || null,
      audit.status || 'pending'
    );
  },

  getById: (id) => {
    const stmt = db.prepare('SELECT * FROM audits WHERE id = ?');
    return stmt.get(id);
  },

  getByContractId: (contractId) => {
    const stmt = db.prepare('SELECT * FROM audits WHERE contract_id = ?');
    return stmt.get(contractId);
  },

  getPending: () => {
    const stmt = db.prepare('SELECT * FROM audits WHERE status = ? ORDER BY created_at ASC');
    return stmt.all('pending');
  },

  getByAuditorActive: (auditorId) => {
    const stmt = db.prepare('SELECT * FROM audits WHERE auditor_id = ? AND status = ? ORDER BY claimed_at DESC');
    return stmt.all(auditorId, 'in_progress');
  },

  getByAuditorCompleted: (auditorId) => {
    const stmt = db.prepare('SELECT * FROM audits WHERE auditor_id = ? AND status = ? ORDER BY completed_at DESC');
    return stmt.all(auditorId, 'completed');
  },

  updateStatus: (id, status) => {
    const stmt = db.prepare('UPDATE audits SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    return stmt.run(status, id);
  },

  claimAudit: (id, auditorId, auditorUal) => {
    const stmt = db.prepare(`
      UPDATE audits 
      SET auditor_id = ?, auditor_ual = ?, status = 'in_progress', claimed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `);
    return stmt.run(auditorId, auditorUal, id);
  },

  completeAudit: (id) => {
    const stmt = db.prepare(`
      UPDATE audits 
      SET status = 'completed', completed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `);
    return stmt.run(id);
  }
};

/**
 * Bug queries
 */
export const bugQueries = {
  insert: (bug) => {
    const stmt = db.prepare(`
      INSERT INTO bugs (audit_id, severity, title, description, code_snippet, line_number, remediation)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    return stmt.run(
      bug.audit_id,
      bug.severity,
      bug.title,
      bug.description,
      bug.code_snippet || null,
      bug.line_number || null,
      bug.remediation
    );
  },

  getByAuditId: (auditId) => {
    const stmt = db.prepare('SELECT * FROM bugs WHERE audit_id = ? ORDER BY severity, created_at DESC');
    return stmt.all(auditId);
  },

  getById: (id) => {
    const stmt = db.prepare('SELECT * FROM bugs WHERE id = ?');
    return stmt.get(id);
  },

  getSeverityDistribution: (auditId) => {
    const stmt = db.prepare(`
      SELECT 
        severity,
        COUNT(*) as count
      FROM bugs 
      WHERE audit_id = ?
      GROUP BY severity
    `);
    const rows = stmt.all(auditId);

    const distribution = {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
      informational: 0
    };

    rows.forEach(row => {
      distribution[row.severity] = row.count;
    });

    return distribution;
  }
};

/**
 * Report queries
 */
export const reportQueries = {
  insert: (report) => {
    const stmt = db.prepare(`
      INSERT INTO reports (
        contract_id, audit_id, auditor_id, auditor_ual,
        summary, price, report_hash, is_locked,
        publish_status, operation_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    return stmt.run(
      report.contract_id,
      report.audit_id,
      report.auditor_id,
      report.auditor_ual,
      report.summary,
      report.price,
      report.report_hash,
      report.is_locked !== undefined ? report.is_locked : 1,
      report.publish_status || 'pending',
      report.operation_id || null
    );
  },

  getById: (id) => {
    const stmt = db.prepare('SELECT * FROM reports WHERE id = ?');
    return stmt.get(id);
  },

  getByContractId: (contractId) => {
    const stmt = db.prepare('SELECT * FROM reports WHERE contract_id = ?');
    return stmt.get(contractId);
  },

  getByAuditId: (auditId) => {
    const stmt = db.prepare('SELECT * FROM reports WHERE audit_id = ?');
    return stmt.get(auditId);
  },

  getByOperationId: (operationId) => {
    const stmt = db.prepare('SELECT * FROM reports WHERE operation_id = ?');
    return stmt.get(operationId);
  },

  updatePublishStatus: (id, status, ual = null, datasetRoot = null) => {
    const stmt = db.prepare(`
      UPDATE reports 
      SET publish_status = ?, ual = COALESCE(?, ual), dataset_root = COALESCE(?, dataset_root), updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `);
    return stmt.run(status, ual, datasetRoot, id);
  }
};

/**
 * Payment queries
 */
export const paymentQueries = {
  insert: (payment) => {
    const stmt = db.prepare(`
      INSERT INTO payments (report_id, user_id, amount, status, invoice)
      VALUES (?, ?, ?, ?, ?)
    `);

    return stmt.run(
      payment.report_id,
      payment.user_id,
      payment.amount,
      payment.status || 'pending',
      payment.invoice || null
    );
  },

  getById: (id) => {
    const stmt = db.prepare('SELECT * FROM payments WHERE id = ?');
    return stmt.get(id);
  },

  updateStatus: (id, status, paymentHash = null) => {
    const stmt = db.prepare(`
      UPDATE payments 
      SET status = ?, payment_hash = COALESCE(?, payment_hash), completed_at = CASE WHEN ? = 'completed' THEN CURRENT_TIMESTAMP ELSE completed_at END
      WHERE id = ?
    `);
    return stmt.run(status, paymentHash, status, id);
  }
};

/**
 * Purchase queries
 */
export const purchaseQueries = {
  insert: (purchase) => {
    const stmt = db.prepare(`
      INSERT INTO purchases (report_id, user_id, payment_id)
      VALUES (?, ?, ?)
    `);

    return stmt.run(
      purchase.report_id,
      purchase.user_id,
      purchase.payment_id
    );
  },

  hasPurchased: (reportId, userId) => {
    const stmt = db.prepare('SELECT COUNT(*) as count FROM purchases WHERE report_id = ? AND user_id = ?');
    const result = stmt.get(reportId, userId);
    return result.count > 0;
  }
};

export { db };
