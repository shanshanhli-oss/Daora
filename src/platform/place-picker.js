import { html, tr } from './format.js';
import { utcOffset } from './place-time.js';

const quickCountries = ['CN', 'GB', 'US', 'SG', 'MY', 'CA', 'AU', 'JP'];
const noMatch = () => tr(
  '没有找到。试试拼音或英文名，或选择省份/国家；也可以输入精确位置。',
  'No match yet. Try pinyin or the English name, pick a province or country, or enter an exact location.',
);
const choosePlace = () => tr(
  '请选择出生地，或输入精确位置',
  'Please choose a place of birth, or enter an exact location',
);
const chooseCity = () => tr('请选择城市或输入精确位置。', 'Choose a city or enter an exact location.');
const localized = (zh, en) => tr(zh || en, en || zh);
let dataset;
let loading;

function loadPlaces() {
  if (dataset) return Promise.resolve(dataset);
  return loading ||= import('../geo.js').then((module) => (dataset = module)).finally(() => { loading = undefined; });
}

function combo(id, label, value = '', hidden = false) {
  return `<div class="place-combo" ${hidden ? 'hidden' : ''}>
    <label for="${id}">${label}</label>
    <input id="${id}" type="text" role="combobox" aria-autocomplete="list" aria-expanded="false"
      aria-controls="${id}-list" autocomplete="off" value="${html(value)}">
    <ul id="${id}-list" role="listbox" aria-label="${label}" hidden></ul>
    <small class="place-status" role="status"></small>
  </div>`;
}

export function placePicker(place, legacyName) {
  return `<fieldset id="place-picker" class="wide">
    <legend>${tr('出生地', 'Place of birth')}</legend>
    <div class="place-fields">
      ${combo('country-search', tr('国家或地区', 'Country or territory'), localized(place?.countryZh, place?.countryName))}
      ${combo('region-search', tr('省份／州（选填）', 'Province or state (optional)'), localized(place?.regionZh, place?.regionName), !place?.regionCode)}
      ${combo('city-search', tr('城市／城镇／县', 'City, town or county'), place?.mode === 'manual' ? '' : localized(place?.zh, place?.name) || legacyName, !place?.countryCode && !legacyName)}
    </div>
    <output id="place-summary" hidden></output>
    <details class="exact-place"><summary>${tr('找不到？输入精确位置', "Can't find it? Enter an exact location")}</summary>
      <div class="place-fields">
        <label>${tr('纬度', 'Latitude')}<input id="place-lat" type="number" step="any" value="${html(place?.mode === 'manual' ? place.lat : '')}"></label>
        <label>${tr('经度', 'Longitude')}<input id="place-lon" type="number" step="any" value="${html(place?.mode === 'manual' ? place.lon : '')}"></label>
        <label>${tr('时区（IANA）', 'Time zone (IANA)')}<input id="place-zone" list="place-zone-list" value="${html(place?.mode === 'manual' ? place.tz : '')}"></label>
        <datalist id="place-zone-list"></datalist>
      </div>
      <button type="button" id="place-apply">${tr('使用此位置', 'Use this location')}</button>
      <small id="place-exact-status" role="status"></small>
    </details>
    <p id="place-error" role="status" hidden></p>
    <p id="place-hint" role="status" hidden></p>
  </fieldset>`;
}

function bindCombo(input, getOptions, onSelect, selectedValue) {
  const list = input.nextElementSibling;
  const status = list.nextElementSibling;
  let options = [];
  let active = -1;
  let timer;
  let generation = 0;

  function highlight(index) {
    active = index;
    [...list.children].forEach((item, i) => item.setAttribute('aria-selected', String(i === active)));
    if (active < 0) input.removeAttribute('aria-activedescendant');
    else {
      const item = list.children[active];
      input.setAttribute('aria-activedescendant', item.id);
      item.scrollIntoView({ block: 'nearest' });
    }
  }

  function close() {
    clearTimeout(timer);
    generation++;
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    status.textContent = '';
    active = -1;
  }

  function select(option) {
    if (!option) return;
    onSelect(option.value);
    input.value = option.short;
    close();
  }

  async function search(query, start = false) {
    const current = ++generation;
    if (!dataset) status.textContent = tr('正在加载地名…', 'Loading place names…');
    try {
      const geo = await loadPlaces();
      if (current !== generation || !input.isConnected || document.activeElement !== input) return;
      options = getOptions(geo, query);
      list.innerHTML = options.map(({ label }, i) =>
        `<li id="${input.id}-option-${i}" role="option" aria-selected="false" data-option="${i}">${html(label)}</li>`
      ).join('');
      list.hidden = !options.length;
      input.setAttribute('aria-expanded', String(Boolean(options.length)));
      status.textContent = query && !options.length ? noMatch() : '';
      highlight(start && options.length ? 0 : -1);
    } catch {
      if (current === generation) status.textContent = tr('暂时无法载入地名，请再试一次。', 'Place names could not load. Try again.');
    }
  }

  input.addEventListener('focus', () => search(input.value === selectedValue() ? '' : input.value));
  input.addEventListener('blur', () => {
    close();
    if (selectedValue()) input.value = selectedValue();
  });
  input.addEventListener('input', (event) => {
    close();
    if (!event.isComposing) timer = setTimeout(() => search(input.value), 125);
  });
  input.addEventListener('compositionend', () => search(input.value));
  input.addEventListener('keydown', (event) => {
    if (event.isComposing) return;
    if (event.key === 'Escape' && !list.hidden) {
      event.preventDefault();
      close();
      input.value = selectedValue();
    } else if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault();
      if (list.hidden) {
        clearTimeout(timer);
        search(input.value === selectedValue() ? '' : input.value, true);
      } else {
        const index = active < 0 && event.key === 'ArrowUp' ? options.length - 1 : active + (event.key === 'ArrowDown' ? 1 : -1);
        highlight((index + options.length) % options.length);
      }
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (!list.hidden) select(options[active < 0 ? 0 : active]);
    }
  });
  list.addEventListener('pointerdown', (event) => {
    if (event.target.closest('[data-option]')) event.preventDefault();
  });
  list.addEventListener('click', (event) => {
    const option = event.target.closest('[data-option]');
    if (option) select(options[Number(option.dataset.option)]);
  });
}

const pickers = new WeakMap();

export function pickedPlace(form) {
  return pickers.get(form)?.getPlace() || null;
}

function showMessage(form, id, message = '') {
  const status = form.querySelector('#' + id);
  status.hidden = !message;
  status.textContent = message;
}

export function promptForPlace(form) {
  const hasCountry = pickers.get(form)?.hasCountry();
  showMessage(form, 'place-error', hasCountry ? '' : choosePlace());
  showMessage(form, 'place-hint', hasCountry ? chooseCity() : '');
  return hasCountry ? '#city-search' : '#country-search';
}

export function bindPlacePicker(form, initial, update) {
  let place = initial;
  let country = initial?.countryCode ? {
    code: initial.countryCode, name: initial.countryName, zh: initial.countryZh,
  } : null;
  let region = initial?.regionCode ? {
    code: initial.regionCode, name: initial.regionName, zh: initial.regionZh,
  } : null;
  let legacyName = localized(form.elements.placeZh.value, form.elements.place.value);
  const field = (id) => form.querySelector('#' + id);
  const countryInput = field('country-search');
  const regionInput = field('region-search');
  const cityInput = field('city-search');
  const summary = field('place-summary');
  const latitude = field('place-lat');
  const longitude = field('place-lon');
  const zone = field('place-zone');
  const exactStatus = field('place-exact-status');
  const zones = field('place-zone-list');
  const details = field('place-picker').querySelector('.exact-place');
  let geo;
  let suggestedZone = '';

  function showSummary(reading) {
    const currentName = localized(form.elements.placeZh.value, form.elements.place.value);
    const selectedZone = form.elements.timeZone.value.trim() || place?.tz;
    summary.hidden = !currentName || !selectedZone;
    const east = Number(form.elements.longitude.value) >= 0;
    const angle = Math.abs(Number(form.elements.longitude.value)).toFixed(1);
    const position = form.elements.longitude.value === '' ? '' : ` · ${tr(`${east ? '东经' : '西经'} ${angle}°`, `${angle}°${east ? 'E' : 'W'}`)}`;
    const timeZone = reading?.officialOffset !== undefined ? utcOffset(reading.officialOffset) : selectedZone;
    summary.textContent = [
      localized(place?.regionZh, place?.regionName), currentName,
      localized(place?.countryZh, place?.countryName),
    ].filter((part, i, parts) => part && parts.indexOf(part) === i).join(' · ') + ` (${timeZone}${position})`;
  }

  pickers.set(form, { getPlace: () => place, hasCountry: () => Boolean(country), showSummary });

  function choose(value) {
    place = value;
    legacyName = '';
    form.elements.place.value = value?.name || '';
    form.elements.placeZh.value = value?.zh || '';
    form.elements.timeZone.value = value?.tz || '';
    form.elements.longitude.value = value?.lon ?? '';
    form.querySelector('#clock-settings').replaceChildren();
    showMessage(form, 'place-error');
    showMessage(form, 'place-hint');
    showSummary();
    update();
  }

  bindCombo(countryInput, (data, query) => {
    geo = data;
    const countries = query.trim() ? data.searchCountries(query, data.listCountries().length) : [
      ...quickCountries.map(data.getCountry),
      ...data.listCountries().filter(({ code }) => !quickCountries.includes(code)),
    ];
    return countries.map((value) => ({
      value, short: localized(value.zh, value.name),
      label: [localized(value.zh, value.name), localized(value.name, value.zh), value.code]
        .filter((part, i, parts) => part && parts.indexOf(part) === i).join(' · '),
    }));
  }, (value) => {
    country = value;
    region = null;
    regionInput.value = '';
    regionInput.parentElement.hidden = !geo.listRegions(value.code).length;
    cityInput.parentElement.hidden = false;
    cityInput.value = '';
    choose(null);
  }, () => localized(country?.zh, country?.name) || '');

  bindCombo(regionInput, (data, query) => {
    if (!country) return [];
    const regions = query.trim() ? data.searchRegions(country.code, query, 100) : data.listRegions(country.code);
    const options = regions.map((value) => ({ value, short: localized(value.zh, value.name), label: data.regionLabel(value, 'zh') }));
    if (!query.trim() && region) options.unshift({ value: null, short: '', label: tr('所有省份／州', 'Any province or state') });
    return options;
  }, (value) => {
    region = value;
    cityInput.value = '';
    choose(null);
  }, () => localized(region?.zh, region?.name) || '');

  bindCombo(cityInput, (data, query) => {
    const cities = country
      ? data.searchCities({ countryCode: country.code, regionCode: region?.code, query, limit: 80 })
      : [];
    return cities.map((value) => {
      const nation = data.getCountry(value.country);
      const area = data.regionOf(value);
      const label = [...new Set([value.zh, value.ascii, localized(area?.zh, area?.name),
        localized(value.prefectureZh, value.prefecture), localized(nation?.zh, nation?.name), value.tz].filter(Boolean))];
      return { value: {
        ...data.cityPlace(value), countryZh: nation?.zh, countryName: nation?.name,
        regionZh: area?.zh, regionName: area?.name, prefecture: value.prefecture, prefectureZh: value.prefectureZh,
      }, short: localized(value.zh, value.name), label: label.join(' · ') };
    });
  }, (value) => {
    choose(value);
  }, () => place?.mode === 'manual' ? '' : localized(place?.zh, place?.name) || legacyName);

  function exactCoordinates() {
    return Math.abs(latitude.valueAsNumber) <= 90 && Math.abs(longitude.valueAsNumber) <= 180;
  }

  function suggestZone() {
    if (!geo || !exactCoordinates() || (zone.value && zone.value !== suggestedZone)) return;
    suggestedZone = geo.nearestCity(latitude.valueAsNumber, longitude.valueAsNumber)?.tz || '';
    zone.value = suggestedZone;
  }

  details.addEventListener('toggle', async () => {
    if (!details.open || zones.options.length) return;
    exactStatus.textContent = tr('正在加载地名…', 'Loading place names…');
    try {
      geo = await loadPlaces();
      const names = [...new Set([...geo.placeTimeZones, ...(Intl.supportedValuesOf?.('timeZone') || []), 'UTC'])].sort();
      zones.innerHTML = names.map((value) => `<option value="${html(value)}"></option>`).join('');
      suggestZone();
      exactStatus.textContent = '';
    } catch {
      exactStatus.textContent = tr('地名暂时无法载入，可直接填写 IANA 时区。', 'Place names could not load. You can enter the IANA time zone directly.');
    }
  });
  latitude.addEventListener('input', suggestZone);
  longitude.addEventListener('input', suggestZone);
  field('place-apply').addEventListener('click', () => {
    if (!exactCoordinates()) {
      exactStatus.textContent = tr('请填写有效的纬度和经度。', 'Enter a valid latitude and longitude.');
      return;
    }
    suggestZone();
    const tz = zone.value.trim();
    try {
      if (!tz || /^[+-]/.test(tz)) throw new RangeError();
      new Intl.DateTimeFormat('en', { timeZone: tz });
    } catch {
      exactStatus.textContent = tr('请选择或填写有效的 IANA 时区。', 'Choose or enter a valid IANA time zone.');
      return;
    }
    choose({
      mode: 'manual', lat: latitude.valueAsNumber, lon: longitude.valueAsNumber, tz,
      zh: '精确位置', name: 'Exact location', countryCode: country?.code,
      countryZh: country?.zh, countryName: country?.name, regionCode: region?.code,
      regionZh: region?.zh, regionName: region?.name, provenance: 'manual',
    });
    cityInput.value = '';
    details.open = false;
    exactStatus.textContent = '';
    details.querySelector('summary').focus();
  });
  showSummary();
}

export function updatePlaceSummary(form, reading) {
  pickers.get(form)?.showSummary(reading);
}
