/**
 * JSON-LD converters for audit platform entities
 */

/**
 * Convert contract submission to JSON-LD format
 */
export function contractToJSONLD(contractData) {
  return {
    public: {
      '@context': 'https://schema.org',
      '@id': contractData.id ? `https://audit-platform.io/contract/${contractData.id}` : `https://audit-platform.io/contract/${Date.now()}`,
      '@type': 'SoftwareSourceCode',
      name: contractData.name,
      description: contractData.description,
      programmingLanguage: 'Solidity',
      dateCreated: contractData.submittedAt || new Date().toISOString(),
      author: {
        '@type': 'Person',
        name: contractData.submittedBy,
      },
      keywords: ['Smart Contract', 'Blockchain', contractData.blockchain],
      applicationCategory: 'Blockchain',
    },
    private: {
      '@context': 'https://schema.org',
      '@id': `https://audit-platform.io/contract/${contractData.id}/private`,
      '@type': 'SoftwareSourceCode',
      text: contractData.code,
      name: contractData.fileName,
      fileSize: contractData.fileSize ? contractData.fileSize.toString() : undefined,
      additionalProperty: [
        {
          '@type': 'PropertyValue',
          name: 'urgencyLevel',
          value: contractData.urgency
        },
        {
          '@type': 'PropertyValue',
          name: 'blockchain',
          value: contractData.blockchain
        }
      ]
    }
  };
}

/**
 * Convert audit report to JSON-LD format
 */
export function reportToJSONLD(reportData, contractData, bugs) {
  const severityDistribution = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    informational: 0
  };

  bugs.forEach(bug => {
    severityDistribution[bug.severity] = (severityDistribution[bug.severity] || 0) + 1;
  });

  return {
    public: {
      '@context': 'https://schema.org',
      '@id': reportData.id ? `https://audit-platform.io/report/${reportData.id}` : `https://audit-platform.io/report/${Date.now()}`,
      '@type': 'Report',
      name: `Audit Report: ${contractData.name}`,
      description: reportData.summary,
      datePublished: reportData.publishedAt || new Date().toISOString(),
      author: {
        '@type': 'Person',
        identifier: reportData.auditorUal,
      },
      about: {
        '@type': 'SoftwareSourceCode',
        name: contractData.name,
        identifier: contractData.ual,
      },
      abstract: reportData.summary,
      keywords: ['security-audit', 'smart-contract', contractData.blockchain],
    },
    private: {
      '@context': 'https://schema.org',
      '@id': `https://audit-platform.io/report/${reportData.id}/private`,
      '@type': 'Report',
      text: reportData.summary,
      additionalProperty: [
        {
          '@type': 'PropertyValue',
          name: 'reportHash',
          value: reportData.reportHash
        },
        {
          '@type': 'PropertyValue',
          name: 'price',
          value: reportData.price
        },
        {
          '@type': 'PropertyValue',
          name: 'isLocked',
          value: reportData.isLocked ? 'true' : 'false'
        },
        {
          '@type': 'PropertyValue',
          name: 'totalBugs',
          value: bugs.length.toString()
        },
        {
          '@type': 'PropertyValue',
          name: 'severityDistribution',
          value: JSON.stringify(severityDistribution)
        },
        {
          '@type': 'PropertyValue',
          name: 'bugs',
          value: JSON.stringify(bugs)
        },
        {
          '@type': 'PropertyValue',
          name: 'contractId',
          value: contractData.id.toString()
        },
        {
          '@type': 'PropertyValue',
          name: 'auditId',
          value: reportData.auditId.toString()
        }
      ]
    }
  };
}

/**
 * Validate profile data (for future user profiles)
 */
export function validateProfileData(data) {
  const errors = [];

  if (!data.fullName || data.fullName.length < 2) {
    errors.push('Full name is required (min 2 characters)');
  }

  if (!data.username || data.username.length < 3) {
    errors.push('Username is required (min 3 characters)');
  }

  if (!data.email || !isValidEmail(data.email)) {
    errors.push('Valid email is required');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
