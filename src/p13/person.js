/** Display name: the user's own name wins; sample names only when no name was entered. */
export const SAMPLE_NAMES = ['示例·林小姐', '示例 · 林小姐', 'Example · Ms Lin', '示例·陈先生', '示例 · 陈先生', 'Example · Mr Chen'];
export function userName(input) {
  const name = String(input?.name ?? '').trim();
  return name && !SAMPLE_NAMES.includes(name) ? name : '';
}
export function displayName(input, hasResult, tr, fallback) {
  const own = userName(input);
  if (own) return own;
  // The sample label belongs to the sample choice only; a chart entered by hand without a name gets the neutral fallback.
  if (input?.preset === 'lin' || (!hasResult && !input?.preset)) return tr('示例·林小姐', 'Example · Ms Lin');
  if (input?.preset === 'chen') return tr('示例·陈先生', 'Example · Mr Chen');
  return fallback;
}
