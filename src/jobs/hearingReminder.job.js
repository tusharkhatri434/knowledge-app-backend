/**
 * Hearing reminder job.
 *
 * Once a day it finds every Scheduled hearing happening within the reminder
 * window (default: the next day) and pushes a reminder notification to the
 * owning advocate and, when linked, the client. hearingDate is stored as a
 * 'YYYY-MM-DD' string, so plain string range comparison is correct here.
 */
const repo = require('../repository');
const notificationService = require('../services/notification.service');
const logger = require('../utils/logger');

const toDateStr = (d) => d.toISOString().slice(0, 10);

/** Date string `days` days from now (UTC). */
function dateStringFromNow(days) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return toDateStr(d);
}

/**
 * @param {object} [opts]
 * @param {number} [opts.daysAhead=1] reminder lead time in days
 */
async function runHearingReminders({ daysAhead = 1 } = {}) {
  const target = dateStringFromNow(daysAhead);
  const hearings = await repo.hearing.findScheduledInRange(target, target);

  if (!hearings.length) {
    logger.info(`[cron:hearing-reminder] no hearings on ${target}`);
    return { date: target, count: 0 };
  }

  let sent = 0;
  for (const hearing of hearings) {
    const caseData = await repo.case.findById(hearing.caseId);
    if (!caseData) continue;

    await notificationService.notifyHearingReminder(caseData.advocateId, 'Advocate', caseData, hearing);
    sent += 1;

    if (caseData.clientId) {
      await notificationService.notifyHearingReminder(caseData.clientId, 'Client', caseData, hearing);
      sent += 1;
    }
  }

  logger.info(`[cron:hearing-reminder] ${target}: ${hearings.length} hearing(s), ${sent} reminder(s) sent`);
  return { date: target, count: hearings.length, sent };
}

module.exports = { runHearingReminders };
