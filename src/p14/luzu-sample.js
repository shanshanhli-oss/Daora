/**
 * 吕祖灵签 · SAMPLE SET (签 1–5 of 100), pending Holly's review.
 *
 * Source: the traditional 吕祖灵签 text as published by 道音文化 (daoisms.com.cn, 「吕祖灵签（1-5）」, 2011-10-13),
 * cross-checked against 普玄精舍 Po Yuen Taoist Society (poyuentaoist.org, 签 1) and 今日查 (jinricha.com, 「又曰」
 * lines for 签 1–5). The 签文 and 又曰 below are copied from that text, not written by us. Known variant:
 * 签 2 line 3 reads 「龙虎相翻生定数」 (道音文化) or 「龙虎相争生定数」 (腾讯文库 copy).
 * The edition and licence of a complete 100-签 set are still to be confirmed before the full set ships.
 *
 * The traditional set carries no fixed 上/中/下 label in these sources. The soft chip (`grade`) is DAORA's gentle
 * reading of each 签's own 卦象 line, and `plain` is DAORA's plain-language reflection. Both are ours, marked as such,
 * and need Holly's review. 凶 never appears in a headline.
 */
export const LUZU_SOURCE = {
  zh: '吕祖灵签 · 示例 5 签（共 100 签）· 签文据道音文化刊本，待审定',
  en: 'Lü Zu oracle · sample of 5 (of 100) · verse from the 道音文化 text, pending review',
  url: 'https://www.daoisms.com.cn/2011/10/13/77489/',
  sample: true,
};
// Gentle level chips (proposal §4).
export const GRADES = {
  shun: ['上上签 · 顺', 'Upper · Flowing'],
  jin: ['上签 · 宜进', 'Good · Step forward'],
  shou: ['中签 · 宜守', 'Middle · Hold steady'],
  huan: ['静签 · 宜缓', 'Quiet · Go slowly'],
};
export const LUZU_SAMPLE = [
  {
    no: 1, title: '古人 · 王母祝寿',
    verse: ['蓬莱东阁玉桃香', '顺水行舟仙赐方', '宜男正好图全计', '不必他方卜地长'],
    youyue: ['占得鳌头百事成', '逢迎到处不须疑', '从兹修省能方便', '福禄绵绵自可期'],
    guaxiang: '见龙在田。利见大人。',
    grade: 'shun',
    plain: '顺风顺水的一天。好事来时，也记得稳一点、多自省，福气才走得长。',
    plainEn: 'A day with the current behind you. When good things come, stay steady and reflective so they last.',
  },
  {
    no: 2, title: '古人 · 潜龙变化',
    verse: ['潜藏自有光明日', '守耐无如待丙丁', '龙虎相翻生定数', '春风一转渐飞惊'],
    youyue: ['贵人相逢更可期', '好将短事从长事', '忠信考悌人之本', '惟尔一生殊不愧'],
    guaxiang: '万事待时。自可光明。',
    grade: 'shou',
    plain: '像潜在水里的龙，时候未到就先养着。把手边的事做踏实，时机一转自然顺。',
    plainEn: 'Like a dragon resting in deep water: wait for the right moment. Do the near work well and the turn will come.',
  },
  {
    no: 3, title: '古人 · 唐明王游月殿',
    verse: ['明月当三五', '天地自无私', '一阳来已复', '得意在秋时'],
    youyue: ['牡丹富贵足称王', '极盛还虞未久长', '凡事总须留後步', '与奢宁俭乃为藏'],
    guaxiang: '凡事不可相争。万事以忍气为妙。',
    grade: 'shou',
    plain: '月满时也留一步余地。今天少争一句，多留一点，比用尽全力更好。',
    plainEn: 'Even a full moon leaves room. Today, one less argument and a little held in reserve serve you better.',
  },
  {
    no: 4, title: '古人 · 唐三藏取经',
    verse: ['正大有鬼神之助', '吉祥成忠厚之报', '不怕邪魔小崇', '只看秋收冬藏'],
    youyue: ['人心叵测却难防', '幸有神明监在旁', '若使坚持心不改', '一生偃蹇理应当'],
    guaxiang: '乃险中有救。',
    grade: 'shou',
    plain: '路上会有些波折，但心正就有人相助。守住本心，慢慢走，收获在后头。',
    plainEn: 'There may be bumps on the way, but an honest heart finds help. Keep to it and walk steadily; the harvest comes later.',
  },
  {
    no: 5, title: '古人 · 亢龙得水',
    verse: ['柔顺而静', '坤之六爻皆吉', '阴盛於阳', '不怕亢龙之悔', '若此消息', '只待羊兔相宜'],
    youyue: ['秋禾春麦应时收', '勤种勤耕乃有期', '不料惰农期逸获', '一无获始知迟'],
    guaxiang: '占者隋遇而安。不可强为也。',
    grade: 'huan',
    plain: '今天宜柔、宜静，不必用力推。照常耕种，该来的会按时节来。',
    plainEn: 'A day for softness and calm, not pushing. Keep tending as usual; what is due will come in its season.',
  },
];
