/**
 * Convert token usage into GBP for the global spend caps.
 * Defaults follow the OpenRouter card for deepseek/deepseek-chat; override via env
 * if the published rates change. The FX rate is a fixed planning figure, not a live tick.
 */
export const DEFAULTS = {
  dailyCapGbp: 1,
  monthlyCapGbp: 20,
  inputUsdPerMtok: 0.28,
  outputUsdPerMtok: 0.42,
  usdToGbp: 0.79,
  searchSurchargeGbp: 0.004,
};

export function envNumber(env, key, fallback) {
  const value = Number(env?.[key]);
  return Number.isFinite(value) && value >= 0 ? value : fallback;
}

export function caps(env = {}) {
  return {
    daily: envNumber(env, 'DAILY_SPEND_CAP_GBP', DEFAULTS.dailyCapGbp),
    monthly: envNumber(env, 'MONTHLY_SPEND_CAP_GBP', DEFAULTS.monthlyCapGbp),
  };
}

/** Integer micro-pounds (1e-6 GBP) so KV can store a whole number. */
export function tokensToMicroGbp(promptTokens = 0, completionTokens = 0, env = {}, { searched = false } = {}) {
  const input = envNumber(env, 'INPUT_USD_PER_MTOK', DEFAULTS.inputUsdPerMtok);
  const output = envNumber(env, 'OUTPUT_USD_PER_MTOK', DEFAULTS.outputUsdPerMtok);
  const fx = envNumber(env, 'USD_TO_GBP', DEFAULTS.usdToGbp);
  const usd = (Number(promptTokens) * input + Number(completionTokens) * output) / 1e6;
  const search = searched ? envNumber(env, 'SEARCH_SURCHARGE_GBP', DEFAULTS.searchSurchargeGbp) : 0;
  return Math.max(0, Math.round((usd * fx + search) * 1e6));
}

export function microToGbp(micro) {
  return Number(micro || 0) / 1e6;
}
