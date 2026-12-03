import { readingRules } from '../divination/reading-rules.js';
import { TRIGRAMS } from '../divination/core.js';
import { classicByNumber } from '../iching/classic.js';
import { lineTitle } from '../iching/line.js';

/** Local reflection composer. Questions stay in the browser. */
const sensitive = /自杀|自残|想死|轻生|suicid|self[- ]harm|end (?:my|their) life|kill myself/i;
const highStakes =
  /怀孕|流产|医疗|用药|诊断|诉讼|处方|诊疗|投资|破产|pregnan|miscarriage|medical|diagnos|medicat|legal|lawsuit|invest|bankrupt/i;

export function read({ question = '', cast, rules, lang = 'zh-Hans', nameFor = (hex) => hex.name, category = '' }) {
  const en = lang === 'en';
  if (sensitive.test(question))
    return {
      focused: true,
      sections: [
        en
          ? 'This sounds difficult to carry alone. Consider reaching out to someone you trust now.'
          : '这件事一个人承担可能很难。如果可以，现在联系一位你信任的人。',
        en
          ? 'In the UK and Ireland, Samaritans can listen on 116 123. If you are in immediate danger, call local emergency services.'
          : '在英国和爱尔兰，可以致电 Samaritans 116 123 找人听你说。如果有眼前的危险，请联络当地紧急服务。',
      ],
    };
  if (highStakes.test(question))
    return {
      focused: true,
      sections: [
        en
          ? 'A qualified professional can help you work through this question.'
          : '你可以考虑和相关领域的专业人士谈谈。',
        en
          ? 'You might write down what you know and one question you want to ask them.'
          : '可以写下已经知道的情况，再记下一个想请教的问题。',
      ],
    };
  rules ??= readingRules(cast);
  const local = (zh, english) => (en ? english : zh);
  const plain = (entry) => local(entry.explainZh, entry.explainEn);
  const figure = (hex) => {
    const classic = classicByNumber(hex.no);
    return {
      no: hex.no,
      lines: hex.lines,
      name: nameFor(hex),
      judgment: classic.judgment,
      image: classic.image,
      plain: plain(classic),
    };
  };
  const line = (hex, index) => {
    const classic = classicByNumber(hex.no);
    const entry = index === 6 ? classic.special : classic.lines[index];
    const polarity = hex.lines[index] ? 'Yang' : 'Yin';
    return {
      title:
        index === 6
          ? local(entry.title, hex.no === 1 ? 'Use of Nine' : 'Use of Six')
          : local(lineTitle(index, hex.lines[index]), `Line ${index + 1} · ${polarity}`),
      text: entry.text,
      plain: plain(entry),
    };
  };
  const base = figure(cast.base);
  const changed = cast.changed ? figure(cast.changed) : null;
  const moving = cast.moving.map((position) => ({
    ...line(base, position - 1),
    position,
    primary: rules.primary.some(({ no, index }) => no === base.no && index === position - 1),
  }));
  const primary = rules.primary.map(({ no, index }) => {
    const hex = no === base.no ? base : changed;
    if (index === undefined) return { title: hex.name, text: hex.judgment, plain: hex.plain };
    const entry = line(hex, index);
    return { ...entry, title: `${hex.name} · ${entry.title}` };
  });
  const rule = [
    local('没有变爻时，以本卦卦辞为主。', 'With no changing lines, read the original judgement.'),
    local('只有一个变爻时，以这一爻的爻辞为主。', 'With one changing line, read that line.'),
    local(
      '有两个变爻时，两爻都读，先读位置较高的一爻。',
      'With two changing lines, read both, starting with the upper line.',
    ),
    local('有三个变爻时，对照本卦和之卦的卦辞。', 'With three changing lines, read the judgements of both hexagrams.'),
    local(
      '有四个变爻时，读之卦中没有变化的两爻。',
      'With four changing lines, read the two unchanged lines in the changed figure.',
    ),
    local(
      '有五个变爻时，读之卦中唯一没有变化的一爻。',
      'With five changing lines, read the single unchanged line in the changed figure.',
    ),
    rules.primary[0].index === 6
      ? local(
          '乾坤六爻皆变时，读用九或用六。',
          'When all six lines change in Heaven or Earth, read Use of Nine or Use of Six.',
        )
      : local(
          '六爻皆变时，这一卦以之卦卦辞为主。',
          'With all six lines changing, this figure is read through the changed judgement.',
        ),
  ][moving.length];
  const trigramImage = {
    乾: ['天', 'heaven'],
    兑: ['泽', 'a lake'],
    离: ['火', 'fire'],
    震: ['雷', 'thunder'],
    巽: ['风', 'wind'],
    坎: ['水', 'water'],
    艮: ['山', 'a mountain'],
    坤: ['地', 'earth'],
  };
  const [upper, lower] = [cast.base.upper, cast.base.lower].map((key) => {
    const trigram = TRIGRAMS[key];
    return `${trigram.symbol} ${local(...trigramImage[trigram.name])}`;
  });
  const imagery = local(
    `${cast.base.upper}上${cast.base.lower}下：${upper}在上，${lower}在下。先体会这两个意象怎样相遇，再回头看卦辞。`,
    `Picture ${upper} above ${lower}. Sit with how the two images meet before returning to the judgement.`,
  );
  const imageReflection =
    base.no === 39
      ? local(
          '路不好走时，可以先停一停，看看有没有另一条路。',
          'When the path is hard to follow, pause and look for another way around.',
        )
      : '';
  const direction =
    changed && base.no === 39 && changed.no === 46
      ? local(
          '蹇的山水提醒人先看清哪里走不通；升的草木从土里一点点长高。放在一起，可以想想哪里值得先准备，再迈出小步。',
          'The mountain and water suggest noticing where the path is difficult. The rising wood suggests gradual growth. Together they invite you to prepare where you can and take a small step.',
        )
      : changed &&
        local(
          `从「${base.name}」转到「${changed.name}」，可以先看清眼前的处境，再想想后一个卦象提示了什么可尝试的方向。`,
          `Read the shift from ${base.name} to ${changed.name} as a move from taking stock of the present to considering what the second image invites you to try.`,
        );
  const theme =
    base.no === 39 && moving.some(({ position }) => position === 5)
      ? local(
          '九五写到遇事有朋友来，可以想想谁熟悉这件事，愿意和你一起梳理。',
          'The fifth line pictures friends arriving at a hard stretch. Consider who knows the situation and might help you think it through.',
        )
      : local(
          '从主读的白话里，挑出一点和你已知的情况对照。',
          'Choose one idea from the primary explanation and compare it with what you have observed.',
        );
  const reflection = local(
    `对于${category ? `「${category}」方面的` : ''}问题「${question}」，可以把「${primary[0].title}」当成一个观察角度。${theme} 接下来，写下一件可以用事实检验的小事。`,
    `For your ${category ? `${category.toLowerCase()} ` : ''}question “${question}”, use ${primary[0].title} as a prompt. ${theme} Then choose a small step that could tell you more.`,
  );
  const workQuestion = category === local('事业', 'Work');
  const advice = [
    workQuestion
      ? local(
          '写下目前工作中想保留的一点，以及想调整的一点。',
          'Write down one thing you want to keep about your current work and one thing you would change.',
        )
      : local(
          '写下一条已经知道的事实和一个还想弄清的问题。',
          'Write down one fact you know and one thing you want to find out.',
        ),
    local(
      '请一位了解这件事的人，帮你看看还有哪些选择。',
      'Ask someone familiar with the situation what other options they see.',
    ),
    local('选一个可以调整的小步骤，做完再回看。', 'Try one small, reversible step and review how it went.'),
  ];
  const quiet = local(
    '停一会儿，自然呼吸三次，再问自己此刻最需要弄清什么。',
    'Pause for three comfortable breaths, then ask what you most need to clarify right now.',
  );
  return {
    focused: false,
    base,
    changed,
    moving,
    primary,
    rule,
    imagery: `${imagery} ${imageReflection}`.trim(),
    direction,
    reflection,
    advice,
    quiet,
    sections: [reflection, ...advice],
  };
}
