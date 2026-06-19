/**
 * Minimal timestamped logger. Kept dependency-free; swap for pino/winston later
 * without touching call sites.
 */
const ts = () => new Date().toISOString();

module.exports = {
  info: (...args) => console.log(`[${ts()}]`, ...args),
  warn: (...args) => console.warn(`[${ts()}] WARN`, ...args),
  error: (...args) => console.error(`[${ts()}] ERROR`, ...args),
};
