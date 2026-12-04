import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { appendHuluMessage } from '../src/platform/hulu-render.js';

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function mockDoc() {
  const created = [];
  return {
    created,
    createElement(tag) {
      const el = {
        tagName: String(tag).toUpperCase(),
        className: '',
        dataset: {},
        childNodes: [],
        _text: '',
        _html: '',
        htmlSet: false,
        set textContent(value) {
          this._text = String(value);
          this._html = escapeHtml(value);
          this.childNodes = [];
        },
        get textContent() { return this._text; },
        set innerHTML(value) {
          this.htmlSet = true;
          this._html = String(value);
        },
        get innerHTML() { return this._html; },
        querySelectorAll(selector) {
          if (this.htmlSet) return [{ tagName: 'FAKE' }];
          return [];
        },
      };
      created.push(el);
      return el;
    },
  };
}

test('hulu replies render with textContent only and do not interpret HTML', () => {
  const payload = '<img onerror="alert(1)" src="x"><script>alert(1)</script>';
  const log = { children: [], append(node) { this.children.push(node); } };
  const doc = mockDoc();
  const item = appendHuluMessage(log, 'hulu', payload, doc);
  assert.equal(item.tagName, 'P');
  assert.equal(item.dataset.from, 'hulu');
  assert.equal(item.textContent, payload);
  assert.equal(item.htmlSet, false);
  assert.equal(item.innerHTML, escapeHtml(payload));
  assert.doesNotMatch(item.innerHTML, /<img|<script/i);
  assert.match(item.innerHTML, /&lt;img onerror/);
  assert.match(item.innerHTML, /&lt;script&gt;/);
  assert.equal(item.querySelectorAll('img, script').length, 0);
  assert.equal(doc.created.length, 1);
  assert.equal(log.children[0], item);
});

test('the chat source never assigns reply markup through innerHTML or markdown', () => {
  const render = readFileSync(new URL('../src/platform/hulu-render.js', import.meta.url), 'utf8');
  const chat = readFileSync(new URL('../src/platform/hulu.js', import.meta.url), 'utf8');
  assert.match(render, /item\.textContent = String\(text/);
  assert.doesNotMatch(render, /innerHTML|markdown|dangerouslySetInnerHTML/);
  assert.match(chat, /function bubble\([^)]*\) \{\s*return appendHuluMessage\(/);
  assert.doesNotMatch(chat, /item\.innerHTML|reply\.text[\s\S]{0,80}innerHTML|hulu-log'\)\.innerHTML/);
});
