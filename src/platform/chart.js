import { displayName } from '../p13/person.js';
import { detailView } from './detail-view.js';
import { baziDetail } from '../ai/detail.js';
import { Solar } from 'lunar-javascript';
import { chartLinks, lifeStage, minorCycles, solarMonths, symbolicNotes } from '../divination/chart-details.js';
import { dayunCurve, phaseWeights } from '../divination/dayun.js';
import { comparisonLine, startCopy, ukClockNote } from '../divination/clock-copy.js';
import { HIDDEN_STEMS } from '../bazi.js';
import { BRANCH_ELEMENT, STEM_ELEMENT } from '../divination/core.js';
import './chart-shared.css';
import './chart-journey.css';
import { linSample } from './data/lin-sample.js';
import stars from './assets/bg-ink-stars.jpg';
import { english, ganzhi, html, sound, term, termLabel, tr } from './format.js';

const positions = [
  ['year', '年', 'Year'],
  ['month', '月', 'Month'],
  ['day', '日', 'Day'],
  ['hour', '时', 'Hour'],
];
const phases = [
  ['木', 'Wood', '│', '#6dbe8f'],
  ['火', 'Fire', '△', '#e8806a'],
  ['土', 'Earth', '□', '#be8a5c'],
  ['金', 'Metal', '○', '#f5a623'],
  ['水', 'Water', '≋', '#7fa8dc'],
];
export const phase = (key) => {
  const [zh, en, mark, colour] = phases.find(([item]) => item === key);
  return `<span class="phase" style="--phase:${colour}">${mark} ${tr(zh, en)}</span>`;
};

const masters = (topic, en, from = 'mingpan') => {
  const query = new URLSearchParams({ shushu: '八字命盘', topic, from, ref: '' });
  return `<a class="quiet" href="#/masters?${query}">${tr('找师傅聊聊', 'Talk with a practitioner')} · ${tr(topic, en)}</a>`;
};
export const phaseColour = (key) => phases.find(([id]) => id === key)?.[3] ?? '#c9bfa8';
export const coloured = (value, element) =>
  `<span style="--pillar-colour:${phaseColour(element)}" class="pillar-character">${ganzhi(value)}</span>`;
/** The 四柱 cards used by every chart: the main 命盘, saved profiles, the 师傅 view and 合盘. */
export function heroPillars(chart) {
  return `<div class="hero-pillars" aria-label="${tr('四柱', 'Four pillars')}">${positions.map(([key, zh, en]) => {
    const pillar = chart.pillars[key];
    return `<div class="hero-pillar" data-pillar="${key}"><small>${tr(zh + '柱', en)}</small>
      <small class="pillar-god">${chart.tenGods[key] ? termLabel(chart.tenGods[key]) : '—'}</small>
      ${coloured(pillar?.[0], STEM_ELEMENT[pillar?.[0]])}
      ${coloured(pillar?.[1], BRANCH_ELEMENT[pillar?.[1]])}
      <small class="pillar-hidden">${chart.hidden[key]?.map(({ stem }) => ganzhi(stem)).join(' · ') ?? '—'}</small></div>`;
  }).join('')}</div>`;
}
const panel = (title, content) => `<section class="paper"><h2>${title}</h2>${content}</section>`;
const estimate = () => `<small class="muted">${tr('按三柱估算', 'Estimated from three pillars')}</small>`;
const temperaments = {
  甲: [
    '向上生长的乔木，愿意为长远的事扎根。',
    'a tree growing upright, willing to put down roots for something that takes time.',
  ],
  乙: [
    '有韧性的藤蔓，能在不同环境里找到向上的路。',
    'a supple vine, finding a way to grow through changing conditions.',
  ],
  丙: ['晨光，擅长照见方向，也愿意让别人看清。', 'morning light, able to see a direction and help others see it.'],
  丁: [
    '一盏灯，留意细节，也能照亮一小处地方。',
    'a lamp, attentive to detail and able to make a small space brighter.',
  ],
  戊: ['山石，喜欢把事情一点点做扎实。', 'mountain stone, drawn to making things steady one step at a time.'],
  己: ['田土，善于给事物留出可以生长的空间。', 'cultivated earth, making room for things to grow.'],
  庚: ['经锻打的金，擅长分辨轻重、作出取舍。', 'worked metal, able to weigh priorities and make choices.'],
  辛: ['细工打磨的金，留意分寸与细节。', 'finely worked metal, attentive to detail and proportion.'],
  壬: ['行水，乐于在不同方向之间找到连通。', 'flowing water, able to find connections between different paths.'],
  癸: ['润物的细雨，善于在安静里观察和体会。', 'gentle rain, bringing quiet attention and care.'],
};
function temperament(chart) {
  const [zh, en] = temperaments[chart.pillars.day[0]];
  return tr('传统上常形容日主像' + zh, 'Tradition likens the day master to ' + en);
}

const fillTime = () =>
  tr(
    '补上出生时辰后，可以再看看时柱带来的变化。',
    'Add your birth time to explore what the hour pillar brings to the chart.',
  );

export function pillarsTable(chart, { compact = false } = {}) {
  const chartTerm = compact ? termLabel : term;
  const pillarLabel = (value) => (compact ? html(value ?? '—') : ganzhi(value));
  const row = (label, render) =>
    `<tr><th scope="row">${label}</th>${positions.map(([key]) => `<td>${render(key)}</td>`).join('')}</tr>`;
  const marks = symbolicNotes(chart.pillars);
  return `<div class="table-scroll"><table>
    <thead><tr><th scope="col">${compact ? tr('四柱', 'Pillars') : tr('生辰', 'Birth')}</th>${positions.map(([, zh, en]) => `<th scope="col">${tr(zh, en)}</th>`).join('')}</tr></thead>
    <tbody>${row(tr('干神', 'Stem relationship'), (key) => (chart.tenGods[key] ? chartTerm(chart.tenGods[key]) : '—'))}
    ${row(chartTerm('天干'), (key) => `${compact ? `<strong>${pillarLabel(chart.pillars[key]?.[0])}</strong>` : coloured(chart.pillars[key]?.[0], STEM_ELEMENT[chart.pillars[key]?.[0]])}`)}
    ${row(chartTerm('地支'), (key) => `${compact ? `<strong>${pillarLabel(chart.pillars[key]?.[1])}</strong>` : coloured(chart.pillars[key]?.[1], BRANCH_ELEMENT[chart.pillars[key]?.[1]])}`)}
    ${row(chartTerm('藏干'), (key) => chart.hidden[key]?.map(({ stem }) => pillarLabel(stem)).join(' · ') ?? '—')}
    ${
      compact
        ? '</tbody></table></div>'
        : `
    ${row(tr('支神', 'Hidden-stem relationships'), (key) => chart.hidden[key]?.map(({ god }) => term(god)).join(' ') ?? '—')}
    ${row(term('纳音'), (key) => sound(chart.naYin[key], chart.pillars[key]))}</tbody>
  </table></div>
  <details><summary>${tr('展开专业行', 'Show traditional details')}</summary>
  <div class="table-scroll"><table><tbody>
  ${row(term('空亡'), (key) => ganzhi(chart.voids[key]))}
  ${row(term('星运'), (key) => (chart.pillars[key] ? term(lifeStage(chart.pillars.day[0], chart.pillars[key][1])) : '—'))}
  ${row(term('自坐'), (key) => (chart.pillars[key] ? term(lifeStage(...chart.pillars[key])) : '—'))}
  ${row(term('神煞'), (key) => marks[key].map(term).join(' ') || '—')}</tbody></table></div></details>${masters('四柱', 'Four pillars')}`
    }`;
}

function overview(chart, approximate) {
  const dayStem = chart.pillars.day[0];
  return `<section class="paper chart-overview"><span class="chart-colophon" aria-hidden="true">${tr('总览', 'Overview')}<i>${tr('览', 'O')}</i></span>
    <h2>${tr('一眼看懂', 'At a glance')}</h2>
    ${approximate ? estimate() : ''}
    <p>${term('日主')} · ${ganzhi(dayStem)} · ${phase(STEM_ELEMENT[dayStem])}</p>
    <p>${temperament(chart)}</p>
    ${approximate ? `<p>${fillTime()}</p>` : ''}
    ${masters('总览', 'Overview')}</section>`;
}

/** The 五行 distribution panel, shared by every chart view. */
export function elements(chart, approximate, { link = true, title } = {}) {
  const seasonal = {
    1.6: ['当令', 'In season'],
    1.3: ['得助', 'Rising'],
    1: ['休养', 'At rest'],
    0.7: ['受制', 'Held back'],
    0.4: ['气敛', 'Gathered in'],
  };
  const reference = [
    [50, 9],
    [89, 38],
    [75, 84],
    [25, 84],
    [11, 38],
  ];
  const toSvg = (points) => points.map(([x, y]) => `${x},${y}`).join(' ');
  const largest = Math.max(...Object.values(chart.strength.scores));
  const shape = reference.map(([x, y], i) => {
    const ratio = 0.2 + (0.8 * chart.strength.scores[phases[i][0]]) / largest;
    return [50 + (x - 50) * ratio, 50 + (y - 50) * ratio];
  });
  return panel(
    title ?? term('五行'),
    `${approximate ? estimate() : ''}
    <svg class="wuxing" viewBox="0 0 100 100" aria-hidden="true">
      <polygon class="generating" points="${toSvg(reference)}"/>
      <polygon class="controlling" points="${toSvg([0, 2, 4, 1, 3].map((i) => reference[i]))}"/>
      <polygon class="balance" points="${toSvg(shape)}"/>
      ${reference.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="2" fill="${phases[i][3]}"${chart.strength.scores[phases[i][0]] ? '' : ' opacity=".45"'}/>`).join('')}
    </svg>
    <ol class="phase-cycle">${phases
      .map(([key]) => {
        const [zh, en] = seasonal[chart.strength.weights[key]];
        return `<li${chart.strength.scores[key] ? '' : ' data-quiet'}>${phase(key)}<small>${tr(zh, en)}</small></li>`;
      })
      .join('')}</ol>
    <p class="muted">${tr('天干、藏干与季节一并看，五行相生依木、火、土、金、水而行。', 'The reading considers stems, hidden stems and the season. Wood, Fire, Earth, Metal and Water form the generating cycle.')}</p>
    ${link ? masters('五行', 'Five phases') : ''}`,
  );
}

function relationships(chart, approximate) {
  const gods = [
    ['比肩', '劫财'],
    ['食神', '伤官'],
    ['偏财', '正财'],
    ['七杀', '正官'],
    ['偏印', '正印'],
  ];
  const weights = Object.fromEntries(gods.flat().map((god) => [god, 0]));
  for (const [key, pillar] of Object.entries(chart.pillars)) {
    if (!pillar) continue;
    if (key !== 'day') weights[chart.tenGods[key]] += 1;
    for (const { stem, god } of chart.hidden[key]) {
      weights[god] += HIDDEN_STEMS[pillar[1]].find(([item]) => item === stem)[1] / 10;
    }
  }
  const largest = Math.max(...Object.values(weights));
  return panel(
    term('十神'),
    `${approximate ? estimate() : ''}<div class="god-grid">${gods
      .flat()
      .map(
        (god) =>
          `<div>${term(god)} <small>${
            weights[god] >= largest * 0.6
              ? tr('较显', 'More prominent')
              : weights[god]
                ? tr('有见', 'Present')
                : tr('气淡一些', 'Quieter qi')
          }</small>
      <div class="god-scale" aria-hidden="true"><span style="--weight:${(weights[god] / largest) * 100}%"></span></div></div>`,
      )
      .join('')}</div>
    ${masters('十神', 'Ten relationships')}`,
  );
}

function pattern(chart, approximate) {
  const useful = Object.keys(phaseWeights(chart)).find((key) => phaseWeights(chart)[key] === 2);
  return panel(
    tr('格局喜用', 'Pattern and balancing phases'),
    `
    ${approximate ? `${estimate()} <small>${tr('仅供参考', 'For reflection')}</small>` : ''}
    <p class="muted">${tr('一种看法 · 流派不一', 'One interpretation · Schools differ')}</p>
    <p>${tr('用神（扶抑取用）', 'Useful element (balancing method)')} · ${phase(useful)}</p>
    ${masters('格局喜用', 'Balancing phases')}`,
  );
}

const stepWords = (y) =>
  y >= 0.6
    ? tr('气顺舒展', 'A more open rhythm')
    : y >= 0.3
      ? tr('渐见舒展', 'Room to open')
      : y > -0.3
        ? tr('平稳持守', 'A steady rhythm')
        : tr('缓步涵养', 'A quieter rhythm');

function timeline(chart, approximate, nominal) {
  if (!chart.luck)
    return panel(
      tr('大运', 'Ten-year cycles'),
      `<p>${tr('请在生辰设置中选择性别，即可排列大运。', 'Choose a sex in Birth details to calculate your ten-year cycles.')}</p>`,
    );
  const cycleWidth = 172;
  const width = chart.luck.cycles.length * cycleWidth;
  const height = 148;
  const values = dayunCurve(chart);
  const points = values.map(([first, second], i) => [cycleWidth * (i + 0.5), 62 - ((first + second) / 2) * 34]);
  const segments = points.flatMap(([x, y], i) => [
    [x - cycleWidth / 4, 62 - values[i][0] * 34],
    [x, y],
    [x + cycleWidth / 4, 62 - values[i][1] * 34],
  ]);
  const path = segments
    .map(([x, y], index) => {
      if (index === 0) return `M ${x} ${y}`;
      const [prevX, prevY] = segments[index - 1];
      const mid = (x + prevX) / 2;
      return `C ${mid} ${prevY}, ${mid} ${y}, ${x} ${y}`;
    })
    .join(' ');
  const today = new Date().toISOString().slice(0, 10);
  const active = chart.luck.cycles.findLastIndex((cycle) => cycle.starts.slice(0, 10) <= today);
  const aria = tr('大运走势', 'Ten-year cycle curve');
  const coordinates = (cycle) =>
    tr(
      `${cycle.startAge + Number(nominal)}岁 · ${cycle.startYear}`,
      `Age ${cycle.startAge + Number(nominal)} · ${cycle.startYear}`,
    );
  return panel(
    tr('大运', 'Ten-year cycles'),
    `
    <p>${startCopy(chart.luck, approximate, english)}</p>
    ${
      !approximate && chart.luck.totalMinutes < 1440
        ? `<details><summary>${tr('为何起运较早？', 'Why does the cycle start so soon?')}</summary>
      <p>${tr('出生离节气交接只有几分钟，按三天折一年，折下来不到一天。', 'The birth was a few minutes from the solar term boundary. At three days to one year, the resulting interval is under one day.')}</p></details>`
        : ''
    }
    <div class="cycle-scroll" tabindex="0" aria-label="${aria}">
      <div class="cycle-track" style="--cycle-width:${cycleWidth}px;--track-width:${width}px">
        <svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true">
          <path d="${path}"/>
        </svg>
        ${points
          .map(
            ([x, y], i) => `<div class="cycle-point" style="--point-x:${x}px;--point-y:${y}px">
          <button class="cycle-node" type="button" data-cycle="${i}" aria-label="${coordinates(chart.luck.cycles[i])}" aria-pressed="false"><span></span></button>
          <small>${coordinates(chart.luck.cycles[i])}</small></div>`,
          )
          .join('')}
        <div class="cycle-cards">${chart.luck.cycles
          .map(
            (
              cycle,
              index,
            ) => `<button class="cycle-card" data-cycle="${index}" data-current="${index === active}" aria-pressed="false">
          <strong>${ganzhi(cycle.ganZhi)}</strong><small>${cycle.startYear}–${cycle.endYear}</small>
          <span>${stepWords(values[index][0])}<br>${stepWords(values[index][1])}</span></button>`,
          )
          .join('')}</div>
      </div>
    </div>${masters('大运', 'Ten-year cycles')}`,
  );
}

function transits(chart, input) {
  const now = new Date();
  const lunar = Solar.fromDate(now).getLunar();
  const currentYear = now.getFullYear();
  const years = Array.from({ length: 11 }, (_, i) => currentYear - 5 + i);
  const yearCards = years
    .map((year) => {
      const yearPillar = Solar.fromYmd(year, 7, 1).getLunar().getYearInGanZhiExact();
      return `<span>${year} · ${ganzhi(yearPillar)}</span>`;
    })
    .join('');
  const clash =
    currentYear === 2026 &&
    lunar.getYearInGanZhiExact()[0] === '丙' &&
    chart.pillars.month[0] === '壬' &&
    chart.pillars.day[0] === '辛'
      ? `<details><summary>${tr('丙壬冲 · 直言与规矩之间要拿捏', 'Bǐng–Rén clash · Finding the balance between speaking plainly and observing the rules')}</summary>
      <p>${tr('2026 年流年天干丙，与月干壬相冲。壬对辛是伤官，代表才华与直言；丙是正官，代表规则与职责。古称『伤官见官』，传统上提醒这一年说话做事与规矩之间要多拿捏。把锋芒用在作品和专业上最好。', 'In 2026 the year stem Bǐng clashes with the month stem Rén. For Xīn, Rén is Shāng Guān, the Free Voice, associated with talent and frank speech. Bǐng is the Direct Officer, associated with rules and duties. Tradition calls this “the Free Voice meets the Officer” and suggests care in how you speak and act around rules. You might channel that directness into your work.')}</p></details>`
      : '';
  const monthly = solarMonths(currentYear)
    .map(
      (month) => `<li><strong>${ganzhi(month.pillar)}</strong>
    <span>${tr(month.name, month.en)}</span><time datetime="${month.day}">${month.day}</time></li>`,
    )
    .join('');
  const minor = minorCycles(chart, Number(input.date.slice(0, 4)));
  const cycle = chart.luck?.cycles.findLast((item) => item.starts <= now.toISOString().slice(0, 16).replace('T', ' '));
  const natal = positions.map(([key, zh, en]) => [tr(zh, en), chart.pillars[key]]);
  const flow = [
    [tr('大运', 'Ten-year cycle'), cycle?.ganZhi],
    [tr('流年', 'Year'), lunar.getYearInGanZhiExact()],
    [tr('流月', 'Month'), lunar.getMonthInGanZhiExact()],
    [tr('今日', 'Today'), lunar.getDayInGanZhi()],
  ];
  const columns = (rows) =>
    rows.map(([label, pillar]) => `<div><span>${label}</span><strong>${ganzhi(pillar)}</strong></div>`).join('');
  const board = `<fieldset class="flow-board"><legend>${tr('本命与运势', 'Birth pillars and current cycles')}</legend>
    <input id="natal-flow" type="radio" name="flow" checked><label for="natal-flow">${tr('本命', 'Birth pillars')}</label>
    <input id="active-flow" type="radio" name="flow"><label for="active-flow">${tr('运势', 'Current cycles')}</label>
    <div class="natal-flow">${columns(natal)}</div><div class="active-flow">${columns(flow)}</div></fieldset>`;
  return panel(
    tr('流年 · 今日', 'Yearly cycles · Today'),
    `${board}<div class="year-strip">${yearCards}</div>
    ${minor.length ? `<details><summary>${tr('小运', 'Early yearly cycles')}</summary><div class="year-strip">${minor.map((step) => `<span>${step.year} · ${ganzhi(step.pillar)}</span>`).join('')}</div></details>` : ''}
    <details><summary>${tr('流月 · 节气', 'Monthly cycles · Solar terms')}</summary><ul class="month-grid">${monthly}</ul></details>
    <p>${tr('今日', 'Today')} · ${ganzhi(lunar.getMonthInGanZhiExact())} · ${ganzhi(lunar.getDayInGanZhi())}</p>
    ${clash}${masters('流年', 'Yearly cycles')}`,
  );
}

export function chartPage(state) {
  const { result, input, alternate, tab, reading, nominal, monochrome } = state;
  const chart = alternate && result.alternate ? result.alternate : result.chart;
  const approximate = input.unknownTime;
  const connections = chartLinks(chart.pillars);
  const marks = [...new Set(Object.values(symbolicNotes(chart.pillars)).flat())];
  const comparison = result.near
    ? `<aside class="paper comparison">
    <p>${comparisonLine(result, english, ganzhi)}</p>
    <button data-action="alternate">${alternate ? tr('回到主盘', 'Return to the main chart') : tr('看另一种排法', 'See the other chart')}</button></aside>`
    : '';
  const dayStem = chart.pillars.day[0];
  const element = STEM_ELEMENT[dayStem];
  const elementEn = phases.find(([key]) => key === element)[1];
  const yang = '甲丙戊庚壬'.includes(dayStem);
  const sampleReading = input.preset === 'lin' && !approximate && !alternate && !input.useTrueSolar &&
    ['date', 'time', 'timeZone'].every((key) => input[key] === linSample[key]) && dayStem === '辛';
  const name = displayName(input, true, tr, input.name || '');
  const practitioner = new URLSearchParams({ shushu: '八字命盘', from: 'mingpan' });
  return `<main id="main" class="chart-page ${monochrome ? 'mono' : ''}" style="--chart-sky:url('${stars}')">
    <header class="chart-hero">
    <div class="chart-colophon"><h1>${tr('命盘', 'Birth chart')}</h1><i aria-hidden="true">${tr('盘', 'B')}</i></div>
    <div class="chart-introduction"><p class="eyebrow">${tr('四柱 · 八字', 'Four Pillars · Ba Zi')}</p>
    <h2 class="chart-name">${html(name) || tr('我的命盘', 'My birth chart')}</h2>
    <p class="muted">${html(input.date)} · ${approximate ? tr('时辰不详', 'Birth time unknown') : html(input.time)} · ${html(tr(input.placeZh || input.place, input.place))}</p>
    ${
      approximate
        ? `${estimate()}<p>${fillTime()}</p>`
        : `<p class="muted">
      ${result.officialOffset !== result.meridian ? tr('已按标准时校正 · ', 'Adjusted to standard time · ') : ''}
      ${tr('标准时', 'Standard time')} ${result.standard.slice(11)} · UTC${result.meridian >= 0 ? '+' : ''}${result.meridian / 3600}
      ${input.useTrueSolar && result.solar ? ` · ${tr('真太阳时', 'Solar time')} ${result.solar.slice(11)}` : ''}</p>`
    }
    ${ukClockNote(result, english) ? `<small class="muted">${ukClockNote(result, english)}</small>` : ''}
    <p class="chart-day-master">${termLabel('日主')} ${ganzhi(dayStem)} · ${tr((yang ? '阳' : '阴') + element, (yang ? 'Yang ' : 'Yin ') + elementEn)}
      ${sampleReading ? ` · ${tr('七杀格 · 身偏弱', 'Qi Sha structure · Slightly weak day master')}` : ''}</p>
    <div class="actions"><a class="button primary" href="#/ask?view=tool&amp;from=mingpan">${tr('就这份命盘问一件事', 'Ask one question about this chart')} →</a>
    <a class="button" href="#/masters?${practitioner}">${tr('请师傅看看', 'Ask a practitioner')}</a></div>
    <div class="actions chart-utilities"><a class="quiet" href="#/welcome">${tr('设置 · 生辰', 'Settings · Birth details')}</a>
    <button class="quiet" data-action="print">${tr('下载命盘', 'Download chart')}</button></div></div>${heroPillars(chart)}</header>
    <nav class="tabs chart-segment" aria-label="${tr('命盘栏目', 'Chart sections')}">${[
      ['chart', '命盘', 'Chart'],
      ['cycles', '流盘', 'Cycles'],
      ['reading', '解读', 'Readings'],
    ]
      .map(([id, zh, en]) => `<button data-tab="${id}" aria-pressed="${tab === id}">${tr(zh, en)}</button>`)
      .join('')}</nav>
    ${
      tab === 'chart'
        ? `${overview(chart, approximate)}${comparison}${panel(tr('生辰表', 'Birth pillars'), pillarsTable(chart))}
      ${panel(
        tr('干支关系', 'Stem and branch relationships'),
        `<p>${term('胎元')} · ${ganzhi(chart.taiyuan)}　${term('命宫')} · ${ganzhi(chart.minggong)}</p>
        ${connections.length ? `<ul class="relation-list">${connections.map(({ term: label, pair }) => `<li>${ganzhi(pair)} · ${term(label)}</li>`).join('')}</ul>` : ''}
        ${masters('关系', 'Relationships')}`,
      )}
      ${elements(chart, approximate)}${relationships(chart, approximate)}${pattern(chart, approximate)}
      ${panel(
        term('神煞'),
        `<p>${tr('传统文化小注', 'Traditional cultural notes')}</p>
        <p>${marks.length ? marks.map(term).join(' · ') : tr('此处可留白。', 'This space can stay quiet.')}</p>${masters('神煞', 'Symbolic notes')}`,
      )}
      ${panel(term('六亲'), `<p>${tr('可以从照顾、同伴和责任三个角度想想自己的关系。', 'You might reflect on your relationships through care, companionship and responsibility.')}</p>${masters('六亲', 'Relationships with others')}`)}
      <details class="paper"><summary>${tr('参数', 'Calculation settings')}</summary><p>${html(result.timeZone)} · ${tr('年、月柱按节气；日、时柱按出生地标准时。', 'The year and month follow solar terms. The day and hour follow the birthplace meridian.')}</p>
      <label><input type="checkbox" data-action="monochrome" ${monochrome ? 'checked' : ''}> ${tr('单色模式', 'Monochrome')}</label>
      <label><input type="checkbox" data-action="nominal" ${nominal ? 'checked' : ''}> ${tr('显示虚岁', 'Show traditional nominal age')}</label></details>`
        : ''
    }
    ${tab === 'cycles' ? `${comparison}${timeline(chart, approximate, nominal)}${transits(chart, input)}` : ''}
    ${
      tab === 'reading'
        ? `${overview(chart, approximate)}<div class="tabs reading-tabs">
      <button data-reading="2" aria-pressed="${reading === 2}">${tr('八字解读', 'Four Pillars reading')}</button>
      <button data-reading="3" aria-pressed="${reading === 3}">${tr('AI 深度解读', 'In-depth AI reading')}</button></div>
      <div class="chart-reading-cards">${panel(
        tr('性情与所长', 'Temperament & strengths'),
        `<p>${temperament(chart)}</p>
      ${reading === 3 ? `<small>${tr('AI 生成 · 仅作参考 · 不替你做决定', 'AI reading · For reflection · Your decisions are yours')}</small>` : ''}
      ${reading === 3 ? `<p>${tr('AI 是参考，真人师傅能陪你细聊', 'AI offers a point of reflection. A practitioner can talk it through with you.')}</p>` : ''}
      ${masters('日主', 'Day master', reading === 3 ? 'mingpan-ai' : 'mingpan')}`,
      )}
      ${reading === 3 ? `</div>${detailView(baziDetail(chart, { lang: english ? 'en' : 'zh-Hans', gender: input.gender }), { heading: tr('AI 详细解读 · 分层看', 'In-depth reading · layer by layer') })}<div class="chart-reading-cards">` : ''}
      ${panel(tr('生活里的小练习', 'Small practices for daily life'), `<p>${tr('可以挑一件熟悉的小事，留一段时间把它慢慢做完。', 'Pick one familiar task and give yourself time to finish it at an easy pace.')}</p>`)}
      ${panel(tr('行业与工作方式', 'Work and ways of working'), `<p>${tr('把五行当作观察工作方式的线索：留意自己在合作、整理、表达和专注时的感受。', 'Use the five phases as a way to notice how you work. Pay attention to how collaboration, organising, expressing ideas and focusing each feel.')}</p>`)}
      ${panel(tr('伴侣与相处', 'Partnership and getting along'), `<p>${tr('可以从一次平静的对话开始，说清你希望被怎样听见，也听听对方的想法。', 'Begin with a calm conversation. Say how you would like to be heard, then make room for your partner’s perspective.')}</p>`)}</div>`
        : ''
    }
    <p class="muted">${tr('命盘是传统视角，仅供参考。', 'The birth chart offers a traditional lens for reflection.')}</p>
  </main>`;
}
