/** Local-only stores: question cards (一事一问) and 档案库 profiles. */
export const QUESTION_KEY = 'daora-question-cards';
export const PROFILE_KEY = 'daora-profiles';
export const FREE_PROFILE_SLOTS = 10;
const read = (storage, key) => {
  try { const value = JSON.parse(storage.getItem(key) || '[]'); return Array.isArray(value) ? value : []; } catch { return []; }
};
const write = (storage, key, value) => { try { storage.setItem(key, JSON.stringify(value)); } catch { /* memory only */ } };

export function questionCards(storage = localStorage) { return read(storage, QUESTION_KEY); }
export function saveQuestionCard(storage, card) {
  const cards = questionCards(storage);
  const entry = { id: card.id || `q${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, at: card.at || new Date().toISOString(),
    question: String(card.question || '').slice(0, 60), category: card.category || '', no: card.no ?? null, values: card.values ?? null };
  const index = cards.findIndex((item) => item.id === entry.id);
  if (index >= 0) cards[index] = { ...cards[index], ...entry }; else cards.unshift(entry);
  write(storage, QUESTION_KEY, cards.slice(0, 100));
  return entry;
}

export function profiles(storage = localStorage) { return read(storage, PROFILE_KEY); }
export function canAddProfile(storage = localStorage) { return profiles(storage).length < FREE_PROFILE_SLOTS; }
export function saveProfile(storage, profile) {
  const list = profiles(storage);
  const clean = { id: profile.id || `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    name: String(profile.name || '').trim().slice(0, 40), gender: ['男', '女'].includes(profile.gender) ? profile.gender : '',
    date: String(profile.date || ''), time: String(profile.time || ''), place: String(profile.place || '').slice(0, 60) };
  const index = list.findIndex((item) => item.id === clean.id);
  if (index < 0 && list.length >= FREE_PROFILE_SLOTS) return { ok: false, reason: 'full' };
  if (index >= 0) list[index] = clean; else list.push(clean);
  write(storage, PROFILE_KEY, list);
  return { ok: true, profile: clean };
}
export function deleteProfile(storage, id) { write(storage, PROFILE_KEY, profiles(storage).filter((item) => item.id !== id)); }
