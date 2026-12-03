import { lots } from './data/lots.js';

export const lotStorageKey = 'daora-lot-today';
let inMemory;

export function civilDate(now = new Date()) {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((part) => String(part).padStart(2, '0')).join('-');
}

export function pickLot(seed) {
  // There are 64 entries, so an unsigned 32-bit draw divides evenly among them.
  if (seed === undefined) return lots[crypto.getRandomValues(new Uint32Array(1))[0] % lots.length];
  let hash = 2166136261;
  for (const character of seed) hash = Math.imul(hash ^ character.codePointAt(0), 16777619);
  hash ^= hash >>> 16;
  return lots[(hash >>> 0) % lots.length];
}

export function todayLot(storage, date = civilDate()) {
  let record;
  try {
    record = JSON.parse(storage.getItem(lotStorageKey));
  } catch {
    // In a restricted browser the record lasts for the life of this tab.
  }
  if (record?.date !== date && inMemory?.date === date) record = inMemory;
  if (record?.date !== date || !Number.isInteger(record.no) || !lots[record.no - 1] || typeof record.question !== 'string') return null;
  return { ...record, lot: lots[record.no - 1] };
}

export async function shakeLot(storage, { question = '', date, seed } = {}) {
  const draw = () => {
    const day = date ?? civilDate();
    const existing = todayLot(storage, day);
    if (existing) return { ...existing, created: false };
    const lot = pickLot(seed);
    const record = { date: day, no: lot.no, question: question.trim() };
    try {
      storage.setItem(lotStorageKey, JSON.stringify(record));
    } catch {
      inMemory = record;
    }
    return { ...record, lot, created: true };
  };
  // Serialize storage reads and writes among tabs when Web Locks is available.
  return globalThis.navigator?.locks
    ? navigator.locks.request(lotStorageKey, draw)
    : draw();
}
