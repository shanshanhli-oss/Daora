import { rules } from './rules.js';

export const initialBilling = () => ({ stage: 'idle', ready: { client: false, shifu: false } });

export function settle(startedAt, now, reason) {
  const { minutes, prepaidPence } = rules.pricing;
  const elapsed = Math.min(minutes * 60, Math.max(0, Math.floor((now - startedAt) / 1000)));
  const used = Math.round((prepaidPence * elapsed) / (minutes * 60));
  const refund = reason === 'line-drop' ? prepaidPence : ['shifu', 'report'].includes(reason) ? prepaidPence - used : 0;
  return { elapsed, refund, paid: prepaidPence - refund, automatic: reason === 'line-drop' };
}

export function billing(state, event) {
  const { type, now, role } = event;
  if (type === 'test' && ['idle', 'failed', 'ended'].includes(state.stage)) {
    return { ...initialBilling(), stage: 'testing', testAt: now };
  }
  if (state.stage === 'testing') {
    if (type === 'test' && !state.ready.client && !state.ready.shifu) {
      return { ...state, testAt: Math.min(state.testAt, now) };
    }
    if (type === 'fail') return { ...state, stage: 'failed', failedAt: now, refund: 0, paid: 0 };
    if (type === 'ready' && Object.hasOwn(state.ready, role) && now >= state.testAt + rules.freeTestSeconds * 1000) {
      const ready = { ...state.ready, [role]: now };
      return ready.client !== false && ready.shifu !== false
        ? { ...state, ready, stage: 'billing', startedAt: Math.max(ready.client, ready.shifu) }
        : { ...state, ready };
    }
  }
  if (state.stage === 'failed' && type === 'tick' && now >= state.failedAt + rules.failedTestWaitMinutes * 60000) {
    return { ...state, stage: 'ended', reason: 'timeout' };
  }
  if (state.stage === 'billing' && type === 'tick' && now >= state.startedAt + rules.pricing.minutes * 60000) {
    return { ...state, stage: 'ended', reason: 'finished', ...settle(state.startedAt, now, 'finished') };
  }
  if (state.stage === 'billing' && type === 'end') {
    return { ...state, stage: 'ended', reason: event.reason, ...settle(state.startedAt, now, event.reason) };
  }
  return state;
}
