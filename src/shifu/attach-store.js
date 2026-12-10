/** Shared-profile records for a consultation (local preview only). */
export const ATTACH_KEY = 'daora-session-profile';
/** All shared profiles (older single-profile records are read as a list of one). */
export function attachedProfiles(storage = localStorage) {
  try {
    const value = JSON.parse(storage.getItem(ATTACH_KEY) || 'null');
    return Array.isArray(value) ? value : value ? [value] : [];
  } catch { return []; }
}
export const attachedProfile = (storage = localStorage) => attachedProfiles(storage)[0] || null;
export function shareProfiles(storage, list) {
  const sharedAt = new Date().toISOString();
  const records = list.map((profile) => ({ ...profile, sharedAt }));
  storage.setItem(ATTACH_KEY, JSON.stringify(records));
  return records;
}
export const shareProfile = (storage, profile) => shareProfiles(storage, [profile])[0];
export function unshareProfile(storage) { storage.removeItem(ATTACH_KEY); }
