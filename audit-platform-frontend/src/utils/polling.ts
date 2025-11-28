/**
 * Generic polling utility for async operations
 */
export interface PollingOptions {
  /** Interval between polls in milliseconds */
  interval?: number;
  /** Maximum time to poll in milliseconds */
  timeout?: number;
  /** Callback for progress updates */
  onProgress?: (attempt: number) => void;
}

export interface PollingResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Poll a function until it returns a successful result or times out
 * @param pollFn Function that returns a promise with the current status
 * @param checkComplete Function that checks if the result is complete
 * @param options Polling configuration
 */
export async function pollUntilComplete<T>(
  pollFn: () => Promise<T>,
  checkComplete: (result: T) => boolean,
  options: PollingOptions = {}
): Promise<PollingResult<T>> {
  const {
    interval = 5000, // Default: 5 seconds
    timeout = 300000, // Default: 5 minutes
    onProgress,
  } = options;

  const startTime = Date.now();
  let attempt = 0;

  while (true) {
    attempt++;

    try {
      // Call the polling function
      const result = await pollFn();

      // Notify progress
      if (onProgress) {
        onProgress(attempt);
      }

      // Check if complete
      if (checkComplete(result)) {
        return { success: true, data: result };
      }

      // Check timeout
      if (Date.now() - startTime > timeout) {
        return {
          success: false,
          error: 'Polling timeout exceeded',
        };
      }

      // Wait before next attempt
      await new Promise(resolve => setTimeout(resolve, interval));
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Polling failed',
      };
    }
  }
}

/**
 * Create a polling progress message
 */
export function formatPollingProgress(attempt: number, estimatedSeconds: number = 60): string {
  const elapsed = attempt * 5; // Assuming 5 second intervals
  const remaining = Math.max(0, estimatedSeconds - elapsed);

  if (remaining > 0) {
    return `Publishing to DKG... (~${remaining}s remaining)`;
  }
  return 'Publishing to DKG... (almost done)';
}
