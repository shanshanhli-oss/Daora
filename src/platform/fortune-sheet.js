import { BRANCH_ELEMENT, BRANCHES } from '../divination/core.js';
import { tr } from './format.js';

const readings = {
  good: {
    title: ['今日气顺', 'Today’s rhythm · Open'],
    intro: ['葫芦说，给想开始的事留一点时间。', 'Hulu suggests making time for something you want to begin.'],
    suitable: [['起个头', 'Make a start'], ['约一次简短交流', 'Arrange a short conversation']],
    gently: [['一次揽下太多', 'Take on too much at once'], ['没问清楚就答应', 'Agree before asking for details']],
    notice: ['有了进展，也给自己留一点余量。答应新的安排前，先看看手上的事。', 'Leave yourself some room even when things are moving. Check what’s already on your plate before saying yes.'],
    steps: [['给搁着的事留十分钟，写一个开头。', 'Give a postponed task ten minutes and write a first line.'], ['发一条简短消息，把想商量的事说清楚。', 'Send a short message that says what you’d like to discuss.'], ['收工前记下明天要接着做的一步。', 'Before stopping, write down one step to pick up tomorrow.']],
  },
  normal: {
    title: ['今日平顺', 'Today’s rhythm · Steady'],
    intro: ['葫芦说，留意手边的小事，按自己的步调来。', 'Hulu suggests noticing what’s close at hand and moving at your own pace.'],
    suitable: [['收拾手边的小事', 'Finish a small task'], ['照常安排休息', 'Keep your usual breaks']],
    gently: [['来回切换任务', 'Jump between tasks'], ['把零碎时间排满', 'Fill every spare minute']],
    steps: [['挑一件十分钟内能做完的小事，先把它收尾。', 'Pick one thing you can finish in ten minutes and close it out.'], ['倒杯水，离开屏幕歇一会儿。', 'Pour a glass of water and take a short break from your screen.'], ['睡前把明早要用的一样东西放在手边。', 'Before bed, set out one thing you’ll need in the morning.']],
  },
  low: {
    title: ['今日宜静', 'Today’s rhythm · Quiet'],
    intro: ['葫芦提醒你，今天可以留一点空白。', 'Hulu reminds you to leave a little room to slow down.'],
    suitable: [['留出安静的时间', 'Make time for quiet'], ['放慢手边的事', 'Slow down on the task at hand']],
    gently: [['赶着作决定', 'Rush a decision'], ['硬撑着做完全部计划', 'Push through the whole list']],
    notice: ['如果安排显得太满，先把必须做的和可以等的分开。需要时，可以和信任的人聊一聊。', 'If the day feels crowded, separate what needs doing today from what can wait. Talk it through with someone you trust if it helps.'],
    steps: [['跟随今日仪式，做三分钟静心呼吸。', 'Follow today’s ritual for three minutes of quiet breathing.'], ['把一件可以等的小事移到明天。', 'Move one small task that can wait to tomorrow.'], ['想清楚最挂心的一件事，写下来或找人聊聊。', 'Name what’s on your mind. Write it down or talk it through.']],
  },
};

/** Short local summary of today's rhythm for the 葫芦 chat. */
export function fortuneSummary(day) {
  const reading = readings[day] ?? readings.normal;
  return { title: tr(...reading.title), intro: tr(...reading.intro), step: tr(...reading.steps[0]) };
}

const steadyNotices = {
  same: ['遇到熟悉的事，开始前看看有没有漏掉的小细节。', 'Before starting something familiar, check for a small detail you might have missed.'],
  selfGenerates: ['帮忙之前，先留出时间把自己的事收个尾。', 'Before offering help, leave time to finish what you started.'],
  selfControls: ['想理顺好几件事时，先挑一件，给它定个清楚的收尾。', 'If several things need sorting, choose one and give it a clear stopping point.'],
};

const phaseDetails = {
  木: [['东', 'East'], ['青绿', 'Green']],
  火: [['南', 'South'], ['赤红', 'Red']],
  土: [['中央', 'Centre'], ['土黄', 'Ochre']],
  金: [['西', 'West'], ['白', 'White']],
  水: [['北', 'North'], ['玄黑', 'Black']],
};
const englishBranches = ['Zi (Rat)', 'Chou (Ox)', 'Yin (Tiger)', 'Mao (Rabbit)', 'Chen (Dragon)', 'Si (Snake)',
  'Wu (Horse)', 'Wei (Goat)', 'Shen (Monkey)', 'You (Rooster)', 'Xu (Dog)', 'Hai (Pig)'];

function dayCorrespondences(phase) {
  const details = phaseDetails[phase];
  if (!details) return '';
  const hours = BRANCHES.flatMap((branch, index) =>
    BRANCH_ELEMENT[branch] === phase ? [tr(branch + '时', englishBranches[index])] : []);
  return `<section class="fortune-section"><h3>${tr('今日日干的传统五行对应', 'Traditional correspondences for today’s stem')}</h3>
    <dl class="fortune-correspondences">
      <div><dt>${tr('方位', 'Direction')}</dt><dd>${tr(...details[0])}</dd></div>
      <div><dt>${tr('颜色', 'Colour')}</dt><dd>${tr(...details[1])}</dd></div>
      <div><dt>${tr('时辰', 'Double hours')}</dt><dd>${hours.join(tr('、', ', '))}</dd></div>
    </dl></section>`;
}

export function fortuneSheet(day, rhythm, isExample, today = null) {
  const reading = readings[day];
  const notice = reading.notice ?? steadyNotices[rhythm.affinity] ??
    ['在两件事之间留个小停顿，看看接下来哪一件最值得先做。', 'Pause between tasks and choose what deserves your attention next.'];
  const list = (items) => items.map((item) => `<li>${tr(...item)}</li>`).join('');
  const source = `${tr('示例 · 模板解读', 'Example · template reading')}${isExample ? ' · ' + tr('示例数据', 'Example data') : ''}`;
  const template = `<p>${tr(...reading.intro)}</p>
    <div class="fortune-pair">
      <section class="fortune-section"><h3>${tr('宜', 'Favour')}</h3><ul>${list(reading.suitable)}</ul></section>
      <section class="fortune-section"><h3>${tr('不宜', 'Go gently on')}</h3><ul>${list(reading.gently)}</ul></section>
    </div>
    <section class="fortune-section"><h3>${tr('留意事项', 'Things to notice')}</h3><p>${tr(...notice)}</p></section>
    <section class="fortune-section"><h3>${tr('三条具体建议', 'Three practical suggestions')}</h3><ol>${list(reading.steps)}</ol></section>
    ${dayCorrespondences(rhythm.today)}`;
  // One 今日运势: the 台面 band first; before the draw the template folds to one line, after it the template follows the result.
  const body = today
    ? `${today.top}
    <details class="fortune-template" data-template${today.drawn ? ' open' : ''}><summary><span>${tr('今日宜与不宜', 'Today’s favour and go-gently')} · ${tr(...reading.title)}</span><small class="fortune-source">${source}</small></summary>${template}</details>
    ${today.after}`
    : `<p class="fortune-source">${source}</p>${template}`;
  return `<section class="space-note day-note" data-sheet="rhythm" data-day="${day}" aria-labelledby="fortune-title" hidden>
    ${today ? '<div class="p14-title-row">' : ''}<h2 id="fortune-title">${day === 'low' ? '<span class="fortune-reminder" aria-hidden="true">！</span>' : ''}${today ? tr('今日运势', 'Today’s fortune') : tr(...reading.title)}</h2>${today ? `${today.titleExtra ?? ''}</div>` : ''}
    ${body}
    <footer class="day-footer">
      <a class="button primary" href="#/${day === 'good' ? 'ask' : 'ritual'}">${day === 'good' ? tr('问一件事', 'Ask one question') : tr('今日仪式', 'Today’s ritual')} →</a>
      ${today && day === 'good' ? `<a class="quiet" href="#/ritual">${tr('今日仪式', 'Today’s ritual')}</a>` : ''}
      ${day === 'low' ? `<a href="#/masters?shushu=%E5%91%A8%E6%98%93&topic=&from=space&ref=rhythm">${tr('找师傅聊聊', 'Talk with a practitioner')}</a>` : ''}
      <button class="quiet" data-action="close-rhythm">${tr('知道了', 'Done')}</button>
    </footer>
  </section>`;
}
