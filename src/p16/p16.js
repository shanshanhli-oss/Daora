import { displayName } from '../p13/person.js';
/** Pass 16: 基础 | 专业 for #/chart (八字 问真-level matrix, shared 时运 cursor) and the 紫微 专业版 board. */
import { tr, html } from '../platform/format.js';
import { calendarFacts } from '../divination/calendar.js';
import { flowSelection, proMatrix, taiXi, shenGong, xunKong, siling, elementCounts, STAGE_PLAIN, SHENSHA_PLAIN } from '../divination/bazi-pro.js';
import { RELATION_COPY } from '../divination/relations.js';
import { LunarUtil } from 'lunar-javascript';
import './p16.css';

export const DENSITY_KEY = 'daora-chart-density';
const q = () => new URLSearchParams(location.hash.split('?')[1] || '');
export function chartView() {
  const v = q().get('view');
  if (v === 'pro' || v === 'basic') { try { localStorage.setItem(DENSITY_KEY, v); } catch { /* private mode */ } return v; }
  try { return localStorage.getItem(DENSITY_KEY) === 'pro' ? 'pro' : 'basic'; } catch { return 'basic'; }
}
/** Build a #/chart hash keeping sys/p and replacing the given params (null removes). */
export function chartHash(patch = {}) {
  const params = q(); for (const [k, v] of Object.entries(patch)) { if (v == null || v === '') params.delete(k); else params.set(k, String(v)); }
  const s = params.toString(); return `#/chart${s ? `?${s}` : ''}`;
}
export function densityToggle(sys) {
  const view = chartView();
  const a = (v, zh, en) => `<a role="tab" href="${chartHash({ view: v, sys: sys === 'ziwei' ? 'ziwei' : null })}" aria-selected="${view === v}" data-p16="density" data-value="${v}">${tr(zh, en)}</a>`;
  return `<div class="p16-density" role="tablist" aria-label="${tr('显示密度', 'Detail level')}">${a('basic', '基础', 'Basic')}${a('pro', '专业', 'Pro')}</div>`;
}

const GOD_PLAIN = { 比肩: '同伴与自我', 劫财: '竞合与分享', 食神: '享受与才艺', 伤官: '表达与创新', 偏财: '机遇与人情', 正财: '踏实所得', 七杀: '压力与魄力', 正官: '规矩与责任', 偏印: '独思与偏学', 正印: '扶持与学习', 日主: '你自己' };
const PILLAR_PLAIN = { year: '年柱常对应根基与早年', month: '月柱常对应成长环境与事业气候', day: '日柱代表你自己与亲密关系', hour: '时柱常对应晚景与创造', dy: '十年一段的大环境', ly: '这一年的气候', lm: '这个月的气候', ld: '这一天的气候', xy: '起运之前的小运' };
const ELEMENT_COLOR = { 木: 'wood', 火: 'fire', 土: 'earth', 金: 'metal', 水: 'water' };
const num = (v) => (v == null || v === '' ? null : Number(v));

function selection() { const p = q(); return { dy: num(p.get('dy')), ly: num(p.get('ly')), lm: num(p.get('lm')), ld: p.get('ld') || null }; }
let current = null;

const dots = (n) => `<span class="p16-dots" aria-label="${n}">${'●'.repeat(n)}${'○'.repeat(Math.max(0, 4 - n))}</span>`;
export function infoDrawer(state, pro) {
  const { result, input } = state; const c = result.chart; const p = c.pillars;
  const facts = (() => { try { return calendarFacts(new Date(result.pillarMs ?? result.instant)); } catch { return null; } })();
  const luck = c.luck; const next = luck?.cycles?.find((x) => Number(x.starts.slice(0, 4)) > new Date().getFullYear());
  const counts = elementCounts(p);
  const daysAfter = c.terms?.[0] ? Math.floor(((result.pillarMs ?? result.instant) - c.terms[0].ms) / 86400000) : null;
  const row = (k, v) => `<div class="p16-dl-row"><dt>${k}</dt><dd>${v}</dd></div>`;
  const needHour = `<span class="muted">${tr('补上时辰后可见', 'Add a birth hour to see this')}</span>`;
  const group = (title, rows) => `<section class="p16-group"><h3>${title}</h3><dl>${rows.join('')}</dl></section>`;
  return `<div class="p16-info" data-p16-info>
    ${group(tr('时间与历法', 'Time and calendar'), [
      row(tr('公历', 'Date'), `${html(input.date)} ${input.unknownTime ? tr('时辰不详', 'hour unknown') : html(input.time)}`),
      row(tr('出生地', 'Place'), html(tr(input.placeZh || input.place, input.place))),
      facts?.lunar?.text ? row(tr('农历', 'Lunar'), html(facts.lunar.text)) : '',
      pro ? row(tr('排盘钟', 'Clock'), `${tr('标准时', 'Standard')} ${html(result.standard?.slice(11) || '')}${input.useTrueSolar && result.solar ? ` · ${tr('真太阳时', 'Solar')} ${html(result.solar.slice(11))}` : ''}`) : '',
      pro ? row(tr('子时', 'Zi hour'), input.ziRule === 'next_day' ? tr('晚子时入次日', 'Late Zi counts as next day') : tr('子时同日', 'Zi stays in the same day')) : '',
    ])}
    ${group(tr('节气与起运', 'Solar terms and luck'), [
      c.terms?.[0] ? row(tr('节气', 'Term'), tr(`生于${c.terms[0].name}后 ${daysAfter} 日`, `${daysAfter} days after ${c.terms[0].name}`)) : '',
      luck ? row(tr('起运', 'Luck starts'), tr(`出生后约 ${luck.years} 年 ${luck.months} 个月 ${luck.days} 天${pro ? ` ${luck.hours} 时 ${luck.minutes} 分` : ''}`, `About ${luck.years}y ${luck.months}m ${luck.days}d after birth`)) : '',
      pro && luck ? row(tr('交运', 'Starts on'), `${html(luck.start)} · ${luck.forward ? tr('顺排', 'forward') : tr('逆排', 'backward')}`) : '',
      pro && next ? row(tr('下次交运', 'Next change'), `${html(next.starts.slice(0, 10))} · ${next.ganZhi}`) : '',
      pro && daysAfter != null ? row(tr('人元司令', 'Ruling stem'), `<span data-classical>${siling(p.month[1], daysAfter).stem}${tr('司令', '')}</span>`) : '',
    ])}
    ${group(tr('命理要素', 'Chart elements'), [
      row(tr('生肖', 'Zodiac'), html(c.zodiac || '')),
      pro ? row(tr('胎元', 'Conception'), `${c.taiyuan} · ${c.taiyuanNaYin || ''}`) : '',
      pro ? row(tr('胎息', 'Breath'), taiXi(p.day)) : '',
      pro ? row(tr('命宫', 'Life palace'), p.hour ? `${c.minggong} · ${c.minggongNaYin || ''}` : needHour) : '',
      pro ? row(tr('身宫', 'Body palace'), p.hour ? shenGong(result.clock, input.ziRule) : needHour) : '',
      pro ? row(tr('命卦', 'Life trigram'), mingGua(input)) : '',
      pro ? row(tr('空亡', 'Void'), `<span data-classical>${tr('日空', 'Day')} ${xunKong(p.day)} · ${tr('年空', 'Year')} ${xunKong(p.year)}</span>`) : '',
    ])}
    ${group(tr('五行', 'Five phases'), Object.entries(counts).map(([k, n]) => row(`<span class="p16-el is-${ELEMENT_COLOR[k]}">${k}</span>`, `${dots(n)} <small class="muted">${n} ${tr('个', '')}</small>`)))}
    <p class="p16-links"><a class="quiet" href="#/welcome">${tr('设置 · 生辰', 'Birth details')}</a></p></div>`;
}
/** 命卦 (八宅): from the 年 of birth by 立春 year, male/female formula. Shown as a name only. */
function mingGua(input) {
  const y = Number(String(input.date).slice(0, 4)); const g = input.gender;
  if (!y || (g !== '男' && g !== '女')) return tr('选择性别后可见', 'Choose a gender to see this');
  const s = String(y).split('').reduce((a, b) => a + Number(b), 0); let r = s; while (r > 9) r = String(r).split('').reduce((a, b) => a + Number(b), 0);
  let n = g === '男' ? (y < 2000 ? 11 - r : 9 - r) : (y < 2000 ? 4 + r : 6 + r);
  while (n > 9) n -= 9; if (n <= 0) n += 9; if (n === 5) n = g === '男' ? 2 : 8;
  return ['', '坎', '坤', '震', '巽', '', '乾', '兑', '艮', '离'][n] + tr('卦', '');
}

function now(c, flow) {
  const d = flow.decade; return d ? tr(`现在 · ${d.ganZhi}大运 · ${flow.ly ? flow.columns.find((x) => x.key === 'ly')?.gz + '流年' : ''}`, `Now · ${d.ganZhi} decade`) : '';
}

function strips(chart, flow, birthYear) {
  const pill = (label, sub, patch, on, extra = '') => `<a class="p16-pill${on ? ' is-on' : ''}" href="${chartHash(patch)}" aria-pressed="${on}" data-p16="pill" ${extra}><b>${label}</b><small>${sub}</small></a>`;
  const minors = flow.minors.length ? [pill(tr('小运', 'Minor'), `${birthYear}–${birthYear + flow.minors.length - 1}`, { dy: -1, ly: flow.minors[0].year, lm: null, ld: null }, flow.dy === -1)] : [];
  const dyRow = [...minors, ...flow.cycles.map((c, i) => pill(c.ganZhi, `${c.startAge}–${c.startAge + 9} · ${c.startYear}`, { dy: i, ly: null, lm: null, ld: null }, flow.dy === i))];
  const lyRow = flow.years.map((y) => pill(`${y}`, LunarUtil ? yearGz(y) : '', { dy: flow.dy, ly: y, lm: null, ld: null }, flow.ly === y));
  const lmRow = flow.months.map((m, i) => pill(m.pillar, `${m.name} ${m.day.slice(5)}`, { dy: flow.dy, ly: flow.ly, lm: i + 1, ld: null }, flow.lm === i + 1));
  const ldRow = flow.days.map((d) => pill(d.day.slice(8), d.gz, { dy: flow.dy, ly: flow.ly, lm: flow.lm, ld: d.day }, flow.ld === d.day));
  const strip = (name, items, label) => items.length ? `<div class="p16-strip" role="group" aria-label="${label}"><span class="p16-strip-name">${name}</span><div class="p16-strip-pills">${items.join('')}</div></div>` : '';
  const crumbs = flow.columns.map((c) => `${c.gz}<small>${c.label}</small>`).join(' › ');
  return `<section class="p16-flow" aria-label="${tr('时运选择带', 'Cycle selector')}">
    <div class="p16-flow-head"><p class="p16-crumbs">${crumbs || tr('选一段大运', 'Pick a decade')}</p><a class="p16-now" href="${chartHash({ dy: null, ly: null, lm: null, ld: null })}" data-p16="pill">${tr('回到现在', 'Back to now')}</a></div>
    ${strip(tr('大运', 'Decade'), dyRow, '大运')}${strip(tr('流年', 'Year'), lyRow, '流年')}${strip(tr('流月', 'Month'), lmRow, '流月')}
    ${ldRow.length ? `<details class="p16-days"${flow.ld ? ' open' : ''}><summary>${tr('查看流日', 'Show days')}</summary>${strip(tr('流日', 'Day'), ldRow, '流日')}</details>` : ''}</section>`;
}
const yearGz = (y) => { const S = '甲乙丙丁戊己庚辛壬癸', B = '子丑寅卯辰巳午未申酉戌亥'; return S[((y - 4) % 10 + 10) % 10] + B[((y - 4) % 12 + 12) % 12]; };

function matrixHtml(mx) {
  const { cols, relations } = mx;
  const badges = (key, part) => { const rs = relations.filter((r) => r.members.includes(key) && r.part === part); if (!rs.length) return ''; const join = rs.some((r) => r.tone === 'join'); const pause = rs.some((r) => r.tone === 'pause'); return `${join ? '<i class="p16-seal is-join" aria-label="合">合</i>' : ''}${pause ? '<i class="p16-seal is-pause" aria-label="有相对之象">对</i>' : ''}`; };
  const dyn = cols.filter((c) => c.dynamic);
  const extra = (c) => c.dynamic && dyn.indexOf(c) < dyn.length - 1 ? ' is-extra' : '';
  const cell = (c, row, inner, cls = '') => `<td class="p16-cell${extra(c)}${c.dynamic ? ' is-dyn' : ''}${cls}" data-p16="cell" data-col="${c.key}" data-row="${row}" tabindex="0">${inner}</td>`;
  const empty = (c) => `<td class="p16-cell${extra(c)} is-empty">—</td>`;
  const rows = [
    ['god', tr('主星', 'Main'), (c) => `<span>${c.god}</span>`],
    ['stem', tr('天干', 'Stem'), (c) => `<b class="p16-char is-${ELEMENT_COLOR[c.stemElement]}">${c.stem}</b>${badges(c.key, 'stem')}`],
    ['branch', tr('地支', 'Branch'), (c) => `<b class="p16-char is-${ELEMENT_COLOR[c.branchElement]}">${c.branch}</b>${badges(c.key, 'branch')}`],
    ['hidden', tr('藏干', 'Hidden'), (c) => c.hidden.map((h) => `<span class="p16-hid">${h.stem}<small>${h.god}</small></span>`).join('')],
    ['stage', tr('星运', 'Phase'), (c) => `<span data-classical>${c.stage}</span>`],
    ['self', tr('自坐', 'Seat'), (c) => `<span data-classical>${c.selfStage}</span>`],
    ['kong', tr('空亡', 'Void'), (c) => `<span data-classical>${c.kong.own}</span>${c.kong.inDay ? '<i class="p16-seal is-pause" aria-label="落日空">空</i>' : ''}`],
    ['nayin', tr('纳音', 'Nayin'), (c) => `<small>${c.naYin}</small>`],
    ['shensha', `<span data-classical>${tr('神煞', 'Stars')}</span>`, (c) => `<span data-classical>${c.shensha.slice(0, 2).map((s) => `<em>${s}</em>`).join('')}${c.shensha.length > 2 ? `<em>+${c.shensha.length - 2}</em>` : ''}</span>`],
  ];
  const head = cols.map((c) => `<th scope="col" class="p16-colhead${extra(c)}${c.dynamic ? ' is-dyn' : ''}${c.dynamic && c === dyn[0] ? ' is-first-dyn' : ''}" data-p16="cell" data-col="${c.key}" data-row="pillar" tabindex="0">${c.label}${c.dynamic ? `<small>${c.gz}</small>` : ''}</th>`).join('');
  const caption = `${tr('细盘', 'Detailed chart')} · ${cols.map((c) => c.label).join('、')}`;
  return `<div class="p16-matrix-wrap${dyn.length > 1 ? ' has-more' : ''}" data-cols="${cols.length}">
    ${dyn.length > 1 ? `<button type="button" class="p16-more" data-p16="more" aria-expanded="false">${tr(`时运 ${dyn.length} 列 · 并列`, `${dyn.length} cycle columns · show all`)} <span aria-hidden="true">›</span></button>` : ''}
    <div class="p16-scroll" tabindex="0" aria-label="${caption}"><table class="p16-matrix"><caption class="sr-only">${caption}</caption>
    <thead><tr><th scope="col" class="p16-label">${tr('柱', 'Pillar')}</th>${head}</tr></thead>
    <tbody>${rows.map(([key, label, fn]) => `<tr data-row="${key}"><th scope="row" class="p16-label" data-p16="cell" data-row="${key}" data-col="label" tabindex="0">${label}</th>${cols.map((c) => (c.gz ? cell(c, key, fn(c)) : empty(c))).join('')}</tr>`).join('')}</tbody></table></div>
    <span class="p16-fade" aria-hidden="true"></span></div>`;
}

function relationsHtml(mx) {
  const natal = mx.cols.filter((c) => !c.dynamic && c.gz);
  const x = (key) => 40 + natal.findIndex((c) => c.key === key) * 100;
  const natalRel = mx.relations.filter((r) => !r.dynamic && r.members.length === 2 && natal.some((c) => c.key === r.members[0]) && natal.some((c) => c.key === r.members[1]));
  const arcs = natalRel.map((r, i) => { const [a, b] = r.members.map(x).sort((m, n) => m - n); const up = r.part === 'stem'; const y = up ? 34 : 86; const h = (up ? -1 : 1) * (14 + (b - a) / 10 + (i % 3) * 4); return `<path d="M${a} ${y} Q ${(a + b) / 2} ${y + h} ${b} ${y}" class="p16-arc is-${r.tone}"/>`; }).join('');
  const nodes = natal.map((c) => `<g><text x="${x(c.key)}" y="40" text-anchor="middle" class="p16-node">${c.stem}</text><text x="${x(c.key)}" y="84" text-anchor="middle" class="p16-node">${c.branch}</text><text x="${x(c.key)}" y="62" text-anchor="middle" class="p16-node-label">${c.label}</text></g>`).join('');
  const label = (k) => mx.cols.find((c) => c.key === k)?.label || k;
  const item = (r) => `<li class="p16-rel is-${r.tone}"><b>${r.chars}</b> ${r.plain} <small class="muted">${r.members.map(label).join(' 与 ')}</small> <span data-classical class="p16-classical">${r.classical}${r.missing ? `（缺${r.missing}）` : ''}</span></li>`;
  const dyn = mx.relations.filter((r) => r.dynamic);
  const nat = mx.relations.filter((r) => !r.dynamic);
  return `<section class="p16-relations paper" aria-label="${tr('干支关系', 'Stem and branch relations')}"><h2 class="p16-h">${tr('干支关系', 'Relations')}</h2>
    <svg class="p16-reldiagram" viewBox="0 0 380 120" role="img" aria-label="${tr('本命四柱关系图；同样的信息见下方列表', 'Natal relations diagram; the list below has the same information')}">${arcs}${nodes}</svg>
    ${dyn.length ? `<h3 class="p16-subh">${tr('此运与本命', 'This cycle and the natal chart')}</h3><ul class="p16-rel-list">${dyn.slice(0, 6).map(item).join('')}</ul>${dyn.length > 6 ? `<details><summary>${tr(`更多（${dyn.length - 6}）`, `More (${dyn.length - 6})`)}</summary><ul class="p16-rel-list">${dyn.slice(6).map(item).join('')}</ul></details>` : ''}` : ''}
    <h3 class="p16-subh">${tr('本命之间', 'Within the natal chart')}</h3><ul class="p16-rel-list">${nat.map(item).join('') || `<li class="muted">${tr('四柱之间没有明显的合与相对。', 'No marked links among the four pillars.')}</li>`}</ul>
    <p class="muted p16-note">${tr('三合、半合成局后"化不化"属学派之争，这里只标出相聚，不下结论。', 'Whether a trine transforms is a matter of school; we only mark it.')}</p></section>`;
}

function inspectorFor(col, row) {
  if (!current) return '';
  if (col === 'label') {
    const ROW_PLAIN = { god: '天干相对日主的十神', stem: '天干', branch: '地支', hidden: '地支里藏着的天干及其十神', stage: '日主在此支的十二长生阶段', self: '本柱天干坐在本柱地支的阶段', kong: '本柱所在旬的旬空；带"空"章表示落在日柱空亡里', nayin: '六十甲子纳音', shensha: '依日干、年支与日支查得的传统小注' };
    return `<h3 class="cg-ins-title">${html(row)}</h3><p class="cg-plain">${ROW_PLAIN[row] || ''}</p>`;
  }
  const c = current.mx.cols.find((x) => x.key === col); if (!c || !c.gz) return '';
  const rel = current.mx.relations.filter((r) => r.members.includes(col));
  const plainRow = {
    pillar: `${PILLAR_PLAIN[c.key] || ''}。`, god: `${c.god}：${GOD_PLAIN[c.god] || ''}。`, stem: `${c.stem}属${c.stemElement}。`, branch: `${c.branch}属${c.branchElement}。`,
    hidden: `藏干 ${c.hidden.map((h) => `${h.stem}（${GOD_PLAIN[h.god] || h.god}）`).join('、')}。`, stage: `此处的气：${STAGE_PLAIN[c.stage]}。`, self: `本柱自坐：${STAGE_PLAIN[c.selfStage]}。`,
    kong: c.kong.inDay ? '这一支落在日柱的留白里：多一点余地，不急着填满。' : '不在日柱的留白里。', nayin: `纳音 ${c.naYin}。`,
    shensha: c.shensha.length ? c.shensha.map((s) => `${SHENSHA_PLAIN[s][0]}：${SHENSHA_PLAIN[s][1]}`).join('；') + '。' : '此柱没有查到常用神煞。',
  }[row] || '';
  return `<h3 class="cg-ins-title">${c.label} · ${c.gz}</h3><p class="cg-plain">${plainRow}</p>
    ${c.dynamic && rel.length ? `<p class="cg-tags">${rel.slice(0, 4).map((r) => `<span class="cg-tag${r.tone === 'pause' ? ' is-pause' : ''}">${r.chars} ${r.plain}</span>`).join('')}</p>` : ''}
    <details class="cg-pro" data-classical><summary>${tr('专业层', 'Classical layer')}</summary>
      <p>${c.god} · ${c.gz} · ${c.naYin}</p><p>${tr('星运', 'Phase')} ${c.stage} · ${tr('自坐', 'Seat')} ${c.selfStage} · ${tr('旬空', 'Void')} ${c.kong.own}</p>
      ${c.shensha.length ? `<p>${tr('神煞', 'Stars')}：${c.shensha.join('、')}</p>` : ''}${rel.length ? `<p>${rel.map((r) => r.classical + ' ' + r.chars).join('、')}</p>` : ''}</details>
    <div class="cg-actions"><a class="button" href="#/ask?view=tool&amp;from=mingpan">${tr('就这一柱问一件事', 'Ask about this')}</a><a class="quiet" href="#/masters?shushu=${encodeURIComponent('八字命盘')}">${tr('请师傅看看', 'Ask a practitioner')}</a></div>`;
}

export function baziProPage(state) {
  const { result, input } = state; const c = result.chart;
  const birthYear = Number(String(input.date).slice(0, 4));
  const flow = flowSelection(c, birthYear, selection());
  const mx = proMatrix(c, flow);
  current = { mx, state };
  const gender = input.gender === '男' ? tr('乾造', 'Male chart') : input.gender === '女' ? tr('坤造', 'Female chart') : '';
  const p = c.pillars; const palaces = [
    [tr('命宫', 'Life palace'), p.hour ? c.minggong : null], [tr('身宫', 'Body palace'), p.hour ? shenGong(result.clock, input.ziRule) : null], [tr('胎元', 'Conception'), c.taiyuan], [tr('胎息', 'Breath'), taiXi(p.day)],
  ];
  return `<main id="main" class="chart-page p16-page" data-view="pro">
    <header class="p16-head"><h1 class="p16-name">${html(displayName(input, true, tr, tr('我的命盘', 'My chart')))} ${gender ? `<span class="p16-tag" title="${tr('传统称男命为乾造、女命为坤造，用于排大运顺逆', 'Traditional labels for the luck direction')}">${gender}</span>` : ''} <small>${tr('属', '')}${html(c.zodiac || '')}</small></h1>
      <p class="muted">${html(input.date)} ${input.unknownTime ? tr('时辰不详', 'hour unknown') : html(input.time)} · ${html(tr(input.placeZh || input.place, input.place))}</p>
      <p>${tr('日主', 'Day master')} ${p.day[0]} · ${now(c, flow)}</p>
      <div class="actions"><a class="button primary" href="#/ask?view=tool&amp;from=mingpan">${tr('就这份命盘问一件事', 'Ask one question about this chart')} →</a></div>
      <details class="p16-details" data-p16="details"><summary>${tr('详情', 'Details')} <span aria-hidden="true">▾</span></summary>${infoDrawer(state, true)}</details></header>
    ${strips(c, flow, birthYear)}
    <div class="cg-layout p16-layout"><div class="p16-main">
      ${matrixHtml(mx)}
      <div class="p16-palaces" role="list">${palaces.map(([k, v]) => `<span role="listitem" class="p16-palace">${k} <b>${v || '—'}</b>${v ? `<small>${LunarUtil.NAYIN[v] || ''}</small>` : `<small>${tr('补时辰', 'add hour')}</small>`}</span>`).join('')}</div>
      ${relationsHtml(mx)}
      <details class="paper p16-rules"><summary>${tr('排法说明', 'How this chart is cast')}</summary><ul class="muted">
        <li>${tr('起运：出生到节气的时差 ×120（三天折一年），算到分钟；与 lunar-javascript 第二种算法一致（取整误差 ≤1 天）。', 'Luck start: time to the solar term ×120, to the minute.')}</li>
        <li>${input.ziRule === 'next_day' ? tr('晚子时（23:00 后）入次日。', 'Late Zi counts as the next day.') : tr('子时同日；时干按次日起，这是常用的排法。', 'Zi stays in the same day.')}</li>
        <li data-classical>${tr('空亡：以日柱旬空为主，年空并列显示。神煞：天乙、太极、文昌、禄神、羊刃（阳干）、将星、驿马、桃花、华盖等，以日干、年支与日支为基。人元司令用《渊海子平》分日表，流派有别。', 'Void from the day pillar; symbolic stars from day stem, year and day branch; ruling-stem table from Yuanhai Ziping.')}</li></ul></details>
    </div>
    <aside class="cg-inspector p16-inspector" data-inspector tabindex="-1"><button type="button" class="cg-close" data-p15="close" aria-label="${tr('关闭', 'Close')}">×</button><div data-inspector-body><h3 class="cg-ins-title">${tr('基本信息', 'Basic information')}</h3>${infoDrawer(state, true)}</div></aside></div>
    <p class="sr-only" aria-live="polite" data-p16-live>${tr('当前列', 'Columns')}：${mx.cols.map((x) => x.label).join('、')}</p></main>`;
}

let savedScroll = null;
export function afterP16Render() {
  if (savedScroll != null) { const y = savedScroll; savedScroll = null; requestAnimationFrame(() => scrollTo(0, y)); }
}
const wide = () => matchMedia('(min-width: 1024px)').matches;
export function installP16() {
  document.addEventListener('click', (event) => {
    const el = event.target.closest('[data-p16]'); if (!el) return;
    const act = el.dataset.p16;
    if (act === 'pill') savedScroll = scrollY;
    else if (act === 'density') { try { localStorage.setItem(DENSITY_KEY, el.dataset.value); } catch { /* ignore */ } savedScroll = scrollY; }
    else if (act === 'more') { const w = el.closest('.p16-matrix-wrap'); const on = !w.classList.contains('show-all'); w.classList.toggle('show-all', on); el.setAttribute('aria-expanded', String(on)); }
    else if (act === 'cell') {
      const body = document.querySelector('.p16-page [data-inspector-body]'); if (!body) return;
      body.innerHTML = inspectorFor(el.dataset.col, el.dataset.row);
      document.querySelectorAll('.p16-cell.is-selected,.p16-colhead.is-selected').forEach((x) => x.classList.remove('is-selected')); el.classList.add('is-selected');
      if (!wide()) { const ins = document.querySelector('.p16-page [data-inspector]'); ins.classList.add('is-open'); document.body.classList.add('cg-sheet-open'); ins.querySelector('.cg-close')?.focus(); }
    }
  });
  document.addEventListener('keydown', (event) => { if (event.key === 'Enter' && event.target.matches?.('[data-p16="cell"]')) event.target.click(); });
}
