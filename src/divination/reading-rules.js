/** Zhu Xi, Yixue qimeng, Kaobian zhan. Indices are bottom-first. */
export function readingRules(cast) {
  const base = cast.base.no;
  const changed = cast.changed?.no;
  const moving = cast.lines.flatMap((line, index) => (line.moving ? [index] : []));
  const still = cast.lines.flatMap((line, index) => (line.moving ? [] : [index]));
  const line = (no, index) => ({ no, index });
  const judgement = (no) => ({ no });
  switch (moving.length) {
    case 0:
      return { primary: [judgement(base)] };
    case 1:
      return { primary: [line(base, moving[0])], reference: judgement(changed) };
    case 2:
      return { primary: [...moving].reverse().map((index) => line(base, index)) };
    case 3:
      return { primary: [judgement(base), judgement(changed)] };
    case 4:
    case 5:
      return { primary: still.map((index) => line(changed, index)) };
    default:
      return { primary: [base === 1 || base === 2 ? line(base, 6) : judgement(changed)] };
  }
}
