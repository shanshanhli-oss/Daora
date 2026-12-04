import { handleRequest } from './handler.js';

/** Cloudflare Worker entry. Secrets stay in the Worker env — never in this file. */
export default {
  async fetch(request, env) {
    return handleRequest(request, env, { fetch: globalThis.fetch, now: () => new Date() });
  },
};
