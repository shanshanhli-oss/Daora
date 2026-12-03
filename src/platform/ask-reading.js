import { html, tr } from './format.js';

export function readingContent(response, question, figures, verse, { methodDetails, gentle = false } = {}) {
  const { focused, base, changed, moving, primary, rule, imagery, direction, reflection, advice, quiet, sections } =
    response;
  const label = tr('示例 · 模板解读', 'Example · template reading');
  const sensitiveWording = /[凶灾祸]|破财|致命|把命|\b(?:bad omen|fatal|disaster|misfortune|energy)\b|[%％]/i;
  const template = (text) => {
    const sentences = gentle && String(text).match(/[^。！？.!?]+[。！？.!?]*/g);
    const calmText = sentences
      ? sentences.filter((sentence) => !sensitiveWording.test(sentence)).join('').trim() ||
        tr('留意这个意象，想想此刻可以放慢或调整的一步。', 'Consider the image and where you could slow down or adjust one step.')
      : text;
    return `<p><small class="reading-template">${label}</small> ${html(calmText)}</p>`;
  };
  const quote = (text) => `<blockquote lang="zh-Hans">${verse(text)}</blockquote>`;
  const section = (key, title, content) =>
    `<section class="reading-section" data-reading-section="${key}"><h2>${title}</h2>${content}</section>`;
  const figure = (hex, title) => `<div class="reading-figure">
    <p class="eyebrow">${title}</p><p>${hex.no} · ${html(hex.name)}</p>${figures(
      hex.lines,
      moving.map(({ position }) => position),
    )}
    </div>`;
  const intro = `<p class="eyebrow">${tr('你的问题', 'Your question')}</p><p class="reading-question">${html(question)}</p>`;
  if (focused)
    return (
      intro +
      section(
        'support',
        tr('可以先做的一步', 'A step you can take now'),
        sections.map((text) => `<p>${html(text)}</p>`).join(''),
      )
    );

  return `<p class="reading-template"><small>${label}</small></p>${intro}
    <div class="reading-figures" data-reading-section="figures">
      ${figure(base, tr('本卦', 'Original hexagram'))}
      ${changed ? `<span aria-hidden="true">→</span>${figure(changed, tr('之卦', 'Changed hexagram'))}` : ''}
    </div>
    ${moving.length ? `<p class="muted">${tr('变爻（由下往上）', 'Changing lines (bottom first)')} · ${moving.map(({ position }) => position).join(' · ')}</p>` : ''}
    ${section(
      'original',
      tr('本卦 · 卦辞与象曰', 'Original hexagram · Judgement and Image'),
      `<h3>${tr('卦辞', 'Judgement')}</h3>${quote(base.judgment)}
      <h3>${tr('象曰', 'Image')}</h3>${quote(base.image)}
      ${methodDetails ? `<h3>${tr('白话', 'Plain language')}</h3>` : ''}${template(base.plain)}`,
    )}
    ${section('imagery', tr('上下卦的意象', 'Images of the upper and lower trigrams'), template(imagery))}
    ${section(
      'moving',
      tr('变爻 · 由下往上', 'Changing lines · Bottom first'),
      moving.length
        ? `<ol class="reading-lines">${moving
            .map(
              (line) => `<li value="${line.position}" ${line.primary ? 'class="reading-primary"' : ''}>
      <h3>${html(line.title)} ${line.primary ? `<small>${methodDetails ? tr('梅花 · 动爻', 'Plum Blossom · Moving line') : tr('朱熹读法 · 主读', 'Zhu Xi · Primary')}</small>` : ''}</h3>
      ${quote(line.text)}${template(line.plain)}</li>`,
            )
            .join('')}</ol>`
        : `<p>${tr('这次没有变爻。', 'There are no changing lines in this cast.')}</p>`,
    )}
    ${methodDetails ?? section(
      'rule',
      tr('朱熹读法 · 主读顺序', 'Zhu Xi’s method · Primary reading order'),
      `${template(rule)}<ol class="reading-lines">${primary
        .map((item) => {
          const already = item.text === base.judgment || item.plain === base.plain
            || (changed && (item.text === changed.judgment || item.plain === changed.plain))
            || moving.some((line) => line.text === item.text || line.plain === item.plain);
          const body = already
            ? `<p>${tr('主读已见于上文，可回头再看一眼。', 'This primary reading is already given above; you may look back at it there.')}</p>`
            : `${quote(item.text)}${template(item.plain)}`;
          return `<li><h3>${html(item.title)}</h3>${body}</li>`;
        })
        .join('')}</ol>`,
    )}
    ${section(
      'changed',
      tr('之卦 · 变化的方向', 'Changed hexagram · Direction of change'),
      changed
        ? `<h3>${html(changed.name)} · ${tr('卦辞', 'Judgement')}</h3>${quote(changed.judgment)}
      ${template(changed.plain)}${template(direction)}`
        : `<p>${tr('六爻未变，这次沿着本卦来读。', 'All six lines are still. This reading follows the original hexagram.')}</p>`,
    )}
    ${section('question', tr('回到你的问题', 'Returning to your question'), template(reflection))}
    ${section(
      'practice',
      tr('今天可以做', 'What you can do today'),
      `<small class="reading-template">${label}</small><ul>${advice.map((step) => `<li>${html(step)}</li>`).join('')}</ul>
      <h3>${tr('静心片刻', 'A quiet practice')}</h3>${template(quiet)}`,
    )}`;
}
