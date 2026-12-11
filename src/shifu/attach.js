/** Attach saved 档案 to the session, only after the client confirms sharing. Local preview only. */
import '../p13/p13.css';
import { tr, html } from '../platform/format.js';
import { profiles, RELATIONS } from '../p13/store.js';
import { hepanBody, personChart } from '../p13/pages.js';
import { hepan, notesFor, profileChart } from '../p13/hepan.js';

import { attachedProfiles } from './attach-store.js';
export { ATTACH_KEY, attachedProfile, attachedProfiles, shareProfile, shareProfiles, unshareProfile } from './attach-store.js';

const sex = (value) => tr(value, value === '女' ? 'Female' : value === '男' ? 'Male' : '');
const rel = (value = '本人') => { const pair = RELATIONS.find(([zh]) => zh === value) || RELATIONS[0]; return `<span class="relation-tag">${tr(pair[0], pair[1])}</span>`; };
const summary = (p) => `<strong>${html(p.name)}</strong> ${rel(p.relation)}<p>${html(sex(p.gender))} · ${html(p.date)} ${html(p.time)} · ${html(p.place)}</p>`;
const names = (list) => list.map((p) => html(p.name)).join(tr('、', ', '));

export function attachView(s) {
  const shared = attachedProfiles();
  if (s.shifu) {
    if (!shared.length) return `<main class="sheet attach-view" data-attach="shifu"><section class="card"><h1>${tr('客户附上的档案', 'Profiles shared by the client')}</h1><p>${tr('客户还没有附上档案。', 'The client has not attached a profile yet.')}</p></section></main>`;
    const current = shared.find((p) => p.id === s.attachView) || shared[0];
    const chart = profileChart(current);
    const pair = s.hepanPair?.length === 2 ? s.hepanPair.map((id) => shared.find((p) => p.id === id)).filter(Boolean) : null;
    let hepanHtml = '';
    if (pair?.length === 2) {
      const [ca, cb] = pair.map(profileChart);
      if (ca && cb) { const r = hepan(ca.pillars, cb.pillars); hepanHtml = `<section class="card shifu-hepan"><h2>${tr(`合盘 · ${html(pair[0].name)} 与 ${html(pair[1].name)}`, `Compare · ${html(pair[0].name)} and ${html(pair[1].name)}`)}</h2>${hepanBody(pair[0], pair[1], ca, cb, r, notesFor(r))}</section>`; }
    }
    return `<main class="sheet attach-view" data-attach="shifu"><section class="card"><h1>${tr('客户附上的档案', 'Profiles shared by the client')}</h1>
      <small>${tr(`客户已同意本次分享 ${shared.length} 份档案`, `The client agreed to share ${shared.length} profile(s) for this session`)}</small>
      <div class="chart-switcher" role="tablist" aria-label="${tr('切换命盘', 'Switch chart')}">${shared.map((p) => `<button role="tab" data-action="attach-view" data-id="${html(p.id)}" aria-selected="${p.id === current.id}">${html(p.name)}</button>`).join('')}</div>
      <div class="attached-profile">${summary(current)}</div>
      ${chart ? personChart(chart, tr(`${current.name} · 八字`, `${current.name} · Four pillars`), { relation: rel(current.relation) }) : `<p class="muted">${tr('缺少出生日期', 'Birth date missing')}</p>`}
      ${shared.length >= 2 ? `<form class="hepan-pick" data-form="shifu-hepan"><label>${tr('合盘', 'Compare')}<select name="a">${shared.map((p, i) => `<option value="${html(p.id)}" ${i === 0 ? 'selected' : ''}>${html(p.name)}</option>`).join('')}</select></label>
      <select name="b" aria-label="${tr('第二份', 'Second')}">${shared.map((p, i) => `<option value="${html(p.id)}" ${i === 1 ? 'selected' : ''}>${html(p.name)}</option>`).join('')}</select>
      <button type="button" data-action="shifu-hepan">${tr('打开合盘', 'Open comparison')}</button></form>` : ''}</section>${hepanHtml}</main>`;
  }
  const list = profiles();
  const chosen = list.filter((p) => (s.attachChosen || []).includes(p.id));
  const confirm = s.attachPending && chosen.length ? `<div class="card attach-confirm" role="alertdialog" aria-labelledby="attach-q"><p id="attach-q">${tr('是否将此档案分享给这位师傅？', 'Share this profile with this practitioner?')}</p>
    <p class="attach-names">${tr(`将分享 ${chosen.length} 份：${names(chosen)}`, `Sharing ${chosen.length}: ${names(chosen)}`)}</p>
    <ul class="attach-confirm-list">${chosen.map((p) => `<li>${summary(p)}</li>`).join('')}</ul><div class="actions"><button class="primary" data-action="attach-confirm">${tr('确认分享', 'Share')}</button>
    <button data-action="attach-cancel">${tr('先不分享', 'Not now')}</button></div></div>` : '';
  return `<main class="sheet attach-view" data-attach="client"><section class="card"><h1>${tr('附上档案', 'Attach profiles')}</h1>
    <p>${tr('可以选多份档案（本人、家人或朋友），带进这次咨询。分享前会再问你一次。', 'Choose one or more saved profiles (yours, family or friends) for this session. We will ask before anything is shared.')}</p>
    ${list.length ? `<ul class="attach-list">${list.map((item) => `<li><label class="check attach-check"><input type="checkbox" data-action="attach-toggle" data-id="${html(item.id)}" ${(s.attachChosen || []).includes(item.id) ? 'checked' : ''}><span>${summary(item)}</span></label><button data-action="attach-pick" data-id="${html(item.id)}">${tr('只附这份', 'Attach only this')}</button></li>`).join('')}</ul>
    <div class="actions"><button class="primary" data-action="attach-many" ${(s.attachChosen || []).length ? '' : 'disabled'}>${tr(`附上所选（${(s.attachChosen || []).length}）`, `Attach selected (${(s.attachChosen || []).length})`)}</button></div>`
      : `<p><a href="platform.html#/profiles">${tr('先去档案库新建一份', 'Create a profile first')}</a></p>`}
    ${confirm}
    ${shared.length ? `<div class="attached-profile"><small>${tr(`已分享 ${shared.length} 份`, `Shared ${shared.length}`)}</small>${shared.map(summary).join('')}<button data-action="attach-withdraw">${tr('撤回分享', 'Stop sharing')}</button></div>` : ''}</section></main>`;
}
