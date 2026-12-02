import { rules } from './rules.js';

export const consentKey = 'daora-shifu-consent';
export const initialConsent = () => ({ enabled: false, used: false, pending: false });
export function consent(state, action) {
  if (action === 'enable') return { ...state, enabled: true };
  if (action === 'withdraw') return { ...initialConsent(), pending: state.pending || state.used };
  return state;
}

export function consentStore(storage) {
  return {
    read() {
      try {
        return JSON.parse(storage.getItem(consentKey)) ?? initialConsent();
      } catch {
        return initialConsent();
      }
    },
    dispatch(action) {
      const next = consent(this.read(), action);
      storage.setItem(consentKey, JSON.stringify(next));
      return next;
    },
  };
}

export const withdrawalPolicy = rules.consentWithdraw;
