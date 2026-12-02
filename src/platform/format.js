import { BRANCHES, STEMS } from '../divination/core.js';
import chart from './data/chart-glossary.json';
import shared from './data/glossary.json';
import zh from './data/locales/zh-Hans.json';
import en from './data/locales/en.json';

export const chartTerms = chart.entries;
export const sharedTerms = shared;
export let english = false;
let pseudo = false;
const expand = (value) =>
  pseudo && typeof value === 'string' && value ? `⟦${value} ${'ـ'.repeat(Math.ceil(value.length * 0.4))}⟧` : value;
export function setLanguage(language) {
  pseudo = language === 'ar-XA';
  english = language === 'en' || pseudo;
  document.documentElement.lang = language;
  document.documentElement.dir = pseudo ? 'rtl' : 'ltr';
}
export const tr = (zh, en) => expand(english ? en : zh);
export const t = (key, params = {}) => {
  const value = (english ? en : zh)[key] ?? zh[key] ?? key;
  return expand(value.replace(/\{(\w+)\}/g, (token, name) => params[name] ?? token));
};
export const html = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (char) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[char],
  );
const stems = 'Jiǎ Yǐ Bǐng Dīng Wù Jǐ Gēng Xīn Rén Guǐ'.split(' ');
const branches = 'Zǐ Chǒu Yín Mǎo Chén Sì Wǔ Wèi Shēn Yǒu Xū Hài'.split(' ');
export const ganzhi = (value) =>
  !value
    ? '—'
    : tr(
        value,
        [...value].map((char) => stems[STEMS.indexOf(char)] ?? branches[BRANCHES.indexOf(char)] ?? char).join(' '),
      );
const sounds = [
  'Gold in the Sea',
  'Fire in the Furnace',
  'Wood of the Great Forest',
  'Earth by the Road',
  'Gold on the Sword',
  'Fire on the Mountain',
  'Water in the Ravine',
  'Earth on the City Wall',
  'White Wax Gold',
  'Willow Wood',
  'Water of the Spring',
  'Earth on the Roof',
  'Fire of Thunder',
  'Pine and Cypress Wood',
  'Long-flowing Water',
  'Gold in the Sand',
  'Fire below the Mountain',
  'Wood of the Plains',
  'Earth on the Wall',
  'Gold Foil',
  'Fire of the Lamp',
  'Water of the Heavenly River',
  'Earth of the Great Post Road',
  'Hairpin Gold',
  'Mulberry Wood',
  'Water of the Great Stream',
  'Earth in the Sand',
  'Fire in the Sky',
  'Pomegranate Wood',
  'Water of the Great Sea',
];
export const sound = (value, pillar) =>
  !pillar
    ? '—'
    : tr(
        value,
        sounds[Math.floor(Array.from({ length: 60 }, (_, i) => STEMS[i % 10] + BRANCHES[i % 12]).indexOf(pillar) / 2)],
      );
export const termLabel = (label) => {
  const entry = chartTerms.find((item) => item.term === label || item.old === label);
  return html(entry ? tr(entry.term, entry.en) : label);
};

export const term = (label) => {
  const index = chartTerms.findIndex((entry) => entry.term === label || entry.old === label);
  return index < 0
    ? html(label)
    : `<button class="term" data-term="${index}">${html(tr(chartTerms[index].term, chartTerms[index].en))}</button>`;
};
