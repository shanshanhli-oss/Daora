/** 一事一问 method order. Built methods come first, 即将推出 ones after, 师傅 always last. Only built ones can be 推荐. */
export const BUILT = ['meihua', 'bazi', 'ziwei', 'qimen', 'hepan'];
export const SOON = [];

/** Plain, explainable keyword rules (no AI verdicts). */
function relevance({ question = '', topic = '', people = [] }) {
  const q = question;
  const hits = [];
  const add = (m) => { if (!hits.includes(m)) hits.push(m); };
  if (people.some((p) => p !== 'self')) add('hepan');
  // 今年/明年/这几年 are life-stage questions → 紫微 and 八字. 奇门 answers near-term timing and direction.
  if (/今年|明年|这几年|后年|this year|next year/i.test(q)) { add('ziwei'); add('bazi'); }
  if (/什么时候|何时|哪天|这周|下周|这个月|下个月|往哪|方位|方向|出行|出门|when|which way/i.test(q)) add('qimen');
  if (/工作|搬|迁|住|换城市|出国|要不要.*(去|换)|job|move/i.test(q) || ['工作', '住处'].includes(topic)) add('ziwei');
  if (/适合|一辈子|性格|大运|years|suit|工作|job/i.test(q) || topic === '工作') add('bazi');
  return hits;
}

/** { order, recs }: order lists every method; recs are the built methods worth suggesting (never unbuilt ones). */
export function methodOrder(draft = {}) {
  const hits = relevance(draft);
  const builtHits = hits.filter((m) => BUILT.includes(m));
  const recs = [...builtHits, ...(builtHits.includes('meihua') ? [] : ['meihua'])].slice(0, 2);
  const rank = (list) => [...list].sort((a, b) => {
    const ra = recs.includes(a) ? recs.indexOf(a) : hits.includes(a) ? 10 + hits.indexOf(a) : 100 + list.indexOf(a);
    const rb = recs.includes(b) ? recs.indexOf(b) : hits.includes(b) ? 10 + hits.indexOf(b) : 100 + list.indexOf(b);
    return ra - rb;
  });
  return { order: [...rank(BUILT), ...rank(SOON), 'shifu'], recs };
}
/** Back-compat: the recommended methods, then 师傅. */
export const recommend = (draft) => [...methodOrder(draft).recs, 'shifu'];
