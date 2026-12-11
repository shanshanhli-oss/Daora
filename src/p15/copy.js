/** Pass 15 gentle copy (问道罗浮 rulings 2026-12-11). Classical names appear only inside [data-classical] 专业层 blocks. */
export const PALACE_PLAIN = {
  命宫: '你自己：性情与做事的方式', 兄弟宫: '兄弟姐妹、同辈与合作的人', 夫妻宫: '亲密关系与相处方式', 子女宫: '与亲近的人、与创造的缘分',
  财帛宫: '赚钱与用钱的习惯', 疾厄宫: '身体与精神的状态，多留意作息节奏', 迁移宫: '外出、变动与在外的际遇', 交友宫: '朋友、同事与人际往来',
  官禄宫: '事业、学业与做事的舞台', 田宅宫: '家宅、居所与安定感', 福德宫: '内心的安适、兴趣与精神生活', 父母宫: '长辈、上级与文书往来',
};
export const STAR_PLAIN = {
  紫微: '稳重有主见，愿意担当', 天机: '思路灵活，善于谋划', 太阳: '热心外放，乐于照顾人', 武曲: '务实果断，重执行', 天同: '温和随缘，懂得生活',
  廉贞: '有原则，也有分寸感', 天府: '稳健包容，善于守成', 太阴: '细腻内敛，重安稳', 贪狼: '兴趣广，善交际', 巨门: '善言辨，爱追根究底',
  天相: '公道周到，善协调', 天梁: '有照顾人的心，喜欢讲道理', 七杀: '有冲劲，敢开新局', 破军: '敢于改变，喜欢重新开始',
};
export const MUTAGEN_PLAIN = { 禄: '顺势', 权: '担当', 科: '条理与名声', 忌: '在意' };
export const HARSH_STARS = ['擎羊', '陀罗', '火星', '铃星', '地空', '地劫'];
export const EMPTY_PALACE = '弹性大、受外部与对宫影响明显';
/** Dao Way topic table: primary palace + its two companions (三方四正 is drawn from the primary). */
export const ZIWEI_TOPICS = [
  [/感情|恋|婚|伴侣|对象/, '感情', '夫妻宫', ['福德宫', '命宫']],
  [/工作|事业|升职|跳槽|老板|job|work/i, '事业', '官禄宫', ['命宫', '迁移宫']],
  [/钱|财|收入|投资|money/i, '财运', '财帛宫', ['福德宫', '田宅宫']],
  [/学|考|读书|论文|study|exam/i, '学业', '官禄宫', ['命宫', '父母宫']],
  [/身体|健康|睡|累|health/i, '健康', '疾厄宫', ['命宫', '福德宫']],
  [/朋友|同事|人际|社交|friend/i, '人际', '交友宫', ['兄弟宫', '迁移宫']],
  [/家|房|住|搬家|home/i, '家宅', '田宅宫', ['父母宫', '兄弟宫']],
  [/出行|出国|变动|换城市|搬|travel|move/i, '变动', '迁移宫', ['命宫']],
];
const TOPIC_CHIP = { 感情: '感情', 工作: '事业', 身体: '健康', 住处: '家宅', 家人: '家宅' };
export function ziweiTopic({ topic = '', question = '' } = {}) {
  const chip = TOPIC_CHIP[topic];
  const row = ZIWEI_TOPICS.find((r) => r[1] === chip) || ZIWEI_TOPICS.find((r) => r[0].test(question));
  return row ? { topic: row[1], palace: row[2], with: row[3] } : { topic: '整体', palace: '命宫', with: ['迁移宫', '官禄宫'] };
}
// 奇门
export const STAR_GLOSS = { 天蓬: '蓄藏', 天任: '稳厚', 天冲: '果行', 天辅: '文辅', 天英: '明亮', 天芮: '积微', 天柱: '言辨', 天心: '筹谋', 天禽: '中正' };
export const DOOR_GLOSS = { 休门: '休整', 生门: '生长', 伤门: '耗力', 杜门: '守静', 景门: '显明', 死门: '收束', 惊门: '留心', 开门: '开启' };
export const DOOR_NOTE = {
  休门: '宜休整、调养，慢一点也无妨', 生门: '有生长之意，适合培育、经营', 伤门: '耗力之象，量力而行', 杜门: '宜守静、内省，先把细节理清',
  景门: '显明之象，利文书、学习与表达', 死门: '适合收尾、静守，不宜强推新事', 惊门: '留心细节与沟通，稳住再动', 开门: '开启之象，适合开新局、谈事情',
};
export const GOD_GLOSS = { 值符: '主心骨', 腾蛇: '思虑', 太阴: '暗中筹划', 六合: '联结', 白虎: '刚劲', 玄武: '隐微', 九地: '稳守', 九天: '高远' };
export const MARK_GLOSS = { 空亡: '留白', 门迫: '受阻', 击刑: '受阻', 马星: '动象' };
export const LUOSHU_ROWS = [[4, 9, 2], [3, 5, 7], [8, 1, 6]];
export const QIMEN_TOPIC_LABEL = { 景门: '学业与文书', 生门: '财与住处', 开门: '工作', 六合: '感情与家人', 天芮: '作息与节奏', 马星: '出行与变动', 时干: '这件事本身' };
export const html = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const MARK_ZIWEI = '<svg class="p15-mark" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2.5" y="2.5" width="19" height="19" rx="2"/><path d="M7.25 2.5v19M16.75 2.5v19M2.5 7.25h19M2.5 16.75h19"/><rect x="7.25" y="7.25" width="9.5" height="9.5" fill="var(--seal-fill,#fff)" stroke="none"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/></svg>';
export const MARK_QIMEN = '<svg class="p15-mark" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2.5" y="2.5" width="19" height="19" rx="2"/><path d="M8.83 2.5v19M15.17 2.5v19M2.5 8.83h19M2.5 15.17h19"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/></svg>';
