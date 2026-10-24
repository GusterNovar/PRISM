// Abstract, code-native artwork reserved for future project screenshots.
export function artwork(type) {
  if (type === 'orbit') {
    return `<svg viewBox="0 0 640 280" fill="none" aria-hidden="true">
      <defs><radialGradient id="orb"><stop stop-color="#c7b5ff" stop-opacity=".45"/><stop offset="1" stop-color="#a58de2" stop-opacity=".05"/></radialGradient></defs>
      <g stroke="#b19bdb" stroke-opacity=".48" stroke-width=".65">
        <ellipse cx="320" cy="140" rx="233" ry="62" transform="rotate(-18 320 140)"/>
        <ellipse cx="320" cy="140" rx="210" ry="82" transform="rotate(18 320 140)"/>
        <ellipse cx="320" cy="140" rx="178" ry="110" transform="rotate(-40 320 140)"/>
        <ellipse cx="320" cy="140" rx="247" ry="99" transform="rotate(5 320 140)" stroke-dasharray="2 6"/>
        <circle cx="320" cy="140" r="30" fill="url(#orb)"/>
        <ellipse cx="320" cy="140" rx="12" ry="30"/><ellipse cx="320" cy="140" rx="24" ry="30"/>
        <ellipse cx="320" cy="140" rx="30" ry="10"/><ellipse cx="320" cy="140" rx="30" ry="22"/>
        <circle cx="456" cy="60" r="11" fill="url(#orb)"/><circle cx="190" cy="151" r="7" fill="url(#orb)"/><circle cx="388" cy="205" r="9" fill="url(#orb)"/>
      </g></svg>`;
  }
  const height = (x, z) => 25 * Math.sin(x * .018 + z * .04) + 22 * Math.cos(x * .028 - z * .03) + 36 * Math.exp(-((x - 330) ** 2) / 23000) * Math.sin(z * .037);
  const point = (x, z) => `${(x * (0.72 + z / 1150) + (150 - z * .55)).toFixed(1)},${(75 + z * .68 - height(x, z)).toFixed(1)}`;
  const paths = [];
  for (let z = 0; z <= 260; z += 10) {
    paths.push(`<polyline points="${Array.from({length: 65}, (_, i) => point(i * 10, z)).join(' ')}"/>`);
  }
  for (let x = 0; x <= 640; x += 12) {
    paths.push(`<polyline points="${Array.from({length: 27}, (_, i) => point(x, i * 10)).join(' ')}"/>`);
  }
  return `<svg viewBox="0 0 640 280" fill="none" aria-hidden="true"><g stroke="#75c2d4" stroke-opacity=".38" stroke-width=".6">${paths.join('')}</g></svg>`;
}
