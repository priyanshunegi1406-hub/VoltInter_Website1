/**
 * Safe error formatter that extracts human-readable error messages from various error formats:
 * - String errors.
 * - Axios-style errors such as `error.response.data.detail`.
 * - Fetch API errors from `response.json()`.
 * - FastAPI validation errors where `detail` is an array of objects containing `loc`, `msg`, and `type`.
 * - Network errors when the backend is unavailable.
 * - Unexpected object-shaped errors without displaying `[object Object]`.
 */

export function formatFastApiValidationDetail(items: unknown[]): string {
  const extracted = items
    .map((item) => {
      if (!item) return '';
      if (typeof item === 'string') {
        const trimmed = item.trim();
        return trimmed !== '[object Object]' ? trimmed : '';
      }
      if (typeof item === 'object') {
        const itemObj = item as Record<string, any>;
        const msg = itemObj.msg || itemObj.message;
        const loc = Array.isArray(itemObj.loc)
          ? itemObj.loc.filter((part: any) => part !== 'body' && part !== 'query' && part !== 'path').join('.')
          : '';

        if (loc && msg) {
          return `${loc}: ${msg}`;
        }
        if (msg && typeof msg === 'string') {
          return msg;
        }
        try {
          const serialized = JSON.stringify(item);
          return serialized !== '{}' ? serialized : '';
        } catch {
          return '';
        }
      }
      return String(item);
    })
    .filter((s) => Boolean(s) && s !== '[object Object]');

  return extracted.length > 0 ? extracted.join('; ') : 'Validation error occurred.';
}

function extractFromPayload(data: unknown): string | null {
  if (data === null || data === undefined) return null;

  if (typeof data === 'string') {
    const trimmed = data.trim();
    return trimmed && trimmed !== '[object Object]' ? trimmed : null;
  }

  if (Array.isArray(data)) {
    return formatFastApiValidationDetail(data);
  }

  if (typeof data === 'object') {
    const obj = data as Record<string, any>;

    // 1. FastAPI "detail" property
    if (obj.detail !== undefined && obj.detail !== null) {
      if (typeof obj.detail === 'string') {
        const trimmed = obj.detail.trim();
        if (trimmed && trimmed !== '[object Object]') return trimmed;
      } else if (Array.isArray(obj.detail)) {
        return formatFastApiValidationDetail(obj.detail);
      } else if (typeof obj.detail === 'object') {
        const inner = obj.detail as Record<string, any>;
        const innerMsg = inner.msg || inner.message || inner.error;
        if (typeof innerMsg === 'string' && innerMsg.trim() && innerMsg !== '[object Object]') {
          return innerMsg.trim();
        }
        try {
          const s = JSON.stringify(obj.detail);
          if (s && s !== '{}' && s !== '[object Object]') return s;
        } catch {}
      }
    }

    // 2. Standard message / error / msg / description
    for (const key of ['message', 'error', 'msg', 'description', 'title']) {
      const val = obj[key];
      if (typeof val === 'string' && val.trim() && val !== '[object Object]') {
        return val.trim();
      }
    }

    // 3. Fallback: serialize unexpected object cleanly
    try {
      const serialized = JSON.stringify(data);
      if (serialized && serialized !== '{}' && serialized !== '[]' && serialized !== '[object Object]') {
        return serialized;
      }
    } catch {}
  }

  return null;
}

export function formatErrorMessage(error: unknown): string {
  const DEFAULT_FALLBACK = 'An unexpected error occurred. Please try again.';

  if (error === null || error === undefined) {
    return DEFAULT_FALLBACK;
  }

  // 1. Plain string
  if (typeof error === 'string') {
    const trimmed = error.trim();
    return trimmed && trimmed !== '[object Object]' ? trimmed : DEFAULT_FALLBACK;
  }

  // 2. Network errors / backend unavailable
  if (error instanceof Error) {
    const msg = (error.message || '').toLowerCase();
    const isNetworkError =
      (error.name === 'TypeError' && (msg.includes('fetch') || msg.includes('network') || msg.includes('failed'))) ||
      msg.includes('failed to fetch') ||
      msg.includes('network error') ||
      msg.includes('load failed') ||
      msg.includes('networkrequestfailed') ||
      (error as any).code === 'ERR_NETWORK' ||
      (error as any).code === 'ECONNREFUSED';

    if (isNetworkError) {
      return 'Unable to connect to the server. Please verify that the backend is running.';
    }
  }

  const errObj = error as Record<string, any>;

  // Check code / message on plain objects as well (e.g. Axios network error without being instance of Error)
  if (
    errObj.code === 'ERR_NETWORK' ||
    errObj.code === 'ECONNREFUSED' ||
    (typeof errObj.message === 'string' && errObj.message.toLowerCase() === 'network error')
  ) {
    return 'Unable to connect to the server. Please verify that the backend is running.';
  }

  // 3. Axios-style: error.response?.data
  if (errObj.response && errObj.response.data !== undefined) {
    const extracted = extractFromPayload(errObj.response.data);
    if (extracted) return extracted;
  }

  // 4. API custom payload: error.data
  if (errObj.data !== undefined) {
    const extracted = extractFromPayload(errObj.data);
    if (extracted) return extracted;
  }

  // 5. Direct response payload: error itself (e.g. from response.json())
  const direct = extractFromPayload(error);
  if (direct) {
    return direct;
  }

  // 6. Error instance message
  if (error instanceof Error && error.message) {
    const msg = error.message.trim();
    if (msg && msg !== '[object Object]') {
      return msg;
    }
  }

  return DEFAULT_FALLBACK;
}
