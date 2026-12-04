/**
 * Layered detailed readings (详细解读) composed locally from the chart, cast or lot.
 * Every section names its basis (干支 or 爻), explains it, and ends with one concrete step.
 * Pure module: no DOM, no network, safe to import from node:test.
 */
import { BRANCH_ELEMENT, CONTROLS, GENERATES, STEM_ELEMENT, TRIGRAMS, relation, trigramFromLines } from '../divination/core.js';

export const DETAIL_KEYS = ['career', 'love', 'health', 'wealth', 'people'];
const TITLES = {
  career: ['事业', 'Career'],
  love: ['感情', 'Relationships'],
  health: ['健康', 'Wellbeing'],
  wealth: ['财运', 'Finances'],
  people: ['人际', 'People'],
};
const ELEMENT_EN = { 木: 'Wood', 火: 'Fire', 土: 'Earth', 金: 'Metal', 水: 'Water' };
const YANG_STEMS = '甲丙戊庚壬';
const ORDINAL = ['初', '二', '三', '四', '五', '上'];
const ORDINAL_EN = ['first', 'second', 'third', 'fourth', 'fifth', 'top'];
const TRIGRAM_IMAGE = {
  乾: ['天', 'Heaven'], 兑: ['泽', 'Lake'], 离: ['火', 'Fire'], 震: ['雷', 'Thunder'],
  巽: ['风', 'Wind'], 坎: ['水', 'Water'], 艮: ['山', 'Mountain'], 坤: ['地', 'Earth'],
};

const pick = (lang) => ([zh, en]) => (lang === 'en' ? en : zh);
const section = (key, lang, basis, reading, advice) => {
  const say = pick(lang);
  return {
    key,
    title: say(TITLES[key]),
    basis: say(basis),
    reading: say(reading),
    advice: say(advice),
  };
};

/* ---------- 八字 ---------- */

function category(master, other) {
  if (other === master) return 'peer';
  if (GENERATES[master] === other) return 'output';
  if (CONTROLS[master] === other) return 'wealth';
  if (CONTROLS[other] === master) return 'officer';
  return 'resource';
}
const GOD_NAMES = {
  peer: [['比肩', '劫财'], 'peer star'],
  output: [['食神', '伤官'], 'output star'],
  wealth: [['偏财', '正财'], 'wealth star'],
  officer: [['七杀', '正官'], 'authority star'],
  resource: [['偏印', '正印'], 'resource star'],
};
const GROUP_NAMES = { peer: ['比劫', 'peer stars'], output: ['食伤', 'output stars'], wealth: ['财星', 'wealth stars'], officer: ['官杀', 'authority stars'], resource: ['印星', 'resource stars'] };

function tenGod(dayStem, stem) {
  const cat = category(STEM_ELEMENT[dayStem], STEM_ELEMENT[stem]);
  const samePolarity = YANG_STEMS.includes(dayStem) === YANG_STEMS.includes(stem);
  const [names, en] = GOD_NAMES[cat];
  return { cat, zh: names[samePolarity ? 0 : 1], en };
}

const CAREER_BY_MONTH = {
  peer: ['月干见比劫，工作里常与同伴并肩，也容易在同一件事上和人暗暗比较。', 'A peer star on the month stem means work often happens alongside others, and quiet comparison can creep in.'],
  output: ['月干见食伤，适合把想法说出来、做出来，靠表达和手艺立足。', 'An output star on the month stem favours voicing ideas and making things, standing on expression and craft.'],
  wealth: ['月干见财星，做事讲究实际，看重摸得着的成果与回报。', 'A wealth star on the month stem gives a practical streak that values results you can hold.'],
  officer: ['月干见官杀，规矩和责任来得早，也因此练出了担当。', 'An authority star on the month stem brings rules and responsibility early, and builds steadiness through them.'],
  resource: ['月干见印星，学习与长辈提携是事业的底子，适合先积累再出手。', 'A resource star on the month stem makes learning and mentors the base of your work: gather first, then act.'],
};
const CAREER_ADVICE = {
  木: ['建议：选一项可以慢慢生长的技能，每周固定投入两小时。', 'Advice: choose one skill that can grow slowly and give it two fixed hours each week.'],
  火: ['建议：把手上的成果整理成一页，主动给需要知道的人看。', 'Advice: put your recent results on one page and show it to the people who need to know.'],
  土: ['建议：先把流程和分工写清楚，再谈加快速度。', 'Advice: write down the process and who does what before talking about speeding up.'],
  金: ['建议：为本月定一条清楚的标准，做完一件就核对一件。', 'Advice: set one clear standard for this month and check each task against it as you finish.'],
  水: ['建议：多走动、多打听，接上一条新的信息渠道。', 'Advice: get out and ask around, and open one new source of information.'],
};
const LOVE_BY_BRANCH = {
  peer: ['夫妻宫见比劫，相处像朋友，彼此独立，也要照顾各自的主见。', 'Peer qi in the spouse palace makes a partnership feel like friendship, independent on both sides, with strong views to respect.'],
  output: ['夫妻宫见食伤，感情里重视表达和情趣，愿意为对方花心思。', 'Output qi in the spouse palace values expression and playfulness, and you like to put thought into the other person.'],
  wealth: ['夫妻宫见财星，感情偏务实，在乎日常的照顾与安稳。', 'Wealth qi in the spouse palace makes love practical, caring about daily support and stability.'],
  officer: ['夫妻宫见官杀，对关系认真负责，有时也会把要求放得太高。', 'Authority qi in the spouse palace takes a relationship seriously, and sometimes sets the bar very high.'],
  resource: ['夫妻宫见印星，喜欢被理解和照顾，关系里需要安全感。', 'Resource qi in the spouse palace likes being understood and cared for, and needs a sense of safety.'],
};
const LOVE_ADVICE = {
  peer: ['建议：每周留一段只属于两个人的时间，把各自的计划摊开来聊。', 'Advice: keep one time each week just for the two of you and lay your plans side by side.'],
  output: ['建议：说想法时先讲感受，再讲道理，给对方留出回应的空间。', 'Advice: share how you feel before the reasons, and leave room for a reply.'],
  wealth: ['建议：一起做一件具体的小事，比如安排一顿饭或一次散步。', 'Advice: do one concrete thing together, such as planning a meal or a walk.'],
  officer: ['建议：把一条期待说出口，同时问问对方最在意的是什么。', 'Advice: say one expectation out loud and ask what matters most to the other person.'],
  resource: ['建议：主动表达一次谢意，也说说自己需要怎样的陪伴。', 'Advice: say thank you once this week, and say what kind of company you need.'],
};
const HEALTH_BY_WEAK = {
  木: ['传统五行里木对应肝胆与筋骨，木气偏少时，容易觉得紧绷、不够舒展。', 'Traditionally Wood corresponds to the liver, gallbladder and sinews; with little Wood qi you may feel tight and unstretched.'],
  火: ['传统五行里火对应心与血脉，火气偏少时，容易手脚发凉、提不起劲。', 'Traditionally Fire corresponds to the heart and circulation; with little Fire qi hands and feet may feel cold and drive runs low.'],
  土: ['传统五行里土对应脾胃，土气偏少时，饮食和作息更需要规律。', 'Traditionally Earth corresponds to digestion; with little Earth qi, regular meals and hours matter more.'],
  金: ['传统五行里金对应肺与皮肤，金气偏少时，换季要多留意呼吸和保暖。', 'Traditionally Metal corresponds to the lungs and skin; with little Metal qi, take care of breathing and warmth as seasons change.'],
  水: ['传统五行里水对应肾与骨，水气偏少时，熬夜之后恢复得慢一些。', 'Traditionally Water corresponds to the kidneys and bones; with little Water qi, late nights take longer to recover from.'],
};
const HEALTH_ADVICE = {
  木: ['建议：每天抽十分钟伸展或散步，让身体舒展开。', 'Advice: take ten minutes a day to stretch or walk and let the body open up.'],
  火: ['建议：多晒晒太阳，晚上用温水泡脚，让身体暖起来。', 'Advice: get some sunlight and soak your feet in warm water in the evening.'],
  土: ['建议：三餐尽量定时，少吃生冷，吃饭时放慢一点。', 'Advice: keep meals at regular times, go easy on cold food and eat a little more slowly.'],
  金: ['建议：每天练习几次深长的呼吸，出门时留意添衣。', 'Advice: practise a few long, slow breaths each day and dress for the weather.'],
  水: ['建议：尽量在十一点前入睡，白天多喝温水。', 'Advice: aim to sleep before eleven and drink warm water through the day.'],
};
const WEALTH_READING = {
  none: ['财星不显，财路多靠自己的手艺和时间换来，稳扎稳打更合适。', 'The wealth star is faint, so income mostly comes from your own craft and time; steady work suits you best.'],
  some: ['财星适中，有进有出，关键在于管好节奏。', 'The wealth star is moderate: money comes and goes, and the key is managing the rhythm.'],
  manyWeak: ['财星较多而日主偏弱，机会不少，但要量力而行，别一次铺得太开。', 'There are several wealth stars while the day master is lighter, so opportunities are many; take on only what you can carry.'],
  manyStrong: ['财星较多，日主也有力，遇到合适的机会可以主动争取。', 'There are several wealth stars and the day master is sturdy, so you can reach for a fitting opportunity.'],
};
const WEALTH_ADVICE = {
  weak: ['建议：先给自己留一笔安心的储备，再考虑新的花销或投入。', 'Advice: set aside a reserve that lets you rest easy before any new spending or investment.'],
  strong: ['建议：列一个可以增加收入的小计划，先试一个月看看。', 'Advice: sketch one small plan to add income and try it for a month.'],
};
const PEOPLE_READING = {
  few: ['比劫不多，习惯自己扛事，朋友不在多而在知心。', 'Few peer stars: you tend to carry things yourself, and a few close friends matter more than many.'],
  some: ['比劫适中，身边有同伴可以商量，合作时分工要清楚。', 'A moderate number of peer stars: there are people to consult, and shared work goes best with clear roles.'],
  many: ['比劫较多，人缘热络，也要分清人情与原则。', 'Many peer stars: you are well connected, and it helps to keep favours and principles apart.'],
};
const PEOPLE_ADVICE = {
  peer: ['建议：本月约一位老朋友见面，聊聊彼此的近况。', 'Advice: meet an old friend this month and catch up.'],
  output: ['建议：在一个小圈子里分享一次你擅长的东西，让别人认识你。', 'Advice: share something you are good at with a small group so people get to know you.'],
  wealth: ['建议：和人有钱的往来时先说清楚，写下来更安心。', 'Advice: when money passes between you and others, agree the terms first and write them down.'],
  officer: ['建议：遇到长辈或上级，先听完再表达自己的想法。', 'Advice: with elders or managers, listen to the end before giving your view.'],
  resource: ['建议：向一位愿意指点你的人请教一个具体的问题。', 'Advice: ask one specific question of someone willing to guide you.'],
};
const FAVOUR_HINT = {
  木: ['像给自己添一点生发的空间', 'like giving yourself room to grow'],
  火: ['像给日子添一点光和热', 'like adding light and warmth to the day'],
  土: ['像把脚下的地踩实', 'like settling your footing'],
  金: ['像把轮廓收得更清楚', 'like sharpening the outline'],
  水: ['像让心思流动起来', 'like letting thoughts flow'],
};

export function elementCounts(pillars) {
  const counts = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  const places = { 木: [], 火: [], 土: [], 金: [], 水: [] };
  const labels = { year: ['年', 'year'], month: ['月', 'month'], day: ['日', 'day'], hour: ['时', 'hour'] };
  for (const [key, value] of Object.entries(pillars)) {
    if (!value) continue;
    const [stem, branch] = value;
    counts[STEM_ELEMENT[stem]] += 1;
    counts[BRANCH_ELEMENT[branch]] += 1;
    places[STEM_ELEMENT[stem]].push([labels[key][0] + '干' + stem, `${labels[key][1]} stem ${stem}`]);
    places[BRANCH_ELEMENT[branch]].push([labels[key][0] + '支' + branch, `${labels[key][1]} branch ${branch}`]);
  }
  return { counts, places };
}

export function isWeak(chart, master) {
  const scores = chart.strength?.scores;
  if (!scores) return true;
  const source = Object.keys(GENERATES).find((phase) => GENERATES[phase] === master);
  const total = Object.values(scores).reduce((sum, value) => sum + value, 0) || 1;
  return (scores[master] + scores[source]) / total <= 0.5;
}

export function baziDetail(chart, { lang = 'zh-Hans', gender } = {}) {
  const say = pick(lang);
  const en = lang === 'en';
  const { pillars } = chart;
  const dayStem = pillars.day[0];
  const master = STEM_ELEMENT[dayStem];
  const yang = YANG_STEMS.includes(dayStem);
  const weak = isWeak(chart, master);
  const source = Object.keys(GENERATES).find((phase) => GENERATES[phase] === master);
  const favour = weak ? source : GENERATES[master];
  const { counts, places } = elementCounts(pillars);
  const order = Object.keys(counts).sort((a, b) => counts[a] - counts[b] || Object.keys(counts).indexOf(a) - Object.keys(counts).indexOf(b));
  const weakest = order[0];
  const strongest = order[order.length - 1];
  const monthBranch = pillars.month[1];
  const overview = say([
    `日主${dayStem}属${yang ? '阳' : '阴'}${master}，生于${monthBranch}月，${weak ? '身偏弱' : '身偏旺'}，宜以${favour}之气为助，${FAVOUR_HINT[favour][0]}。`,
    `Your day master ${dayStem} is ${yang ? 'Yang' : 'Yin'} ${ELEMENT_EN[master]}, born in the ${monthBranch} month and ${weak ? 'on the lighter side' : 'on the sturdy side'}; ${ELEMENT_EN[favour]} qi supports you, ${FAVOUR_HINT[favour][1]}.`,
  ]);

  const monthGod = tenGod(dayStem, pillars.month[0]);
  const career = section('career', lang, [
    `依据：月干${pillars.month[0]}是日主的${monthGod.zh}，月令${monthBranch}属${BRANCH_ELEMENT[monthBranch]}。`,
    `Basis: the month stem ${pillars.month[0]} is your ${monthGod.en}, and the month branch ${monthBranch} carries ${ELEMENT_EN[BRANCH_ELEMENT[monthBranch]]}.`,
  ], CAREER_BY_MONTH[monthGod.cat], CAREER_ADVICE[favour]);

  const dayBranch = pillars.day[1];
  const spouseCat = category(master, BRANCH_ELEMENT[dayBranch]);
  const male = gender === '男';
  const spouseStar = male ? CONTROLS[master] : Object.keys(CONTROLS).find((phase) => CONTROLS[phase] === master);
  const spouseCount = counts[spouseStar];
  const genderNote = gender
    ? [`${male ? '男命以财星' : '女命以官星'}（${spouseStar}）为配偶星，八字中见${spouseCount}处`,
      `${male ? 'a male chart reads the wealth star' : 'a female chart reads the authority star'} (${ELEMENT_EN[spouseStar]}) as the partner star, seen ${spouseCount} time${spouseCount === 1 ? '' : 's'}`]
    : null;
  const love = section('love', lang, [
    `依据：日支${dayBranch}坐夫妻宫，本气属${BRANCH_ELEMENT[dayBranch]}，为日主的${GROUP_NAMES[spouseCat][0]}${genderNote ? '；' + genderNote[0] : ''}。`,
    `Basis: the day branch ${dayBranch} sits in the spouse palace with ${ELEMENT_EN[BRANCH_ELEMENT[dayBranch]]} qi, one of your ${GROUP_NAMES[spouseCat][1]}${genderNote ? '; ' + genderNote[1] : ''}.`,
  ], LOVE_BY_BRANCH[spouseCat], LOVE_ADVICE[spouseCat]);

  const health = section('health', lang, [
    `依据：八字八个字里，${strongest}最多（${counts[strongest]}个），${weakest}最少（${counts[weakest]}个）。`,
    `Basis: among the eight characters, ${ELEMENT_EN[strongest]} appears most (${counts[strongest]}) and ${ELEMENT_EN[weakest]} least (${counts[weakest]}).`,
  ], HEALTH_BY_WEAK[weakest], HEALTH_ADVICE[weakest]);

  const wealthEl = CONTROLS[master];
  const wealthCount = counts[wealthEl];
  const wealthPlaces = places[wealthEl];
  const wealth = section('wealth', lang, [
    `依据：日主属${master}，以${wealthEl}为财，八字中${wealthEl}共${wealthCount}处${wealthCount ? '，见于' + wealthPlaces.map(([zh]) => zh).join('、') : ''}。`,
    `Basis: a ${ELEMENT_EN[master]} day master takes ${ELEMENT_EN[wealthEl]} as wealth, seen ${wealthCount} time${wealthCount === 1 ? '' : 's'}${wealthCount ? ' at the ' + wealthPlaces.map(([, label]) => label).join(', ') : ''}.`,
  ], WEALTH_READING[wealthCount === 0 ? 'none' : wealthCount <= 2 ? 'some' : weak ? 'manyWeak' : 'manyStrong'], WEALTH_ADVICE[weak ? 'weak' : 'strong']);

  const yearGod = tenGod(dayStem, pillars.year[0]);
  const peers = counts[master];
  const people = section('people', lang, [
    `依据：年干${pillars.year[0]}是日主的${yearGod.zh}，八字中与日主同属${master}的比劫共${peers}处。`,
    `Basis: the year stem ${pillars.year[0]} is your ${yearGod.en}, and ${ELEMENT_EN[master]} peers appear ${peers} time${peers === 1 ? '' : 's'}.`,
  ], PEOPLE_READING[peers <= 1 ? 'few' : peers <= 3 ? 'some' : 'many'], PEOPLE_ADVICE[yearGod.cat]);

  return {
    kind: 'bazi',
    overview,
    sections: [career, love, health, wealth, people],
    note: en
      ? 'This is a traditional cultural lens for reflection. For health concerns, please see a doctor; important choices remain yours.'
      : '以上是传统文化的视角，供你参考。身体不适请咨询医生，重要的决定仍由你自己拿主意。',
  };
}

/* ---------- 六爻 / 梅花 ---------- */

const CAREER_LINE = {
  yangStill: ['五爻为阳，主位稳固，做事可以按既定方向推进。', 'The fifth line is yang: the ruling place is steady, so you can keep to your chosen direction.'],
  yinStill: ['五爻为阴，主位柔和，宜借助团队和他人的力量。', 'The fifth line is yin: the ruling place is gentle, so lean on the team and on others.'],
  yangMoving: ['五爻阳动，主位上正在起变化，适合重新检视目标。', 'The fifth line is a moving yang: change is stirring in the ruling place, a good time to review your aims.'],
  yinMoving: ['五爻阴动，主位在调整，先观察再决定下一步。', 'The fifth line is a moving yin: the ruling place is adjusting, so watch before choosing the next step.'],
};
const CAREER_TRIGRAM = {
  乾: ['建议：为这件事定一个明确的负责人和截止日。', 'Advice: give this matter one clear owner and a deadline.'],
  兑: ['建议：先和相关的人谈一次，把彼此的期待说开。', 'Advice: talk once with the people involved and get expectations out in the open.'],
  离: ['建议：把进展做成清楚的一页，让大家都看得见。', 'Advice: show progress on one clear page that everyone can see.'],
  震: ['建议：今天就迈出最小的一步，不必等万事俱备。', 'Advice: take the smallest step today rather than waiting for everything to be ready.'],
  巽: ['建议：多做一次沟通，把细节一点点理顺。', 'Advice: add one more round of conversation and smooth out the details bit by bit.'],
  坎: ['建议：先列出可能卡住的地方，逐一想好应对再出发。', 'Advice: list where things might stall and plan each response before you set off.'],
  艮: ['建议：给自己设一个暂停点，整理好了再继续。', 'Advice: set a pause point and tidy up before carrying on.'],
  坤: ['建议：先配合好整体安排，把分内的事做扎实。', 'Advice: fit in with the overall plan first and do your own part thoroughly.'],
};
const LOVE_LINE = {
  answerMoving: ['二爻与五爻阴阳相应，二爻又在发动，关系里有新的进展正在发生。', 'The second and fifth lines answer each other as yin and yang, and the second is moving: something new is unfolding between you.'],
  answer: ['二爻与五爻阴阳相应，彼此的心意容易相通。', 'The second and fifth lines answer each other as yin and yang, so hearts meet easily.'],
  apartMoving: ['二爻与五爻同性不应，二爻又在动，相处的方式可能需要调整。', 'The second and fifth lines share a polarity and do not answer, and the second is moving: the way you relate may need adjusting.'],
  apart: ['二爻与五爻同性不应，双方各有坚持，需要多一点耐心。', 'The second and fifth lines share a polarity and do not answer: each side holds its ground, so patience helps.'],
};
const LOVE_TRIGRAM = {
  乾: ['建议：把你能给出的承诺说清楚，也只答应做得到的事。', 'Advice: be clear about what you can promise, and promise only what you can do.'],
  兑: ['建议：找一个轻松的时刻，说一句真心的欣赏。', 'Advice: find an easy moment to say one sincere word of appreciation.'],
  离: ['建议：把心里的想法坦白说出来，不必让对方去猜。', 'Advice: say what is on your mind plainly rather than leaving the other person to guess.'],
  震: ['建议：主动发起一次邀约，哪怕只是一起散个步。', 'Advice: make the first invitation, even if it is only a walk together.'],
  巽: ['建议：语气放柔一些，先听对方把话说完。', 'Advice: soften your tone and let the other person finish first.'],
  坎: ['建议：遇到误会先别急着下结论，问一句再判断。', 'Advice: when there is a misunderstanding, ask one question before deciding what it means.'],
  艮: ['建议：给彼此一点空间，安静几天也无妨。', 'Advice: give each other some space; a few quiet days are fine.'],
  坤: ['建议：用行动照顾对方，比多说几句更有分量。', 'Advice: care for the other person through actions, which weigh more than extra words.'],
};
const HEALTH_LOWER = {
  木: ['下卦属木，关乎舒展与条达，久坐之后容易觉得筋骨发紧。', 'The lower trigram is Wood, about stretching and ease; long sitting may leave the body stiff.'],
  火: ['下卦属火，关乎心神与温度，思虑一多睡眠就容易变浅。', 'The lower trigram is Fire, about the mind and warmth; when thoughts crowd in, sleep may grow light.'],
  土: ['下卦属土，关乎脾胃与消化，饮食不规律时最先有感觉。', 'The lower trigram is Earth, about digestion; irregular meals are felt first.'],
  金: ['下卦属金，关乎呼吸与皮肤，天气变化时要多照顾自己。', 'The lower trigram is Metal, about breath and skin; look after yourself when the weather turns.'],
  水: ['下卦属水，关乎精力与休息，透支之后需要更久来恢复。', 'The lower trigram is Water, about stamina and rest; overspending your strength takes longer to restore.'],
};
const HEALTH_FIRST = {
  yangStill: ['建议：保持现在的作息，每天加一段十五分钟的步行。', 'Advice: keep your current routine and add a fifteen-minute walk each day.'],
  yinStill: ['建议：今晚早点休息，给身体多一点恢复的时间。', 'Advice: rest early tonight and give the body more time to recover.'],
  yangMoving: ['建议：近期作息有变动，先把睡觉和吃饭的时间固定下来。', 'Advice: your routine is shifting, so fix your sleep and meal times first.'],
  yinMoving: ['建议：身体在调整期，减少一件消耗心力的安排。', 'Advice: the body is adjusting, so drop one plan that drains you.'],
};
const WEALTH_RELATION = {
  same: ['上下卦同属一气，收支的节奏比较平稳。', 'Both trigrams share one qi, so income and spending keep an even rhythm.'],
  selfGenerates: ['下卦生上卦，付出在前、回报在后，需要一点耐心。', 'The lower trigram feeds the upper: effort comes first and return later, so be patient.'],
  generatesSelf: ['上卦生下卦，外部条件愿意给你支持，可以留意合作的机会。', 'The upper trigram feeds the lower: outside conditions support you, so watch for partnerships.'],
  selfControls: ['下卦克上卦，凭自己的努力去争取，会比等待更有收获。', 'The lower trigram restrains the upper: your own effort will bring more than waiting.'],
  controlsSelf: ['上卦克下卦，外在的压力较大，开支宜先紧后松。', 'The upper trigram restrains the lower: outside pressure is high, so keep spending tight first and ease later.'],
};
const WEALTH_MOVING = [
  ['建议：维持现有的安排，这段时间不急着做新的投入。', 'Advice: keep your current arrangements and hold off on new commitments for now.'],
  ['建议：只调整一项开支或收入来源，看清效果再说。', 'Advice: change only one expense or income source, then see how it goes.'],
  ['建议：把两件正在变化的事分开记账，免得混在一起。', 'Advice: keep separate records for the two things that are changing so they do not blur.'],
  ['建议：变化较多时先守住基本生活所需，其余慢慢来。', 'Advice: with many changes at once, secure everyday needs first and take the rest slowly.'],
];
const PEOPLE_LINES = {
  '11': ['三爻、四爻皆阳，内外交界处气势较盛，与人交往直接而热络。', 'The third and fourth lines are both yang: the meeting of inner and outer is lively, so dealings with people are direct and warm.'],
  '00': ['三爻、四爻皆阴，内外交界处偏安静，与人相处多含蓄。', 'The third and fourth lines are both yin: the meeting of inner and outer is quiet, so you relate to people with reserve.'],
  '10': ['三爻阳、四爻阴，自己主动而外界温和，容易得到回应。', 'The third line is yang and the fourth yin: you take the initiative and the world answers gently.'],
  '01': ['三爻阴、四爻阳，外界节奏较快，先站稳自己的位置再回应。', 'The third line is yin and the fourth yang: the outside moves fast, so find your footing before you respond.'],
};
const TIYONG_PEOPLE = {
  same: ['体用比和，你和这件事里的人或环境同气相求，容易互相配合。', 'Body and use share a phase: you and the people or setting around this matter are of one qi and work together easily.'],
  generatesSelf: ['用来生体，周围有人愿意帮你，可以大方接受。', 'Use feeds the body: people around you want to help, and you can accept it gracefully.'],
  selfControls: ['体去克用，你能主导局面，但也要顾及别人的感受。', 'The body restrains use: you can lead the situation, while minding how others feel.'],
  selfGenerates: ['体去生用，你付出得较多，记得在关系里照顾好自己。', 'The body feeds use: you give a great deal, so remember to look after yourself too.'],
  controlsSelf: ['用来克体，外界对你的要求较多，先守住自己的节奏。', 'Use restrains the body: much is asked of you, so keep to your own pace first.'],
};

const lineState = (lines, moving, position) => {
  const yang = lines[position - 1] === 1;
  const moves = moving.includes(position);
  return `${yang ? 'yang' : 'yin'}${moves ? 'Moving' : 'Still'}`;
};

/**
 * @param {{base:{no:number,lines:number[],upper?:string,lower?:string}, changed?:{no:number}|null, moving:number[], ti?:object, yong?:object}} cast
 * @param {{lang?:string, nameFor?:(hex)=>string, method?:'liuyao'|'meihua'}} options
 */
export function hexagramDetail(cast, { lang = 'zh-Hans', nameFor = (hex) => hex.name ?? String(hex.no), method = 'liuyao' } = {}) {
  const say = pick(lang);
  const en = lang === 'en';
  const lines = cast.base.lines;
  const lower = cast.base.lower ?? trigramFromLines(lines.slice(0, 3));
  const upper = cast.base.upper ?? trigramFromLines(lines.slice(3));
  const moving = [...(cast.moving ?? [])].sort((a, b) => a - b);
  const changed = cast.changed && moving.length ? cast.changed : null;
  const lowerEl = TRIGRAMS[lower].element;
  const upperEl = TRIGRAMS[upper].element;
  const name = nameFor(cast.base);
  const yinYang = (position) => (lines[position - 1] === 1 ? ['阳', 'yang'] : ['阴', 'yin']);
  const movingZh = moving.map((p) => ORDINAL[p - 1]).join('、');
  const movingEn = moving.map((p) => ORDINAL_EN[p - 1]).join(', ');
  const overview = say([
    `${name}：上${TRIGRAM_IMAGE[upper][0]}下${TRIGRAM_IMAGE[lower][0]}，${changed ? `${movingZh}爻发动，走向${nameFor(changed)}` : '六爻安静，以本卦为主'}${method === 'meihua' && cast.ti ? `，体为${cast.ti.trigram}、用为${cast.yong.trigram}` : ''}。`,
    `${name}: ${TRIGRAM_IMAGE[upper][1]} above ${TRIGRAM_IMAGE[lower][1]}, ${changed ? `with the ${movingEn} line${moving.length > 1 ? 's' : ''} moving toward ${nameFor(changed)}` : 'with all six lines still, so the hexagram itself speaks'}${method === 'meihua' && cast.ti ? `; the body is ${cast.ti.trigram} and the use is ${cast.yong.trigram}` : ''}.`,
  ]);

  const fifth = lineState(lines, moving, 5);
  const career = section('career', lang, [
    `依据：第五爻为${yinYang(5)[0]}爻${moving.includes(5) ? '且发动' : ''}，五爻是一卦的主位；上卦为${upper}。`,
    `Basis: the fifth line, the ruling place, is ${yinYang(5)[1]}${moving.includes(5) ? ' and moving' : ''}; the upper trigram is ${upper}.`,
  ], CAREER_LINE[fifth], CAREER_TRIGRAM[upper]);

  const answers = lines[1] !== lines[4];
  const secondMoves = moving.includes(2);
  const love = section('love', lang, [
    `依据：第二爻为${yinYang(2)[0]}，与第五爻${answers ? '一阴一阳相应' : '同性不相应'}；下卦为${lower}。`,
    `Basis: the second line is ${yinYang(2)[1]} and ${answers ? 'answers' : 'does not answer'} the fifth; the lower trigram is ${lower}.`,
  ], LOVE_LINE[`${answers ? 'answer' : 'apart'}${secondMoves ? 'Moving' : ''}`], LOVE_TRIGRAM[lower]);

  const first = lineState(lines, moving, 1);
  const health = section('health', lang, [
    `依据：下卦${lower}属${lowerEl}，初爻为${yinYang(1)[0]}${moving.includes(1) ? '且发动' : ''}，代表根基。`,
    `Basis: the lower trigram ${lower} is ${ELEMENT_EN[lowerEl]}, and the first line, the root, is ${yinYang(1)[1]}${moving.includes(1) ? ' and moving' : ''}.`,
  ], HEALTH_LOWER[lowerEl], HEALTH_FIRST[first]);

  const flow = relation(lowerEl, upperEl);
  const wealth = section('wealth', lang, [
    `依据：上卦${upper}属${upperEl}，下卦${lower}属${lowerEl}；动爻共${moving.length}个。`,
    `Basis: the upper trigram ${upper} is ${ELEMENT_EN[upperEl]}, the lower ${lower} is ${ELEMENT_EN[lowerEl]}, with ${moving.length} moving line${moving.length === 1 ? '' : 's'}.`,
  ], WEALTH_RELATION[flow], WEALTH_MOVING[Math.min(moving.length, 3)]);

  const changeAdvice = changed
    ? [`建议：顺着之卦${nameFor(changed)}的方向，主动联系一位和这件事有关的人。`, `Advice: following the direction of ${nameFor(changed)}, reach out to one person connected with this matter.`]
    : ['建议：维持现有的往来，需要帮忙时直接开口。', 'Advice: keep your usual contacts and ask directly when you need help.'];
  const people = method === 'meihua' && cast.ti
    ? section('people', lang, [
      `依据：体卦${cast.ti.trigram}属${cast.ti.element}，用卦${cast.yong.trigram}属${cast.yong.element}。`,
      `Basis: the body trigram ${cast.ti.trigram} is ${ELEMENT_EN[cast.ti.element]} and the use trigram ${cast.yong.trigram} is ${ELEMENT_EN[cast.yong.element]}.`,
    ], TIYONG_PEOPLE[relation(cast.ti.element, cast.yong.element)], changeAdvice)
    : section('people', lang, [
      `依据：第三爻为${yinYang(3)[0]}、第四爻为${yinYang(4)[0]}，二者位于内外卦交界。`,
      `Basis: the third line is ${yinYang(3)[1]} and the fourth ${yinYang(4)[1]}, where the inner and outer trigrams meet.`,
    ], PEOPLE_LINES[`${lines[2]}${lines[3]}`], changeAdvice);

  return {
    kind: method,
    overview,
    sections: [career, love, health, wealth, people],
    note: en
      ? 'A template reading for reflection, built from the lines of the cast. Your decisions remain yours.'
      : '这是依卦象排出的模板解读，供你静心参考，决定仍在你自己。',
  };
}

/* ---------- 签 ---------- */

const GRADE_KEY = (grade) => (grade.startsWith('上上') ? 'best' : grade.startsWith('上') ? 'good' : grade.startsWith('中') ? 'middle' : 'quiet');
const LOT_OVERVIEW = {
  best: ['这是一支上上签，气顺之时，适合把准备好的事往前推。', 'This is a top lot: the qi is flowing, a good time to move prepared plans forward.'],
  good: ['这是一支上签，宜循序而行，一步一步就能走稳。', 'This is a favourable lot: go in order and each step will hold.'],
  middle: ['这是一支中签，宜守宜审，先看清楚再动。', 'This is a middle lot: hold steady and look carefully before moving.'],
  quiet: ['这是一支下签，宜静待时，先把心安顿下来。', 'This is a quiet lot: wait for the right time and settle the heart first.'],
};
const LOT_READING = {
  best: {
    career: ['事业上正当气顺，适合推进已经准备好的事。', 'At work the qi is flowing, a good time to push ahead with what is ready.'],
    love: ['感情上彼此心意相通，适合把关系往前走一步。', 'In love your hearts are in tune, a good time to take the relationship a step further.'],
    health: ['身体状态不错，正好借势养成一个好习惯。', 'Your body is in good shape, the right moment to build a good habit.'],
    wealth: ['财务上有进账的机会，来得顺也要记得留存。', 'Money may come in; when it flows easily, remember to keep some.'],
    people: ['人际上容易遇到愿意帮忙的人。', 'You are likely to meet people who are glad to help.'],
  },
  good: {
    career: ['事业上循序推进，按部就班就会看到成果。', 'At work, steady progress in order will show results.'],
    love: ['感情上细水长流，平常的陪伴最有分量。', 'In love, a gentle steady stream: everyday company counts most.'],
    health: ['身体大体平稳，保持规律就好。', 'Your health is broadly steady; keeping a regular rhythm is enough.'],
    wealth: ['财务上稳中有进，不必贪快。', 'Finances grow steadily; there is no need to rush.'],
    people: ['人际上和气为先，关系会慢慢变得牢靠。', 'With people, warmth first; ties grow firmer over time.'],
  },
  middle: {
    career: ['事业上宜守宜审，先把现有的事做稳，再看要不要扩展。', 'At work, hold and review: steady what you have before deciding to expand.'],
    love: ['感情上需要多一点耐心，彼此的节奏不必完全一样。', 'In love, a little more patience: your rhythms need not match exactly.'],
    health: ['身体提醒你放慢一点，别让疲累累积起来。', 'The body asks you to slow down so tiredness does not build up.'],
    wealth: ['财务上以守为主，花钱前多想一步。', 'With money, hold steady and think one step further before spending.'],
    people: ['人际上留一点距离，看清楚再交心。', 'With people, keep a little distance and get to know them before opening up.'],
  },
  quiet: {
    career: ['事业上宜静待时机，现在适合准备而不是冲刺。', 'At work, wait for the moment: this is a time to prepare rather than sprint.'],
    love: ['感情上先照顾好自己的心情，再去回应对方。', 'In love, look after your own feelings first, then respond.'],
    health: ['身体需要休整，把休息排在第一位。', 'The body needs rest; put rest first.'],
    wealth: ['财务上先求稳妥，暂缓新的大额支出。', 'With money, aim for safety and pause large new spending.'],
    people: ['人际上少说多听，给彼此一些空间。', 'With people, listen more than you speak and give each other space.'],
  },
};
const LOT_WEALTH_ADVICE = {
  best: ['建议：把这次的进账先存起一部分，再决定怎么用。', 'Advice: put part of any new income aside before deciding how to use it.'],
  good: ['建议：每周记一次账，看清钱花在了哪里。', 'Advice: keep accounts once a week to see where the money goes.'],
  middle: ['建议：列出本月必须的开支，其余的先缓一缓。', 'Advice: list this month’s essential spending and let the rest wait.'],
  quiet: ['建议：这段时间不做新的借贷或大额投入，先把日常安排好。', 'Advice: take on no new loans or large commitments for now, and put daily life in order.'],
};
const LINE_NAMES = [['第一句', 'first line'], ['第二句', 'second line'], ['第三句', 'third line'], ['第四句', 'fourth line']];

export function lotDetail(lot, { lang = 'zh-Hans' } = {}) {
  const say = pick(lang);
  const en = lang === 'en';
  const key = GRADE_KEY(lot.grade['zh-Hans']);
  const poem = lot.poem[lang] ?? lot.poem['zh-Hans'];
  const title = lot.title[lang] ?? lot.title['zh-Hans'];
  const guide = (name) => lot.guidance[name][lang];
  const cite = (index, zhTopic, enTopic) => [
    `依据：签诗${LINE_NAMES[index][0]}「${lot.poem['zh-Hans'][index]}」，放在${zhTopic}上看。`,
    `Basis: the ${LINE_NAMES[index][1]} of the verse, “${poem[index]}”, read for ${enTopic}.`,
  ];
  const advice = (name) => [`建议：${lot.guidance[name]['zh-Hans']}`, `Advice: ${lot.guidance[name].en}`];
  const reading = LOT_READING[key];
  return {
    kind: 'lot',
    overview: say([
      `${LOT_OVERVIEW[key][0]}这支签的气，落在「${lot.title['zh-Hans']}」这幅画面里。`,
      `${LOT_OVERVIEW[key][1]} Its qi gathers in the picture of “${title}”.`,
    ]),
    sections: [
      section('career', lang, cite(1, '事业', 'work'), reading.career, advice('work')),
      section('love', lang, cite(2, '感情', 'relationships'), reading.love, advice('relationships')),
      section('health', lang, cite(0, '身体', 'wellbeing'), reading.health, advice('health')),
      section('wealth', lang, cite(3, '财务', 'money'), reading.wealth, LOT_WEALTH_ADVICE[key]),
      section('people', lang, [
        `依据：签题「${lot.title['zh-Hans']}」与签等「${lot.grade['zh-Hans']}」。`,
        `Basis: the lot title “${title}” and its grade “${lot.grade.en}”.`,
      ], reading.people, advice('general')),
    ],
    extra: say([`出行小记：${lot.guidance.travel['zh-Hans']}`, `On the road: ${lot.guidance.travel.en}`]),
    note: en ? 'A template reading for reflection. Your decisions remain yours.' : '这是模板解读，供你静心参考，决定仍在你自己。',
  };
}

/** Flatten a detail into its sentences, in display order. */
export function detailText(detail) {
  return [
    detail.overview,
    ...detail.sections.flatMap((item) => [item.basis, item.reading, item.advice]),
    detail.extra ?? '',
  ].filter(Boolean);
}
