export function findingAdvice(finding) {
  if (finding.property === 'alt') return 'Add a short image description. If the image is only decoration, use alt="".';
  if (finding.property === 'accessible-name') return 'Give this control a clear name using visible text or an aria-label that explains its action.';
  const expected = finding.expected || 'the common value';
  if (finding.property === 'font-size') return `Matching components usually use ${expected}. Use that size if this text has the same role; keep a different size when the hierarchy is intentional.`;
  if (finding.property === 'color' || finding.property === 'background') return `Matching components usually use ${expected}. Check the role and state before changing this colour; a different state may need a different colour.`;
  if (finding.property === 'padding') return `Matching components usually use ${expected} padding. Match it when these components should have the same spacing.`;
  return `Matching components usually use ${expected}. Check whether this variation is intentional before changing it.`;
}

// Position in page coordinates, with enough room for an arrow. Native browser
// popups are separate windows; the popup closes after a successful selection.
export function calloutPosition(anchor, width, height, viewportWidth, viewportHeight) {
  const gap = 12, margin = 12, topInset = Math.min(84, viewportHeight / 4);
  let side = anchor.top >= height + gap + topInset ? 'top' : 'bottom';
  let top = side === 'top' ? anchor.top - height - gap : anchor.bottom + gap;
  if (top + height > viewportHeight - margin) { side = 'top'; top = anchor.top - height - gap; }
  const left = Math.max(margin, Math.min(viewportWidth - width - margin, anchor.left + anchor.width / 2 - width / 2));
  top = Math.max(topInset, Math.min(viewportHeight - height - margin, top));
  return { left, top, side, arrow: Math.max(16, Math.min(width - 16, anchor.left + anchor.width / 2 - left)) };
}
