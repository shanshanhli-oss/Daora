/** Pass 14 views: 今日运势 card + page, the 台面, tool results, 问葫芦, reminder, and the one-screen 一事一问. */
import './p14.css';
import { html, tr } from '../platform/format.js';
import { coloured, phase } from '../platform/chart.js';
import { GENERATES, CONTROLS, STEM_ELEMENT, TRIGRAMS, hexagramFromLines } from '../divination/core.js';
import { TAIMIAN, hitAreas, sceneTime } from './scene.js';
import { LUZU_SAMPLE, LUZU_SOURCE, GRADES } from './luzu-sample.js';
import { JIAOBEI } from './casting.js';
import { relationTagFor } from './people.js';

const TOOL_NAME = { qian: ['签筒 · 吕祖灵签', 'Lot tube · Lü Zu oracle'], liuyao: ['龟甲铜钱 · 六爻', 'Shell and coins · Six lines'], shicao: ['蓍草 · 大衍筮法', 'Yarrow · Great Expansion'], jiaobei: ['筊杯', 'Moon blocks'], meihua: ['梅花易数 · 以时起卦', 'Plum blossom · by the moment'] };
export const toolName = (tool) => tr(...(TOOL_NAME[tool] || ['', '']));
const stemC = (c) => coloured(c, STEM_ELEMENT[c]);

/** Today's stem against the user's 日主, as a plain metaphor: no 吉凶, no score. */
export function dayRelation(todayStem, selfStem) {
  const t = STEM_ELEMENT[todayStem]; const s = STEM_ELEMENT[selfStem];
  if (!t || !s) return null;
  if (t === s) return { key: 'same', word: tr('同气', 'Kindred'), line: tr(`今天和你同气（${t}${s}）。做自己熟悉、擅长的事最顺手。`, `Today shares your phase (${t}). Familiar work comes easily.`) };
  if (GENERATES[t] === s) return { key: 'feeds', word: tr('生', 'Nourishes'), line: tr(`今天的${t}，正好托着你这块${s}。适合学习、整理、听长辈说说话。`, `Today’s ${t} supports your ${s}. Good for learning, tidying and listening.`) };
  if (GENERATES[s] === t) return { key: 'gives', word: tr('泄', 'Expresses'), line: tr(`今天你的${s}容易流向${t}：表达、付出都顺，也记得歇一歇。`, `Your ${s} flows out toward ${t} today: easy to express and give. Rest too.`) };
  if (CONTROLS[s] === t) return { key: 'works', word: tr('耗', 'Works'), line: tr(`今天适合动手处理实际的事，一件一件来。`, 'A day for practical tasks, one at a time.') };
  return { key: 'steady', word: tr('克', 'Shapes'), line: tr(`今天外面的节奏快一些，先稳住自己的步子，不必事事应承。`, 'The world moves faster today. Keep your own pace; you need not say yes to everything.') };
}

export function todayCard({ todayStem, selfStem, drawn, isExample }) {
  const rel = dayRelation(todayStem, selfStem);
  return `<section class="p14-today" aria-labelledby="p14-today-title"><a class="p14-today-card${drawn ? ' is-drawn' : ''}" href="#/today">
    <span class="p14-today-head"><span class="eyebrow" id="p14-today-title">${tr('今日运势', 'Today')}</span><span class="p14-chip">${drawn ? tr('今日已抽', 'Drawn today') : tr('今日未抽', 'Not drawn yet')}</span></span>
    <strong>${rel ? rel.line.replace(/（.*?）/, '') : tr('台面已摆好，得空时来摇一支。', 'The table is set.')}</strong>
    <span class="p14-today-seals">${stemC(todayStem)} <small>${tr('今日', 'Today')}</small> <b>${rel?.word ?? ''}</b> ${selfStem ? `${stemC(selfStem)} <small>${tr('你的日主', 'Your day master')}${isExample ? tr(' · 示例', ' · example') : ''}</small>` : ''}<span class="p14-go">${drawn ? tr('再读一遍 →', 'Read again →') : tr('上台面 →', 'To the table →')}</span></span></a></section>`;
}

export function todayPage({ todayStem, todayGz, selfStem, draw, isExample }) {
  const rel = dayRelation(todayStem, selfStem);
  return `<main id="main" class="p14-page p14-todaypage"><p class="eyebrow">${tr('今日运势', 'Today')} · ${html(todayGz)}${tr('日', ' day')}</p>
    <h1>${html(todayGz)}${tr('日', '')}</h1>
    <section class="paper p14-rel"><div class="p14-rel-seals"><span class="seal-big">${stemC(todayStem)}<small>${tr('今日天干', 'Today')}</small></span>
      <span class="p14-rel-word">${phase(STEM_ELEMENT[todayStem])} ${rel?.word ?? ''} ${selfStem ? phase(STEM_ELEMENT[selfStem]) : ''}</span>
      ${selfStem ? `<span class="seal-big">${stemC(selfStem)}<small>${tr('你的日主', 'Your day master')}</small></span>` : ''}</div>
      <p>${rel?.line ?? ''}</p><p class="muted">${tr('只是一个视角，今天怎么过，还在你自己。', 'Just one way of looking. How today goes is still up to you.')}${isExample ? tr(' · 示例日主', ' · example day master') : ''}</p></section>
    <section class="paper p14-draw-entry"><p class="eyebrow">${tr('今日一抽', 'Daily draw')}</p>
      ${draw ? `<p>${tr('今天的已经在这里了。', 'Today’s is already here.')}</p><a class="button primary" href="#/today/result">${tr('再读一遍', 'Read again')}</a>`
    : `<p>${tr('每天一次，随手一抽。抽到的会存成问事卡。', 'Once a day. Whatever you draw is saved as a question card.')}</p>
      <a class="button primary" href="#/today/table" data-p14-go="table">${tr('上台面', 'To the table')}</a>
      <button class="quiet" data-p14="meihua-today">${tr('或者，起一卦看看今天', 'Or cast one for today')}</button>
      <small class="muted">${tr('「起一卦」也算今天的一次。', 'Casting counts as today’s one draw.')}</small>`}</section>
    <p class="actions"><a class="quiet" href="#/space">← ${tr('回到我的空间', 'Back to My Space')}</a></p></main>`;
}

const toolGuide = {
  qian: [tr('握住手机，像握着签筒', 'Hold the phone like a lot tube'), tr('轻轻前后摇，直到一支签落下。', 'Shake gently back and forth until one stick falls.')],
  liuyao: [tr('合掌捧壳，摇三下，倒出', 'Cup the shell, shake three times, pour'), tr('每摇一次是一爻，自下而上，共六次。', 'Each shake is one line, from the bottom up. Six in all.')],
  shicao: [tr('五十根蓍草，其用四十有九', 'Fifty stalks; forty-nine are used'), tr('分二、挂一、揲四、归奇，三变成一爻，十八变成卦。', 'Divide, hang one, count by fours, set aside: three changes per line, eighteen in all.')],
  jiaobei: [tr('双手合起筊杯，心里默念一件事', 'Hold the blocks and think of one matter'), tr('想好一句可以回答「是或否」的话，再掷。', 'Frame it as a yes-or-no question, then cast.')],
};

export function tablePage({ now = new Date(), force = '', draw, tool, revealed = 0 }) {
  const time = sceneTime(now, force);
  const img = TAIMIAN.images[time];
  const [w, h] = TAIMIAN.size;
  const spots = hitAreas().map(({ id, tool: t, label, left, top, width, height }) =>
    `<button class="tm-spot" data-p14="tool" data-tool="${t}" data-spot="${id}" style="left:${left.toFixed(2)}%;top:${top.toFixed(2)}%;width:${width.toFixed(2)}%;height:${height.toFixed(2)}%" aria-label="${tr(...label)}"${draw ? ' disabled' : ''}><span>${tr(...label)}</span></button>`).join('');
  const chips = TAIMIAN.hotspots.map(({ id, tool: t, label }) => `<button class="p14-chip-btn" data-p14="tool" data-tool="${t}" data-chip="${id}" aria-pressed="${tool === t}"${draw ? ' disabled' : ''}>${tr(...label)}</button>`).join('');
  let panel = '';
  if (draw) {
    panel = `<section class="tm-panel tm-done" data-done><p class="eyebrow">${tr('今日一抽 · 已抽', 'Daily draw · done')}</p><h2>${tr('今天的已经在这里了', 'Today’s is already here')}</h2>
      <p class="muted">${tr('一天一次。明天早上，台面会重新摆好。', 'Once a day. The table is set again tomorrow morning.')}</p>
      <div class="actions"><a class="button primary" href="#/today/result">${tr('再读一遍', 'Read again')}</a><a class="quiet" href="#/ask">${tr('写进一事一问', 'Write it into One Question')}</a><a class="quiet" href="#/masters">${tr('找师傅聊聊', 'Talk with a practitioner')}</a></div></section>`;
  } else if (tool) {
    const [title, line] = toolGuide[tool];
    const six = tool === 'liuyao';
    panel = `<section class="tm-panel" data-tool-panel="${tool}"><p class="eyebrow">${toolName(tool)}</p><h2>${title}</h2><p>${line}</p>
      <label class="p14-intent">${tr('今天想带着什么来？（可不写）', 'Anything on your mind today? (optional)')}<input name="intent" maxlength="40" placeholder="${tr('只看今天', 'Just today')}"></label>
      ${six ? `<ol class="tm-lines" aria-label="${tr('六爻', 'Six lines')}">${[0, 1, 2, 3, 4, 5].map((i) => `<li data-line="${i}"${i < revealed ? ' class="on"' : ''}></li>`).join('')}</ol>` : ''}
      ${tool === 'shicao' ? `<div class="tm-stalks" aria-hidden="true">${'<i></i>'.repeat(24)}</div>` : ''}
      <div class="tm-gesture">
        ${tool === 'shicao' ? `<button class="primary" data-p14="cast" data-tool="shicao">${tr('开始分蓍', 'Begin the count')}</button>`
    : `<button class="primary tm-hold" data-p14="hold" data-tool="${tool}">${six ? tr('长按 · 摇一爻', 'Press and hold · one line') : tr('长按 · 摇', 'Press and hold to shake')}<i aria-hidden="true"></i></button>
        <button class="quiet" data-p14="motion" data-tool="${tool}">${tr('用摇一摇', 'Use motion')}</button>
        ${six ? `<button class="quiet" data-p14="fill" data-tool="liuyao">${tr('补齐剩余', 'Fill the rest')}</button>` : ''}`}
      </div><p class="muted tm-note" role="status">${tr('结果在你开始时已定，摇多摇少都一样。', 'The result is set when you begin; shaking harder changes nothing.')}</p></section>`;
  } else {
    panel = `<section class="tm-panel tm-hint"><p>${tr('轻触台面上的一样东西，或从下面选。', 'Tap something on the table, or choose below.')}</p></section>`;
  }
  return `<main id="main" class="p14-table" data-time="${time}" data-art="${TAIMIAN.version}"${draw ? ' data-drawn' : ''}>
    <h1 class="p14-table-title">${tr('今天，用哪一样？', 'Which one today?')}</h1>
    <div class="tm-scene" style="aspect-ratio:${w}/${h}"><img src="${img}" srcset="${img} 390w, ${TAIMIAN.images2x[time]} 720w" sizes="(min-width: 600px) 430px, 100vw" alt="${tr('台面：签筒、龟甲、铜钱、蓍草、筊杯', 'The table: lot tube, shell, coins, yarrow, moon blocks')}" decoding="async" loading="lazy">${spots}</div>
    <div class="tm-chips" role="group" aria-label="${tr('台面上的五样', 'The five tools')}">${chips}</div>
    ${panel}<p class="tm-back"><a class="quiet" href="#/today">← ${tr('今日运势', 'Today')}</a></p></main>`;
}

const lineRow = (v) => `<li class="yao ${v % 2 ? 'yang' : 'yin'}${v === 6 || v === 9 ? ' moving' : ''}"><i></i></li>`;
function hexFigure(values) {
  const lines = values.map((v) => (v % 2 ? 1 : 0));
  const base = hexagramFromLines(lines);
  const changed = hexagramFromLines(values.map((v, i) => (v === 6 || v === 9 ? 1 - lines[i] : lines[i])));
  const moving = values.filter((v) => v === 6 || v === 9).length;
  return { base, changed, moving, html: `<ol class="p14-hex" aria-label="${html(base.name)}">${[...values].reverse().map(lineRow).join('')}</ol>` };
}
const TIYONG_PLAIN = {
  same: ['体用比和：内外同气，顺着现在的节奏走就好。', 'Body and use agree: keep your present rhythm.'],
  generatesSelf: ['用生体：身边的人和事在帮你，可以开口请人搭把手。', 'Use feeds body: people around you can help; ask.'],
  selfControls: ['体克用：你能把握住，只是要多花些力气，一步一步来。', 'Body shapes use: it is within reach with steady effort.'],
  selfGenerates: ['体生用：这件事会花你的心力，量力而行，记得歇歇。', 'Body feeds use: it takes energy of heart; pace yourself and rest.'],
  controlsSelf: ['用克体：外面的阻力多一些，先稳住自己，不必硬推。', 'Use presses body: steady yourself first; no need to force it.'],
};
export function meihuaPlain(fig) {
  const key = Object.entries({ same: '体用比和', generatesSelf: '用生体', selfControls: '体克用', selfGenerates: '体生用', controlsSelf: '用克体' }).find(([, zh]) => zh === fig.relations?.tiYong?.zh)?.[0] || 'same';
  return { key, text: tr(...TIYONG_PLAIN[key]) };
}

/** The result card body for any tool (also used for the 问事卡 summary). */
export function resultBody(record, { plainFor } = {}) {
  const { tool, result } = record;
  if (tool === 'qian') {
    const lot = LUZU_SAMPLE.find((l) => l.no === result.no) || LUZU_SAMPLE[0];
    return { title: tr(`第${['一', '二', '三', '四', '五'][lot.no - 1]}签`, `Lot ${lot.no}`), chip: tr(...GRADES[lot.grade]), summary: tr(lot.plain, lot.plainEn),
      html: `<p class="eyebrow">${html(lot.title)}</p><div class="p14-verse" lang="zh-Hans">${lot.verse.map((l) => `<span>${html(l)}</span>`).join('')}</div>
      <details class="p14-more"><summary>${tr('又曰（原文）', 'More of the original')}</summary><p lang="zh-Hans">${lot.youyue.map(html).join('，')}。</p><p lang="zh-Hans" class="muted">${tr('卦象', 'Image')}：${html(lot.guaxiang)}</p></details>
      <p class="p14-plain"><small>${tr('白话（DAORA 的理解）', 'Plain reading (our words)')}</small>${tr(lot.plain, lot.plainEn)}</p>
      <p class="muted p14-source">${tr(LUZU_SOURCE.zh, LUZU_SOURCE.en)} · <a href="${LUZU_SOURCE.url}" target="_blank" rel="noopener">${tr('来源', 'Source')}</a></p>
      <p class="muted">${tr('签是一面镜子，不是定论。', 'A lot is a mirror, not a verdict.')}</p>` };
  }
  if (tool === 'jiaobei') {
    const k = JIAOBEI[result.kind];
    return { title: tr(k.name, k.en), chip: tr(k.name, k.en), summary: tr(k.line, k.lineEn),
      html: `<div class="p14-blocks" data-kind="${result.kind}">${result.blocks.map((b) => `<i class="blk ${b}" aria-hidden="true"></i>`).join('')}</div>
      <p class="p14-plain"><strong>${tr(k.line, k.lineEn)}</strong> ${tr(k.note, k.noteEn)}</p>
      <p class="muted">${tr('一平一凸为圣杯，两平为笑杯，两凸为阴杯。只是一个提示，决定还在你。', 'One flat, one round is a holy cast; two flat, laughing; two round, quiet. A hint only; the choice is yours.')}</p>` };
  }
  if (tool === 'meihua') {
    const plain = meihuaPlain(result);
    return { title: tr(result.base.name, result.base.name), chip: tr('以时起卦', 'By the moment'), summary: plain.text,
      html: `<p class="eyebrow">${tr('本卦', 'Primary')} ${html(result.base.name)} · ${tr('动爻', 'moving line')} ${result.moving} → ${tr('之卦', 'becomes')} ${html(result.changed.name)}</p>
      <p>${tr('上卦', 'Upper')} ${TRIGRAMS[result.base.upper].symbol} ${html(result.base.upper)} · ${tr('下卦', 'Lower')} ${TRIGRAMS[result.base.lower].symbol} ${html(result.base.lower)} · ${tr('体', 'Body')} ${html(result.ti.trigram)}${phase(result.ti.element)} · ${tr('用', 'Use')} ${html(result.yong.trigram)}${phase(result.yong.element)}</p>
      <p class="p14-plain">${plain.text}</p>${result.inputs ? `<p class="muted">${tr(`年 ${result.inputs.yearNumber ?? '—'} · 月 ${result.inputs.month ?? '—'} · 日 ${result.inputs.day ?? '—'} · 时 ${result.inputs.hourNumber ?? '—'}（农历，按此刻起卦）`, 'Lunar year, month, day and hour numbers of this moment')}</p>` : ''}` };
  }
  const fig = hexFigure(result.values);
  const plain = plainFor ? plainFor(record) : '';
  return { title: fig.base.name, chip: fig.moving ? tr(`${fig.moving} 个动爻`, `${fig.moving} moving`) : tr('六爻安静', 'No moving lines'), summary: plain || fig.base.name,
    html: `<div class="p14-hexwrap">${fig.html}<div><p class="eyebrow">${tr('本卦', 'Primary')}</p><h3>${html(fig.base.name)}</h3>${fig.moving ? `<p>→ ${tr('之卦', 'becomes')} ${html(fig.changed.name)}</p>` : ''}</div></div>
      ${plain ? `<p class="p14-plain">${html(plain)}</p>` : ''}
      ${tool === 'shicao' ? `<p class="muted">${tr('大衍筮法：四十九根，三变成一爻，十八变成卦。老阴、老阳为动爻（金色）。', 'Yarrow method: 49 stalks, three changes a line, eighteen in all. Old yin and old yang move (gold).')}</p>` : `<p class="muted">${tr('三枚铜钱，六次成卦，自下而上。动爻为金色。', 'Three coins, six tosses, bottom to top. Moving lines are gold.')}</p>`}` };
}

export function resultPage(record, { plainFor, huluLeft, cardId }) {
  const body = resultBody(record, { plainFor });
  return `<main id="main" class="p14-page p14-result" data-tool="${record.tool}"><p class="eyebrow">${tr('今日一抽', 'Daily draw')} · ${toolName(record.tool)}</p>
    <div class="p14-result-head"><h1>${html(body.title)}</h1><span class="p14-chip">${html(body.chip)}</span></div>
    <article class="paper p14-result-card">${body.html}${record.intent ? `<p class="muted">${tr('带来的心事', 'On your mind')}：${html(record.intent)}</p>` : ''}</article>
    <p class="p14-saved" data-saved>${cardId ? tr('已存为问事卡 · 在档案库 › 问事卡', 'Saved as a question card · Profiles › Question cards') : ''}</p>
    <section class="paper p14-hulu" data-hulu-reading>${record.hulu ? `<p class="eyebrow">${tr('葫芦说', 'Hulu says')}</p><p data-hulu-text>${html(record.hulu)}</p>`
    : `<p class="muted">${tr('想听听葫芦怎么看？每天一次，免费，只在你想听的时候。', 'Want Hulu’s view? Once a day, free, only if you ask.')}</p>
      <button data-p14="hulu" ${huluLeft ? '' : 'disabled'}>${huluLeft ? tr('请葫芦说说', 'Ask Hulu') : tr('今天已经听过了', 'Already heard today')}</button>`}</section>
    <div class="actions"><a class="button" href="#/cards">${tr('看问事卡', 'Question cards')}</a><a class="quiet" href="#/masters">${tr('带去问师傅', 'Take it to a practitioner')}</a><a class="quiet" href="#/space">${tr('回我的空间', 'Back to My Space')}</a></div></main>`;
}

export function reminderSection(prefs, support) {
  const note = support === 'unsupported' ? tr('这个浏览器不支持通知，打开 DAORA 时会在页面上提醒你。', 'This browser has no notifications; DAORA will remind you on the page when you open it.')
    : support === 'denied' ? tr('通知已被浏览器关闭，可在浏览器设置里重新打开。', 'Notifications are blocked in this browser; you can allow them in its settings.')
      : tr('只在你打开开关时询问一次通知权限。一天只提醒一次，不追发。', 'We only ask for notification permission when you switch this on. One reminder a day, never a follow-up.');
  return `<section class="paper p14-reminder" data-reminder><h2>${tr('每日提醒', 'Daily reminder')}</h2>
    <label class="check"><input type="checkbox" data-p14="reminder-toggle" ${prefs.enabled ? 'checked' : ''}> ${tr('每天提醒我来抽今日运势', 'Remind me to draw each day')}</label>
    <label>${tr('时间', 'Time')} <input type="time" data-p14="reminder-time" value="${html(prefs.time)}"></label>
    <p class="muted" data-reminder-note>${note}</p></section>`;
}

const TOPICS = [['感情', 'Love'], ['工作', 'Work'], ['家人', 'Family'], ['住处', 'Home'], ['身体', 'Health'], ['其他', 'Other']];
export const METHODS = {
  meihua: { zh: '梅花易数 · 就此刻', en: 'Plum blossom · this moment', note: ['不用摇，以此刻或三个数起卦，白话看体用。', 'No shaking: cast from this moment or three numbers; a plain body-and-use reading.'], seal: '梅' },
  qimen: { zh: '奇门 · 看时机与方向', en: 'Qi Men · timing and direction', note: ['「什么时候、往哪边」这类问题。', 'For “when” and “which way” questions.'], seal: '奇', soon: true },
  ziwei: { zh: '紫微斗数 · 看人生各宫', en: 'Zi Wei · life areas', note: ['工作、迁移、住处这类长远的事。', 'For work, moving and other long-range matters.'], seal: '紫', soon: true },
  bazi: { zh: '八字 · 看大运流年', en: 'Four Pillars · cycles', note: ['「这几年、我适合」这类问题。', 'For “these years” and “what suits me”.'], seal: '八' },
  hepan: { zh: '亲友合盘 · 一起看', en: 'Compare two charts', note: ['和某个人有关的事，看看两个人的盘。', 'For matters with someone: look at both charts.'], seal: '合' },
  shifu: { zh: '和一位师傅一起看', en: 'Look with a practitioner', note: ['想好了再约，不约也没关系。', 'Book when ready, or not at all.'], seal: '师' },
};
/** Simple, explainable routing rules (no AI verdicts). Returns up to three methods, then 师傅 last. */
export function recommend({ question = '', topic = '', people = [] }) {
  const q = question;
  const picks = [];
  const add = (m) => { if (!picks.includes(m)) picks.push(m); };
  if (people.some((p) => p !== 'self')) add('hepan');
  if (/什么时候|何时|哪天|几月|明年|今年|下个月|春天|夏天|秋天|冬天|when/i.test(q)) add('qimen');
  if (/工作|搬|迁|住|换城市|出国|要不要.*(去|换)|job|move/i.test(q) || ['工作', '住处'].includes(topic)) add('ziwei');
  if (/这几年|适合|一辈子|性格|大运|years|suit/i.test(q)) add('bazi');
  add('meihua');
  if (picks.length < 3) add('bazi');
  return [...picks.slice(0, 3), 'shifu'];
}

export function askPage({ people = [], draft = {} }) {
  const recs = recommend(draft);
  const chosen = draft.method || recs[0];
  return `<main id="main" class="p14-page p14-ask"><p class="eyebrow">${tr('一事一问 · 静湖', 'One Question · Quiet lake')}</p><h1>${tr('写下一件事', 'Write one thing')}</h1>
    <p class="muted">${tr('只写一件。写清楚了，心里也清楚一半。问题只保存在这台浏览器。', 'Just one. Writing it clearly is half the clarity. It stays on this browser.')}</p>
    <form id="ask14-form" class="paper p14-askform" novalidate>
      <label class="sr-only" for="ask14-q">${tr('写下一件想问的事', 'Write one question')}</label>
      <textarea id="ask14-q" name="question" maxlength="80" required placeholder="${tr('例：明年春天要不要换到上海的工作？', 'For example: should I take the job in Shanghai next spring?')}">${html(draft.question || '')}</textarea>
      <fieldset class="p14-chips"><legend>${tr('这件事关于', 'This is about')}</legend>${TOPICS.map(([zh, en]) => `<button type="button" data-p14="topic" data-value="${zh}" aria-pressed="${draft.topic === zh}">${tr(zh, en)}</button>`).join('')}</fieldset>
      <fieldset class="p14-chips"><legend>${tr('和谁有关', 'Who it involves')}</legend><button type="button" data-p14="person" data-value="self" aria-pressed="${(draft.people || ['self']).includes('self')}">${tr('我自己', 'Me')}</button>
        ${people.map((p) => `<button type="button" data-p14="person" data-value="${html(p.id)}" aria-pressed="${(draft.people || []).includes(p.id)}">${html(p.name)} ${relationTagFor(p.relation)}</button>`).join('')}
        <a class="quiet p14-add" href="#/profiles?edit=new">＋ ${tr('添一位', 'Add someone')}</a></fieldset>
      <fieldset class="p14-methods"><legend>${tr('可以这样看', 'Ways to look at it')} <small class="muted">${tr('（已按你的问题推荐，也可自己选）', '(recommended from your question; choose freely)')}</small></legend>
        ${Object.entries(METHODS).sort(([a], [b]) => (a === 'shifu') - (b === 'shifu') || (recs.indexOf(a) < 0) - (recs.indexOf(b) < 0) || recs.indexOf(a) - recs.indexOf(b)).map(([key, m]) => `<label class="p14-method${recs.includes(key) && key !== 'shifu' ? ' is-rec' : ''}"><input type="radio" name="method" value="${key}" ${chosen === key ? 'checked' : ''}><span class="seal" aria-hidden="true">${m.seal}</span>
          <span><strong>${tr(m.zh, m.en)}</strong>${m.soon ? ` <em class="p14-soon">${tr('即将推出', 'Coming soon')}</em>` : ''}${recs.includes(key) && key !== 'shifu' ? ` <em class="p14-rec">${tr('推荐', 'Suggested')}</em>` : ''}<small>${tr(...m.note)}</small></span></label>`).join('')}</fieldset>
      <button class="primary" type="submit">${tr('放下这件事', 'Set it down')}</button>
      <button class="quiet" type="button" data-p14="ask-save">${tr('先存着，以后再看', 'Save it for later')}</button>
    </form></main>`;
}

export function soonPage(method, nearest) {
  const m = METHODS[method];
  return `<main id="main" class="p14-page"><p class="eyebrow">${tr('一事一问', 'One Question')}</p><h1>${tr(m.zh, m.en)}</h1>
    <section class="paper"><p>${tr('这部分还在准备，暂时不做假的推算。你的问题已经存成问事卡，等它好了可以回来再看。', 'This part is still being built, so we do not show a made-up reading. Your question is saved as a card for later.')}</p>
    <div class="actions">${nearest}<a class="quiet" href="#/cards">${tr('看问事卡', 'Question cards')}</a><a class="quiet" href="#/masters">${tr('和师傅一起看', 'Look with a practitioner')}</a></div></section></main>`;
}

export function meihuaAskPage(card, fig) {
  if (!fig) return `<main id="main" class="p14-page p14-meihua"><p class="eyebrow">${tr('梅花易数', 'Plum blossom')}</p><h1>${tr('就此刻', 'This moment')}</h1>
    <section class="paper"><p class="qc-question">${html(card?.question || '')}</p><p>${tr('不用摇，也不用想。以年、月、日、时之数起卦；或者报三个数。', 'No shaking. Cast from the numbers of this moment, or give three numbers.')}</p>
    <div class="actions"><button class="primary" data-p14="meihua-time" data-card="${html(card?.id || '')}">${tr('以此刻起卦', 'Cast from this moment')}</button></div>
    <form id="meihua3-form" class="p14-three" data-card="${html(card?.id || '')}"><label>${tr('三个数（1–999）', 'Three numbers (1–999)')}<span>${[1, 2, 3].map((i) => `<input name="n${i}" type="number" inputmode="numeric" min="1" max="999" required aria-label="${tr(`第${i}个数`, `Number ${i}`)}">`).join('')}</span></label><button>${tr('以数起卦', 'Cast from numbers')}</button></form></section></main>`;
  const plain = meihuaPlain(fig);
  return `<main id="main" class="p14-page p14-meihua" data-cast><p class="eyebrow">${tr('梅花易数 · 问事卡', 'Plum blossom · question card')}</p><h1>${html(fig.base.name)}</h1>
    <article class="paper"><p class="qc-question">${html(card?.question || '')}</p>
    <p>${tr('本卦', 'Primary')} ${html(fig.base.name)} · ${tr('动爻', 'moving line')} ${fig.moving} → ${tr('之卦', 'becomes')} ${html(fig.changed.name)}</p>
    <p>${tr('体', 'Body')} ${html(fig.ti.trigram)}${phase(fig.ti.element)} · ${tr('用', 'Use')} ${html(fig.yong.trigram)}${phase(fig.yong.element)}</p>
    <p class="p14-plain">${plain.text}</p><p class="muted">${tr('体为自己，用为这件事。只是一个视角，怎么做还在你。', 'Body is you; use is the matter. One view only; what you do is yours.')}</p></article>
    <section class="paper p14-hulu" data-hulu-reading data-card="${html(card?.id || '')}"><p class="muted">${tr('想听葫芦用白话说说？', 'Want Hulu to explain in plain words?')}</p><button data-p14="hulu-card" data-card="${html(card?.id || '')}">${tr('请葫芦说说', 'Ask Hulu')}</button></section>
    <div class="actions"><a class="button" href="#/cards">${tr('看问事卡', 'Question cards')}</a><a class="quiet" href="#/masters">${tr('带去问师傅', 'Take it to a practitioner')}</a></div></main>`;
}
