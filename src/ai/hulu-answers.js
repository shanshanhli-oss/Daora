/**
 * 葫芦 answers — canned, context-aware replies built only from what is already on this device:
 * the current page, the sample (or saved) 命盘 and today's rhythm. No network, no keys.
 * Pure module so it can be unit-tested.
 */
import { GENERATES, STEM_ELEMENT } from '../divination/core.js';
import { elementCounts, isWeak } from './detail.js';

const ELEMENT_EN = { 木: 'Wood', 火: 'Fire', 土: 'Earth', 金: 'Metal', 水: 'Water' };
const ORDER = ['木', '火', '土', '金', '水'];

const PAGES = [
  ['/transition', ['这里是「什么都可以说」的树洞。把心里的话放下来，葫芦会先收着，不会上传。', 'This is the “say anything” hollow. Set down what is on your mind; Hulu keeps it on this device only.']],
  ['/welcome', ['这里留下生日。日期、时辰和出生地用来排四柱八字；不知道时辰也可以先跳过。', 'Leave your birth details here. Date, hour and place are used to set the Four Pillars; you can skip the hour if unsure.']],
  ['/birth', ['这页说的是「你的生命为什么这样形成」：左边是你的签名文字，右边是八字星盘。轻触星盘就进入我的空间。', 'This page shows why your life takes its shape: your signature text on one side and the Four Pillars star chart on the other. Tap the chart to enter My Space.']],
  ['/world', ['这里是今日之境，一幅山水入口。推门就进入我的空间。', 'This is today’s realm, a landscape doorway. Open the door to enter My Space.']],
  ['/space', ['这里是我的空间。四行竖字分别通往今日运势、八字、一事一问和抽签；我会在右下角陪着你。', 'This is My Space. The vertical signs lead to today’s rhythm, your chart, One Question and the lots; I stay in the bottom corner.']],
  ['/chart', ['这里是你的八字命盘。上面是年、月、日、时四柱，「解读」里可以看分层的详细解读。', 'This is your Four Pillars chart: year, month, day and hour. The reading tab has a layered detailed reading.']],
  ['/ask/reading', ['这里是一事一问的解卦。先看本卦和变爻，再看分成事业、感情、健康、财运、人际的详细解读。', 'This is the One Question reading: the original hexagram and moving lines first, then a detailed reading by career, love, wellbeing, finances and people.']],
  ['/ask', ['这里是一事一问：先写下一个问题，再掷三枚铜钱六次，由下往上成一卦。', 'This is One Question: write one question, then toss three coins six times to build a hexagram from the bottom up.']],
  ['/divination', ['这里是竹林问卜，可以抽一支签，或用梅花易数起卦。', 'This is the bamboo grove: draw a lot, or cast with the Plum Blossom method.']],
  ['/masters', ['这里可以找真人师傅细聊。页面上的师傅都是示例资料。', 'Here you can find a practitioner to talk with. The profiles shown are examples.']],
  ['/ritual', ['这里是今日仪式，几分钟的静心与呼吸。', 'This is today’s ritual: a few minutes of quiet breathing.']],
  ['/me', ['这里是「我的」，保存的解读和设置都在本机。', 'This is your own page; saved readings and settings stay on this device.']],
  ['/', ['这里是 DAORA 的入口。慢慢来，跟着光往里走就好。', 'This is the entrance to DAORA. Take your time and follow the light inward.']],
];

const RELATION = {
  same: ['与你的日主同气', 'shares your day master’s phase'],
  generatesSelf: ['来生扶你的日主', 'supports your day master'],
  selfGenerates: ['由你的日主去生', 'is fed by your day master'],
  selfControls: ['受你的日主制约', 'is shaped by your day master'],
  controlsSelf: ['对你的日主有些约束', 'asks a little restraint of your day master'],
};

export const HULU_SUGGESTIONS = [
  ['我的五行是什么', 'What are my five phases?'],
  ['今天运气怎么样', 'How is today for me?'],
  ['这里是什么意思', 'What is this page?'],
];

const intents = [
  ['wuxing', /五行|元素|属什么|缺什么|five (phases|elements)|element/i],
  ['today', /今天|今日|运气|运势|today|luck|fortune|rhythm/i],
  ['bazi', /八字|命盘|日主|四柱|生辰|chart|pillar|day master|bazi/i],
  ['lot', /签|\blots?\b/i],
  ['hexagram', /卦|爻|hexagram|\bcast\b|coin/i],
  ['here', /这里|这页|这个页面|这是|什么意思|怎么用|干什么|what('s| is) (this|here)|this page|what does .* mean|how do i use/i],
  ['identity', /你是谁|葫芦|你叫|who are you|hulu|your name/i],
  ['thanks', /谢谢|多谢|thank/i],
];

export function huluIntent(question) {
  const text = String(question ?? '').trim();
  if (!text) return 'empty';
  return intents.find(([, pattern]) => pattern.test(text))?.[0] ?? 'other';
}

function pageFor(route = '/') {
  return PAGES.find(([prefix]) => (prefix === '/' ? route === '/' : route === prefix || route.startsWith(prefix + '/') || route.startsWith(prefix + '?')))
    ?? PAGES.find(([prefix]) => route.startsWith(prefix) && prefix !== '/');
}

/**
 * @param {string} question
 * @param {{route?:string, title?:string, person?:string, isExample?:boolean, chart?:object, gender?:string,
 *   today?:{day?:string, element?:string, affinity?:string, title?:string, intro?:string, step?:string},
 *   lot?:{no:number, title:string, grade:string}|null, cast?:{name:string}|null}} context
 * @param {'zh-Hans'|'en'} lang
 * @returns {{intent:string, text:string, suggestions:string[]}}
 */
export function huluAnswer(question, context = {}, lang = 'zh-Hans') {
  const en = lang === 'en';
  const say = ([zh, english]) => (en ? english : zh);
  const intent = huluIntent(question);
  const person = context.person || say(['示例·林小姐', 'Example · Ms Lin']);
  const exampleNote = context.isExample
    ? say(['（这是示例命盘；留下你的生日后，我会按你的命盘来答。）', '(This is the example chart; once you leave your birthday I will answer from your own.)'])
    : '';
  const chart = context.chart;
  const master = chart ? STEM_ELEMENT[chart.pillars.day[0]] : null;
  const suggestions = HULU_SUGGESTIONS.map(say);
  const answer = (text) => ({ intent, text: text.replace(/\s+/g, en ? ' ' : '').trim(), suggestions });
  const name = (element) => (en ? ELEMENT_EN[element] : element);

  if (intent === 'empty') return answer(say(['想问什么都可以，比如「我的五行是什么」。', 'Ask me anything, for example “What are my five phases?”']));

  if (intent === 'wuxing') {
    if (!chart) return answer(say(['还没有命盘。先留下生日，我就能告诉你五行的分布。', 'There is no chart yet. Leave your birthday and I can show how your five phases are spread.']));
    const { counts } = elementCounts(chart.pillars);
    const list = ORDER.map((element) => `${name(element)}${en ? ' ' : ''}${counts[element]}`).join(en ? ', ' : '、');
    const missing = ORDER.filter((element) => counts[element] === 0);
    const weak = isWeak(chart, master);
    const source = Object.keys(GENERATES).find((phase) => GENERATES[phase] === master);
    const favour = weak ? source : GENERATES[master];
    return answer(en
      ? `In ${person}’s eight characters: ${list}. The day master ${chart.pillars.day[0]} is ${ELEMENT_EN[master]}, ${weak ? 'on the lighter side' : 'on the sturdy side'}, so ${ELEMENT_EN[favour]} qi is the gentle support. ${missing.length ? `${missing.map(name).join(' and ')} does not appear in the stems and branches; that is a tendency to notice, not a lack. ` : ''}This is a traditional cultural lens. ${exampleNote}`
      : `${person}的八字里，${list}。日主${chart.pillars.day[0]}属${master}，${weak ? '身偏弱' : '身偏旺'}，以${favour}之气为助。${missing.length ? `天干地支里不见${missing.join('、')}，这只是一种倾向，可以多留意，不代表缺失。` : ''}这是传统文化的视角，供你参考。${exampleNote}`);
  }

  if (intent === 'today') {
    const today = context.today;
    if (!today?.element || !master) return answer(say(['今天就按自己的步调来。打开我的空间，我会把今日运势摊开给你看。', 'Take today at your own pace. Open My Space and I will lay out today’s rhythm.']));
    const relationText = say(RELATION[today.affinity] ?? RELATION.same);
    return answer(en
      ? `Today’s day stem carries ${ELEMENT_EN[today.element]} qi, which ${relationText} (${ELEMENT_EN[master]}). ${today.title ? today.title + '. ' : ''}${today.intro ?? ''} ${today.step ? 'One thing to try: ' + today.step : ''} ${exampleNote}`
      : `今日日干属${today.element}，${relationText}（${master}）。${today.title ? today.title + '：' : ''}${today.intro ?? ''}${today.step ? '可以试试：' + today.step : ''}${exampleNote}`);
  }

  if (intent === 'bazi') {
    if (!chart) return answer(say(['先留下生日，我就能把四柱排出来。', 'Leave your birthday first and I will set out the four pillars.']));
    const { year, month, day, hour } = chart.pillars;
    return answer(en
      ? `${person}’s pillars: year ${year}, month ${month}, day ${day}${hour ? `, hour ${hour}` : ''}. The day stem ${day[0]} stands for yourself and is ${ELEMENT_EN[master]}; the month branch ${month[1]} sets the season you were born into. The reading tab on the chart page has a layered reading. ${exampleNote}`
      : `${person}的四柱是：年柱${year}、月柱${month}、日柱${day}${hour ? `、时柱${hour}` : ''}。日干${day[0]}代表你自己，属${master}；月支${month[1]}是出生的季节。命盘页的「解读」里有分层的详细解读。${exampleNote}`);
  }

  if (intent === 'lot') {
    if (context.lot) return answer(en
      ? `Today’s lot is No. ${context.lot.no}, “${context.lot.title}” (${context.lot.grade}). Read the four lines slowly and see which one sits closest to your matter.`
      : `今天抽到的是第${context.lot.no}签「${context.lot.title}」，${context.lot.grade}。慢慢读四句签诗，看哪一句最贴近你心里的事。`);
    return answer(say(['今天还没有抽签。去竹林里静一静，摇一支签吧，一天一支就好。', 'You have not drawn a lot today. Visit the bamboo grove and draw one; one a day is enough.']));
  }

  if (intent === 'hexagram') {
    if (context.cast) return answer(en
      ? `Your current hexagram is ${context.cast.name}. Read the original hexagram first, then the moving lines from the bottom up, and the detailed reading after that.`
      : `这次的卦是${context.cast.name}。先看本卦，再由下往上看变爻，最后看分层的详细解读。`);
    return answer(say(['还没有起卦。在「一事一问」写下一个问题，掷六次铜钱就能成卦。', 'There is no hexagram yet. Write a question in One Question and toss the coins six times.']));
  }

  if (intent === 'here') {
    const page = pageFor(context.route);
    return answer(page ? say(page[1]) : en
      ? `This page is “${context.title ?? 'DAORA'}”. Take your time; you can always return to My Space.`
      : `这一页是「${context.title ?? 'DAORA'}」。慢慢看，随时可以回到我的空间。`);
  }

  if (intent === 'identity') return answer(say(['我是葫芦，陪你在 DAORA 里走一走。我的回答都在本机生成，是示例式的提示，重要的决定仍由你来拿。', 'I am Hulu, here to walk with you through DAORA. My answers are made on this device as gentle prompts; important choices stay with you.']));
  if (intent === 'thanks') return answer(say(['不客气，慢慢来。', 'You are welcome. Take your time.']));

  return answer(say(['这个问题我先记在心里。现在我能答的是：你的五行、今天的气、你的八字，或者这一页是什么意思。', 'I will keep that question in mind. For now I can tell you about your five phases, today’s qi, your chart, or what this page is for.']));
}
