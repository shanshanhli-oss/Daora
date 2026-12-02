import { settle } from './billing.js';
import { rules } from './rules.js';

export function report(current, event) {
  if (!current && event === 'submit') return 'received';
  const ladder = ['received', ...rules.reportLadder];
  const next = ladder[ladder.indexOf(current) + 1];
  return current && next && event === 'advance' ? next : current;
}

export const reportPayment = (start, now) => settle(start, now, 'report').paid;

export function evidence(messages, selectedAt) {
  return messages
    .filter(({ at }) => Math.abs(at - selectedAt) <= 120000)
    .sort((a, b) => a.at - b.at)
    .map(({ at, flagged, zh, en }) => ({ at, zh: flagged ? '［已遮挡］' : zh, en: flagged ? '[Masked]' : en }));
}
