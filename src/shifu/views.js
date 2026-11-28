import { tr, html, english } from '../platform/format.js';
import { pillarsTable } from '../platform/chart.js';
import { linSample } from '../platform/data/lin-sample.js';
import { computeMingpan } from '../divination/bazi.js';
import { rules } from './rules.js';
import { samples } from './translation/index.js';
import guide from '../platform/assets/hulu-96.png';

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
const sampleName = (role) => example() + ' · ' + names(role);
export const clock = (seconds) => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
export const stamp = (at) => new Date(at).toLocaleTimeString('en-GB', { timeZone: 'Europe/London' });
export const fee = (pence = rules.pricing.prepaidPence) => '£' + (pence / 100).toFixed(pence % 100 ? 2 : 0);
const price = () =>
  tr(`示例 · ${rules.pricing.minutes} 分钟 · ${fee()}`, `Example · ${rules.pricing.minutes} min · ${fee()}`);
const chip = (value) => `<span class="chip">${value}</span>`;
const button = (label, action, options = '') =>
  `<button type="button" data-action="${action}" ${options}>${label}</button>`;
const primary = (label, action, options = '') => button(label, action, `class="gold" ${options}`);
const disabled = (label) => `<button type="button" disabled>${label} · ${tr('即将推出', 'Coming later')}</button>`;
const card = (title, body, kind = '') => `<section class="card ${kind}"><h2>${title}</h2>${body}</section>`;
const demo = (content) =>
  `<details class="demo"><summary>${tr('示例 · 演示控制', 'Example · Demo controls')}</summary><div class="actions">${content}</div></details>`;
const guideRoom = () =>
  `<div class="guide"><img src="${guide}" alt=""><span>${tr('慢慢来，按自己的节奏。', 'Take it at your own pace.')}</span></div>`;
const drop = () => tr('平台线路中断', 'Platform line drop');
const footerCopy = () =>
  tr(
    '命盘是认识自己的一个传统视角，不是定论',
    'The chart offers a traditional perspective for self-reflection. Your choices are yours.',
  );
const testRule = () =>
  tr(
    '双方都点「已就绪」后才开始计费；测试没通过不收费。',
    'Billing begins once both sides are ready. A failed test is free.',
  );
const evidenceCopy = () => tr('平台查看连接记录和聊天文字。', 'The platform checks the connection log and chat text.');
const legal = () => chip(tr('待法务审阅', 'Needs legal review'));

function toolbar(entries, prefix, selected) {
  return `<div class="toolbar">${entries.map(([zh, en], i) => button(tr(zh, en), prefix + i, `aria-pressed="${i === selected}"`)).join('')}</div>`;
}

function tools(s) {
  return `<div class="tools ${s.route === 'room' ? 'room-tools' : ''}">${toolbar(toolNames, 'tool-', s.tool)}<small>${tr('切换后客户屏幕同步显示', 'The client’s screen follows when you switch')}</small>${s.route === 'room' ? button(tr('私人笔记', 'Private notes'), 'private') : ''}</div>`;
}

function consentSwitch(s) {
  if (s.shifu) return '';
  return `<label class="switch"><span>${tr('用我的对话帮助改进 DAORA（可选）', 'Use my conversations to help improve DAORA (optional)')}</span><input type="checkbox" role="switch" data-field="consent" ${s.privacy.enabled ? 'checked' : ''}></label>`;
}

function desk() {
  return card(
    tr('师傅案头镜头', 'Desk camera'),
    `<p>${tr('即将推出', 'Coming later')}</p>${disabled(tr('添加镜头', 'Add camera'))}`,
    'desk',
  );
}

const guideLabels = [
  ['周师傅 · 今日可约', 'Master Zhou · Available today'],
  ['何师傅 · 另约时间', 'Master He · Arrange a time'],
];
function hub(s) {
  const next = `<section class="card agenda"><div class="split agenda-top"><div class="agenda-identity"><span class="seal" aria-hidden="true">${s.shifu ? tr('林', 'L') : tr('周', 'Z')}</span><div>
    <small class="eyebrow">${tr('即将开始 · Upcoming', 'Upcoming consultation')}</small><h2>${sampleName(s.shifu ? 'client' : 'shifu')}</h2><small>${tr('八字 · 自动翻译', 'BaZi · Automatic translation')}</small></div></div>
    <div class="agenda-time"><strong>${tr('今天 19:30 · 示例', 'Today 19:30 · Example')}</strong><p>${price()} · ${tr('固定费用，已预付', 'Fixed fee, prepaid')}</p></div></div>
    <div class="actions agenda-actions">${primary(tr('先做 30 秒免费测试', 'Start free 30-second test'), 'start')}${button(tr('进入咨询室', 'Enter consultation room'), 'precall')}<small>${tr('测试不计费', 'The check is free')}</small></div>
    <small>${tr('师傅提前结束时，未用时间按比例退款。', 'If the practitioner ends early, the unused time is refunded pro rata.')}</small></section>`;
  const question = tr('明年换工作的节奏', 'Finding the right pace for a job change next year');
  if (s.shifu)
    return `${tools(s)}<main class="sheet"><span class="eyebrow">DAORA / ${tr('师傅连线中枢', 'Master Connect')}</span><h1>${tr('今天有 2 场连线', 'Two consultations today')}</h1>
    <label class="switch"><span>${tr('可接咨询', 'Available')}</span><input type="checkbox" role="switch" data-field="available" ${s.available ? 'checked' : ''}></label>
    <div class="pair"><div>${next}${card(tr('稍后', 'Later today'), `<p>${example()} · 21:00</p>`)}${card(tr('安全与礼仪', 'Safety and conduct'), `<p>${evidenceCopy()}</p>`)}${desk()}</div>
    <div>${card(tr('客户简报', 'Client brief'), `<p>${sampleName('client')}</p><p>${question}</p>${sharedChart(s)}`)}</div></div>${guideRoom()}</main>`;
  return `<main class="sheet hub-sheet"><aside class="title-rail" aria-hidden="true">${tr('师傅连线', 'Master Connect')}<b>${tr('连', 'M')}</b></aside><span class="eyebrow">${tr('我的 › 师傅连线中枢', 'Me › Master Connect')}</span><h1>${tr('师傅连线中枢', 'Master Connect')}</h1>${english ? '' : '<p class="subtitle" lang="en">Master Connect</p>'}<p>${tr('想好了再约，不约也完全没关系', 'Book when you feel ready. It’s fine to take your time.')}</p>${next}
    <h2 class="hub-section">${tr('你带去的资料', 'What you’re bringing')}</h2><div class="three">${card(tr('带去的命盘', 'Chart you’re bringing'), `<p>${sampleName('client')}</p><small>庚午 壬午 辛亥 癸巳</small><br><small>${tr('仅在本次咨询共享', 'Shared for this session only')}</small>`)}
    ${card(tr('你的问题', 'Your question'), `<p>${question}</p>`)}
    ${card(tr('你的语言', 'Your language'), `<p>${tr('我说英文 · 师傅说中文', 'I speak English · The practitioner speaks Chinese')}</p>`)}</div>
    ${card(tr('隐私', 'Privacy'), consentSwitch(s) + link(s, 'consent', tr('隐私设置', 'Privacy settings')))}
    <section class="history"><h2>${tr('过去的咨询', 'Past consultations')}</h2>
    <div class="split"><span>${sampleName('shifu')}</span><small>${tr('示例 · 11 月 12 日 · 28 分钟', 'Example · 12 Nov · 28 min')}</small><div class="actions">${download(s)}${link(s, 'feedback-status', tr('反馈已处理', 'Feedback reviewed'))}</div></div>
    <div class="split"><span>${tr('示例 · 何师傅', 'Example · Master He')}</span><small>${tr('示例 · 10 月 30 日 · 30 分钟', 'Example · 30 Oct · 30 min')}</small><div class="actions">${download(s)}${link(s, 'feedback', tr('留下反馈', 'Leave feedback'))}</div></div></section>
    ${card(tr('找师傅', 'Find a practitioner'), `<details><summary>${tr('看看可约的师傅', 'See available practitioners')}</summary>${guideLabels.map(([zh, en]) => `<p>${example()} · ${tr(zh, en)}</p>`).join('')}</details>`)}
    ${card(tr('3D 数字人', '3D avatar'), disabled(tr('3D 数字人', '3D avatar')), 'desk')}<p><small>${footerCopy()}</small></p>${guideRoom()}</main>`;
}

function link(s, route, label, role = s.role) {
  if (role === s.role) return `<a href="#${route}">${label}</a>`;
  return `<a href="?role=${role}&amp;lang=${english ? 'en' : 'zh-Hans'}&amp;room=${encodeURIComponent(s.room)}#${route}">${label}</a>`;
}

function tile(role, mode, own, talking = false) {
  const title = sampleName(role);
  return `<section class="tile ${talking ? 'speaking' : ''} mode-${mode} ${own ? 'self' : 'peer'}"><div class="portrait" aria-hidden="true">${mode ? (role === 'shifu' ? tr('周', 'Z') : tr('林', 'L')) : '<i></i>'}</div>
  ${own ? '<video muted autoplay playsinline hidden></video>' : ''}<div class="tile-label">${own ? tr('你', 'You') : title} · ${tr(...mediaNames[mode])}</div></section>`;
}

function precall(s) {
  const { stage, ready, startedAt, reason } = s.billing;
  const failed = stage === 'failed' || reason === 'timeout';
  const paying = stage === 'billing';
  const title = failed
    ? tr('这次线路没连稳，不着急', 'The line didn’t settle. Take your time.')
    : paying
      ? tr('准备好了，咨询开始', 'You’re ready. The consultation begins.')
      : tr('先试 30 秒，确认彼此听得清', 'Start with a 30-second sample check');
  return `<main class="sheet"><span class="eyebrow">${tr('咨询前测试', 'Pre-call check')}</span><h1>${title}</h1><div class="card precall">
  <div class="test-video">${tile(s.role, s.mode, true)}<div class="media-options">${toolbar(mediaNames, 'media-', s.mode)}${disabled(tr('3D 数字人', '3D avatar'))}</div><p>${price()}</p>${button(tr('开启相机／麦克风', 'Enable camera or microphone'), 'enable')}</div>
  <div class="checks"><h2>${tr('连线检查', 'Connection checks')}</h2>${[
    ['网络', 'Network'],
    ['声音', 'Sound'],
    ['画面', 'Picture'],
    ['翻译', 'Translation'],
  ]
    .map(
      ([zh, en]) =>
        `<div class="check"><span>${tr(zh, en)}</span>${chip(failed ? tr('请重试', 'Try again') : s.left && !paying ? tr('检查中', 'Checking') : tr('就绪', 'Ready'))}</div>`,
    )
    .join('')}<p>${tr(samples[0].zh, samples[0].en)}</p><small>${translationNote()}</small></div>
  <div class="test-status"><div class="ring ${!paying && !failed ? 'countdown' : ''} ${paying ? 'billing' : ''}"><span data-clock>${failed ? '—' : clock(paying ? s.elapsed : s.left)}</span><small>${failed ? tr('未计费', 'No charge') : paying ? tr('计费中', 'Billing') : tr('免费测试 · 不计费', 'Free test · No charge')}</small></div>
  <div class="check">${tr('你', 'You')} ${chip(ready[s.role] ? tr('已就绪', 'Ready') : tr('待确认', 'Waiting'))}</div><div class="check">${names(s.peer)} ${chip(ready[s.peer] ? tr('已就绪', 'Ready') : tr('待确认', 'Waiting'))}</div>
  ${failed ? `<strong>${tr('未计费', 'No charge')}</strong>${primary(tr('再试一次', 'Try again'), 'start')}${button(tr('改用仅语音', 'Switch to audio'), 'voice-test')}${button(tr('换个时间', 'Pick another time'), 'reschedule')}` : paying ? primary(tr('进入咨询室', 'Enter consultation room'), 'room') : primary(tr('我已就绪', 'I’m ready'), 'ready', s.left || ready[s.role] ? 'disabled' : '')}
  </div>${paying ? `<div class="billing-line"><b>${tr('计', 'B')}</b> ${example()} · ${stamp(startedAt)} · ${tr('计费开始', 'Billing begins')}</div>` : ''}
  ${failed ? `<div><p>${reason === 'timeout' ? tr('等待结束，未计费。', 'The wait has ended. No charge.') : tr('另一方会等你 10 分钟 · 示例', 'The other side can wait 10 minutes · Example')}</p><p>${tr('检查网络，确认麦克风权限，或改用语音。', 'Check your connection and microphone permissions, or switch to audio.')}</p></div>` : ''}
  ${!paying && !s.shifu ? `<section class="precall-privacy card">${consentSwitch(s)}<small>${tr('默认关闭。你的选择不会影响预约。', 'Off by default. Your choice does not affect bookings.')}</small><p>${legal()} ${link(s, 'consent', tr('详细设置', 'Privacy settings'))}</p></section>` : ''}<p class="test-rule">${testRule()}</p></div>
  ${demo(button(tr('结束示例检查', 'Finish sample checks'), 'skip') + button(tr('模拟测试失败', 'Simulate failed test'), 'fail') + button(tr('模拟双方就绪', 'Simulate both ready'), 'both'))}${guideRoom()}</main>`;
}

export function marks(s) {
  return [...s.annotations.values()]
    .map(({ id, role, kind, points, label }) => {
      if (!points?.length) return '';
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
      return `<g data-mark="${html(id)}" style="--ink:${ink}">${shape}<text x="${Math.min(x + 14, 420)}" y="${Math.max(y - 8, 14)}">${names(role)}</text></g>`;
    })
    .join('');
}

function cycles() {
  const values = result.chart.luck.cycles;
  if (!Array.isArray(values) || !values.length) return '';
  return `<div class="cycles"><small>${tr('大运', 'Major cycles')}</small><ol>${values
    .slice(2, 8)
    .map(
      (item) =>
        `<li class="${item.startYear === 2023 ? 'current' : ''}"><b>${html(item.ganZhi)}</b><span>${example()} · ${html(item.startYear)}</span></li>`,
    )
    .join('')}</ol></div>`;
}

function sharedChart(s) {
  return `<section class="chart"><header class="split"><strong>${tr('共享命盘', 'Shared chart')} · ${tr(...toolNames[s.tool])}</strong><small data-sync>${syncCopy(s.sync)}</small></header><div class="board"><p class="chart-person">${sampleName('client')}</p>
  ${s.tool === 0 ? pillarsTable(result.chart, { compact: true }) + cycles() : `<div class="tool-preview"><h3>${tr(...toolNames[s.tool])}</h3><p>${tr('共享视图 · 示例', 'Shared view · Example')}</p><p>庚午 · 壬午 · 辛亥 · 癸巳</p></div>`}
  <svg class="ink" viewBox="0 0 500 400" preserveAspectRatio="none" aria-hidden="true">${marks(s)}</svg></div>
  ${toolbar(annotationTools, 'ink-', s.ink)}${s.ink === 3 ? `<label>${tr('批注文字', 'Annotation text')} <input name="ink-label" maxlength="32" value="${html(s.inkLabel)}"></label>` : ''}
  <small>${footerCopy()}</small></section>`;
}

export function chartForDownload(state) {
  return sharedChart({ ...state, ink: 0 });
}

export function syncCopy(sync) {
  return {
    synced: tr('已同步', 'Synced'),
    syncing: tr('同步中', 'Syncing'),
    disconnected: tr('暂时断开', 'Disconnected'),
  }[sync];
}

const translationNote = () => tr('机器翻译，可能有出入', 'Machine translations may vary');
const download = (s) =>
  `<details class="download" ${s.downloadOpen ? 'open' : ''}><summary>${tr('下载记录', 'Download record')}</summary><p>${tr('这是你自己的记录', 'This is your own record')}</p><div class="actions">${button('TXT', 'txt')}${button('PDF', 'pdf')}</div></details>`;
export function bubbles(s) {
  return s.messages
    .map(
      ({ role, at, zh, en }) =>
        `<div class="bubble ${role === s.role ? 'own' : ''}"><small>${names(role)} · ${example()} · ${stamp(at)}</small><p>${html(english ? en : zh)}</p>${s.both ? `<p lang="${english ? 'zh-Hans' : 'en'}">${html(english ? zh : en)}</p>` : ''}<small>${tr('已翻译', 'Translated')}</small></div>`,
    )
    .join('');
}

function chat(s) {
  const peek =
    s.route === 'room' ? `<a class="chat-peek" href="#translation">${tr('查看完整对话', 'Open full chat')}</a>` : '';
  return `<section class="chat card"><div class="split"><h2>${tr('对话', 'Chat')}</h2>${download(s)}</div>
  ${toolbar(
    [
      ['只看我的语言', 'My language only'],
      ['双语对照', 'Both languages'],
    ],
    'lang-',
    Number(s.both),
  )}
  <div class="bubbles" tabindex="0" role="region" aria-label="${tr('聊天记录', 'Chat history')}" aria-live="polite">${bubbles(s)}</div><form id="chat-form"><input name="message" maxlength="250" required aria-label="${tr('输入消息', 'Type a message')}" placeholder="${tr('输入消息', 'Type a message')}"><button>${tr('发送', 'Send')}</button></form>
  <small>${translationNote()}</small>${peek}<button type="button" data-action="sample-chat">${tr('发送示例句', 'Send sample line')}</button></section>`;
}

function controls(s) {
  return `<div class="controls"><div class="actions">${button(s.muted ? tr('取消静音', 'Unmute') : tr('静音', 'Mute'), 'mute')}${button(tr('启用设备', 'Enable device'), 'enable')}</div>
  <div class="media-options">${toolbar(mediaNames, 'media-', s.mode)}${disabled(tr('3D 数字人', '3D avatar'))}</div>
  <div class="actions">${s.shifu ? button(tr('安全 · 举报', 'Safety · Report'), 'report') : ''}${button(tr('结束', 'End'), 'end', 'class="end"')}</div></div>`;
}

function room(s) {
  return `${s.shifu ? tools(s) : ''}<main class="live" aria-label="${tr('咨询室', 'Consultation room')}">${s.private ? `<label class="card">${tr('私人笔记', 'Private notes')}<textarea name="private" maxlength="500">${html(s.notes)}</textarea></label>` : ''}
  <div class="room-grid"><div class="video-column">${tile(s.peer, s.peerMode, false, true)}${tile(s.role, s.mode, true)}${desk()}<div class="desk-pill">${disabled(tr('师傅案头镜头', 'Desk camera'))}</div></div>
  ${sharedChart(s)}${chat(s)}</div>${controls(s)}
  ${demo(
    button(drop(), 'drop') +
      button(tr('模拟双方就绪', 'Simulate both ready'), 'both') +
      link(s, 'translation', tr('查看完整对话', 'Open full chat')) +
      link(s, 'annotation', tr('标注示例', 'Annotation preview')) +
      link(s, 'media', tr('画面示例', 'Media preview')) +
      link(s, 'translation-preview', tr('翻译示例', 'Translation preview')),
  )}</main>`;
}

function mediaPreview(s) {
  return `<main class="sheet wide"><h1>${tr('画面切换', 'Media switcher')}</h1><div class="four">
    ${mediaNames.map(([zh, en], mode) => card(tr(zh, en), tile(s.peer, mode, false))).join('')}
    ${card(tr('3D 数字人', '3D avatar'), disabled(tr('3D 数字人', '3D avatar')), 'desk')}</div>
    ${controls(s)}<div class="pair">${desk()}${card(tr('画面与隐私', 'Media and privacy'), `<p>${tr('你可以在视频、语音和头像之间切换。音频从不保存。', 'Switch between video, audio and photo. Audio is never stored.')}</p>`)} </div></main>`;
}

function annotationPreview(s) {
  return `<main class="sheet wide"><h1>${tr('共享工具 · 同步标注', 'Shared tools · Live annotations')}</h1>
    <div class="pair">${sharedChart(s)}<aside>${card(
      tr('同步状态', 'Sync status'),
      ['synced', 'syncing', 'disconnected'].map((status) => `<p>${chip(syncCopy(status))}</p>`).join(''),
    )}
    ${card(tr('双方的笔迹', 'Ink colours'), `<p class="gold-ink">${sampleName('shifu')}</p><p class="jade-ink">${sampleName('client')}</p>`)}
    ${s.shifu ? tools(s) : ''}</aside></div></main>`;
}

function translationPreview(s) {
  const panels = [
    ['client', false, tr('客户 · 只看我的语言', 'Client · My language only')],
    ['client', true, tr('客户 · 双语对照', 'Client · Both languages')],
    ['shifu', false, tr('师傅 · 只看我的语言', 'Practitioner · My language only')],
    ['shifu', true, tr('对话记录', 'Chat record')],
  ];
  return `<main class="sheet wide"><h1>${tr('翻译切换', 'Translation toggle')}</h1><div class="four">
    ${panels.map(([role, both, label], i) => card(label, `${i === 3 ? download(s) : ''}<div class="bubbles" tabindex="0" role="region" aria-label="${label}">${bubbles({ ...s, role, both })}</div><p><small>${translationNote()}</small></p>`)).join('')}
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
  return `<main class="sheet wide"><h1>${title}</h1><div class="four">${entries.map(([key, zh, en, copy, englishCopy]) => card(tr(zh, en), `${s[type] === key ? chip(tr('当前状态', 'Current status')) : ''}<p>${tr(copy, englishCopy)}</p><p>${evidenceCopy()}</p>${type === 'refund' ? button(tr('回复', 'Reply'), 'reply') : ''}`)).join('')}</div>
  ${
    type === 'report'
      ? `<h2>${tr('对方看到的通知', 'Notices shown to the other person')}</h2><div class="three">${entries
          .slice(1)
          .map(([key]) => noticeCard(key))
          .join('')}</div>`
      : card(
          tr('我的咨询', 'My consultations'),
          `<p>${sampleName('shifu')} · ${price()}</p><p>${s.refund ? tr(...feedbackStates.find(([key]) => key === s.refund).slice(1, 3)) : tr('等待提交', 'Awaiting submission')}</p>`,
        )
  }
  ${type === 'refund' ? `<p>${tr(`平台线路中断会自动退款。其他反馈在 ${rules.refunds.replyWorkingDays} 个工作日内回复 · 示例。`, `Platform line drops are refunded automatically. Other feedback gets a reply within ${rules.refunds.replyWorkingDays} working days · Example.`)}</p>` : ''}
  ${s.reply ? replyForm() : ''}${demo(events.map(([event, zh, en]) => button(tr(zh, en), type + ':' + event)).join(''))}</main>`;
}

const choices = (entries, type = 'checkbox') =>
  entries
    .map(
      ([zh, en], i) =>
        `<label class="choice"><input type="${type}" name="reason" value="${i}" ${type === 'radio' ? 'required' : ''}>${tr(zh, en)}</label>`,
    )
    .join('');
function feedback(s) {
  const reasons = [
    ['线路不佳', 'Connection issues'],
    ['所问非所答', 'My question went unanswered'],
    ['未能沟通·解决', 'We couldn’t work it through'],
    ['翻译不佳', 'Translation issues'],
  ];
  return `<main class="sheet"><h1>${tr('谢谢你，今天聊得怎么样？', 'Thank you. How did it go today?')}</h1><div class="pair"><form class="card" id="feedback-form">
  <fieldset><legend>${tr('这次体验', 'Your experience')}</legend><div class="rating">${[1, 2, 3, 4, 5].map((value) => `<label><input type="radio" name="rating" value="${value}" aria-label="${value} / 5"></label>`).join('')}</div></fieldset>
  <fieldset><legend>${tr('有什么想让我们知道？（可多选）', 'What would you like us to know? (Choose any)')}</legend><div class="choice-grid">${choices(reasons)}</div></fieldset>
  <label>${tr('补充一句（可选）', 'Add a note (optional)')}<textarea name="note" maxlength="500"></textarea></label>
  <label class="choice"><input type="checkbox" name="refund">${tr('请平台看看能否退还本次费用', 'Ask the platform to review this fee for a refund')}</label><small>${tr('反馈不会影响你以后预约任何师傅', 'Feedback will never affect future bookings.')}</small>
  <p><button class="gold">${tr('提交反馈', 'Submit feedback')}</button></p></form><aside>${card(tr('本次咨询', 'This consultation'), `<p>${sampleName('shifu')}</p><p>${price()}</p>`)}${card(tr('你的对话记录', 'Your chat record'), download(s))}</aside></div>${guideRoom()}</main>`;
}

function reportForm(s) {
  const reasons = [
    ['辱骂', 'Abusive language'],
    ['人身攻击', 'Personal attack'],
    ['不尊重', 'Disrespect'],
  ];
  return `<div class="report-scene"><div class="room-back" inert aria-hidden="true">${room(s)}</div><main class="card report-sheet"><h1>${tr('举报这次对话', 'Report this conversation')}</h1><p>${evidenceCopy()}</p><form id="report-form">
  <fieldset><legend>${tr('发生了什么？', 'What happened?')}</legend>${choices(reasons, 'radio')}</fieldset>
  <section class="card"><h2>${tr('已自动附上的证据', 'Evidence attached automatically')}</h2><p>${tr('3 条消息与前后 2 分钟 · 示例', '3 messages and up to 2 minutes on each side · Example')}</p>${s.evidence.map((line) => `<p>${example()} · ${stamp(line.at)} · ${html(english ? line.en : line.zh)}</p>`).join('')}</section>
  <label>${tr('补充一句（可选）', 'Add a note (optional)')}<textarea name="note" maxlength="500"></textarea></label>
  <label class="switch"><span>${tr('同时结束本次咨询', 'End this consultation too')}</span><input type="checkbox" role="switch" name="end" checked></label><p>${tr('已使用的时间仍会结算 · 示例', 'Time already used will still be paid · Example')}</p><button class="gold">${tr('提交举报', 'Submit report')}</button> ${link(s, 'room', tr('取消', 'Cancel'))}</form></main></div>`;
}

const replyForm = () =>
  `<form id="reply-form" class="card"><label>${tr('写下你的情况', 'Tell us your side')}<textarea required maxlength="500"></textarea></label><button class="gold">${tr('提交', 'Submit')}</button></form>`;
function noticeCard(key) {
  const [, zh, en, copy, enCopy] = reportStates.find(([state]) => state === key) ?? reportStates[1];
  return card(
    tr(zh, en),
    `<p>${tr('示例 · 陈先生', 'Example · Mr Chen')}</p><p>${tr('在一次咨询中，有人表示对话让他们感到不适。', 'During a consultation, someone told us the conversation made them uncomfortable.')}</p><p>${tr(copy, enCopy)}</p>${button(tr('说明情况', 'Tell us your side'), 'reply')} ${button(tr('申诉', 'Appeal'), 'reply')}`,
  );
}
function notice(s) {
  return `<main class="sheet"><h1>${tr('关于你最近一次咨询的提醒', 'A note about your recent consultation')}</h1>${noticeCard(s.report === 'received' ? 'reminder' : s.report)}${s.reply ? replyForm() : ''}${demo(button(tr('查看下一步示例', 'Show next sample notice'), 'report:advance'))}</main>`;
}

function privacy(s) {
  return `<main class="sheet"><span class="eyebrow">${tr('设置 / 隐私', 'Settings / Privacy')}</span><h1>${tr('隐私', 'Privacy')}</h1><div class="pair"><div>${card(
    tr('对话与同意', 'Conversations and consent'),
    `${consentSwitch(s)}${legal()}
  <h3>${tr('这是什么', 'What this means')}</h3><p>${tr('打开后，你允许 DAORA 用对话文字帮助改进服务。', 'Switching on lets DAORA use conversation text to help improve the service.')}</p>
  <h3>${tr('怎么保护你', 'How your privacy is protected')}</h3><p>${tr('音频从不保存。师傅看不到你的选择。', 'Audio is never stored. Your practitioner can’t see your choice.')}</p>
  <h3>${tr('不打开也没关系', 'It’s fine to leave this off')}</h3><p>${tr('你的选择不会影响咨询或预约。', 'Your choice does not affect consultations or bookings.')}</p>
  <h3>${tr('随时可以收回', 'Withdraw at any time')}</h3><p>${tr('关掉开关即可。还没用于训练的记录会删除；已使用的记录待法务审阅。', 'Turn the switch off to withdraw. Unused training records are deleted. Records already used are pending legal review.')}</p>
  ${s.privacy.pending ? legal() : ''}`,
  )}
  ${card(tr('记录保存多久', 'Record retention'), `<p>${tr(`聊天文字 ${rules.retention.chatDays} 天 · 示例。音频从不保存。`, `Chat text for ${rules.retention.chatDays} days · Example. Audio is never stored.`)}</p>`)}</div>
  <aside>${card(tr('下载或删除我的数据', 'Download or delete my data'), `<p>${tr('你的示例记录保存在此设备的当前标签页。', 'Your sample record is held in this tab on this device.')}</p>${download(s)}${button(tr('删除本地记录', 'Delete local records'), 'delete-data')}`)}</aside></div>${guideRoom()}</main>`;
}

const headlines = {
  'feedback-status': ['处理与进度', 'Feedback progress'],
  'report-status': ['安全与进度', 'Safety and progress'],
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
    'feedback-status': (state) => statuses(state, feedbackStates, 'refund', tr(...headlines['feedback-status'])),
    report: reportForm,
    'report-status': (state) => statuses(state, reportStates, 'report', tr(...headlines['report-status'])),
    notice,
    consent: privacy,
  };
  const paying = s.billing.stage === 'billing';
  const brief = ['precall', 'room', 'translation'].includes(s.route);
  return `<header class="top ${brief ? 'top-brief' : ''}"><a href="platform.html?lang=${english ? 'en' : 'zh-Hans'}#/space">◈ DAORA</a><span class="top-title">${brief ? sampleName(s.peer) : tr('师傅连线中枢', 'Master Connect')}</span>
  <div class="actions">${brief ? `<small data-sync>${syncCopy(s.sync)}</small><span class="chip ${paying ? 'paying' : 'free'}" data-billing="${s.billing.stage}">${example()} · ${paying ? tr('计费中', 'Billing') + ' · <span data-clock>' + clock(s.elapsed) + '</span> / 30:00' : tr('免费', 'Free')}</span>` : chip(example())}
  ${link(s, 'hub', tr('返回', 'Back'))}${button(tr('EN', 'Chinese'), 'language', `lang="${english ? 'zh-Hans' : 'en'}"`)}</div></header>
  ${(views[s.route] ?? hub)(s)}<div class="toast" role="status" ${s.toast ? '' : 'hidden'}>${html(s.toast)}</div>`;
}
