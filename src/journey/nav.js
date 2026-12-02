export const journeyNav = [
  ['/space', 'nav.mySpace', '我的空间', 'My Space', '空'],
  ['/ask', 'nav.oneQuestion', '一事一问', 'One Question', '问'],
  ['/chart', 'nav.chart', '命盘', 'My Chart', '盘'],
  ['/divination', 'nav.divination', '占卜', 'Divination', '卜'],
  ['/tongling', 'nav.tongling', '通灵', 'Inner Listening', '灵'],
  ['/ritual', 'nav.ritual', '今日仪式', 'Daily Ritual', '仪'],
  ['/me', 'nav.me', '我的', 'Me', '我'],
  ['/masters', null, '师傅', 'Practitioners', '师'],
];

export function journeyNavLinks(entries, current, localize, prefix = '', symbols = false) {
  return entries.map(([path, key, zh, en, symbol]) => {
    const active = current === path || current.startsWith(path + '/');
    const seal = path === '/masters';
    const hint = seal && !active ? ` title="${localize(null, '一对一咨询 · 查看师傅', 'One-to-one consultations · Browse practitioners')}"` : '';
    return `<a href="${prefix}#${path}" class="${seal ? 'nav-shifu' : ''}${active ? ' nav-current' : ''}" ${active ? 'aria-current="page"' : ''}${hint}>
      ${symbols || seal ? `<span aria-hidden="true">${symbol}</span>` : ''}${localize(key, zh, en)}</a>`;
  }).join('');
}
