import axios from 'axios';
import pRetry from 'p-retry';

/**
 * Simulate flaky pricing check using randomnumberapi.com
 * - If number < 40 -> simulate failure (429)
 * - Else success and return { markup: 1.1, taxRate: 0.2 }
 *
 * We'll wrap this call with pRetry to implement exponential backoff + jitter.
 */

const RANDOM_API = 'https://www.randomnumberapi.com/api/v1.0/random?min=1&max=100&count=1';
const TIMEOUT_MS = 1500;

async function rawPricingCall() {
  // axios call with timeout
  const resp = await axios.get(RANDOM_API, { timeout: TIMEOUT_MS });
  // API returns array like [42]
  const arr = resp.data;
  const num = Array.isArray(arr) ? arr[0] : Number(arr);

  // simulate variable latency (a small extra delay)
  const delayMs = Math.floor(Math.random() * 300) + 50;
  await new Promise(r => setTimeout(r, delayMs));

  if (typeof num !== 'number' || Number.isNaN(num)) {
    const err = new Error('invalid_random_response');
    err.code = 500;
    throw err;
  }

  if (num < 40) {
    // simulate failure (could be 429 or 500)
    const err = new Error('pricing_flaky');
    err.code = 429; // choose 429 to indicate retryable
    throw err;
  }

  // success
  return {
    markup: 1.1,
    taxRate: 0.2,
    sourceRandom: num
  };
}

export async function getPricingWithRetry() {
  // p-retry options: max retries 4 => attempts total = 5
  return pRetry(
    async () => {
      try {
        const result = await rawPricingCall();
        return result;
      } catch (err) {
        // If timeout or 429 or 5xx -> rethrow to allow retry
        const isTimeout = err.code === 'ECONNABORTED' || err.message && err.message.includes('timeout');
        const statusCode = err.code && typeof err.code === 'number' ? err.code : null;

        // Retry on 429 or 5xx or timeout
        if (isTimeout || statusCode === 429 || (statusCode >= 500 && statusCode < 600) || statusCode === 500) {
          // rethrow so p-retry retries
          throw err;
        }

        // For other 4xx like 400, 401 - do not retry (wrap in pRetry.AbortError)
        const abortErr = new pRetry.AbortError(err);
        throw abortErr;
      }
    },
    {
      retries: 4,       // total attempts = retries + 1 = 5
      factor: 2,        // exponential factor (200ms -> 400ms -> 800ms)
      minTimeout: 200,
      maxTimeout: 2000,
      randomize: true,
      onFailedAttempt: (err) => {
        const attempt = err.attemptNumber;
        const remaining = err.retriesLeft;
        console.warn(`Pricing attempt ${attempt} failed. ${remaining} retries left. Error: ${err.message}`);
      }
    }
  );
}


