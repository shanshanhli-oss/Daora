import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { isValidTimeZone, listCountries, searchCities, searchCountries, searchRegions } from '../src/geo.js';

test('the gazetteer searches countries and regions in both languages and pinyin', () => {
  assert.ok(listCountries().length >= 249);
  for (const [code, queries] of Object.entries({
    CN: ['中国', 'china', 'CN', 'PRC', 'zhōng guó'],
    GB: ['英国', 'uk', 'Great Britain', 'ying guo'],
    US: ['美国', 'USA'], HK: ['香港', 'Hong Kong'], MO: ['澳门'], TW: ['台湾'], KR: ['韩国'], JP: ['ri ben'],
  })) {
    for (const query of queries) assert.equal(searchCountries(query)[0].code, code, query);
  }
  for (const query of ['辽宁', 'Liaoning', 'liáo níng']) assert.equal(searchRegions('CN', query)[0].code, '19');
});

test('city results include Liaoning prefectures and counties and places worldwide', () => {
  const liaoning = searchCities({ countryCode: 'CN', query: '辽宁', limit: 100 });
  for (const name of ['沈阳', '大连', '瓦房店']) assert.ok(liaoning.some(({ zh }) => zh.startsWith(name)), name);
  for (const query of ['大连', 'dalian', 'da lian', 'dà lián']) {
    assert.equal(searchCities({ countryCode: 'CN', regionCode: '19', query })[0].id, '1814087', query);
  }
  const examples = {
    CN: ['沈阳', '大连', '鞍山', '抚顺', '本溪', '丹东', '锦州', '营口', '阜新', '辽阳', '盘锦', '铁岭',
      '朝阳', '葫芦岛', '瓦房店', '海城', '新民', '惠州', '北京', '上海', '乌鲁木齐'],
    HK: ['香港'], TW: ['台北'], GB: ['伦敦', '曼彻斯特'], FR: ['巴黎'], US: ['纽约', '洛杉矶'],
    AU: ['悉尼'], SG: ['新加坡'], JP: ['东京'], KR: ['首尔'],
  };
  for (const [countryCode, names] of Object.entries(examples)) {
    for (const query of names) {
      const candidates = searchCities({ countryCode, query });
      assert.ok(candidates.some(({ zh }) => zh.includes(query)), `${countryCode} ${query}`);
    }
  }
});

test('every selectable city has an IANA zone and the gazetteer stays under budget', () => {
  const file = readFileSync(new URL('../src/geo/places.json', import.meta.url));
  const budget = 6 * 1024 * 1024;
  assert.ok(file.length <= budget && gzipSync(file).length <= budget);
  const { tz, cities } = JSON.parse(file);
  const zones = tz.map(isValidTimeZone);
  for (const [id, , , , , , , , zone] of cities) assert.equal(zones[zone], true, id);
});
