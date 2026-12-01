() => {
  const out = []; const W = document.documentElement.clientWidth; const vp=document.getElementById('vp'); const fixedH = vp.style.height ? parseFloat(vp.style.height) : 0;
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    if (el.closest('svg')) continue;
    const r = el.getBoundingClientRect(); if (r.width === 0) continue;
    if (el.closest('.allow-clip')) continue;
    if (fixedH && el.matches('.card,.btn,.panel,.shared,.tile,.cb,.slot2,.pill,.tg') && r.bottom > fixedH + 1) out.push('beyond-bottom: ' + el.className + ' :: ' + (el.innerText||'').slice(0,40));
    if (r.right > W + 1 && !el.closest('.vp-clip')) out.push('beyond-right: ' + el.className + ' :: ' + (el.innerText||'').slice(0,40));
    if (['hidden','clip'].includes(cs.overflowX) || ['hidden','clip'].includes(cs.overflow)) {
      if (el.scrollWidth > el.clientWidth + 2 && el.children.length < 40 && !el.classList.contains('vp') && !el.classList.contains('tile') && !el.classList.contains('phone') && !el.classList.contains('m')) out.push('clipped-x: ' + el.className + ' :: ' + (el.innerText||'').slice(0,40));
    }
    if (el.matches('.btn,.pill,.chip,.tg span,.seg span,.tools span,.soon,.timer,.ex,.legal')) {
      const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.5;
      const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
      if (r.height - pad > lh * 1.6 + 4) out.push('wrapped: ' + el.className + ' :: ' + (el.innerText||'').slice(0,40));
    }
  }
  return {issues: out, text: document.body.innerText};
}