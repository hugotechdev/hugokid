/* In-memory rate limits for one server instance. Keys are cleared when their window ends. */
const { HttpError } = require('./router');
const { securityEvent } = require('./security-events');

const buckets = new Map();
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of buckets) if (bucket.reset <= now) buckets.delete(key);
}, 60_000).unref();

/* Client address. Railway (and most hosts) append the real client address as the last X-Forwarded-For entry;
   earlier entries are written by the client and cannot be trusted. Set TRUST_PROXY=0 when the app is reached directly. */
function clientIp(req) {
  const forwarded = process.env.TRUST_PROXY === '0' ? '' : String(req.headers['x-forwarded-for'] || '');
  const last = forwarded.split(',').map(part => part.trim()).filter(Boolean).pop();
  return (last || req.socket?.remoteAddress || 'unknown').replace(/^::ffff:/, '').slice(0, 64);
}

/* Count one event; refuse with 429 once `max` events happened inside `windowMs`. */
function hit(key, max, windowMs, message = 'Too many attempts. Please wait and try again.') {
  const now = Date.now();
  let bucket = buckets.get(key);
  if (!bucket || bucket.reset <= now) {
    if (!bucket && buckets.size >= 50_000) buckets.delete(buckets.keys().next().value);
    bucket = { n: 0, reset: now + windowMs };
    buckets.set(key, bucket);
  }
  bucket.n++;
  if (bucket.n > max) {
    if (bucket.n === max + 1) securityEvent('rate_limited', { reason: key.split(':')[0], severity: 'alert' });
    const error = new HttpError(429, message);
    error.retryAfter = Math.ceil((bucket.reset - now) / 1000);
    throw error;
  }
}
/* Only check, without counting (used before an attempt whose failure is counted later). */
function blocked(key, max) {
  const bucket = buckets.get(key);
  return !!bucket && bucket.reset > Date.now() && bucket.n >= max;
}
function clear(key) { buckets.delete(key); }

module.exports = { clientIp, hit, blocked, clear };
