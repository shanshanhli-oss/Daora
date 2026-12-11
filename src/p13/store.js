/** Local-only stores: question cards (一事一问) and 档案库 profiles. */
export const QUESTION_KEY = 'daora-question-cards';
export const PROFILE_KEY = 'daora-profiles';
export const FREE_PROFILE_SLOTS = 15;
export const EXTRA_PROFILE_PRICE = 'US$2.99';
export const RELATIONS = [['本人', 'Self'], ['伴侣', 'Partner'], ['家人', 'Family'], ['朋友', 'Friend'], ['同事', 'Colleague'], ['其他', 'Other']];
const RELATION_KEYS = RELATIONS.map(([zh]) => zh);
const read = (storage, key) => {
  try { const value = JSON.parse(storage.getItem(key) || '[]'); return Array.isArray(value) ? value : []; } catch { return []; }
};
const write = (storage, key, value) => { try { storage.setItem(key, JSON.stringify(value)); } catch { /* memory only */ } };

export function questionCards(storage = localStorage) { return read(storage, QUESTION_KEY); }
export function saveQuestionCard(storage, card) {
  const cards = questionCards(storage);
  const entry = { id: card.id || `q${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, at: card.at || new Date().toISOString(),
    question: String(card.question || '').slice(0, 80), category: card.category || '', no: card.no ?? null, values: card.values ?? null };
  // Pass 15: what was cast. A 紫微 card keeps only a `ref` to the profile; a 奇门 card keeps its `plate` (never recomputed).
  for (const key of ['kind', 'tool', 'title', 'summary', 'ref', 'topic', 'plate']) if (card[key] != null) entry[key] = card[key];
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
    date: String(profile.date || ''), time: String(profile.time || ''), place: String(profile.place || '').slice(0, 60),
    relation: RELATION_KEYS.includes(profile.relation) ? profile.relation : '本人' };
  // Same birth data as the main chart stores for 本人 (place + zone + coordinates + chart settings).
  const unknownTime = Boolean(profile.unknownTime) || !clean.time;
  Object.assign(clean, {
    unknownTime, time: unknownTime ? '' : clean.time,
    placeZh: String(profile.placeZh || '').slice(0, 60),
    timeZone: String(profile.timeZone || ''),
    longitude: Number.isFinite(profile.longitude) ? profile.longitude : null,
    birthPlace: profile.birthPlace && typeof profile.birthPlace === 'object' ? profile.birthPlace : null,
    useTrueSolar: Boolean(profile.useTrueSolar), ziRule: profile.ziRule === 'next_day' ? 'next_day' : 'same_day',
    ...(profile.dstChoice ? { dstChoice: profile.dstChoice } : {}),
    ...(profile.xinjiangClock ? { xinjiangClock: profile.xinjiangClock } : {}),
  });
  if (!clean.timeZone) for (const key of ['timeZone', 'placeZh', 'longitude', 'birthPlace']) if (!profile[key]) delete clean[key];
  const index = list.findIndex((item) => item.id === clean.id);
  const previous = index >= 0 ? list[index] : null;
  if (clean.relation !== '本人') {
    // Someone else's birth details need their agreement first.
    if (!profile.consent && !previous?.consentAt) return { ok: false, reason: 'consent' };
    clean.consentAt = previous?.consentAt || new Date().toISOString();
  }
  if (index < 0 && list.length >= FREE_PROFILE_SLOTS) return { ok: false, reason: 'full' };
  if (index >= 0) list[index] = clean; else list.push(clean);
  write(storage, PROFILE_KEY, list);
  return { ok: true, profile: clean };
}
export function deleteProfile(storage, id) { write(storage, PROFILE_KEY, profiles(storage).filter((item) => item.id !== id)); }
