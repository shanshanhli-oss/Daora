import { attachView } from './attach.js';
import { realmDiagram } from '../journey/realm.js';
import {
  AudioLines,
  Camera,
  Box,
  ChevronLeft,
  Eye,
  Lock,
  Check,
  Circle,
  CircleHelp,
  Download,
  Ellipsis,
  Eraser,
  Image,
  Languages,
  MessageCircle,
  Mic,
  MicOff,
  MousePointer2,
  Pencil,
  PhoneOff,
  Send,
  Settings,
  Shield,
  Sun,
  Type,
  Undo2,
  Video,
  Wifi,
  X,
} from 'lucide';
import { tr, html, english } from '../platform/format.js';
import { linSample } from '../platform/data/lin-sample.js';
import { computeMingpan } from '../divination/bazi.js';
import { rules } from './rules.js';
import { samples } from './translation/index.js';
import { BRANCH_ELEMENT, STEM_ELEMENT } from '../divination/core.js';
import { journeyGuide } from '../journey/guide.js';
import { journeyNav, journeyNavLinks } from '../journey/nav.js';

const result = computeMingpan({ year: 1990, month: 6, day: 15, hour: 10, minute: 30, ...linSample });
export const toolNames = [
  ['八字', 'BaZi'],
  ['紫微', 'Zi Wei'],
  ['奇门', 'Qi Men'],
  ['六爻', 'Liu Yao'],
];
export const annotationTools = [
  ['点选', 'Point'],
  ['圈画', 'Circle'],
  ['手写', 'Ink'],
  ['文字', 'Text'],
  ['擦除', 'Erase'],
  ['撤销', 'Undo'],
];
export const mediaNames = [
  ['视频', 'Video'],
  ['语音', 'Audio'],
  ['头像', 'Photo'],
];
export const example = () => tr('示例', 'Example');
export const names = (role) => (role === 'client' ? tr('林小姐', 'Ms Lin') : tr('周师傅', 'Master Zhou'));
const languageButton = () => button(tr('EN', '中文'), 'language', `lang="${english ? 'zh-Hans' : 'en'}"`);
const sampleName = (role) => example() + ' · ' + names(role);
export const clock = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  return minutes + ':' + String(seconds - minutes * 60).padStart(2, '0');
};
export const stamp = (at) => new Date(at).toLocaleTimeString('en-GB', { timeZone: 'Europe/London' });
export const fee = (pence = rules.pricing.prepaidPence) => '£' + (pence / 100).toFixed(Number.isInteger(pence / 100) ? 0 : 2);
const price = () =>
  tr(`示例 · ${rules.pricing.minutes} 分钟 · ${fee()}`, `Example · ${rules.pricing.minutes} min · ${fee()}`);
const chip = (value) => `<span class="chip">${value}</span>`;
const button = (label, action, options = '') =>
  `<button type="button" data-action="${action}" ${options}>${label}</button>`;
const primary = (label, action, options = '') => button(label, action, `class="gold" ${options}`);
const disabled = (label) => `<button type="button" disabled>${label} · ${comingLater()}</button>`;
const card = (title, body, kind = '') => `<section class="card ${kind}"><h2>${title}</h2>${body}</section>`;
const demo = (content) =>
  `<details class="demo"><summary>${tr('示例 · 演示控制', 'Example · Demo controls')}</summary><div class="actions">${content}</div></details>`;
const guideRoom = (zh, en) =>
  journeyGuide(tr('葫芦导引', 'Hulu guide'), tr(zh, en));
const drop = () => tr('平台线路中断', 'Platform line drop');
const footerCopy = () =>
  tr(
    '命盘是认识自己的一个传统视角，不是定论',
    'The chart offers a traditional perspective for self-reflection. Your choices are yours.',
  );
const testRule = () =>
  bilingualCopy(
    '双方都点「已就绪」后才开始计费；测试没通过不收费。',
    'Billing starts only when you both confirm. No charge if the check doesn’t pass.',
  );
const evidenceCopy = () => tr('平台查看连接记录和聊天文字。', 'The platform checks the connection log and chat text.');
const legal = () => chip(bilingual('待法务审阅', 'Needs legal review', ' · '));

const bilingual = (zh, en, separator = ' ') =>
  english ? en : `${zh}${separator}<span class="en-label" lang="en">${en}</span>`;
const bilingualCopy = (zh, en) => (english ? en : `${zh}<span class="en-label en-line" lang="en">${en}</span>`);
const comingLater = () => bilingual('即将推出', 'Coming later', ' · ');
const translated = () => bilingual('已翻译', 'Translated', ' · ');
const initials = (role) => (role === 'shifu' ? tr('周', 'Z') : tr('林', 'L'));
const lineQuality = () => bilingual('线路良好', 'Good line', ' · ');
const annotationIcons = [MousePointer2, Circle, Pencil, Type, Eraser, Undo2];
const mediaIcons = [Video, AudioLines, Image];
const icon = ([tag, attributes, children = []], decorative = true) =>
  `<${tag}${decorative ? ' aria-hidden="true" focusable="false"' : ''} ${Object.entries(attributes)
    .map(([key, value]) => `${key}="${value}"`)
    .join(' ')}>${children.map((child) => icon(child, false)).join('')}</${tag}>`;

function toolbar(entries, prefix, selected, icons = []) {
  return `<div class="toolbar">${entries
    .map(([zh, en], i) => {
      const glyph = icons[i] ? icon(icons[i]) : '';
      const label = ['media-', 'tool-'].includes(prefix) ? bilingual(zh, en) : tr(zh, en);
      return button(glyph + `<span>${label}</span>`, prefix + i, `aria-pressed="${i === selected}"`);
    })
    .join('')}</div>`;
}

function mediaSwitcher(s, caption = false) {
  return `<div class="media-group"><div class="media-options">${toolbar(mediaNames, 'media-', s.mode, mediaIcons)}
    <button type="button" class="phase-option" disabled>${icon(Box)}<span>${tr('3D 数字人', '3D avatar')}</span><small>${comingLater()}</small></button>
  </div>${caption ? `<small class="media-caption">${bilingual('我的画面', 'My media', ' · ')}</small>` : ''}</div>`;
}

function tools(s) {
  return `<div class="tools ${s.route === 'room' ? 'room-tools' : ''}"><span class="tool-label">${tr('工具', 'Tools')}</span>${toolbar(toolNames, 'tool-', s.tool)}<small>${bilingual('切换后客户屏幕同步显示', 'Switching updates the client’s screen too', ' · ')}</small>${s.route === 'room' ? button(tr('私人笔记 · 仅我可见', 'Private notes · Only me'), 'private') : ''}</div>`;
}

function consentStatus(s, compact = false) {
  const copy = s.privacy.enabled
    ? bilingual('当前：开启', 'On', ' · ')
    : compact ? tr('当前：关闭', 'Off') : tr('当前：关闭（默认）', 'Off (default)');
  return `<small class="consent-status" data-testid="consent-status">${copy}</small>`;
}

function consentSwitch(s, compact = false, label = '用我的对话帮助改进 DAORA（可选）') {
  if (s.shifu) return '';
  return `<label class="switch"><span${compact ? ' class="visually-hidden"' : ''}>${bilingualCopy(label, 'Use my conversations to help improve DAORA · optional')}</span><input type="checkbox" role="switch" data-field="consent" ${s.privacy.enabled ? 'checked' : ''}></label>`;
}

function desk(s) {
  return `<section class="card desk"><div class="desk-title">${icon(Video)}<h2>${bilingual('师傅案头', 'Desk camera', ' · ')}</h2></div>
    <button type="button" class="desk-phase" disabled>${comingLater()}</button>
    <p><small>${tr('第二路画面：水晶、香与法器', 'Second view: crystals, incense and ritual objects')}</small></p>
    ${s.shifu ? disabled(tr('添加镜头', 'Add camera')) : ''}</section>`;
}

function availability(s) {
  return `<label class="switch available"><input type="checkbox" role="switch" data-field="available" ${s.available ? 'checked' : ''}><span>${bilingual('接受连线', 'Available')}</span></label>`;
}

function masterHub(s, question) {
  const sessions = [
    ['19:30', sampleName('client'), tr('八字', 'Four Pillars'),
      tr('30 分钟 · 资料已共享 · 客户说英文，自动翻译 · 测试：未做', '30 min · Chart shared · Client speaks English · Check pending'),
      primary(tr('进入咨询室', 'Enter consultation room'), 'precall')],
    ['21:00', tr('示例 · 陈先生', 'Example · Mr Chen'), tr('六爻', 'Liu Yao'),
      tr('30 分钟 · 资料未共享 · 说中文', '30 min · Chart private · Speaks Chinese'),
      button(tr('查看资料', 'View brief'), 'view-master-schedule')],
  ];
  return `<div class="tools master-tools"><span class="tool-label">${bilingual('工具', 'TOOLS', ' · ')}</span>
    ${toolbar(toolNames, 'tool-', s.tool)}<small>${tr('在咨询室里切换，客户屏幕同步显示', 'Switching in the room updates the client’s screen too')}</small>${availability(s)}</div>
  <main class="sheet master-hub">
    <header class="master-intro"><aside class="title-rail" aria-hidden="true"><small>${tr('工作台', 'Desk')}</small>${tr('师傅连线', 'Master Connect')}<b>${tr('师', 'M')}</b></aside>
      <h1>${bilingualCopy('今天有 2 场连线', 'Two sessions today')}</h1>
      <p class="master-hub-lede">${tr('先看看客户带来的资料。进入咨询室前，可做 30 秒免费测试，双方都确认后才开始计费。', 'Review what the client brought. A free 30-second check is available before the session. Billing starts when both sides confirm.')}</p>
    </header>
    <div class="master-columns"><div>
      <section id="today-sessions"><h2>${bilingual('今日连线', 'Today · 28 Nov')}</h2>
      ${sessions.map(([time, name, tool, detail, action]) => `<div class="session-row"><time>${time}</time><div><div class="session-person">${name}${chip(tool)}</div><small>${detail}</small></div>${action}</div>`).join('')}
      <small>${tr('时间均为英国时间 · 示例排期', 'All times UK · Example schedule')}</small></section>
      <section class="card master-safety" id="master-safety"><h2>${bilingual('安全与守则', 'Safety')}</h2><p>${tr('遇到辱骂、人身攻击或不尊重，可在咨询室里一键举报，对话会自动附上。平台审核后处理，不需要你和客户争执。', 'Report abuse, personal attacks or disrespect from the room. The platform will review the attached conversation.')}</p>
      <div class="actions">${link(s, 'report-status', tr('我的举报', 'My reports'))}</div></section>
      ${desk(s)}
    </div><section class="card client-brief" id="client-brief-panel">
      <p class="eyebrow">${bilingual('客户资料', 'CLIENT BRIEF', ' · ')}</p>
      <div class="brief-identity"><span class="seal" aria-hidden="true">${initials('client')}</span><div><h2>${sampleName('client')}</h2><small>${tr('女 · 1990-06-15 10:30（钟表）· 北京 · 示例数据', 'Female · 1990-06-15 10:30 (clock time) · Beijing · Example data')}</small></div></div>
      <section class="brief-chart"><h3>${tr('八字', 'Four Pillars')}</h3><small>${tr('由上方工具切换 · 客户已授权本次查看', 'Use the tools above · Client has shared this chart')}</small>
      <div class="brief-pillars">${pillarPositions.map(([key, zh, en]) => `<div><small>${tr(zh, en)}</small>${[...result.chart.pillars[key]].map(phaseGlyph).join('')}</div>`).join('')}</div></section>
      <section class="brief-question"><h3 class="eyebrow">${tr('想聊的事', 'What they’d like to discuss')}</h3><p>${question}</p>${english ? '' : '<small lang="en">“The pace of a job change next year.” · 示例</small>'}</section>
      <p><small>${tr('语言：客户说英文 · 你说中文 · 字幕与对话自动翻译', 'Client speaks English · You speak Chinese · Automatic translation')}</small></p>
      <div class="actions">${primary(tr('先做 30 秒测试', 'Start 30-second check'), 'start')}${button(tr('进入咨询室', 'Enter consultation room'), 'precall')}</div>
    </section></div>${guideRoom('进入前可先做 30 秒测试，不计费。', 'Do a free 30-second check before entering.')}</main>`;
}

function hub(s) {
  const next = `<section class="card agenda"><div class="split agenda-top"><div class="agenda-identity"><span class="seal" aria-hidden="true">${s.shifu ? tr('林', 'L') : tr('周', 'Z')}</span><div>
    <small class="eyebrow">${bilingual('即将开始', 'UPCOMING', ' · ')}</small><h2>${sampleName(s.shifu ? 'client' : 'shifu')}</h2><small>${tr('八字 · 说中文 · 自动翻译成英文', 'Four Pillars · Speaks Chinese · Automatic English translation')}</small></div></div>
    <div class="agenda-time"><strong>${tr('今天 19:30 英国时间', 'Today 19:30 UK time')}</strong><p>${prepaid()}</p><small>${bilingual('咨询室 19:20 开放', 'Room opens 19:20', ' · ')}</small></div></div>
    <div class="actions agenda-actions">${primary(icon(Wifi) + ' ' + tr('先做 30 秒免费测试', 'Start free 30-second test'), 'start')}${button(tr('进入咨询室', 'Enter consultation room'), 'precall')}<small>${bilingual('测试不计费', 'The check is free', ' · ')}</small></div>
    </section>`;
  const question = tr('明年换工作的节奏', 'Finding the right pace for a job change next year');
  if (s.shifu) return masterHub(s, question);
  return `<main class="sheet hub-sheet"><aside class="title-rail" aria-hidden="true"><small>${tr('中枢', 'Connect')}</small>${tr('师傅连线', 'Master Connect')}<b>${tr('连', 'M')}</b></aside><span class="eyebrow">${bilingual('我的 › 师傅连线中枢', 'Me › Master Connect', ' · ')}</span><h1>${tr('师傅连线中枢', 'Master Connect')}</h1>${english ? '' : '<p class="subtitle" lang="en">Master Connect</p>'}<p class="hub-lede-desktop">${bilingualCopy('和一位师傅面对面，慢慢看你的命盘。约好的咨询都在这里；想好了再约，不约也完全没关系。', 'Take your time exploring your chart with a practitioner. If you book a session, you’ll find it here.')}</p><p class="hub-lede-mobile">${tr('约好的咨询都在这里。想好了再约，不约也没关系。', 'If you book a session, you’ll find it here. Take your time.')}</p>${next}
    <h2 class="hub-section">${bilingual('你带去的资料', 'What you’re bringing')}</h2><div class="three materials">
    ${card(tr('命盘', 'Chart'), `<p>${sampleName('client')}</p><small>庚午 壬午 辛亥 癸巳 · ${tr('示例数据', 'Sample data')}</small><p class="material-share"><span aria-hidden="true"></span>${bilingual('本次与师傅共享', 'Shared for this session', ' · ')}</p>`)}
    ${card(tr('想聊的事', 'Your question'), `<p>${question}</p><small>${tr('可在咨询前随时修改 · 示例', 'You can edit this before the consultation · Example')}</small><a href="platform.html?lang=${english ? 'en' : 'zh-Hans'}#/ask">${bilingual('编辑', 'Edit', ' · ')}</a>`)}
    ${card(tr('语言', 'Language'), `<p>${tr('我说英文 · 师傅说中文', 'I speak English · The practitioner speaks Chinese')}</p><small>${tr('对话与语音自动翻译，原文随时可看', 'Text and speech translate automatically. View the original at any time.')}</small>${button(bilingual('更改', 'Change', ' · '), 'language')}`)}</div>
    ${card(icon(Shield) + ' ' + bilingual('帮助改进 DAORA（可选）', 'Help improve DAORA · optional'), consentSwitch(s, true) + consentStatus(s, true) + `<p><small>${bilingual('对话不会用于模型训练，除非你自己打开。', 'Off unless you turn it on.', ' · ')}</small></p>` + link(s, 'consent', tr('隐私设置 →', 'Privacy settings →')), 'privacy-strip')}
    <section class="history"><h2>${bilingual('过往咨询', 'Past consultations')}</h2>
    <div class="split"><small>${tr('11月12日', '12 Nov')}</small><span>${sampleName('shifu')}</span><small>${tr('八字 · 28 分钟', 'BaZi · 28 min')}</small><div class="actions">${download(s, true)}${link(s, 'feedback-status', tr('反馈已处理', 'Feedback reviewed'))}</div></div>
    <div class="split"><small>${tr('10月30日', '30 Oct')}</small><span>${tr('示例·何师傅', 'Example · Master He')}</span><small>${tr('六爻 · 30 分钟', 'Liu Yao · 30 min')}</small><div class="actions">${download(s, true)}${link(s, 'feedback', tr('留下反馈', 'Leave feedback'))}</div></div></section>
    <a class="find-practitioner" href="platform.html?lang=${english ? 'en' : 'zh-Hans'}#/masters"><strong>${tr('找师傅', 'Find a practitioner')}</strong> ${tr('想换一位师傅，或换一种看法？ → 八字 · 紫微 · 奇门 · 六爻', 'Explore another practitioner or another approach → BaZi · Zi Wei · Qi Men · Liu Yao')}</a>
    <section class="card desk avatar-slot">${icon(Box)}<h2>${bilingual('3D 数字人咨询', '3D avatar mode', ' · ')}</h2><button type="button" class="desk-phase" disabled>${comingLater()}</button></section><p><small>${tr('本页人物、时间和价格均为示例。', 'People, times and prices on this page are examples. ')}${footerCopy()}。</small></p>${guideRoom('约之前可以先测一下线路，不计费。', 'You can check the line before the session. The check is free.')}</main>`;
}

function link(s, route, label, role = s.role) {
  if (role === s.role) return `<a href="#${route}">${label}</a>`;
  return `<a href="?role=${role}&amp;lang=${english ? 'en' : 'zh-Hans'}&amp;room=${encodeURIComponent(s.room)}#${route}">${label}</a>`;
}

function tile(role, mode, own, talking = false, preview = false) {
  const title = preview ? tr('我 · 预览', 'Me · Preview') : own ? tr('我', 'Me') : sampleName(role);
  return `<section class="tile ${talking ? 'speaking' : ''} mode-${mode} ${own ? 'self' : 'peer'}">
  ${mode === 0 ? `<span class="tile-example">${tr('示例画面', 'Sample video')}</span>` : ''}
  <div class="portrait" aria-hidden="true">${mode ? `<span class="avatar">${initials(role)}</span>` : '<i></i>'}</div>
  ${mode === 1 ? `<div class="voice-wave">${icon(AudioLines)}</div>` : ''}
  ${own ? '<video muted autoplay playsinline hidden></video>' : ''}
  <div class="tile-label">${icon(talking || mode === 1 ? Mic : mediaIcons[mode])} ${title}${preview ? chip(tr('我', 'Me')) : ''}${mode === 1 ? ' · ' + tr('仅语音', 'Audio only') : mode === 2 ? ' · ' + tr(...mediaNames[mode]) : ''}</div></section>`;
}

const prepaid = () => tr('30 分钟 · £45', '30 min · £45') + ' ' + chip(example()) + ' · ' + tr('已预付', 'Prepaid');
const billingStamp = (s) => (s.sampleBillingAt ? '19:30:24' : stamp(s.billing.startedAt));
const billingLabel = () => tr('计费中', 'Billing');
const billingClock = (s) => `<span data-clock>${clock(s.elapsed)}</span>`;

function checkRows(s, failed, paying) {
  const checks = [
    [
      Wifi,
      '网络',
      'Network',
      failed ? bilingual('这次没连稳', 'Not steady', ' · ') : bilingual('稳定', 'Steady', ' · '),
    ],
    [Mic, '声音', 'Audio', tr('听到你的声音了', 'We can hear you')],
    [Video, '画面', 'Video', tr('画面清楚', 'Your picture is clear')],
    [
      Languages,
      '翻译',
      'Translation',
      paying ? bilingual('“你好，周师傅” →', '“Hello, Master Zhou”') : tr('说一句话试试……', 'Try saying a few words…'),
    ],
  ];
  return `<section class="checks"><h2>${bilingual('检查', 'Checks')}</h2>${checks
    .map(
      ([glyph, zh, en, status], i) =>
        `<div class="check"><span class="check-icon">${icon(glyph)}</span><div><span>${bilingual(zh, en)}</span><small>${failed && i ? tr('等网络好了再测', 'Waiting for the connection') : status}</small></div>
    ${failed ? (i ? '' : `<span class="check-failed">${icon(X)}</span>`) : `<span class="check-pass">${icon(Check)}</span>`}</div>`,
    )
    .join(
      '',
    )}${!failed && !paying ? `<p class="test-translation">${bilingualCopy('翻译试听：说「你好，周师傅」', 'Hello, Master Zh…')}</p>` : ''}
  ${paying ? '' : `<small>${translationNote()}</small>`}</section>`;
}

function readyRow(s, role, failed) {
  const own = s.role === role;
  const ready = s.billing.ready[role] !== false || (!own && (s.demoTesting || failed));
  return `<div class="ready-row"><span class="avatar" aria-hidden="true">${initials(role)}</span>
    <span>${own ? tr('你', 'You') + ' · ' + names(role) : sampleName(role)}</span>
    <small class="${ready ? 'ready' : ''}">${
      ready
        ? failed
          ? bilingual('已就绪，会等你', 'Ready, waiting')
          : bilingual('已就绪', 'Ready', ' · ')
        : failed
          ? tr('线路需重试', 'Try the connection again')
          : bilingual('测试中', 'Checking', ' · ')
    }</small></div>`;
}

function billingTimeline(s) {
  const freeTime = s.sampleBillingAt ? '0:24' : clock(Math.round((s.billing.startedAt - s.billing.testAt) / 1000));
  return `<div class="billing-line"><div class="free-segment"><span>${tr('免费测试', 'Free test')} 0:00–${freeTime}</span></div>
    <div class="billing-moment"><span>${billingStamp(s)} ${bilingual('计费开始', 'Billing begins', ' · ')}</span><b>${tr('计', 'B')}</b></div>
    <div class="paid-segment"><span>${billingLabel()} · ${billingClock(s)}</span></div></div>`;
}

function precall(s) {
  const { stage, ready, reason } = s.billing;
  const failed = stage === 'failed' || reason === 'timeout';
  const paying = stage === 'billing';
  const title = failed
    ? english ? 'The line wasn’t steady this time. No rush' : '<span class="precall-title-desktop">这次线路没连稳，不着急</span><span class="precall-title-mobile">这次没连稳，不着急</span><span class="en-label en-line">The line wasn’t steady this time. No rush</span>'
    : paying
      ? (english ? 'You’re both ready. The consultation has begun' : '都准备好了，咨询开始<span class="en-label en-line billing-title-desktop">You’re both ready. The consultation has begun</span><span class="en-label en-line billing-title-mobile">You’re both ready</span>')
      : english ? 'Take 30 seconds to check you can hear and see each other' : '<span class="precall-title-desktop">先花 30 秒，确认彼此听得清、看得见</span><span class="precall-title-mobile">花 30 秒，确认彼此听得清</span><span class="en-label en-line">Take 30 seconds to check you can hear and see each other</span>';
  return `<main class="sheet precall-sheet"><h1>${title}</h1><div class="card precall ${paying ? 'precall-billing' : failed ? 'precall-failed' : 'precall-testing'}">
  <div class="test-video">${tile(s.role, s.mode, true, false, true)}${mediaSwitcher(s)}${button(icon(Mic) + tr('麦克风', 'Microphone'), 'enable')}</div>
  ${paying ? billingTimeline(s) : ''}
  ${checkRows(s, failed, paying)}
  <div class="test-ring"><div class="ring ${!paying && !failed ? 'countdown' : ''} ${paying ? 'billing' : ''}">
  ${
    failed
      ? `<strong>${bilingualCopy('未计费', 'No charge')}</strong>`
      : `
    <small>${paying ? billingLabel() : tr('免费测试', 'Free test')}</small>
    <span data-clock>${clock(paying ? s.elapsed : s.left)}</span>
    <small>${paying ? '/30:00' : bilingual('不计费', 'Free', ' · ')}</small>`
  }</div></div>
  <section class="test-status"><h2>${bilingual('双方状态', 'Both sides', ' · ')}</h2>
  ${readyRow(s, s.role, failed)}${readyRow(s, s.peer, failed)}</section>
  ${!paying && !s.shifu ? `<section class="precall-privacy card ${failed ? 'failed-privacy' : ''}">${consentSwitch(s)}${consentStatus(s)}<small>${bilingualCopy('你的选择不会影响预约。', 'Off by default. Your choice does not affect bookings.')}</small><p>${legal()} ${link(s, 'consent', tr('详细设置', 'Privacy settings'))}</p></section>` : ''}
  <div class="test-actions">${
    failed
      ? primary(bilingual('再试一次', 'Try again', ' · '), 'start') +
        button(bilingual('改用仅语音', 'Audio only', ' · '), 'voice-test') +
        button(bilingual('换个时间', 'Rebook, no fee', ' · '), 'reschedule')
      : paying
        ? primary(tr('正在进入咨询室…', 'Entering the consultation room…'), 'room') + `<small>${prepaid()}</small>`
        : primary(bilingual('我已就绪', 'I’m ready', ' · '), 'ready', s.left || ready[s.role] ? 'disabled' : '')
  }</div>
  ${
    failed
      ? `<section class="failed-tips"><h2>${tr('可以试试', 'Things to try')}</h2><ul>
    <li>${tr('靠近路由器一些', 'Move closer to your router')}</li><li>${tr('关掉其他在播放的视频', 'Close any other videos playing')}</li><li>${tr('换用手机网络', 'Try mobile data')}</li></ul>
    <p>${reason === 'timeout' ? tr('等待结束，未计费。', 'The wait has ended. No charge.') : tr('师傅已就绪，会等你 10 分钟 · 示例', 'The practitioner is ready and will wait 10 minutes · Example')}</p></section>`
      : ''
  }
  <p class="test-rule">${testRule()}</p></div>
  ${demo(button(tr('结束示例检查', 'Finish sample checks'), 'skip') + button(tr('模拟测试失败', 'Simulate failed test'), 'fail') + button(tr('模拟双方就绪', 'Simulate both ready'), 'both'))}<div class="precall-wayfinding">${link(s, 'hub', tr('返回中枢', 'Back to hub'))} ${languageButton()}</div>${paying ? guideRoom('开始啦，有问题随时问我。', 'We’re starting. Ask me anytime.') :
    failed ? guideRoom('没关系，不收费，再试一次就好。', 'Take your time. You can try again at no charge.') :
      guideRoom('慢慢来，测试不计费。', 'Take your time. The check is free.')}</main>`;
}

export function marks(s, includeSamples = false) {
  return [...s.annotations.values()]
    .map(({ id, role, kind, points, label, anchor }) => {
      if ((!includeSamples && anchor) || !points?.length) return '';
      const [x, y] = points[0];
      const [lastX, lastY] = points.at(-1);
      const ink = role === 'shifu' ? '#D4AF6E' : '#5FB394';
      const shape =
        kind === 1
          ? `<ellipse cx="${(lastX + x) / 2}" cy="${(lastY + y) / 2}" rx="${Math.max(8, Math.abs(lastX - x) / 2)}" ry="${Math.max(8, Math.abs(lastY - y) / 2)}"/>`
          : kind === 2
            ? `<polyline class="stroke" points="${points.map((p) => p.join(',')).join(' ')}"/>`
            : kind === 3
              ? `<text x="${x}" y="${y + 22}">${html(label)}</text>`
              : `<circle class="ripple" cx="${x}" cy="${y}" r="12"/><circle class="ripple second" cx="${x}" cy="${y}" r="19"/>`;
      const tagWidth = english ? 86 : 62;
      const tagX = Math.max(86, Math.min(x + 15, 490 - tagWidth));
      const tagY = Math.max(5, y - 29);
      return `<g data-mark="${html(id)}" style="--ink:${ink}">${shape}<g class="ink-tag" transform="translate(${tagX} ${tagY})"><rect width="${tagWidth}" height="19" rx="9"/><text x="${tagWidth / 2}" y="13" text-anchor="middle">${names(role)}</text></g></g>`;
    })
    .join('');
}

const pillarPositions = [
  ['year', '年柱', 'Year'],
  ['month', '月柱', 'Month'],
  ['day', '日柱', 'Day'],
  ['hour', '时柱', 'Hour'],
];
const phaseColor = { 木: 'wood', 火: 'fire', 土: 'earth', 金: 'metal', 水: 'water' };
const phaseGlyph = (glyph) =>
  `<span class="phase-${phaseColor[STEM_ELEMENT[glyph] ?? BRANCH_ELEMENT[glyph]]}">${html(glyph)}</span>`;

function sampleMark(s, anchor, label, shape, note = '', shortLabel = label) {
  if (s.print || !s.annotations.has('sample-' + anchor)) return '';
  return `<span class="sample-mark mark-${anchor}" data-sample-mark="sample-${anchor}">${shape}<span class="mark-tag"><span class="mark-full">${label}</span><span class="mark-short">${shortLabel}</span></span>${note ? `<span class="mark-note">${note}</span>` : ''}</span>`;
}

function roomPillars(s) {
  const chart = result.chart;
  const row = (label, render, kind) => `<tr class="${kind}"><th scope="row">${label}</th>${pillarPositions
    .map(([key]) => `<td>${render(key)}</td>`).join('')}</tr>`;
  const glyph = (key, part) => {
    const value = chart.pillars[key][part];
    const anchor = key === 'day' && part === 0 ? 'day-stem' : key === 'month' && part === 1 ? 'month-branch' : '';
    const mark = anchor === 'day-stem'
      ? sampleMark(s, anchor, tr('林小姐 点了「辛」', 'Ms Lin tapped 辛'), '<svg class="double-ring" viewBox="0 0 68 68" aria-hidden="true"><circle cx="34" cy="34" r="22" stroke-width="2.3"/><circle cx="34" cy="34" r="33" opacity=".4"/></svg>', '', names('client'))
      : anchor === 'month-branch'
        ? sampleMark(s, anchor, tr('周师傅 圈画中', 'Master Zhou is circling'), '<svg class="cloud-ring" viewBox="145 107 54 54" aria-hidden="true"><path d="M190.8 118.2 L194.2 121.1 L194.3 125.9 L194.3 130.2 L196.8 134.3 L196.9 138.8 L193.9 142.3 L192.5 146.2 L192.1 151.0 L188.8 153.8 L184.6 154.7 L181.8 157.7 L178.4 160.8 L174.1 159.7 L170.3 158.3 L166.1 159.6 L162.0 158.8 L159.4 154.7 L156.5 152.0 L152.2 150.3 L150.2 146.3 L150.5 141.5 L148.7 137.7 L146.5 133.5 L148.2 129.2 L150.6 125.6 L150.6 121.0 L151.9 116.7 L156.2 115.1 L159.5 113.0 L162.0 109.0 L165.9 107.7 L170.1 109.4 L174.0 108.9 L178.3 107.6 L181.8 110.2 L184.4 113.9 L189.4 114.2 L193.3 116.8 L194.1 121.8 L194.9 126.2"/></svg>', tr('周师傅 午火 · 所处环境', 'Master Zhou · 午 fire · Surroundings'), tr('周师傅', 'Zhou'))
        : '';
    return `<span class="pillar-glyph">${phaseGlyph(value)}${mark}</span>`;
  };
  return `<table class="room-pillars" aria-label="${tr('四柱', 'Four pillars')}">
    <thead><tr><td></td>${pillarPositions.map(([, zh, en]) => `<th scope="col">${tr(zh, en)}</th>`).join('')}</tr></thead>
    <tbody>
    ${row(tr('十神', 'Ten gods'), (key) => html(chart.tenGods[key] ?? '—'), 'pillar-gods')}
    ${row(tr('天干', 'Stems'), (key) => glyph(key, 0), 'pillar-stems')}
    ${row(tr('地支', 'Branches'), (key) => glyph(key, 1), 'pillar-branches')}
    ${row(tr('藏干', 'Hidden'), (key) => chart.hidden[key].map(({ stem }) => phaseGlyph(stem)).join(''), 'pillar-hidden')}
    </tbody></table>`;
}

function cycles(s) {
  const values = result.chart.luck.cycles;
  if (!Array.isArray(values) || !values.length) return '';
  return `<div class="cycles"><small>${tr('大运', 'Major cycles')}</small><ol>${values
    .slice(2, 8)
    .map(
      (item) =>
        `<li class="${item.startYear === 2023 ? 'current' : ''}"><b>${html(item.ganZhi)}</b><span>${html(item.startYear)}</span>${item.startYear === 2023 ? sampleMark(s, 'current-cycle', tr('林小姐 · 文字', 'Ms Lin · Text'), '<svg class="jade-underline" viewBox="0 0 60 48" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M7 43 Q29 48 53 41"/></svg>', tr('我现在是在这步运吗？', 'Am I in this cycle now?'), tr('林小姐 · 文字 1', 'Ms Lin · Text 1')) : ''}</li>`,
    )
    .join('')}</ol></div>`;
}

function sharedChart(s) {
  const title = english
    ? `Shared chart · ${toolNames[s.tool][1]}`
    : `<span class="desktop-chart-title">${bilingual(s.shifu ? `共享工具 · ${toolNames[s.tool][0]}` : '共享命盘', 'Shared chart')}</span><span class="mobile-chart-title">${bilingual('共享命盘', 'Shared')}</span>`;
  return `<section class="chart"><header class="split"><strong>${title}</strong><span class="sync-chip" data-sync="${s.sync}">${syncCopy(s.sync)}</span>
    <div class="chart-legend"><span class="gold-ink">${names('shifu')}${s.shifu ? tr('（我）', ' (me)') : ''}</span>
    <span class="jade-ink">${names('client')}${s.shifu ? '' : tr('（我）', ' (me)')}</span></div></header>
  <p class="chart-person">${tr('示例 · 林小姐 · 女 · 1990-06-15 10:30（钟表）· 北京 · 标准时 09:30', 'Example · Ms Lin · Female · 1990-06-15 10:30 (clock time) · Beijing · Standard time 09:30')}</p>
  <div class="board">
  ${s.tool === 0 ? roomPillars(s) + cycles(s) : `<div class="tool-preview"><h3>${tr(...toolNames[s.tool])}</h3><p>${tr('共享视图 · 示例', 'Shared view · Example')}</p><p>庚午 · 壬午 · 辛亥 · 癸巳</p></div>`}
  <svg class="ink" viewBox="0 0 500 400" preserveAspectRatio="none" aria-hidden="true">${marks(s, s.print)}</svg></div>
  <div class="chart-strip">${s.tool === 0 ? chip(tr('流年 2026 丙午', 'Year 2026 丙午')) + chip(tr('日主 辛金 · 身偏弱', 'Day master 辛 metal · Relatively weak')) : ''}<small>${footerCopy()}</small></div>
  <div class="annotation-footer"><div class="annotation-bar">${toolbar(annotationTools, 'ink-', s.ink, annotationIcons)}
    <span class="ink-color ${s.shifu ? 'gold-ink' : 'jade-ink'}">${tr('我的颜色', 'My colour')}</span></div>
  <small class="annotation-note">${bilingual('双方都能标注', 'Either side can mark', ' · ')}</small></div>
  ${s.ink === 3 ? `<label>${tr('批注文字', 'Annotation text')} <input name="ink-label" maxlength="32" value="${html(s.inkLabel)}"></label>` : ''}</section>`;
}

export function chartForDownload(state) {
  return sharedChart({ ...state, ink: 0, print: true });
}

export function syncCopy(sync) {
  return {
    synced: bilingual('已同步', 'Synced', ' · '),
    waiting: bilingual('等待对方加入', 'Waiting', ' · '),
    syncing: bilingual('同步中', 'Syncing', ' · '),
    disconnected: bilingual('暂时断开', 'Reconnecting', ' · '),
  }[sync];
}

const translationNote = () =>
  tr(
    '机器翻译，可能有出入；长按可看原文。',
    'Machine translations may vary. Open any message to see the original.',
  );
const download = (s, compact = false, label = tr('下载记录', 'Download record')) =>
  `<details class="download" ${s.downloadOpen ? 'open' : ''}><summary aria-label="${label}">${compact ? icon(Download) + (s.route === 'translation-preview' ? ' ' + tr('下载', 'Download') : '') : label}</summary>
  <div class="download-menu"><strong>${bilingual('下载对话记录', 'Download conversation')}</strong>
  <div class="actions">${button('PDF', 'pdf')}${button('TXT', 'txt')}</div><small>${tr('这是你自己的记录', 'This is your own record')}</small></div></details>`;
export function bubbles(s) {
  return s.messages
    .map(({ role, at, zh, en, source }) => {
      const sourceLanguage = source ?? (role === 'client' ? 'en' : 'zh');
      const original = sourceLanguage === 'en' ? en : zh;
      const fullChat = s.route === 'translation' || s.route === 'translation-preview';
      const showEnglish = english || !s.shifu;
      const copy = showEnglish ? en : zh;
      const other = showEnglish ? zh : en;
      const alternate = s.both ? other : original;
      const primaryLanguage = showEnglish ? 'en' : 'zh-Hans';
      const alternateLanguage = s.both ? (showEnglish ? 'zh-Hans' : 'en') : (sourceLanguage === 'en' ? 'en' : 'zh-Hans');
      const alternateLabel = alternateLanguage === 'zh-Hans'
        ? (sourceLanguage === 'zh' ? tr('原文 · 中文', 'Original · Chinese') : tr('中文译文', 'Chinese translation'))
        : (sourceLanguage === 'en' ? tr('原文 · 英文', 'Original · English') : tr('英文译文', 'English translation'));
      const content =
        alternate === copy
          ? `<p class="bubble" lang="${primaryLanguage}">${html(copy)}</p>`
          : `<details class="bubble" ${s.both ? 'open' : ''}><summary lang="${primaryLanguage}">${html(copy)}</summary><p lang="${alternateLanguage}">${fullChat ? `<span class="bubble-language" lang="${english ? 'en' : 'zh-Hans'}">${alternateLabel}</span>` : ''}${html(alternate)}</p></details>`;
      return `<article class="chat-message ${role === s.role ? 'own' : ''}">
      <small>${names(role)} · ${stamp(at).slice(0, 5)}${(fullChat && s.both) || copy === original ? '' : ' · ' + translated()}</small>
      ${content}</article>`;
    })
    .join('');
}

export function roomMessage(s) {
  const line = s.messages.at(-1);
  return line ? `<span>${names(line.role)}：</span>${html(s.shifu ? line.zh : line.en)}` : '';
}

function chat(s) {
  const fullChat = s.route === 'translation' || s.route === 'translation-preview';
  const peek =
    s.route === 'room' ? `<a class="chat-peek" href="#translation">${tr('查看完整对话', 'Open full chat')}</a>` : '';
  const mode = s.both ? 'Both languages' : 'Only my language';
  const placeholder = s.shifu
    ? tr('输入消息 · 自动译成英文', 'Type a message · Translates to English')
    : tr('Type a message · 自动译成中文', 'Type a message · Translates to Chinese');
  return `<section class="chat card"><div class="split chat-heading"><h2>${icon(MessageCircle) + ' ' + bilingual('对话', 'Chat · ' + mode)}${s.route === 'room' && s.sampleBillingAt && s.messages.length > 1 ? `<span class="mobile-chat-count chip">${tr('2 条新', '2 new')}</span>` : ''}</h2>${download(s, true)}</div>
  <div class="chat-language">${fullChat ? icon(Languages) : ''}${toolbar(
    [
      [s.route === 'room' ? '我的语言' : '只看我的语言', 'My language only'],
      [s.route === 'room' ? '双语' : '双语对照', 'Both languages'],
    ],
    'lang-',
    Number(s.both),
  )}${fullChat ? `<small lang="en">${s.both ? 'Both' : 'Mine'}</small>` : ''}</div>
  <p class="chat-system">${icon(Lock)} ${
    s.billing.startedAt
      ? tr(
          `计费自 ${billingStamp(s)} 开始 · 对话为双方私密`,
          `Billing began at ${billingStamp(s)} · Private conversation`,
        )
      : tr('对话为双方私密', 'Private conversation')
  }</p>
  ${s.route === 'room' ? `<p class="room-last-message">${roomMessage(s)}</p>` : ''}
  <div class="bubbles" tabindex="0" role="region" aria-label="${tr('聊天记录', 'Chat history')}" aria-live="polite">${bubbles(s)}</div>
  <form ${s.route === 'translation-preview' ? '' : 'id="chat-form"'}><div class="chat-input"><input name="message" maxlength="250" required aria-label="${tr('输入消息', 'Type a message')}" placeholder="${placeholder}">${icon(Mic)}</div>
    <button type="submit" ${s.route === 'translation-preview' ? 'disabled' : ''} aria-label="${tr('发送', 'Send')}">${icon(Send)}</button></form>
  <small>${translationNote()}</small>${peek}
  </section>`;
}

function controls(s) {
  const control = (glyph, label, action, extra = '') =>
    button(`<span>${icon(glyph)}</span><small>${label}</small>`, action, `class="round-control ${extra}" aria-label="${label}"`);
  return `<div class="controls">
    ${control(s.muted ? MicOff : Mic, s.muted ? tr('取消静音', 'Unmute') : tr('麦克风', 'Microphone'), 'mute')}
    ${s.route === 'translation' ? `<a class="round-control chat-eye" href="#room" aria-label="${tr('查看命盘', 'View chart')}"><span>${icon(Eye)}</span></a>` : ''}
    ${control(Camera, tr('摄像头', 'Camera'), 'enable', 'camera-control')}
    ${mediaSwitcher(s, true)}
    <a class="round-control desktop-control" href="#translation"><span>${icon(MessageCircle)}</span><small>${tr('对话', 'Chat')}</small></a>
    <details class="control-menu"><summary class="round-control" aria-label="${tr('设置', 'Settings')}"><span>${icon(Settings)}${icon(Ellipsis)}</span><small>${tr('设置', 'Settings')}</small></summary><div>${link(s, s.shifu ? 'hub' : 'consent', s.shifu ? tr('工作台', 'Master desk') : tr('隐私设置', 'Privacy settings'))}${languageButton()}${s.shifu ? `<a class="mobile-report" href="#report">${tr('安全 · 举报', 'Safety · Report')}</a>` : ''}</div></details>
    ${s.route === 'translation' ? `<a class="back-to-chart" href="#room">${tr('回到命盘', 'Back to chart')}</a>` : ''}
    ${s.shifu ? control(Shield, tr('安全 · 举报', 'Safety · Report'), 'report') : `<details class="control-menu desktop-control"><summary class="round-control"><span>${icon(CircleHelp)}</span><small>${tr('帮助', 'Help')}</small></summary><div>${link(s, 'precall', tr('咨询前测试', 'Pre-call check'))}</div></details>`}
    ${control(PhoneOff, tr('结束咨询', 'End consultation'), 'end', 'end')}
  </div>`;
}

function room(s) {
  return `${s.shifu ? tools(s) : ''}<main class="live" aria-label="${tr('咨询室', 'Consultation room')}">${s.private ? `<label class="card">${tr('私人笔记', 'Private notes')}<textarea name="private" maxlength="500">${html(s.notes)}</textarea></label>` : ''}
  <div class="room-grid"><div class="video-column">${tile(s.peer, s.peerMode, false, true)}${tile(s.role, s.mode, true)}${desk(s)}<div class="desk-pill">${disabled(icon(Video) + ' ' + tr('师傅案头', 'Desk camera'))}</div></div>
  ${sharedChart(s)}${chat(s)}</div>${controls(s)}
  ${demo(
    button(tr('发送示例句', 'Send sample line'), 'sample-chat') +
      button(drop(), 'drop') +
      button(tr('模拟双方就绪', 'Simulate both ready'), 'both') +
      link(s, 'translation', tr('查看完整对话', 'Open full chat')) +
      link(s, 'annotation', tr('标注示例', 'Annotation preview')) +
      link(s, 'media', tr('画面示例', 'Media preview')) +
      link(s, 'translation-preview', tr('翻译示例', 'Translation preview')),
  )}</main>`;
}

function mediaPreview(s) {
  const modes = [
    ['视频', 'Live video', '双方都能看到彼此。你随时可以换一种画面。', 'Both sides can see each other. You can switch any time.'],
    ['仅语音', 'Audio only', '摄像头关闭。对方看到你的字号头像和一条安静的声纹。', 'The other person sees your monogram and a quiet waveform.'],
    ['头像', 'Profile photo', '只显示你选的头像，声音照常。适合不想露脸的时候。', 'Only your chosen photo appears. Your audio continues.'],
  ];
  const caption = (zh, en) => `<h2 class="frame-caption">${bilingualCopy(zh, en)}</h2>`;
  return `<main class="sheet wide media-preview"><h1>${bilingualCopy('画面切换', 'Media switcher')}</h1>
    <div class="four media-samples">${modes.map(([zh, en, detail, translation], mode) =>
      `<section>${caption(zh, en)}${tile('client', mode, false, mode === 1)}<p><small>${tr(detail, translation)}</small></p></section>`,
    ).join('')}
    <section>${caption('3D 数字人', '3D avatar')}<div class="card desk media-slot">${icon(Box)}<span>${tr('3D 数字人模式', '3D avatar mode')}</span>${disabled(tr('第二阶段', 'Phase two'))}</div>
    <p><small>${tr('第二阶段：用 3D 数字人代替真人画面。这一版只占位，不可点。', 'Phase two will offer an avatar in place of the live image.')}</small></p></section></div>
    <section class="media-control-example">${caption('控制条 · 我的画面', 'Control bar · My media')}${controls(s)}</section>
    <div class="media-detail"><section>${caption('师傅案头镜头', 'Master desk camera · Phase 2')}${desk(s)}</section>
    <section>${caption('规则与动效', 'Rules and motion')}<ul>
      <li>${tr('双方各自切换，随时可换。', 'Either side can switch independently at any time.')}</li>
      <li>${tr('切换不影响计费和翻译。', 'Billing and translation continue while switching.')}</li>
      <li>${tr('说话时金边轻轻亮起。减少动态时，金边常亮。', 'A gold rim lights up while speaking and stays steady with reduced motion.')}</li>
    </ul></section></div></main>`;
}

function annotationPreview(s) {
  const states = [
    ['synced', '双方屏幕一致', 'Both screens match.'],
    ['syncing', '刚画的一笔正在送达，笔迹先显示为半透明', 'The latest stroke is being shared.'],
    ['disconnected', '你还可以继续标注，恢复后自动补上；不计入额外费用', 'You can keep marking. Changes sync after reconnecting.'],
  ];
  return `<main class="sheet wide annotation-preview">
    <h1>${bilingualCopy('共享工具 · 同步标注', 'Shared tool and live annotation')}</h1>
    <div class="annotation-layout"><div>
      <h2 class="frame-caption">${bilingualCopy('共享命盘', 'Shared chart')}</h2>${sharedChart(s)}
    </div><aside class="annotation-key">
      <section><h2 class="frame-caption">${bilingualCopy('双方的笔迹', 'Ink colours')}</h2>
      <p><span class="gold-ink">● ${sampleName('shifu')}</span> <span class="jade-ink">● ${sampleName('client')}</span></p>
      ${s.shifu ? tools(s) : ''}</section>
      <section><h2 class="frame-caption">${bilingualCopy('同步状态', 'Sync indicator')}</h2>
      ${states.map(([status, zh, en]) => `<div class="sync-example"><span class="sync-dot" data-state="${status}" aria-hidden="true"></span>
        <div>${syncCopy(status)}<small>${tr(zh, en)}</small></div></div>`).join('')}</section>
      <section><h2 class="frame-caption">${bilingualCopy('动效', 'Motion')}</h2>
      <small>${tr('笔迹像毛笔一样画出。减少动态时，笔迹直接出现。', 'Strokes draw in like brush marks. With reduced motion they appear immediately.')}</small></section>
    </aside></div></main>`;
}

function translationPreview(s) {
  const panels = [
    ['client', false, bilingual('客户 · 只看我的语言', 'Client · Only my language')],
    ['client', true, bilingual('客户 · 双语对照', 'Client · Both languages')],
    ['shifu', false, bilingual('师傅 · 只看我的语言', 'Practitioner · Only my language')],
    ['client', true, bilingual('下载对话记录', 'Download conversation')],
  ];
  return `<main class="sheet wide translation-preview"><h1>${bilingualCopy('翻译切换', 'Translation toggle')}</h1><div class="four">
    ${panels.map(([role, both, label], i) => `<div><h2 class="frame-caption">${label}</h2>${chat({ ...s, shifu: role === 'shifu', role, both, downloadOpen: i === 3 })}</div>`).join('')}
    </div></main>`;
}

const feedbackStates = [
  ['submitted', '已提交', 'Submitted', '谢谢你告诉我们这次的体验。', 'Thank you for sharing your experience.'],
  ['under-review', '审核中', 'Under review', '我们正在查看记录。', 'We’re looking through the records.'],
  ['refunded', '已退款', 'Refunded', '根据记录，费用已退回。', 'The records supported returning the fee.'],
  [
    'not-refunded',
    '未退款',
    'Not refunded',
    '根据目前记录，本次费用维持原样。你仍可以回复。',
    'Based on the records, the fee remains as paid. You can still reply.',
  ],
];
const reportStates = [
  ['received', '已收到', 'Received', '谢谢你告诉我们。', 'Thank you for letting us know.'],
  ['reminder', '已发出提醒', 'Reminder sent', '我们已向对方发送提醒。', 'We’ve sent a reminder.'],
  ['restricted', '账号受限', 'Bookings paused', '预约暂停 7 天 · 示例。', 'Bookings are paused for 7 days · Example.'],
  ['closed', '已停用', 'Account closed', '这个账号已停止接受预约。', 'This account is now closed for bookings.'],
];
function statuses(s, entries, type, title) {
  const events =
    type === 'refund'
      ? [
          ['review', '进入审核', 'Start review'],
          ['refunded', '标记已退款', 'Mark refunded'],
          ['not-refunded', '标记未退款', 'Mark not refunded'],
          ['drop', '模拟线路中断', 'Simulate line drop'],
        ]
      : [['advance', '推进示例状态', 'Advance sample status']];
  const progress = [
    type === 'refund' ? ['已提交', 'Submitted'] : ['已收到', 'Received'],
    type === 'refund' ? ['审核中', 'Under review'] : ['平台审核', 'Platform review'],
  ];
  return `<main class="sheet wide status-preview"><h1>${title}</h1>
    ${type === 'report' ? `<h2 class="frame-caption">${bilingualCopy('师傅看到的状态', 'What the master sees')}</h2>` : ''}
    <div class="four status-grid">${entries.map(([key, zh, en, copy, englishCopy], index) => {
      const steps = [...progress, index < 2 && (type === 'refund' || index === 0)
        ? (type === 'refund' ? ['有结果', 'Outcome'] : ['处理结果', 'Outcome'])
        : [zh, en]];
      const reached = type === 'report' && index > 0 ? 2 : Math.min(index, 2);
      return `<section class="card status-card" data-current="${s[type] === key}">
        <h2>${bilingualCopy(zh, en)}</h2>
        ${s[type] === key ? `<span class="visually-hidden">${tr('当前状态', 'Current status')}</span>` : ''}
        <ol class="status-steps">${steps.map(([step, label], i) => `<li class="${i <= reached ? 'reached' : ''}">${bilingualCopy(step, label)}</li>`).join('')}</ol>
        <div class="status-detail"><p>${bilingualCopy(copy, englishCopy)}</p><small>${evidenceCopy()}</small>
        ${type === 'refund' ? button(tr('回复', 'Reply'), 'reply') : ''}</div>
      </section>`;
    }).join('')}</div>
    ${type === 'report'
      ? `<h2 class="frame-caption">${bilingualCopy('被举报的用户看到的通知', 'What the reported user sees · calm notice')}</h2><div class="three">${entries.slice(1).map(([key]) => noticeCard(key)).join('')}</div>`
      : `<section class="consultation-summary"><h2 class="frame-caption">${bilingualCopy('在「我的咨询」里看到的状态', 'How it shows in Past consultations')}</h2>
        <div class="card"><div class="split"><small>${tr('今天 19:30', 'Today 19:30')}</small><span>${sampleName('shifu')} · ${price()}</span>
        ${chip(s.refund ? tr(...feedbackStates.find(([key]) => key === s.refund).slice(1, 3)) : tr('等待提交', 'Awaiting submission'))}</div></div></section>`}
  ${type === 'refund' ? `<p>${tr(`平台线路中断会自动退款。其他反馈在 ${rules.refunds.replyWorkingDays} 个工作日内回复 · 示例。`, `Platform line drops are refunded automatically. Other feedback gets a reply within ${rules.refunds.replyWorkingDays} working days · Example.`)}</p>` : ''}
  ${s.reply ? replyForm() : ''}${demo(events.map(([event, zh, en]) => button(tr(zh, en), type + ':' + event)).join(''))}</main>`;
}

const choices = (entries) =>
  entries
    .map(
      ([zh, en], i) =>
        `<label class="choice"><input type="checkbox" name="reason" value="${i}"><span>${bilingualCopy(zh, en)}</span></label>`,
    )
    .join('');
function feedback(s) {
  const reasons = [
    ['线路不佳', 'Bad line'],
    ['所问非所答', 'The answer didn’t address my question'],
    ['未能沟通 / 解决', 'We couldn’t communicate or solve the issue'],
    ['翻译不佳', 'Poor translation'],
  ];
  return `<main class="sheet feedback-sheet"><div class="pair"><form class="card" id="feedback-form"><span class="eyebrow">${bilingual('咨询结束', 'SESSION ENDED', ' · ')}</span><h1>${bilingualCopy('谢谢你，今天聊得怎么样？', 'Thank you. How was today’s session?')}</h1>
  <fieldset><legend>${bilingual('整体感受', 'How did it feel overall?')}</legend><div class="rating">${[1, 2, 3, 4, 5].map((value) => `<label><input type="radio" name="rating" value="${value}" aria-label="${value} / 5"></label>`).join('')}</div></fieldset>
  <fieldset><legend>${bilingualCopy('有哪里不顺利吗？', 'Anything that didn’t go well?')}</legend><small>${bilingual('可多选，也可以都不选', 'Tick any, or none', ' · ')}</small><div class="choice-grid">${choices(reasons)}</div></fieldset>
  <label>${tr('想补充的话（可选）', 'Add a note (optional)')}<textarea name="note" maxlength="500" placeholder="${tr('比如：中间断了两次，后半段听不太清……', 'e.g. the line dropped twice…')}"></textarea></label>
  <label class="choice"><input type="checkbox" name="refund">${english ? 'Ask the platform to review this fee for a refund' : bilingualCopy('请平台看看能否退还本次费用', 'Ask DAORA to review a refund of this call fee (£45 示例)')}</label><p><small>${tr('我们会查看这次通话的连接记录和对话文字，3 个工作日内（示例）回复你。', 'We’ll review the connection log and conversation text and reply within 3 working days (example).')}</small></p>
  <div class="actions form-actions"><button class="gold">${english ? 'Submit feedback' : bilingual('提交', 'Submit', ' · ')}</button>${link(s, 'hub', bilingual('先跳过', 'Skip', ' · '))}</div></form><aside>
  ${card(sampleName('shifu'), `<p>${tr('八字 · 28 分 40 秒 · 今天 19:30 · 示例', 'Four Pillars · 28 min 40 sec · Today 19:30 · Example')}</p><p>${price()}</p><small>${tr('计费 19:30:24 – 19:59:04 · 示例', 'Billing 19:30:24 – 19:59:04 · Example')}</small>`)}
  ${card(bilingual('对话记录', 'Your record'), `<p>${bilingualCopy('双语原文与译文、时间、命盘标注截图。这是你自己的记录。', 'Both languages, timestamps and the annotated chart. This is your own record.')}</p><div class="actions">${button('PDF', 'pdf')}${button('TXT', 'txt')}</div>`)}</aside></div><p class="feedback-footer">${tr('反馈不会影响你以后预约任何师傅。', 'Feedback will never affect future bookings.')}</p>${guideRoom('想说什么都可以，慢慢写。', 'Take your time. Write whatever you’d like to share.')}</main>`;
}

function reportForm(s) {
  const reasons = [
    ['辱骂', 'Swearing'],
    ['人身攻击', 'Personal attacks'],
    ['不尊重', 'Disrespect'],
  ];
  return `<div class="report-scene"><div class="room-back" inert aria-hidden="true">${room(s)}</div>
  <main class="card report-sheet">
    <header class="report-app-bar"><a class="report-close" href="#room" aria-label="${tr('关闭', 'Close')}">${icon(X)}</a><h1>${bilingual('举报这位用户', 'Report')}</h1></header>
    <p class="report-meta">${tr('示例 · 陈先生 · 六爻 · 今天 21:00', 'Example · Mr Chen · Liu Yao · Today 21:00')}<br>${tr('平台会单独处理，你不需要和用户争执。', 'DAORA will handle this privately. There’s no need to argue with the user.')}</p>
    <form id="report-form">
      <fieldset><legend>${bilingual('原因', 'Reason')}<small>${tr('可多选', 'Select all that apply')}</small></legend>${choices(reasons)}</fieldset>
      <section class="report-evidence">
        <div class="evidence-heading"><h2>${tr('已自动附上的对话', 'Chat attached automatically')}</h2><span class="chip jade-ink">${icon(Check)}${tr(s.evidence.length + ' 条 · 含原文', s.evidence.length + ' messages · Includes originals')}</span></div>
        <div class="card evidence-box">${s.evidence.map((line) => `<p><time>${stamp(line.at).slice(0, 5)}</time><span>${tr('陈先生：', 'Mr Chen: ')}${html(english ? line.en : line.zh)}</span></p>`).join('')}
        <small>${tr('前后各 2 分钟的对话也一并附上，只有平台审核同事能看到。', 'Two minutes of conversation either side are included for the review team.')}</small></div>
      </section>
      <label>${tr('补充说明', 'Add a note')} <small>${tr('（可选）', '(optional)')}</small><textarea name="note" maxlength="500" placeholder="${tr('想补充的情况……', 'Anything you’d like to add…')}"></textarea></label>
      <label class="switch"><span>${tr('同时结束本次咨询', 'End this session now')}<small>${tr('End this session now · 已进行的时长照常结算', 'Time already used will still be paid')} ${chip(example())}</small></span><input type="checkbox" role="switch" name="end" checked></label>
      <div class="actions report-actions"><button class="gold">${english ? 'Submit report' : bilingual('提交举报', 'Submit', ' · ')}</button> ${link(s, 'room', tr('取消', 'Cancel'))}</div>
    </form>
  </main></div>`;
}

const replyForm = () =>
  `<form id="reply-form" class="card"><label>${tr('写下你的情况', 'Tell us your side')}<textarea required maxlength="500"></textarea></label><button class="gold">${tr('提交', 'Submit')}</button></form>`;
function noticeCard(key) {
  const [, zh, en, copy, enCopy] = reportStates.find(([state]) => state === key) ?? reportStates[1];
  if (key === 'reminder') {
    return `<section class="card reminder-notice">
      <h1>${bilingualCopy('关于你最近一次咨询的提醒', 'A note about your recent consultation')}</h1>
      <p>${bilingualCopy(
        '在 11 月 28 日（示例）的咨询中，有些话让师傅感到不被尊重。DAORA 希望每一次连线，双方都能安心交流。这次只是提醒，你的账号可以照常使用。',
        'During your consultation on 28 November, some of what was said left the master feeling disrespected. We want every session to feel safe for both sides. This is only a reminder; your account works as normal.',
      )}</p>
      <a class="notice-understood" href="#hub">${bilingual('我知道了', 'Understood', ' · ')}</a>
      ${button(bilingual('说明情况', 'Tell us your side', ' · '), 'reply')}
      <small>${tr('如果你觉得有误会，可以告诉我们，我们会再看一遍。', 'If you think there was a misunderstanding, tell us and we’ll take another look.')}</small>
    </section>`;
  }
  return card(
    bilingualCopy(zh, en),
    `<p>${tr('示例 · 陈先生', 'Example · Mr Chen')}</p><p>${bilingualCopy('在 11 月 28 日（示例）的咨询中，有些话让对方感到不适。DAORA 希望每一次连线，双方都能安心交流。', 'During the example consultation on 28 November, some of what was said left the other person uncomfortable. We want every session to feel safe for both sides.')}</p><p>${bilingualCopy(copy, enCopy)}</p>${button(tr('说明情况', 'Tell us your side'), 'reply')} ${button(tr('申诉', 'Appeal'), 'reply')}`,
  );
}
function notice(s) {
  const key = s.report === 'received' ? 'reminder' : s.report;
  const tabs = [
    ['space', '空', '我的空间', 'My Space'],
    ['ask', '问', '一事一问', 'One Question'],
    ['chart', '盘', '命盘', 'My Chart'],
    ['divination', '宅', '风水布局，安居顺气', 'Feng Shui Layout · Seek the Auspicious'],
    ['me', '⋯', '更多', 'More'],
  ];
  return `<main class="sheet notice-sheet">${key === 'reminder' ? '' : `<h1>${bilingualCopy('关于你最近一次咨询的提醒', 'A note about your recent consultation')}</h1>`}${noticeCard(key)}${s.reply ? replyForm() : ''}${demo(button(tr('查看下一步示例', 'Show next sample notice'), 'report:advance'))}
    <nav class="notice-tabs" aria-label="${tr('主导航', 'Main navigation')}">${tabs.map(([route, symbol, zh, en]) =>
      `<a href="platform.html?lang=${english ? 'en' : 'zh-Hans'}#/${route}"${route === 'me' ? ' class="nav-current"' : ''}><span aria-hidden="true">${symbol}</span>${tr(zh, en)}</a>`).join('')}</nav></main>`;
}

const privacySections = [
  ['这是什么', 'What this is',
    '打开后，你和师傅的咨询对话（文字和语音转写）可以用来训练、改进 DAORA 的模型，比如让翻译和解读更贴切。',
    'If you turn this on, your consultation conversations (text and voice transcripts) can be used to train and improve DAORA’s models, for example to make translation and readings fit better.'],
  ['怎么保护你', 'How you’re protected',
    '使用前，我们会先去掉能认出你的信息：姓名、出生日期和时间、地点、联系方式、照片和声音。',
    'Before use, we remove anything that could identify you: your name, birth date and time, places, contact details, photos and voice.'],
  ['不打开也没关系', 'Leaving it off is fine',
    '默认关闭。关闭不影响咨询、价格或任何功能。',
    'It’s off by default. Leaving it off changes nothing about your consultations, prices or features.'],
  ['随时可以收回', 'You can withdraw at any time',
    '在这里关掉就行。关掉后，以后的对话不再使用；还没用于训练的记录会删除。',
    'Just switch it off here. After that, future conversations aren’t used, and records not yet used for training are deleted.'],
];

function privacy(s) {
  return `<main class="sheet privacy-sheet"><span class="eyebrow">${bilingual('我的 › 设置 › 隐私', 'Me › Settings › Privacy', ' · ')}</span><h1>${tr('隐私', 'Privacy')}</h1>
  <div class="privacy-layout"><aside class="settings-rail" aria-label="${tr('设置', 'Settings')}">
    ${[['账号', 'Account'], ['命盘设置', 'Chart settings'], ['语言', 'Language'], ['隐私', 'Privacy'], ['通知', 'Notifications'], ['付款', 'Payment']].map(([zh, en], i) => `<span${i === 3 ? ' aria-current="page"' : ''}>${tr(zh, en)}</span>`).join('')}
  </aside><div class="privacy-center"><section class="card consent-card">
  ${consentSwitch(s, false, '用我的对话帮助改进 DAORA')}
  <p>${consentStatus(s)}${s.privacy.enabled || english ? '' : ' <span class="en-label">· Off (default)</span>'}</p>
  ${privacySections.map(([zh, en, copy, translation]) => `<section><h3>${bilingual(zh, en)}</h3><p>${bilingualCopy(copy, translation)}</p></section>`).join('')}
  <p class="privacy-legal">${chip(bilingual('待法务审阅', 'Needs legal review', ' · '))} <small>${tr('措辞为草稿，上线前需法务确认', 'Draft wording for legal review before launch')}</small></p>
  </section>
  <div class="conversation-records">${card(bilingual('我的对话记录', 'My conversation records'), `<p>${tr('平台保存对话记录 ' + rules.retention.chatDays + ' 天', 'Conversation records are kept for ' + rules.retention.chatDays + ' days')} ${chip(example())}${tr('，用于处理反馈和安全问题，之后删除。（保存期限待定）', ' to handle feedback and safety matters, then deleted. (Retention period pending.)')}</p>
  ${download(s, false, tr('下载我的数据', 'Download my data'))}${button(tr('删除我的对话记录', 'Delete my conversation records'), 'delete-data')}`)}</div></div>
  <aside class="withdraw-preview">
    <h2>${bilingual('撤回确认', 'Withdraw · when switching off')}</h2>
    <section class="card"><h3>${tr('关闭后不再使用你的对话', 'Stop using your conversations')}</h3>
      <p>${bilingualCopy('以后的对话不会用于训练；还没用到的记录会删除。你随时可以再打开。', 'Future conversations won’t be used. Records not yet used are deleted.')}</p>
      <div class="actions">${primary(tr('确认关闭', 'Confirm'), 'withdraw-consent')}${button(tr('再想想', 'Keep thinking'), 'focus-consent')}</div>
    </section><p><small>${tr('关闭是一步完成，不挽留、不设门槛。', 'Switching off takes one step.')}</small></p>
  </aside></div>
  ${guideRoom('开不开都可以，随时能改。', 'Either choice is fine. You can change it at any time.')}</main>`;
}

const headlines = {
  'feedback-status': ['反馈与退款 · 状态', 'Feedback and refund · statuses'],
  'report-status': ['举报与安全 · 状态', 'Report and safety · statuses'],
};
export function render(s) {
  const views = {
    media: mediaPreview,
    annotation: annotationPreview,
    'translation-preview': translationPreview,
    hub,
    precall,
    room,
    feedback,
    translation: (state) => `<main class="sheet translation">${chat(state)}${controls(state)}</main>`,
    'feedback-status': (state) =>
      statuses(state, feedbackStates, 'refund', bilingualCopy(...headlines['feedback-status'])),
    report: reportForm,
    'report-status': (state) => statuses(state, reportStates, 'report', bilingualCopy(...headlines['report-status'])),
    notice,
    consent: privacy,
    attach: attachView,
  };
  const paying = s.billing.stage === 'billing';
  const isPrecall = s.route === 'precall';
  const brief = ['precall', 'room', 'translation'].includes(s.route);
  const failed = s.billing.stage === 'failed' || s.billing.reason === 'timeout';
  const brand = `<a class="brand" href="platform.html?lang=${english ? 'en' : 'zh-Hans'}#/space"><span aria-hidden="true">道</span> DAORA</a>`;
  const language = languageButton();
  const headings = {
    precall: ['咨询前测试', 'Pre-call check'],
    translation: ['对话', 'Chat'],
    feedback: ['咨询反馈', 'Feedback'],
    report: ['举报这位用户', 'Report this user'],
    consent: ['隐私', 'Privacy'],
    notice: ['消息', 'Messages'],
    attach: ['附上档案', 'Attach a profile'],
  };
  const heading =
    headings[s.route] ??
    (s.shifu && s.route === 'hub' ? ['师傅工作台', 'Master desk'] : ['师傅连线中枢', 'Master Connect']);
  const header = `<header class="top ${brief ? 'top-brief' : ''} ${s.route === 'room' ? 'top-room' : ''}">${brand}
  ${s.route === 'translation' ? `<a class="translation-back" href="#room" aria-label="${tr('返回', 'Back')}">${icon(ChevronLeft)}</a>` : ''}
  ${s.route === 'feedback' ? `<a class="feedback-close" href="#hub" aria-label="${tr('关闭', 'Close')}">${icon(X)}</a>` : ''}
  ${isPrecall ? `<a class="mobile-back" href="#hub" aria-label="${tr('返回', 'Back')}">‹</a><div class="mobile-session">${tr('咨询前测试', 'Pre-call check')}<small>${sampleName(s.peer)} · 19:30</small></div>` : ''}
  ${s.route === 'room' ? `<a class="mobile-back" href="#hub" aria-label="${tr('返回', 'Back')}">‹</a><div class="mobile-session">${sampleName(s.peer)}<small>${s.shifu ? tr('客户 · 英中自动翻译', 'Client · EN/ZH auto translation') : tr(...toolNames[s.tool]) + ' · ' + tr('线路良好', 'Good line')}</small></div><span class="mobile-sync sync-chip" data-sync="${s.sync}">${syncCopy(s.sync)}</span>` : ''}
  <span class="top-title">${bilingual(...heading)}</span>
  ${brief ? `<span class="top-session">${sampleName(s.peer)}${s.route === 'room' ? '' : ' · ' + tr('八字', 'Four Pillars') + ' · 19:30'}</span>` : ''}
  ${s.route === 'room' ? (s.shifu ? chip(bilingual('客户', 'Client', ' · ')) + chip(bilingual('英文 ⇄ 中文', 'Auto translation', ' · ')) : chip(s.tool === 0 ? bilingual('八字', 'Four Pillars', ' · ') : bilingual(...toolNames[s.tool]))) : ''}
  <div class="actions">
  ${s.route === 'translation' ? download(s, true) : ''}
  ${brief && !isPrecall && paying ? `<span class="line-quality">${lineQuality()}</span>` : ''}
  ${
    brief
      ? `<span class="chip timer ${paying ? 'paying' : 'free'}" data-billing="${s.billing.stage}">
    ${failed ? bilingual('未计费', 'No charge', ' · ') : paying ? billingLabel() + ' ' + billingClock(s) + ' <small>/ 30:00</small>' : tr('免费', 'Free') + (isPrecall ? ` <span data-clock>${clock(s.left)}</span>` : '')}</span>`
      : chip(example())
  }
  ${link(s, s.route === 'translation' ? 'room' : 'hub', tr('返回', 'Back'))}${language}
  ${brief ? `<details class="top-menu"><summary aria-label="${tr('更多选项', 'More options')}">${icon(Ellipsis)}</summary><div>${link(s, 'hub', tr('师傅连线中枢', 'Master Connect'))}${link(s, 'precall', tr('咨询前测试', 'Pre-call check'))}</div></details>` : ''}</div></header>`;
  const visualLanguage = english ? 'en' : 'zh-Hans';
  const platformPath = `platform.html?lang=${visualLanguage}`;
  const navLinks = journeyNavLinks(journeyNav.slice(0, 5), '/masters', (_key, zh, en) => tr(zh, en), platformPath);
  const realmLabel = tr('境界图', 'Realm map');
  const journeyBack = `<div class="journey-wayfinding"><a href="${platformPath}#/space">← ${tr('回到我的空间', 'Back to My Space')}</a>
    ${s.route === 'hub' ? `<details class="hub-realm"><summary>${realmLabel}${realmDiagram}</summary>
      <nav aria-label="${realmLabel}">${navLinks}<a href="${platformPath}#/world">${tr('今日之地', 'Today’s place')}</a></nav>
    </details>` : ''}</div>`;
  const platformHeader = `<header class="top platform-top journey-platform-top">${brand}<span class="mobile-current">${tr('师傅连线', 'Master Connect')}</span><nav aria-label="${tr('主导航', 'Main navigation')}">${navLinks}</nav><details class="platform-menu"><summary aria-label="${tr('更多选项', 'More options')}">${icon(Sun)}</summary><nav aria-label="${tr('移动导航', 'Mobile navigation')}">${navLinks}${languageButton()}</nav></details>${english && s.route === 'consent' ? link(s, 'hub', 'Back') : ''}${language}</header>`;
  const masterNav = [
    ['today-sessions', '今日连线', 'Today'],
    ['today-sessions', '排期', 'Schedule'],
    ['client-brief-panel', '资料库', 'Library'],
    ['master-safety', '安全与守则', 'Safety and conduct'],
  ].map(([target, zh, en], i) => button(tr(zh, en), 'view-master-section', `data-target="${target}"${i === 0 ? ' class="nav-current" aria-current="page"' : ''}`)).join('');
  const masterHeader = `<header class="top master-top">${brand}<span class="top-title">${bilingual('师傅工作台', 'Master desk')}</span>
    <span class="mobile-current">${tr('师傅连线', 'Master Connect')}</span>
    <nav aria-label="${tr('工作台导航', 'Master desk navigation')}">${masterNav}<span class="master-user">${tr('周师傅', 'Master Zhou')}</span>${language}</nav>
    <details class="platform-menu"><summary aria-label="${tr('更多选项', 'More options')}">${icon(Sun)}</summary><nav aria-label="${tr('移动导航', 'Mobile navigation')}">${masterNav}${languageButton()}</nav></details></header>`;
  const noticeHeader = `<header class="top platform-top notice-top">${brand}<span class="mobile-current">${tr('消息', 'Messages')}</span>${link(s, 'hub', tr('返回', 'Back'))}${language}</header>`;
  const privacyHeader = `<header class="top privacy-app-bar"><a href="#hub" aria-label="${tr('返回', 'Back')}">‹</a><span>${bilingual('隐私', 'Privacy')}</span></header>`;
  return `${s.route === 'hub' && s.shifu ? masterHeader : s.route === 'notice' ? noticeHeader : ['hub', 'consent'].includes(s.route) ? platformHeader : header}${s.route === 'consent' ? privacyHeader : ''}
  ${s.route === 'hub' ? journeyBack : ''}${(views[s.route] ?? hub)(s)}
  ${['hub', 'precall', 'feedback', 'consent'].includes(s.route) ? '' : guideRoom('需要时，可以回到我的空间。', 'Return to My Space whenever you need.')}
  ${s.route === 'hub' ? '' : journeyBack}<div class="toast" role="status" ${s.toast ? '' : 'hidden'}>${html(s.toast)}</div>`;
}
