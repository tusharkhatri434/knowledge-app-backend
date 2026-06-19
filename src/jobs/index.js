/**
 * Cron scheduler. Registers all recurring jobs and exposes start()/stop().
 * Controlled by env.cronEnabled so tests and one-off scripts can opt out.
 */
const cron = require('node-cron');
const env = require('../config/env');
const logger = require('../utils/logger');
const { runHearingReminders } = require('./hearingReminder.job');

const tasks = [];

/**
 * Job registry. `schedule` is a standard cron expression.
 *  - hearing-reminder: every day at 08:00 — remind about next-day hearings.
 *  - hearing-day-reminder: every day at 07:00 — remind about same-day hearings.
 */
const JOBS = [
  { name: 'hearing-reminder', schedule: '0 8 * * *', run: () => runHearingReminders({ daysAhead: 1 }) },
  { name: 'hearing-day-reminder', schedule: '0 7 * * *', run: () => runHearingReminders({ daysAhead: 0 }) },
];

function start() {
  if (!env.cronEnabled) {
    logger.info('[cron] disabled (CRON_ENABLED=false)');
    return;
  }
  for (const job of JOBS) {
    const task = cron.schedule(job.schedule, () => {
      Promise.resolve(job.run()).catch(err => logger.error(`[cron:${job.name}]`, err));
    });
    tasks.push(task);
    logger.info(`[cron] scheduled "${job.name}" (${job.schedule})`);
  }
}

function stop() {
  tasks.forEach(t => t.stop());
  tasks.length = 0;
}

module.exports = { start, stop, JOBS };
