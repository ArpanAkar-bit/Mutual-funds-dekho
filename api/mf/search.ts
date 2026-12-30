import {
  fetchJsonWithTimeout,
  getQueryParam,
  methodNotAllowed,
  sendJson,
  type NodeReq,
  type NodeRes,
} from '../_utils/http.js';

export default async function handler(req: NodeReq, res: NodeRes): Promise<void> {
  if (req.method !== 'GET') {
    methodNotAllowed(res, 'GET');
    return;
  }

  const q = getQueryParam(req, 'q').trim();
  if (q.length < 2) {
    sendJson(res, 200, { available: true, results: [] });
    return;
  }

  try {
    const data = await fetchJsonWithTimeout(
      `https://api.mfapi.in/mf/search?q=${encodeURIComponent(q)}`,
      6500
    );
    const list = Array.isArray(data) ? data.slice(0, 25) : [];
    sendJson(res, 200, { available: true, results: list });
  } catch (err) {
    sendJson(res, 503, {
      available: false,
      error: 'Unable to reach public AMFI NAV registry (api.mfapi.in) from this network.',
      detail: err instanceof Error ? err.message : 'Unknown error',
    });
  }
}
