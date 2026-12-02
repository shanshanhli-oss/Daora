export function clockReassurance(result, en) {
  const count = result.clockDifferences.length;
  if (!count && result.status === 'nonexistent') {
    const branch = result.chart.pillars.hour?.[1];
    return en ? 'Both interpretations give the same four pillars.' : `两种理解都落在${branch}时，时柱不变`;
  }
  if (!count)
    return en
      ? 'Both readings give the same four pillars. Either choice is fine.'
      : '两种读法排出来的四柱一样，选哪个都可以。';
  if (result.status === 'ambiguous' && count === 1 && result.clockDifferences[0] === 'hour') {
    return en ? 'Only the hour pillar differs between the two readings.' : '两种读法只差时柱。';
  }
  return en ? `${count} of the four pillars differ between the readings.` : `两种读法有 ${count} 柱不同。`;
}

export const gapCopy = {
  zh: '这段时间可能是按标准时写的。',
  en: 'The time may have been written in standard time.',
};

export function ukClockNote(result, en) {
  if (result.timeZone !== 'Europe/London') return '';
  const { instant, officialOffset } = result;
  if (officialOffset === 7200)
    return en
      ? 'The UK was on double summer time (UTC+2). The hour has been set by Greenwich Mean Time.'
      : '当时英国使用双重夏令时（UTC+2）。时辰已按格林尼治时间（GMT）定。';
  if (officialOffset === 3600 && instant >= Date.UTC(1968, 9, 26, 23) && instant < Date.UTC(1971, 9, 31, 2)) {
    return en
      ? 'From 1968 to 1971 the UK kept clocks at UTC+1 all year. The hour has been set by Greenwich Mean Time.'
      : '1968–1971 年英国全年使用 UTC+1。时辰已按格林尼治时间（GMT）定。';
  }
  return '';
}

const termPinyin = {
  立春: 'Lìchūn',
  惊蛰: 'Jīngzhé',
  清明: 'Qīngmíng',
  立夏: 'Lìxià',
  芒种: 'Mángzhòng',
  小暑: 'Xiǎoshǔ',
  立秋: 'Lìqiū',
  白露: 'Báilù',
  寒露: 'Hánlù',
  立冬: 'Lìdōng',
  大雪: 'Dàxuě',
  小寒: 'Xiǎohán',
};

export function comparisonLine(result, en, display = (value) => value) {
  const { chart, alternate, near } = result;
  if (!near) return '';
  const pair = (field) => `${display(chart.pillars[field])} ↔ ${display(alternate.pillars[field])}`;
  if (near.name !== '立春')
    return en
      ? `Near ${termPinyin[near.name]}: the month pillar differs (${pair('month')}). The year, day and hour pillars and the cycle direction stay the same. The starting age, cycle pillars, conception pillar and life palace are recalculated. Yearly and monthly cycles stay the same.`
      : `金框的一柱不同：月柱（${pair('month')}）。年柱、日柱、时柱不变，大运方向不变，起运和大运干支重新计算。胎元、命宫随月柱变。流年、流月两种排法相同。`;
  if (en)
    return `The year (${pair('year')}) and month (${pair('month')}) pillars differ. The day and hour pillars stay the same. The conception pillar, life palace and animal sign follow the alternative chart.`;
  const direction = (c) => (c.luck.forward ? '顺排' : '逆排');
  const cycles = chart.luck
    ? `年干阴阳变了，大运方向也跟着变（${direction(chart)} ↔ ${direction(alternate)}），起运重新计算。`
    : '';
  return `金框的两柱不同：年柱（${pair('year')}）、月柱（${pair('month')}）。日柱、时柱不变。${cycles}胎元、命宫随月柱变，生肖随年柱变（${chart.zodiac} ↔ ${alternate.zodiac}）。流年、流月按公历日期与节气，两种排法相同。`;
}

export function startCopy(luck, approximate, en) {
  if (!luck) return '';
  const { years, months, days, totalMinutes, start } = luck;
  if (approximate)
    return en
      ? `Estimated cycle starting age · around ${years === 0 ? 'birth' : years}`
      : `按三柱估算 · ${years > 0 ? `约 ${years} 岁起运` : '约在出生后不久起运'}`;
  if (totalMinutes < 1440) {
    const hours = Math.round(totalMinutes / 60);
    return en
      ? `The first cycle starts within one day of birth (about ${hours} hours).`
      : `出生后不到 1 天起运（约 ${hours} 小时）`;
  }
  return en
    ? `First cycle · about ${years}y ${months}m ${days}d after birth · ${start.slice(0, 10)}`
    : `出生后约${years}年${months}个月${days}天起运（${start.slice(0, 10).replaceAll('-', ' · ')} 交运）`;
}
