import { html, tr } from './format.js';

/** Render a layered 详细解读 from src/ai/detail.js. */
export function detailView(detail, { heading } = {}) {
  if (!detail) return '';
  const title = heading ?? tr('详细解读', 'Detailed reading');
  return `<section class="detail-reading" data-detail="${html(detail.kind)}" aria-labelledby="detail-${html(detail.kind)}">
    <h2 id="detail-${html(detail.kind)}">${html(title)}</h2>
    <p class="detail-overview"><span class="detail-tag">${tr('一句话', 'In one line')}</span> ${html(detail.overview)}</p>
    <div class="detail-sections">${detail.sections
      .map(
        (item) => `<article class="detail-section" data-detail-section="${item.key}">
      <h3>${html(item.title)}</h3>
      <p class="detail-basis">${html(item.basis)}</p>
      <p class="detail-body">${html(item.reading)}</p>
      <p class="detail-advice">${html(item.advice)}</p>
    </article>`,
      )
      .join('')}</div>
    ${detail.extra ? `<p class="detail-extra">${html(detail.extra)}</p>` : ''}
    ${detail.note ? `<p class="detail-note">${html(detail.note)}</p>` : ''}
  </section>`;
}
