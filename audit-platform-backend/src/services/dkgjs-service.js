import DKG from 'dkg.js';
import dotenv from 'dotenv';

dotenv.config();

/**
 * DKG.js SDK Service - Handles all DKG operations for Audit Platform
 */
class DKGJSService {
  constructor() {
    this.dkg = null;
    this.isInitialized = false;
  }

  /**
   * Initialize DKG client
   */
  async initialize() {
    if (this.isInitialized) {
      return this.dkg;
    }

    const config = {
      environment: process.env.DKG_ENVIRONMENT || 'testnet',
      endpoint: process.env.DKG_NODE_ENDPOINT || 'http://localhost',
      port: parseInt(process.env.DKG_NODE_PORT || '8900'),
      blockchain: {
        name: process.env.DKG_BLOCKCHAIN || 'otp:20430',
        publicKey: process.env.PUBLIC_KEY,
        privateKey: process.env.PRIVATE_KEY,
      },
    };

    console.log('🔧 Initializing DKG.js SDK Service...');
    this.dkg = new DKG(config);

    try {
      const nodeInfo = await this.dkg.node.info();
      console.log('✅ DKG.js Service initialized. Node version:', nodeInfo.version);
      this.isInitialized = true;
      return this.dkg;
    } catch (error) {
      console.error('❌ Failed to initialize DKG.js Service:', error.message);
      throw new Error('DKG.js initialization failed: ' + error.message);
    }
  }

  /**
   * Get a Knowledge Asset by UAL
   */
  async getAsset(ual) {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      console.log(`📖 Retrieving asset: ${ual}`);
      const result = await this.dkg.asset.get(ual);

      return {
        success: true,
        data: result.assertion,
        operation: result.operation,
      };
    } catch (error) {
      console.error('❌ Failed to get asset:', error.message);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Publish asset asynchronously and return operation ID immediately
   */
  async publishAssetAsync(content, epochsNum = 6) {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      console.log('📤 Starting async DKG asset publish...');

      // Start the publish operation (this initiates but doesn't wait)
      const createPromise = this.dkg.asset.create(content, { epochsNum });

      // Return immediately with operation tracking
      return {
        success: true,
        message: 'Asset publishing started',
        promise: createPromise
      };
    } catch (error) {
      console.error('❌ Failed to start asset publish:', error.message);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Wait for asset publishing to complete
   */
  async waitForAssetPublish(publishPromise, timeoutMs = 300000) {
    try {
      console.log('⏳ Waiting for asset publish to complete...');

      const result = await Promise.race([
        publishPromise,
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Asset publishing timed out')), timeoutMs)
        )
      ]);

      if (!result.UAL) {
        // Publishing started but UAL not generated yet
        return {
          success: false,
          status: 'pending',
          datasetRoot: result.datasetRoot,
          operationId: result.operation?.publish?.operationId,
          error: result.operation?.publish?.errorMessage || 'UAL not generated yet'
        };
      }

      console.log('✅ Asset published successfully. UAL:', result.UAL);
      return {
        success: true,
        ual: result.UAL,
        datasetRoot: result.datasetRoot,
        transactionHash: result.operation?.mintKnowledgeAsset?.transactionHash,
        blockNumber: result.operation?.mintKnowledgeAsset?.blockNumber,
        operationId: result.operation?.publish?.operationId,
      };
    } catch (error) {
      console.error('❌ Asset publishing failed:', error.message);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Create and wait for asset (all-in-one method for simpler use)
   */
  async createAssetSync(content, epochsNum = 6) {
    const asyncResult = await this.publishAssetAsync(content, epochsNum);

    if (!asyncResult.success) {
      return asyncResult;
    }

    return await this.waitForAssetPublish(asyncResult.promise);
  }

  /**
   * Get node info
   */
  async getNodeInfo() {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const info = await this.dkg.node.info();
      return {
        success: true,
        version: info.version,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }
}

// Export singleton instance
export default new DKGJSService();
