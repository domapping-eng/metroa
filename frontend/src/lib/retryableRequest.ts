import axios from 'axios';

export function isRetryableRequestError(err: unknown): boolean {
  if (!axios.isAxiosError(err)) return true;
  if (err.code === 'ERR_NETWORK' || err.code === 'ECONNABORTED') return true;
  if (!err.response) return true;
  const status = err.response.status;
  return status >= 500;
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}
