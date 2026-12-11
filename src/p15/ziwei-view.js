/** Lazy 紫微 board (loaded with dynamic import so iztro stays out of the first paint). */
import { ziweiFromClock } from '../ziwei.js';
import { tr } from '../platform/format.js';
import { proBoardHtml, ziweiStrip } from '../p16/ziwei-pro.js';
import { PALACE_PLAIN, STAR_PLAIN, MUTAGEN_PLAIN, HARSH_STARS, EMPTY_PALACE, html } from './copy.js';

const BRANCHES = '子丑寅卯辰巳午未申酉戌亥';
// 4×4 board by branch: 巳午未申 / 辰 · · 酉 / 卯 · · 戌 / 寅丑子亥 (centre 2×2 is the summary).
const POS = { 巳: [1, 1], 午: [1, 2], 未: [1, 3], 申: [1, 4], 辰: [2, 1], 酉: [2, 4], 卯: [3, 1], 戌: [3, 4], 寅: [4, 1], 丑: [4, 2], 子: [4, 3], 亥: [4, 4] };
export const sanfang = (branch) => { const b = BRANCHES.indexOf(branch); return [0, 4, 8, 6].map((k) => BRANCHES[(b + k) % 12]); };
const opposite = (z, p) => z.palaces.find((q) => q.branch === BRANCHES[(BRANCHES.indexOf(p.branch) + 6) % 12]);
const yrs = (p) => p.decadal.range.length ? `${p.decadal.range[0]}–${p.decadal.range[1]} ${tr('虚岁', 'nominal age')} · ${p.decadal.years[0]}–${p.decadal.years[1]}` : '';
const pill = (m) => m ? `<span class="cg-pill${m === '忌' ? ' is-pause' : ''}" title="${MUTAGEN_PLAIN[m]}" aria-label="${MUTAGEN_PLAIN[m]}"><span data-classical>${m}</span></span>` : '';
const starLine = (s) => `${s.name}${s.mutagen ? `（${MUTAGEN_PLAIN[s.mutagen]}）` : ''}：${STAR_PLAIN[s.name] || ''}`;

export function palaceDetail(z, p) {
  const borrowed = p.major.length ? null : opposite(z, p);
  const stars = p.major.length ? p.major : borrowed.major;
  const harsh = p.minor.filter((s) => HARSH_STARS.includes(s.name));
  const helpers = p.minor.filter((s) => !HARSH_STARS.includes(s.name));
  const tags = [p.index === z.decadalIndex ? tr('当前大限', 'Current decade') : '', p.index === z.yearlyIndex ? tr('今年流年在此', 'This year sits here') : '', p.isBody ? tr('身宫', 'Body palace') : ''].filter(Boolean);
  return `<h3 class="cg-ins-title">${p.name}</h3><p class="cg-plain">${PALACE_PLAIN[p.name] || ''}</p>
    ${tags.length ? `<p class="cg-tags">${tags.map((t) => `<span class="cg-tag">${t}</span>`).join('')}</p>` : ''}
    ${borrowed ? `<p class="cg-borrow">${tr(`本宫无主星，借对宫${borrowed.name}来看：${EMPTY_PALACE}。`, `No main star here; read through the opposite palace (${borrowed.name}) — flexible and shaped by outside influence.`)}</p>` : ''}
    <ul class="cg-stars">${stars.map((s) => `<li>${starLine(s)}</li>`).join('')}</ul>
    <p class="muted cg-years">${tr('大限', 'Decade')} ${yrs(p)}</p>
    <details class="cg-pro" data-classical><summary>${tr('专业层', 'Classical layer')}</summary>
      <p>${p.stem}${p.branch} · ${p.name}${borrowed ? ` · ${tr('借', 'borrow')} ${borrowed.stem}${borrowed.branch}${borrowed.name}` : ''}</p>
      <p>${tr('主星', 'Main stars')}：${p.major.map((s) => s.name + (s.mutagen ? `化${s.mutagen}` : '')).join('、') || tr('无（空宫）', 'none (empty palace)')}</p>
      ${helpers.length ? `<p>${tr('辅星', 'Assisting stars')}：${helpers.map((s) => s.name + (s.mutagen ? `化${s.mutagen}` : '')).join('、')}</p>` : ''}
      ${harsh.length ? `<p>${tr('磨砺之星', 'Tempering stars')}：${harsh.map((s) => s.name).join('、')} <small class="muted">${tr('磨砺多，也意味着历练与韧性。', 'They speak of practice and resilience.')}</small></p>` : ''}
      <p>${tr('大限', 'Decade')} ${p.decadal.range.join('–')} ${tr('虚岁', 'nominal age')}</p></details>`;
}

export function boardHtml(z, { name = '', focus = '命宫', withs = [], estimate = false } = {}) {
  const sel = z.palaces.find((p) => p.name === focus) || z.palaces.find((p) => p.name === '命宫');
  const sf = sanfang(sel.branch);
  const ming = z.palaces.find((p) => p.name === '命宫');
  const cur = z.palaces[z.decadalIndex]; const yr = z.palaces[z.yearlyIndex];
  const mingStars = ming.major.length ? ming.major : opposite(z, ming).major;
  const line1 = tr(`命宫${ming.major.length ? '坐' : '借'}${mingStars.map((s) => s.name).join('、')}：${mingStars.map((s) => STAR_PLAIN[s.name]).join('；')}。`, `Life palace: ${mingStars.map((s) => s.name).join(', ')}.`);
  const line2 = cur ? tr(`现在走${cur.name}这一段（${yrs(cur)}），今年的流年落在${yr?.name || '—'}。`, `Current decade: ${cur.name} (${yrs(cur)}); this year sits in ${yr?.name || '—'}.`) : '';
  const cell = (p) => {
    const [r, c] = POS[p.branch];
    const cls = ['cg-cell', p === sel ? 'is-selected' : '', sf.includes(p.branch) && p !== sel ? 'is-sanfang' : '', withs.includes(p.name) ? 'is-with' : ''].filter(Boolean).join(' ');
    return `<button type="button" class="${cls}" style="grid-row:${r};grid-column:${c}" data-p15="zw-palace" data-index="${p.index}" aria-pressed="${p === sel}" aria-label="${p.name}，${p.major.map((s) => s.name).join('、') || tr('无主星', 'no main star')}${p.index === z.decadalIndex ? '，当前大限' : ''}${p.index === z.yearlyIndex ? '，今年流年' : ''}">
      <span class="cg-pname">${p.name}${p.isBody ? '<i class="cg-body" aria-hidden="true">身</i>' : ''}</span>
      <span class="cg-pstars">${p.major.length ? p.major.map((s) => `<b>${s.name}${pill(s.mutagen)}</b>`).join('') : `<em class="cg-empty">${tr('借对宫', 'borrows')}</em>`}</span>
      <span class="cg-pfoot"><small>${p.decadal.range.join('–')}</small>${p.index === z.decadalIndex ? `<i class="cg-flag">${tr('大限', 'Decade')}</i>` : ''}${p.index === z.yearlyIndex ? `<i class="cg-flag is-year">${tr('流年', 'Year')}</i>` : ''}<small class="cg-branch" data-classical>${p.branch}</small></span></button>`;
  };
  const notes = [
    tr('紫微以正月初一换年，八字以立春换年；两者年份偶有不同，属正常。', 'Zi Wei turns the year at Lunar New Year; Ba Zi at Lichun.'),
    z.yearBoundaryNote ? tr(`这位生于立春与春节之间：八字已入新年，紫微仍按${z.lunarYearGz}年排。`, 'Born between Lichun and Lunar New Year, so the two systems differ by a year here.') : '',
    z.lateZi ? tr('23:00 之后出生，按晚子时入次日排盘。', 'Born after 23:00: cast as the next day’s Zi hour.') : '',
    z.isLeapMonth ? tr('生于闰月：按月中分界（十五日前作本月、之后作下月）。', 'Leap-month birth: split at mid-month.') : '',
  ].filter(Boolean);
  return `<section class="cg-wrap cg-ziwei" data-chart="ziwei" aria-label="${tr('紫微斗数命盘', 'Zi Wei chart')}">
    <div class="cg-summary paper">${estimate ? `<span class="cg-ribbon">${tr('估算', 'Estimate')}</span>` : ''}<p class="cg-line">${line1}</p><p class="cg-line">${line2}</p></div>
    <div class="cg-layout"><div class="cg-board" role="group" aria-label="${tr('十二宫', 'Twelve palaces')}">
      ${z.palaces.map(cell).join('')}
      <div class="cg-centre" style="grid-row:2/4;grid-column:2/4"><p class="cg-cname">${html(name)}</p><p>${z.fiveElementsClass}</p>
        <p class="muted">${tr('三方四正', 'Four related palaces')}：${sf.map((b) => z.palaces.find((p) => p.branch === b).name.replace('宫', '')).join(' · ')}</p>
        <p class="muted"><span class="cg-key is-sel"></span>${tr('选中', 'Selected')} <span class="cg-key is-sf"></span>${tr('三方四正', 'Related')}</p></div></div>
      <aside class="cg-inspector" data-inspector aria-live="polite" tabindex="-1"><button type="button" class="cg-close" data-p15="close" aria-label="${tr('关闭', 'Close')}">×</button><div data-inspector-body>${palaceDetail(z, sel)}</div></aside></div>
    <ul class="cg-notes muted">${notes.map((n) => `<li>${n}</li>`).join('')}</ul></section>`;
}

let current = null;
export function mount(host) {
  const d = host.dataset;
  try {
    const z = ziweiFromClock(d.clock, d.gender, { baziYear: d.baziyear || '', cursorDate: d.cursor ? new Date(`${d.cursor}T12:00:00`) : null });
    if (!z.available) { host.innerHTML = `<p class="muted">${tr('请先选择性别。', 'Choose a gender first.')}</p>`; return null; }
    current = z;
    host.innerHTML = d.view === 'pro'
      ? ziweiStrip(z) + proBoardHtml(z, { name: d.name, focus: d.focus || '命宫', mode: d.mode || 'sanhe', godSet: d.godset || 'changsheng', bazi: d.bazi || '', qiyun: d.qiyun || '' })
      : boardHtml(z, { name: d.name, focus: d.focus || '命宫', withs: (d.withs || '').split(',').filter(Boolean), estimate: d.estimate === '1' });
    host.dataset.ready = '1';
    return z;
  } catch (error) { host.innerHTML = `<p class="muted">${tr('这份档案暂时排不出紫微盘。', 'This profile cannot be charted yet.')}</p>`; return null; }
}
export function select(host, index) {
  if (!current) return;
  const p = current.palaces[Number(index)];
  if (host.dataset.view === 'pro') {
    const d = host.dataset; d.focus = p.name;
    const strip = host.querySelector('.p16-flow')?.outerHTML || '';
    host.innerHTML = strip + proBoardHtml(current, { name: d.name, focus: p.name, mode: d.mode || 'sanhe', godSet: d.godset || 'changsheng', bazi: d.bazi || '', qiyun: d.qiyun || '' });
    return;
  }
  const sf = sanfang(p.branch);
  host.querySelectorAll('.cg-cell').forEach((b) => { const q = current.palaces[Number(b.dataset.index)]; b.classList.toggle('is-selected', q === p); b.classList.toggle('is-sanfang', q !== p && sf.includes(q.branch)); b.setAttribute('aria-pressed', String(q === p)); });
  host.querySelector('[data-inspector-body]').innerHTML = palaceDetail(current, p);
  const centre = host.querySelector('.cg-centre .muted'); if (centre) centre.textContent = `${tr('三方四正', 'Four related palaces')}：${sf.map((b) => current.palaces.find((q) => q.branch === b).name.replace('宫', '')).join(' · ')}`;
}
export function topicSummary(z, palaceName) {
  const p = z.palaces.find((q) => q.name === palaceName) || z.palaces[0];
  const stars = p.major.length ? p.major : opposite(z, p).major;
  return `${p.name}${p.major.length ? '' : '（借对宫）'}：${stars.map((s) => STAR_PLAIN[s.name]).join('；')}。`;
}
