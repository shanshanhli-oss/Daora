export const journeyNav = [
  ['/space', 'nav.mySpace', '我的空间', 'My Space', '道'],
  ['/ask', 'nav.oneQuestion', '一事一问', 'One Question', '问'],
  ['/chart', 'nav.chart', '命盘', 'My Chart', '盘'],
  ['/divination', 'nav.divination', '占卜', 'Divination', '卜'],
  ['/tongling', 'nav.tongling', '通灵', 'Inner Listening', '灵'],
  ['/ritual', 'nav.ritual', '今日仪式', 'Daily Ritual', '仪'],
  ['/masters', null, '师傅', 'Practitioners', '师'],
  ['/me', 'nav.me', '我的', 'Me', '我'],
];

export function journeyNavLinks(entries, current, localize, prefix = '', symbols = false) {
  return entries.map(([path, key, zh, en, symbol]) => {
    const active = current === path || current.startsWith(path + '/');
    return `<a href="${prefix}#${path}" ${active ? 'class="nav-current" aria-current="page"' : ''}>
      ${symbols ? `<span aria-hidden="true">${symbol}</span>` : ''}${localize(key, zh, en)}</a>`;
  }).join('');
}
