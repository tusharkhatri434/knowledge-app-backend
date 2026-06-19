/**
 * Helpers for consistent success payloads.
 * Error payloads are produced centrally by the error-handler middleware.
 */
function ok(res, payload = {}, status = 200) {
  return res.status(status).json({ success: true, ...payload });
}

function created(res, payload = {}) {
  return res.status(201).json({ success: true, ...payload });
}

/** Plain body (no `success` wrapper) — used where the client expects raw data. */
function raw(res, payload = {}, status = 200) {
  return res.status(status).json(payload);
}

module.exports = { ok, created, raw };
