export function referenceStatus(tokens, url) {
  if (!tokens?.baseline) return 'missing';
  if (!tokens.baseline.approved) return 'unconfirmed';
  try { return new URL(url).origin === tokens.baseline.origin ? 'ready' : 'different-site'; }
  catch { return 'different-site'; }
}

// Unsupported and translucent colours are not treated as confirmed mismatches.
export function opaqueColour(value) {
  if (typeof value !== 'string' || !value || /var\(|currentcolor|inherit|initial|unset|revert|light-dark\(|(?:oklch|oklab|lab|lch|color)\(/i.test(value) || !CSS.supports('color', value)) return null;
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d', {willReadFrequently:true});
  ctx.clearRect(0,0,1,1); ctx.fillStyle=value; ctx.fillRect(0,0,1,1);
  const [r,g,b,a]=ctx.getImageData(0,0,1,1).data;
  return a === 255 ? '#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('') : null;
}
