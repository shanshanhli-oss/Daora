/**
 * Append a 葫芦 chat line. Always uses textContent (plain text only) so a reply
 * that contains markup or a script tag is shown as characters, never executed.
 * `doc` is injectable so unit tests can assert this without a browser.
 */
export function appendHuluMessage(log, from, text, doc = globalThis.document) {
  const item = doc.createElement('p');
  item.className = 'hulu-msg';
  item.dataset.from = from;
  item.textContent = String(text ?? '');
  log.append(item);
  if (typeof log.scrollHeight === 'number') log.scrollTop = log.scrollHeight;
  return item;
}
