import './nav.css';

const visited = 'daora-shifu-nav-seen';
document.addEventListener('click', (event) => {
  if (event.target.closest('a.nav-shifu')) sessionStorage.setItem(visited, 'yes');
});

export const journeyNav = [
  ['/space', 'nav.mySpace', '我的空间', 'My Space', '空'],
  ['/ask', 'nav.oneQuestion', '一事一问', 'One Question', '问'],
  ['/chart', 'nav.chart', '命盘', 'My Chart', '盘'],
  ['/fengshui', 'nav.divination', '风水布局，趋吉避凶', 'Feng Shui Layout · Seek the Auspicious', '宅'],
  ['/tongling', 'nav.tongling', '通灵', 'Inner Listening', '灵'],
  ['/ritual', 'nav.ritual', '今日仪式', 'Daily Ritual', '仪'],
  ['/me', 'nav.me', '我的', 'Me', '我'],
  ['/masters', null, '师傅', 'Practitioners', '师'],
];

/** Long names keep their full text; the tail after 「，」 or 「 · 」 folds away on narrow bars. */
export function navLabel(label) {
  const match = String(label).match(/^(.+?)(，| · )(.+)$/);
  return match ? `<span class="nav-main">${match[1]}</span><span class="nav-tail">${match[2]}${match[3]}</span>` : label;
}

export function journeyNavLinks(entries, current, localize, prefix = '', symbols = false) {
  return entries.map(([path, key, zh, en, symbol]) => {
    const active = current === path || current.startsWith(path + '/');
    const seal = path === '/masters';
    const hint = seal && !active && !sessionStorage.getItem(visited)
      ? `<span class="nav-shifu-hint" aria-hidden="true">${localize(null, '真人师傅一对一', 'One-to-one consultation')}<br>
      ${localize(null, '30 分钟 · £25–60 · 示例', '30 minutes · £25–60 · Example')}<br>
      ${localize(null, '先看看介绍，想要时再约', 'Browse profiles and book when ready')}</span>`
      : '';
    return `<a href="${prefix}#${path}" class="${seal ? 'nav-shifu' : ''}${active ? ' nav-current' : ''}" ${active ? 'aria-current="page"' : ''}>
      ${symbols || seal ? `<span class="nav-symbol" aria-hidden="true">${symbol}</span>` : ''}${navLabel(localize(key, zh, en))}${hint}</a>`;
  }).join('');
}
