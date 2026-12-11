/** 紫微 专业版 board (Pass 16). Loaded inside the lazy ziwei-view chunk. Classical terms stay in [data-classical]. */
import { tr } from '../platform/format.js';
import { PALACE_PLAIN, STAR_PLAIN, MUTAGEN_PLAIN, HARSH_STARS, html } from '../p15/copy.js';

const BRANCHES = '子丑寅卯辰巳午未申酉戌亥';
const POS = { 巳: [1, 1], 午: [1, 2], 未: [1, 3], 申: [1, 4], 辰: [2, 1], 酉: [2, 4], 卯: [3, 1], 戌: [3, 4], 寅: [4, 1], 丑: [4, 2], 子: [4, 3], 亥: [4, 4] };
export const BRIGHT_PLAIN = { 庙: '得位', 旺: '有力', 得: '得地', 利: '合宜', 平: '平稳', 不: '不显', 陷: '藏锋' };
const GOD_SETS = [['changsheng', '长生'], ['boshi', '博士'], ['suiqian', '岁前'], ['jiangqian', '将前']];
const LAYER_FLAG = { decadal: '限', yearly: '年', monthly: '月', daily: '日' };
const MODES = [['sanhe', '三合'], ['sihua', '四化'], ['feixing', '飞星']];
const q = () => new URLSearchParams(location.hash.split('?')[1] || '');
const hashWith = (patch) => { const p = q(); for (const [k, v] of Object.entries(patch)) { if (v == null) p.delete(k); else p.set(k, v); } return `#/chart?${p.toString()}`; };
const centre = (b) => { const [r, c] = POS[b]; return [(c - 0.5) * 100, (r - 0.5) * 100]; };
const sanfang = (b) => { const i = BRANCHES.indexOf(b); return [0, 4, 8, 6].map((k) => BRANCHES[(i + k) % 12]); };

export function proPill(m) { return m ? `<span class="cg-pill${m === '忌' ? ' is-pause' : ''}${m === '禄' ? ' is-lu' : ''}" aria-label="${MUTAGEN_PLAIN[m]}"><span data-classical>${m}</span></span>` : ''; }

function lines(z, sel, mode) {
  if (mode === 'sanhe') {
    const [a, b, c, d] = sanfang(sel.branch); const [x0, y0] = centre(a);
    return `<svg class="zp-lines is-sanhe" viewBox="0 0 400 400" preserveAspectRatio="none" aria-hidden="true">${[[d, 'is-opp'], [b, 'is-trine'], [c, 'is-trine']].map(([t, cls]) => { const [x, y] = centre(t); return `<line class="${cls}" x1="${x0}" y1="${y0}" x2="${x}" y2="${y}"/>`; }).join('')}</svg>`;
  }
  const [x0, y0] = centre(sel.branch);
  return `<svg class="zp-lines" viewBox="0 0 400 400" preserveAspectRatio="none" aria-hidden="true">${sel.flies.map((f) => { const t = z.palaces.find((p) => p.name === f.to); if (!t || t === sel) return ''; const [x, y] = centre(t.branch); return `<line class="m-${f.mutagen}" x1="${x0}" y1="${y0}" x2="${x}" y2="${y}"/>`; }).join('')}</svg>`;
}

export function flyText(sel) {
  return sel.flies.map((f) => `<li>${sel.name} → ${f.to}${f.to === sel.name ? tr('（自化）', ' (self)') : ''} · ${MUTAGEN_PLAIN[f.mutagen]} <span data-classical class="p16-classical">化${f.mutagen}</span></li>`).join('');
}

export function proDetail(z, p, godSet) {
  const helpers = p.minor.filter((s) => !HARSH_STARS.includes(s.name)); const harsh = p.minor.filter((s) => HARSH_STARS.includes(s.name));
  const current = z.layers?.age?.nominalAge;
  return `<h3 class="cg-ins-title">${p.name} <small data-classical>${p.stem}${p.branch}</small></h3><p class="cg-plain">${PALACE_PLAIN[p.name] || ''}</p>
    <ul class="cg-stars">${p.major.map((s) => `<li>${s.name}${s.brightness ? `（${BRIGHT_PLAIN[s.brightness]}）` : ''}${s.mutagen ? ` · ${MUTAGEN_PLAIN[s.mutagen]}` : ''}：${STAR_PLAIN[s.name] || ''}</li>`).join('') || `<li>${tr('本宫无主星，借对宫来看。', 'No main star; read through the opposite palace.')}</li>`}</ul>
    ${p.ages.length ? `<p class="muted">${tr('小限', 'Minor limit')} ${p.ages.slice(0, 8).map((a) => (a === current ? `<b>${a}</b>` : a)).join(' · ')}</p>` : ''}
    <details class="cg-pro" data-classical open><summary>${tr('专业层', 'Classical layer')}</summary>
      <p>${tr('主星', 'Main')}：${p.major.map((s) => `${s.name}${s.brightness}${s.mutagen ? '化' + s.mutagen : ''}`).join('、') || tr('空宫', 'empty')}</p>
      ${helpers.length ? `<p>${tr('辅星', 'Assisting')}：${helpers.map((s) => s.name + (s.brightness || '') + (s.mutagen ? '化' + s.mutagen : '')).join('、')}</p>` : ''}
      ${harsh.length ? `<p>${tr('煞星', 'Tempering')}：${harsh.map((s) => s.name + (s.brightness || '')).join('、')}</p>` : ''}
      ${p.adjective.length ? `<p>${tr('杂曜', 'Minor stars')}：${p.adjective.map((s) => s.name).join('、')}</p>` : ''}
      <p>${GOD_SETS.map(([k, n]) => `${n}·${p.gods[k]}`).join('　')}</p>
      ${p.selfMutagen.length ? `<p>${tr('自化', 'Self')}：${p.selfMutagen.map((m) => '自化' + m).join('、')}</p>` : ''}
      <p>${tr('飞化', 'Flying')}：${p.flies.map((f) => `化${f.mutagen}入${f.to}`).join('、')}</p>
      <p>${tr('大限', 'Decade')} ${p.decadal.range.join('–')} ${tr('虚岁', '')}${p.isOriginal ? ' · 来因宫' : ''}${p.isBody ? ' · 身宫' : ''}</p></details>`;
}

export function proBoardHtml(z, { name = '', focus = '命宫', mode = 'sanhe', godSet = 'changsheng', bazi = '', qiyun = '' } = {}) {
  const sel = z.palaces.find((p) => p.name === focus) || z.palaces.find((p) => p.name === '命宫');
  const sf = sanfang(sel.branch);
  const flags = (p) => Object.entries(LAYER_FLAG).filter(([k]) => z.layers?.[k]?.index === p.index).map(([, f]) => `<i class="cg-flag${f === '年' ? ' is-year' : ''}">${f}</i>`).join('');
  const nowAge = z.layers?.age?.nominalAge;
  const cell = (p) => {
    const [r, c] = POS[p.branch];
    const minor = p.minor; const shown = minor.slice(0, 2);
    const cls = ['cg-cell', 'zp-cell', p === sel ? 'is-selected' : '', sf.includes(p.branch) && p !== sel ? 'is-sanfang' : ''].filter(Boolean).join(' ');
    const nextAge = p.ages.find((a) => a >= (nowAge || 0));
    return `<button type="button" class="${cls}" style="grid-row:${r};grid-column:${c}" data-p15="zw-palace" data-index="${p.index}" aria-pressed="${p === sel}" aria-label="${p.name}，${p.major.map((s) => `${s.name}${s.brightness ? BRIGHT_PLAIN[s.brightness] : ''}${s.mutagen ? MUTAGEN_PLAIN[s.mutagen] : ''}`).join('、') || '借对宫'}">
      <span class="cg-pname">${p.name}${p.isBody ? '<i class="zp-badge">身</i>' : ''}${p.isOriginal ? '<i class="zp-badge">因</i>' : ''}<small class="cg-branch" data-classical>${p.stem}${p.branch}</small></span>
      <span class="cg-pstars">${p.major.length ? p.major.map((s) => `<b>${s.name}<sup class="zp-bright" data-classical>${s.brightness || ''}</sup>${proPill(s.mutagen)}</b>`).join('') : `<em class="cg-empty">${tr('借对宫', 'borrows')}</em>`}</span>
      ${shown.length && mode !== 'sihua' ? `<span class="zp-minor" data-classical>${shown.map((s) => s.name + (s.mutagen ? `·${s.mutagen}` : '')).join(' ')}${minor.length > 2 ? ` +${minor.length - 2}` : ''}</span>` : ''}
      <span class="zp-foot"><small>${p.decadal.range.join('–')}</small>${flags(p)}<small>${tr('小限', 'Limit')} · ${nextAge ?? ''}</small><small class="zp-desk" data-classical>${mode === 'sanhe' ? p.gods[godSet] : ''}</small></span></button>`;
  };
  const yinyang = z.gender === '男' ? '阳男' : '阴女';
  const modeBar = `<nav class="zp-modes" aria-label="${tr('专业版子模式', 'Pro sub-modes')}">${MODES.map(([k, n]) => `<a href="${hashWith({ zm: k })}" aria-current="${mode === k}" data-p16="zmode" data-value="${k}">${tr(n, n)}</a>`).join('<span aria-hidden="true">·</span>')}</nav>`;
  const godBar = mode === 'sanhe' ? `<nav class="zp-gods" aria-label="${tr('十二神', 'Twelve spirits')}">${GOD_SETS.map(([k, n]) => `<a href="${hashWith({ zg: k })}" aria-current="${godSet === k}" data-classical>${n}</a>`).join('')}</nav>` : '';
  const legend = mode === 'sanhe'
    ? `<p class="zp-legend"><span><i></i>${tr('对宫', 'Opposite')}</span><span><i class="m-科"></i>${tr('三合宫', 'Trine')}</span></p>`
    : `<p class="zp-legend">${['禄', '权', '科', '忌'].map((m) => `<span><i class="m-${m}"></i>${MUTAGEN_PLAIN[m]}</span>`).join('')}</p>`;
  return `<section class="cg-wrap cg-ziwei is-pro mode-${mode}" data-chart="ziwei" data-view="pro" aria-label="${tr('紫微斗数命盘 · 专业版', 'Zi Wei chart · Pro')}">
    <div class="zp-bars">${modeBar}${godBar}</div>
    <div class="cg-layout"><div><div class="cg-board zp-board" role="group" aria-label="${tr('十二宫', 'Twelve palaces')}">
      ${z.palaces.map(cell).join('')}
      <div class="cg-centre zp-centre-pro" style="grid-row:2/4;grid-column:2/4"><p class="cg-cname">${html(name)}</p><p>${yinyang} · ${z.fiveElementsClass}</p>
        <p class="muted">${html(z.lunarDate)} ${html(z.shichen)}</p>
        <p>${tr('命主', 'Soul')} ${z.soul} · ${tr('身主', 'Body')} ${z.body}</p><p data-classical>${tr('子年斗君', 'Zi-year Dou Jun')} ${z.ziDouJun.branch}${z.ziDouJun.palace ? `（${z.ziDouJun.palace}）` : ''}</p>
        ${bazi ? `<p class="zp-bazi zp-desk">${tr('八字', 'Ba Zi')} ${html(bazi)}<br>${tr(`八字起运 ${qiyun} 岁 · 紫微大限自 ${Math.min(...z.palaces.map((p) => p.decadal.range[0]))} 岁`, 'Ba Zi luck and Zi Wei decades use different ages')}</p>` : ''}</div>
      ${lines(z, sel, mode)}</div>${legend}
      ${mode !== 'sanhe' ? `<ul class="zp-flylist" aria-label="${tr('飞化文字说明', 'Flying stars, as text')}">${flyText(sel)}</ul>` : ''}</div>
      <aside class="cg-inspector" data-inspector aria-live="polite" tabindex="-1"><button type="button" class="cg-close" data-p15="close" aria-label="${tr('关闭', 'Close')}">×</button><div data-inspector-body>${proDetail(z, sel, godSet)}</div></aside></div></section>`;
}

/** Shared 时运 strip for 紫微: 大限 → 流年 → 流月 → 流日, same ly/lm/ld cursor as 八字. */
export function ziweiStrip(z) {
  const p = q(); const ly = Number(p.get('ly')) || new Date().getFullYear(); const lm = Number(p.get('lm')) || null;
  const pill = (label, sub, patch, on) => `<a class="p16-pill${on ? ' is-on' : ''}" href="${hashWith(patch)}" aria-pressed="${on}" data-p16="pill"><b>${label}</b><small>${sub}</small></a>`;
  const decs = [...z.palaces].filter((x) => x.decadal.years.length).sort((a, b) => a.decadal.range[0] - b.decadal.range[0]);
  const cur = decs.find((x) => x.decadal.years[0] <= ly && ly <= x.decadal.years[1]) || decs[0];
  const strip = (name, items) => `<div class="p16-strip" role="group" aria-label="${name}"><span class="p16-strip-name">${name}</span><div class="p16-strip-pills">${items.join('')}</div></div>`;
  const years = Array.from({ length: 10 }, (_, i) => cur.decadal.years[0] + i);
  const months = Array.from({ length: 12 }, (_, i) => i + 1);
  return `<section class="p16-flow" aria-label="${tr('时运选择带', 'Cycle selector')}"><div class="p16-flow-head"><p class="p16-crumbs">${cur.name}<small>${tr('大限', 'Decade')}</small> › ${ly}<small>${tr('流年', 'Year')}</small>${lm ? ` › ${lm}<small>${tr('流月', 'Month')}</small>` : ''}</p><a class="p16-now" href="${hashWith({ ly: null, lm: null, ld: null, dy: null })}" data-p16="pill">${tr('回到现在', 'Back to now')}</a></div>
    ${strip(tr('大限', 'Decade'), decs.map((x) => pill(x.name.replace('宫', ''), `${x.decadal.range.join('–')} · ${x.decadal.years[0]}`, { ly: x.decadal.years[0], lm: null, ld: null, dy: null }, x === cur)))}
    ${strip(tr('流年', 'Year'), years.map((y) => pill(String(y), '', { ly: y, lm: null, ld: null, dy: null }, y === ly)))}
    ${strip(tr('流月', 'Month'), months.map((m) => pill(`${m}`, tr('节月', 'month'), { ly, lm: m, ld: null }, m === lm)))}</section>`;
}
