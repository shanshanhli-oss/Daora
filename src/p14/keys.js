/**
 * Every key DAORA keeps on this browser. 「删除我的资料」 clears all of them, including other people's
 * profiles and the question cards, plus anything else that starts with "daora-" (future keys too).
 */
export const DAORA_KEYS = [
  'daora-platform-v1', 'daora-lot-today', 'daora-platform-interest', 'daora-enter-seen-v3', 'daora-lang',
  'daora-profiles', 'daora-question-cards', 'daora-session-profile',
  'daora-daily-draw', 'daora-reminder', 'daora-hulu-daily', 'daora-reminder-shown',
  'daora-active-reading', 'daora-daily-hexagram', 'daora-hulu-pos', 'daora-hulu-device', 'daora-ai-settings',
  'daora-tour-seen', 'daora-motion', 'daora-treehole', 'daora-shifu-consent', 'daora-shifu-nav-seen', 'daora-sanqing-wish',
];
export function deleteAllDaora(...storages) {
  const removed = new Set();
  for (const storage of storages) {
    if (!storage) continue;
    const keys = new Set(DAORA_KEYS);
    try {
      for (let i = 0; i < storage.length; i += 1) {
        const key = storage.key(i);
        if (key && key.startsWith('daora-')) keys.add(key);
      }
    } catch { /* storage unavailable */ }
    for (const key of keys) {
      try {
        if (storage.getItem(key) !== null) removed.add(key);
        storage.removeItem(key);
      } catch { /* ignore */ }
    }
  }
  return [...removed].sort();
}
