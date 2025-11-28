/**
 * Validation functions for audit platform entities
 */

export function validateContractData(data) {
  const errors = [];

  if (!data.name || data.name.trim().length < 2) {
    errors.push('Contract name is required (min 2 characters)');
  }

  if (!data.description || data.description.trim().length < 10) {
    errors.push('Description is required (min 10 characters)');
  }

  if (!data.code || data.code.trim().length < 10) {
    errors.push('Contract code is required');
  }

  if (!data.blockchain) {
    errors.push('Blockchain type is required');
  }

  const validBlockchains = ['ethereum', 'polygon', 'solana', 'arbitrum', 'optimism', 'other'];
  if (data.blockchain && !validBlockchains.includes(data.blockchain)) {
    errors.push('Invalid blockchain type');
  }

  if (!data.urgency) {
    errors.push('Urgency level is required');
  }

  const validUrgency = ['normal', 'high', 'critical'];
  if (data.urgency && !validUrgency.includes(data.urgency)) {
    errors.push('Invalid urgency level');
  }

  if (!data.userId && !data.submittedBy) {
    errors.push('User identification is required');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

export function validateBugData(bug) {
  const errors = [];

  if (!bug.title || bug.title.trim().length < 3) {
    errors.push('Bug title is required (min 3 characters)');
  }

  if (!bug.severity) {
    errors.push('Severity is required');
  }

  const validSeverities = ['critical', 'high', 'medium', 'low', 'informational'];
  if (bug.severity && !validSeverities.includes(bug.severity)) {
    errors.push('Invalid severity level');
  }

  if (!bug.description || bug.description.trim().length < 10) {
    errors.push('Description is required (min 10 characters)');
  }

  if (!bug.remediation || bug.remediation.trim().length < 10) {
    errors.push('Remediation is required (min 10 characters)');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

export function validateReportData(data) {
  const errors = [];

  if (!data.summary || data.summary.trim().length < 20) {
    errors.push('Summary is required (min 20 characters)');
  }

  if (!data.price) {
    errors.push('Price is required');
  }

  // Validate price is a positive number (as string)
  if (data.price && (isNaN(parseFloat(data.price)) || parseFloat(data.price) <= 0)) {
    errors.push('Price must be a positive number');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

export function validatePaymentData(data) {
  const errors = [];

  if (!data.reportId) {
    errors.push('Report ID is required');
  }

  if (!data.userId) {
    errors.push('User ID is required');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}
