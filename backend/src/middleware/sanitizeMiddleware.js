/**
 * Recursively strips MongoDB operator keys (starting with '$' or containing '.')
 * to mitigate NoSQL injection payloads in req.body, req.query, and req.params.
 */
function stripOperators(value) {
  if (Array.isArray(value)) {
    return value.map(stripOperators);
  }
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (key.startsWith('$') || key.includes('.')) {
        continue;
      }
      clean[key] = stripOperators(val);
    }
    return clean;
  }
  return value;
}

export function sanitizeRequest(req, res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = stripOperators(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = stripOperators(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = stripOperators(req.params);
  }
  next();
}
