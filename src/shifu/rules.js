export const rules = Object.freeze({
  pricing: Object.freeze({ minutes: 30, prepaidPence: 4500, shifuEarlyEnd: 'pro-rata' }),
  consentVisibleToShifu: false,
  retention: Object.freeze({ chatDays: 90, audioStored: false }),
  reviewEvidence: Object.freeze(['connection-log', 'chat-text']),
  refunds: Object.freeze({ lineDrop: 'automatic', replyWorkingDays: 3 }),
  reportLadder: Object.freeze(['reminder', 'restricted', 'closed']),
  restrictionDays: 7,
  reportPaysElapsedTime: true,
  consentWithdraw: Object.freeze({ unused: 'delete', used: 'pending-legal-review' }),
  mainNavItem: false,
  failedTestWaitMinutes: 10,
  freeTestSeconds: 30,
});
