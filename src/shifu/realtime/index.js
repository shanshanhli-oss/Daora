const fields = {
  hello: [],
  pulse: [],
  test: ['now', 'voice'],
  ready: ['now'],
  fail: ['now'],
  end: ['now', 'reason'],
  media: ['mode'],
  tool: ['tool'],
  annotation: ['id', 'kind', 'points', 'label', 'remove'],
  chat: ['id', 'at', 'zh', 'en', 'source'],
};

function selectPayload(type, input) {
  return Object.fromEntries(
    fields[type].map((key) => {
      const value = input?.[key];
      if (key === 'points') {
        return [
          key,
          Array.isArray(value)
            ? value
                .slice(0, 301)
                .filter((p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite))
                .map(([x, y]) => [x, y])
            : undefined,
        ];
      }
      return [key, ['string', 'number', 'boolean'].includes(typeof value) ? value : undefined];
    }),
  );
}

export function realtime(env = globalThis) {
  let transport;
  let role;
  let status = 'waiting';
  let lastPeer = 0;
  const listeners = new Map();
  let post;
  function receive(message) {
    if (!message || !Object.hasOwn(fields, message.type) || !['client', 'shifu'].includes(message.role)) return;
    if (message.role === role) return;
    status = 'synced';
    lastPeer = Date.now();
    const payload = selectPayload(message.type, message.payload);
    listeners.get(message.type)?.forEach((callback) => callback(payload, message.role));
  }
  return {
    get status() {
      return status === 'synced' && Date.now() - lastPeer > 20000 ? 'disconnected' : status;
    },
    connect(roomId, nextRole) {
      role = nextRole;
      const key = 'daora-shifu-room-' + roomId;
      try {
        transport = new env.BroadcastChannel(key);
        transport.onmessage = ({ data }) => receive(data);
        post = (message) => transport.postMessage(message);
      } catch {
        if (!env.addEventListener || !env.localStorage) {
          status = 'disconnected';
          return;
        }
        env.addEventListener('storage', ({ key: changed, newValue }) => {
          if (changed === key && newValue) {
            try {
              receive(JSON.parse(newValue).message);
            } catch {
              /* Ignore unrelated storage records. */
            }
          }
        });
        post = (message) => {
          env.localStorage.setItem(key, JSON.stringify({ message, tick: Math.random() }));
          env.localStorage.removeItem(key);
        };
      }
    },
    send(type, payload = {}) {
      if (!Object.hasOwn(fields, type) || !post) return;
      try {
        post({ type, role, payload: selectPayload(type, payload) });
      } catch {
        status = 'disconnected';
      }
    },
    on(type, callback) {
      const callbacks = listeners.get(type) ?? new Set();
      callbacks.add(callback);
      listeners.set(type, callbacks);
      return () => callbacks.delete(callback);
    },
  };
}
