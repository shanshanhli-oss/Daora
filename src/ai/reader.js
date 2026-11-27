/** Local reflection composer. Questions stay in the browser. */
const sensitive = /自杀|自残|想死|轻生|suicid|self[- ]harm|end (?:my|their) life|kill myself/i;
const highStakes =
  /怀孕|流产|医疗|用药|诊断|诉讼|处方|诊疗|投资|破产|pregnan|miscarriage|medical|diagnos|medicat|legal|lawsuit|invest|bankrupt/i;

export function read({ question = '', cast, rules, lang = 'zh-Hans', glossary }) {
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
  const leading = glossary.find(({ no }) => no === (rules.primary[0]?.no ?? cast.base.no));
  return {
    focused: false,
    sections: [
      en
        ? `You might use ${leading.name_en} as a prompt for reflection.`
        : `可以把「${leading.zh}」当作一个思考的起点。`,
      en
        ? 'It may help to separate what you know from what you still want to understand.'
        : '可以先区分已经知道的情况，与仍待了解的部分。',
      en
        ? 'You might take a moment to write down one gentle step you can take.'
        : '可以考虑留出片刻，写下一件自己可以温和推进的事。',
      en ? 'Which choice would leave a little more room for you and others?' : '哪一种做法能给自己和他人多留一点余地？',
    ],
  };
}
