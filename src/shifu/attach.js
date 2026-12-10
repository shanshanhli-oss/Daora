/** Attach a saved 档案 to the session, only after the client confirms sharing. Local preview only. */
import '../p13/p13.css';
import { tr, html } from '../platform/format.js';
import { profiles } from '../p13/store.js';

export const ATTACH_KEY = 'daora-session-profile';
export function attachedProfile(storage = localStorage) {
  try { return JSON.parse(storage.getItem(ATTACH_KEY) || 'null'); } catch { return null; }
}
export function shareProfile(storage, profile) {
  const record = { ...profile, sharedAt: new Date().toISOString() };
  storage.setItem(ATTACH_KEY, JSON.stringify(record));
  return record;
}
export function unshareProfile(storage) { storage.removeItem(ATTACH_KEY); }

const sex = (value) => tr(value, value === '女' ? 'Female' : value === '男' ? 'Male' : '');
const summary = (p) => `<strong>${html(p.name)}</strong><p>${html(sex(p.gender))} · ${html(p.date)} ${html(p.time)} · ${html(p.place)}</p>`;

export function attachView(s) {
  const shared = attachedProfile();
  if (s.shifu) {
    return `<main class="sheet attach-view" data-attach="shifu"><section class="card"><h1>${tr('客户附上的档案', 'Profile shared by the client')}</h1>
      ${shared ? `<div class="attached-profile">${summary(shared)}<small>${tr('客户已同意本次分享', 'The client agreed to share this for the session')}</small></div>` : `<p>${tr('客户还没有附上档案。', 'The client has not attached a profile yet.')}</p>`}</section></main>`;
  }
  const list = profiles();
  const pending = s.attachPending ? list.find((item) => item.id === s.attachPending) : null;
  const confirm = pending ? `<div class="card attach-confirm" role="alertdialog" aria-labelledby="attach-q"><p id="attach-q">${tr('是否将此档案分享给这位师傅？', 'Share this profile with this practitioner?')}</p>
    ${summary(pending)}<div class="actions"><button class="primary" data-action="attach-confirm" data-id="${html(pending.id)}">${tr('确认分享', 'Share')}</button>
    <button data-action="attach-cancel">${tr('先不分享', 'Not now')}</button></div></div>` : '';
  return `<main class="sheet attach-view" data-attach="client"><section class="card"><h1>${tr('附上档案', 'Attach a profile')}</h1>
    <p>${tr('从档案库选一份，带进这次咨询。分享前会再问你一次。', 'Choose one saved profile for this session. We will ask before anything is shared.')}</p>
    ${list.length ? `<ul class="attach-list">${list.map((item) => `<li>${summary(item)}<button data-action="attach-pick" data-id="${html(item.id)}">${tr('附上', 'Attach')}</button></li>`).join('')}</ul>`
      : `<p><a href="platform.html#/profiles">${tr('先去档案库新建一份', 'Create a profile first')}</a></p>`}
    ${confirm}
    ${shared ? `<div class="attached-profile"><small>${tr('已分享', 'Shared')}</small>${summary(shared)}<button data-action="attach-withdraw">${tr('撤回分享', 'Stop sharing')}</button></div>` : ''}</section></main>`;
}
