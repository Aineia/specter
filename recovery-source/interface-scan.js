// Self-contained: Chrome serializes this function into the inspected frame.
export function scanInterface(config = {}) {
  const selector = (el) => {
    if (el.id && document.querySelectorAll('#' + CSS.escape(el.id)).length === 1) return '#' + CSS.escape(el.id);
    const parts = [];
    for (let node = el; node && node !== document.documentElement; node = node.parentElement) {
      const siblings = [...node.parentElement.children].filter(x => x.tagName === node.tagName);
      parts.unshift(node.tagName.toLowerCase() + ':nth-of-type(' + (siblings.indexOf(node) + 1) + ')');
    }
    return 'html > ' + parts.join(' > ');
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.display !== 'none' && s.visibility === 'visible' && !el.closest('[inert],[aria-hidden="true"],[data-specter-ui],[data-specter-capture-ui],#specter-inspector');
  };
  const nodeRef = (el) => ({ selector: selector(el), tag: el.tagName.toLowerCase(), text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80) });
  const findings = [], groups = new Map(), fonts = new Map();
  const all = [...document.querySelectorAll('body *')], limit = 6000;
  const add = (entry) => {
    if (findings.length >= 150) return;
    entry.id = entry.type + '|' + entry.property + '|' + entry.nodes[0].selector;
    findings.push(entry);
  };
  let inspected = 0;
  for (const el of all.slice(0, limit)) {
    if (!visible(el)) continue;
    inspected++;
    const cs = getComputedStyle(el), ref = nodeRef(el);
    const ownText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (ownText) {
      const family = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim();
      const font = fonts.get(family) || { family, count: 0, nodes: [] };
      font.count++; if (font.nodes.length < 500) font.nodes.push(ref); fonts.set(family, font);
    }
    if (/^(BUTTON|A)$/.test(el.tagName) || el.getAttribute('role') === 'button') {
      const labelled = (el.getAttribute('aria-labelledby') || '').split(/\s+/).map(id => document.getElementById(id)?.textContent || '').join(' ').trim();
      const name = el.getAttribute('aria-label')?.trim() || labelled || el.textContent?.trim() || el.querySelector('img[alt]')?.getAttribute('alt')?.trim() || el.getAttribute('title')?.trim();
      if (!name) add({ type: 'accessibility', property: 'accessible-name', title: 'Control has no accessible name', actual: 'No name found', expected: 'A descriptive accessible name', confidence: 'Check', nodes: [ref] });
    }
    if (el.tagName === 'IMG' && !el.hasAttribute('alt')) add({ type: 'accessibility', property: 'alt', title: 'Image has no alt attribute', actual: 'Missing alt', expected: 'Describe the image, or alt="" if decorative', confidence: 'Check', nodes: [ref] });
    const classes = [...el.classList].filter(x => !x.startsWith('specter')).sort();
    if (!classes.length) continue;
    const key = [el.tagName, classes.join('.'), el.getAttribute('data-variant') || '', el.getAttribute('data-size') || '', el.matches(':disabled'), el.getAttribute('aria-pressed') || ''].join('|');
    const group = groups.get(key) || [];
    group.push({ ref, values: { padding: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].join(' '), 'font-size': cs.fontSize, color: cs.color, background: cs.backgroundColor, radius: cs.borderRadius } });
    groups.set(key, group);
  }
  for (const group of groups.values()) {
    if (group.length < 3) continue;
    for (const property of ['padding', 'font-size', 'color', 'background', 'radius']) {
      const values = new Map();
      for (const item of group) { const value = item.values[property]; const matches = values.get(value) || []; matches.push(item.ref); values.set(value, matches); }
      if (values.size < 2) continue;
      const ranked = [...values.entries()].sort((a,b) => b[1].length - a[1].length);
      // No clear majority means there is no defensible expected value.
      if (ranked[0][1].length <= group.length / 2) continue;
      for (const [actual, nodes] of ranked.slice(1)) add({ type: 'consistency', property, title: property + ' differs in matching components', actual, expected: ranked[0][0], confidence: 'Possible inconsistency', occurrences: nodes.length, nodes: nodes.slice(0, 50), referenceNodes: ranked[0][1].slice(0, 10), explanation: 'Compared with components sharing the same classes and variant state. The common value is a suggestion, not an approved design token.' });
    }
  }
  const preview = [...document.querySelectorAll('iframe')].map(frame => {
    const r = frame.getBoundingClientRect();
    return { url: frame.hasAttribute('srcdoc') ? 'about:srcdoc' : frame.src || 'about:blank', area: Math.max(0, Math.min(r.right,innerWidth)-Math.max(0,r.left))*Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(0,r.top)) };
  }).filter(x => x.area > innerWidth * innerHeight * .25).sort((a,b) => b.area-a.area);
  return { schema: 1, url: location.href, documentId: String(performance.timeOrigin), width: innerWidth, height: innerHeight, dpr: devicePixelRatio, scannedAt: Date.now(), inspected, limited: all.length > limit || findings.length >= 150, findings, fonts: [...fonts.values()].sort((a,b) => b.count-a.count), preferredFrameURL: window === top && document.scrollingElement.scrollHeight <= innerHeight + 4 && preview.length === 1 ? preview[0].url : null };
}
