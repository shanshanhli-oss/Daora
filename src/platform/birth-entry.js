/**
 * The birth-entry fields shared by the welcome form (本人) and the 档案库 profile form (亲友):
 * date + 时辰, sex, 「不知道出生时辰」, the worldwide place picker, 北京时间 conversion line and chart settings.
 * One component, so a friend's chart is entered and calculated exactly like the user's own.
 */
import { computeMingpan } from '../divination/bazi.js';
import { clockReassurance, gapCopy } from '../divination/clock-copy.js';
import { english, ganzhi, html, t, tr } from './format.js';
import { pickedPlace, placePicker, promptForPlace, updatePlaceSummary } from './place-picker.js';
import { placeTime } from './place-time.js';
import { birthInput as inputFor } from './birth-input.js';

const selected = (value, current) => (value === current ? 'selected' : '');
const checked = (value) => (value ? 'checked' : '');
/** The styled overlay over the native date/time control. Empty fields show a hint, never the device's current time. */
function paintDisplay(input, text, empty) {
  const span = input.nextElementSibling;
  span.textContent = text;
  span.classList.toggle('is-empty', Boolean(empty));
}

export function birthFields(formData = {}) {
  const { date, time, place, placeZh, timeZone, longitude, gender, unknownTime, useTrueSolar, ziRule } = formData;
  return `      <fieldset class="birth-date-time wide"><legend>${tr('出生日期 · 时辰', 'Birth date · Time')}</legend>
      <span class="birth-display"><input name="date" type="date" aria-label="${tr('出生日期', 'Birth date')}" min="1800-01-01" max="2099-12-31" required value="${html(date)}"><span aria-hidden="true"></span></span>
      <span class="birth-display"><input name="time" type="time" aria-label="${tr('出生时间', 'Birth time')}" value="${html(time)}" ${unknownTime ? 'disabled' : 'required'}><span aria-hidden="true"></span></span></fieldset>
      <fieldset class="birth-gender wide" aria-describedby="birth-gender-note birth-gender-error">
        <legend>${tr('性别', 'Sex (for the chart)')}</legend>
        <div class="birth-gender-options">${[['男', 'Male'], ['女', 'Female']].map(([value, label]) =>
          `<label><input type="radio" name="gender" value="${value}" required ${checked(gender === value)}><span>${tr(value, label)}</span></label>`
        ).join('')}</div>
        <p class="muted" id="birth-gender-note">${tr('用于大运顺逆和紫微排布，资料只保存在此浏览器。', 'This sets the direction of the traditional luck cycles and the Zi Wei layout. Your details stay in this browser.')}</p>
        <p id="birth-gender-error" aria-live="polite"></p>
      </fieldset>
      <div id="xinjiang" class="wide"></div>
      <label class="wide check"><input name="unknownTime" type="checkbox" ${checked(unknownTime)}> ${t('welcome.unknownTime')}</label>
      ${placePicker(formData.birthPlace, tr(placeZh || place, place))}
      <input type="hidden" name="place" value="${html(place)}"><input type="hidden" name="placeZh" value="${html(placeZh)}">
      <div class="wide" id="birth-clock" hidden aria-live="polite"></div>
      <details class="wide welcome-settings"><!-- Engine controls are available for unusual birth times. --><summary>${tr('排盘设置', 'Chart settings')}</summary><div class="form-grid"><label class="wide">${tr('时区（IANA）', 'Time zone (IANA)')}<input name="timeZone" value="${html(timeZone)}" placeholder="Europe/London"></label>
      <label>${tr('经度', 'Longitude')}<input name="longitude" type="number" min="-180" max="180" step="any" value="${html(longitude)}"></label>
      <label class="wide check"><input name="useTrueSolar" type="checkbox" ${checked(useTrueSolar)}> ${tr('真太阳时', 'Local solar time')}</label>
      <label class="wide">${tr('子时规则', 'Late-night hour rule')}<select name="ziRule"><option value="same_day">${tr('晚子时不换日', 'Day changes at midnight')}</option>
      <option value="next_day" ${selected('next_day', ziRule)}>${tr('子时换日', 'Day changes at 23:00')}</option></select></label>
      </div></details>
      <div class="wide" id="clock-settings"></div>
      <div class="wide" id="birth-preview" aria-live="polite"></div>`;
}

/** Read the shared birth fields from any form that renders birthFields(). */
export function captureBirth(form, draft) {
  const fields = new FormData(form);
  const selection = pickedPlace(form);
  return {
    date: fields.get('date'),
    time: form.elements.time.value,
    place: fields.get('place'),
    placeZh: fields.get('placeZh'),
    birthPlace: selection,
    timeZone: (fields.get('timeZone') || '').trim() || selection?.tz || '',
    longitude: fields.get('longitude') === '' || fields.get('longitude') === null ? null : Number(fields.get('longitude')),
    dstChoice: fields.get('dstChoice'),
    gender: fields.get('gender'),
    xinjiangClock: fields.get('xinjiangClock') || draft?.xinjiangClock,
    unknownTime: fields.has('unknownTime'),
    useTrueSolar: fields.has('useTrueSolar'),
    ziRule: fields.get('ziRule'),
  };
}

/** The welcome form's checks, shared: sex, place, date, time (unless unknown) and longitude. Returns true when valid. */
export function validateBirth(form) {
  const missingGender = !['男', '女'].includes(new FormData(form).get('gender'));
  const group = form.querySelector('.birth-gender');
  if (missingGender) {
    group.setAttribute('aria-invalid', 'true');
    group.querySelector('#birth-gender-error').textContent = tr('请先选择男或女，再继续。', 'Please choose Male or Female to continue.');
  }
  if (!form.elements.place.value) {
    form.querySelector(promptForPlace(form)).focus();
    return false;
  }
  if (missingGender) {
    form.elements.gender[0].focus();
    return false;
  }
  if (!form.elements.longitude.validity.valid) form.querySelector('.welcome-settings').open = true;
  return [form.elements.date, form.elements.time, form.elements.longitude].every((field) => field.reportValidity());
}

export function updateBirthFields(form, draft) {
  const time = form.elements.time;
  time.disabled = form.elements.unknownTime.checked;
  time.required = !time.disabled;
  const date = form.elements.date;
  const [year, month, day] = date.value.split('-').map(Number);
  const dateDisplay = date.value && tr(`${year}年${month}月${day}日`, date.value);
  paintDisplay(date, dateDisplay || tr('选择出生日期', 'Choose birth date'), !date.value);
  paintDisplay(time, time.disabled ? tr('不知道时辰 · 不排时柱', 'Time unknown · no hour pillar') : time.value || tr('选择出生时间', 'Choose birth time'), !time.value || time.disabled);
  const data = captureBirth(form, draft);
  const xinjiang = form.querySelector('#xinjiang');
  if (data.timeZone === 'Asia/Urumqi') {
    if (!xinjiang.firstElementChild)
      xinjiang.innerHTML = `<label>${tr('新疆常用北京时间登记。此记录用：', 'Birth records in Xinjiang are usually kept in Beijing time. This record uses:')}
      <select name="xinjiangClock"><option value="beijing">${tr('北京时间（UTC+8）', 'Beijing time (UTC+8)')}</option>
      <option value="local" ${selected('local', data.xinjiangClock)}>${tr('新疆时间（UTC+6）', 'Xinjiang time (UTC+6)')}</option></select></label><small class="muted"></small>`;
    xinjiang.querySelector('small').textContent = data.useTrueSolar
      ? ''
      : tr(
          '与东经 120° 相差约两小时，可以试试真太阳时。',
          'The longitude differs from 120°E by roughly two hours. You can try local solar time.',
        );
  } else xinjiang.innerHTML = '';
  const preview = form.querySelector('#birth-preview');
  const clock = form.querySelector('#clock-settings');
  const clockLine = form.querySelector('#birth-clock');
  clockLine.hidden = true;
  updatePlaceSummary(form);
  if (!data.date || !data.place || !data.timeZone || (!data.unknownTime && !data.time)) {
    preview.textContent = '';
    clock.innerHTML = '';
    return null;
  }
  if (data.useTrueSolar && data.longitude === null) {
    preview.textContent = tr('请填写出生地经度。', 'Please enter the birthplace longitude.');
    return null;
  }
  try {
    const live = captureBirth(form, draft);
    const result = computeMingpan(inputFor({ ...live, dstChoice: live.dstChoice || draft?.dstChoice }));
    if (result.status === 'ambiguous') {
      if (!clock.querySelector('select'))
        clock.innerHTML = `<label>${tr('这段时钟读数出现过两次。', 'The clock showed this time twice.')}
        <select name="dstChoice"><option value="unknown">${tr('不确定 · 按第一次读法排 · 可改', 'Unsure · Use the first reading for now')}</option>
        <option value="earlier">${tr('第一次', 'First reading')}</option><option value="later">${tr('第二次', 'Second reading')}</option></select></label><p></p>`;
      if (!data.dstChoice && draft?.dstChoice) clock.querySelector('select').value = draft?.dstChoice;
      clock.querySelector('p').textContent = clockReassurance(result, english);
    } else if (result.status === 'nonexistent') {
      clock.innerHTML = `<p>${tr(gapCopy.zh, gapCopy.en)} ${clockReassurance(result, english)}</p>`;
    } else clock.innerHTML = '';
    updatePlaceSummary(form, data.unknownTime || result.status === 'nonexistent' ? null : result);
    const conversion = placeTime({ ...live, place: [live.placeZh || live.place, live.place] }, result);
    clockLine.innerHTML = `
      ${conversion ? `<div>${html(tr(conversion.zh, conversion.en))}</div>` : ''}
      ${conversion && data.useTrueSolar && result.solar ? `<div>${tr('真太阳时', 'Local solar time')} ${result.solar.slice(11)}</div>` : ''}
      ${conversion?.chinaDst ? `<div>${tr('当时中国实行夏令时，已按标准时 UTC+8 换算。', 'China observed daylight saving time then. Beijing time is shown at UTC+8.')}</div>` : ''}`;
    clockLine.hidden = !conversion;
    preview.innerHTML = `<small>${t('welcome.pillarsPreview')}</small><div class="welcome-pillars">${Object.values(result.chart.pillars).map((value, index) => `<div><small>${tr(['年','月','日','时'][index], ['Year','Month','Day','Hour'][index])}</small><strong>${ganzhi(value)}</strong></div>`).join('')}</div>`;
    return result;
  } catch {
    preview.textContent = tr('请检查出生日期、时间和时区。', 'Check the birth date, time and time zone.');
    return null;
  }
}
