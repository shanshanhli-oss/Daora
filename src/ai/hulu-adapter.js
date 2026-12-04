/**
 * Isolated adapter for a future live 葫芦 service.
 *
 * Today every answer comes from the local, canned `huluAnswer`. A later live service can be
 * plugged in with `setHuluRemote(async (question, context) => ({ text }))`, typically a call to
 * our own server endpoint that holds any credentials. Never put API keys or secrets in client code.
 * Nothing in this file makes a network request by itself.
 */
import { huluAnswer } from './hulu-answers.js';

let remote = null;

/** Register (or clear with null) a live answer source. Not used in the preview build. */
export function setHuluRemote(fn) {
  remote = typeof fn === 'function' ? fn : null;
}

export function huluMode() {
  return remote ? 'remote' : 'local';
}

/** Ask 葫芦. Falls back to the local answer when no remote is set or the remote fails. */
export async function askHulu(question, context = {}, lang = 'zh-Hans') {
  const local = huluAnswer(question, context, lang);
  if (!remote) return { ...local, source: 'local' };
  try {
    const reply = await remote(question, context, lang);
    if (reply && typeof reply.text === 'string' && reply.text.trim()) return { ...local, ...reply, source: 'remote' };
  } catch {
    // fall through to the local answer
  }
  return { ...local, source: 'local' };
}
