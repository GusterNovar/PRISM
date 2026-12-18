export function artwork(type, { detail = false } = {}) {
  if (type === 'laser-alignment') {
    if (!detail) return `<img src="${import.meta.env.BASE_URL}laser-alignment.webp" width="640" height="288" alt="">`;
    return `<video controls playsinline preload="auto" width="360" height="320" aria-label="FR5 moving the CCD camera at six times normal speed" src="${import.meta.env.BASE_URL}laser-alignment.mp4"></video>
      <figcaption>
        <span class="section-index">LAB DEMO · 6× SPEED · SILENT</span>
        <strong>Measuring the beam at two positions</strong>
        The FR5 moves the CCD camera along the optical bench. Once the gripper clears the camera, my controller compares the two spot positions to decide how to adjust the beam.
      </figcaption>`;
  }
  if (type === 'hashcat') {
    const streams = Array.from({length: 19}, (_, i) => {
      const y = 28 + i * 11;
      const end = 126 + (i - 9) * 2.6;
      return `<path d="M200 ${y} H320 C385 ${y} 400 ${end} 490 ${end}" stroke="${i % 3 ? '#b9a0fa' : '#91dce8'}" opacity="${.22 + (i % 4) * .12}"/><path d="M550 ${end} C580 ${end} 587 ${y} 635 ${y} H680" stroke="#91dce8" opacity="${.25 + (i % 3) * .15}"/><rect x="${270 + (i % 5) * 26}" y="${y - 1}" width="${i % 2 ? 4 : 7}" height="2" fill="#c5b0ff" opacity=".7"/>`;
    }).join('');
    return `<div class="hashcat-cover" aria-hidden="true"><svg viewBox="0 0 640 280" fill="none"><g stroke-width=".75">${streams}</g><g stroke="#91dce8"><rect x="488" y="94" width="66" height="66" fill="#131c2c"/><rect x="497" y="103" width="48" height="48" stroke-opacity=".3"/><path d="m508 126 9 9 17-20" stroke-width="2"/>${Array.from({length:7},(_,i)=>`<path d="M${494+i*9} 88v6m0 66v6M482 ${100+i*9}h6m66 0h6" stroke-opacity=".65"/>`).join('')}</g></svg><div class="hashcat-wordmark"><img src="${import.meta.env.BASE_URL}hashcat-icon.png" alt="" width="38" height="38"><span>hashcat</span></div><div class="cover-caption"><span>ADVANCED PASSWORD RECOVERY</span></div></div>`;
  }
  if (type === 'basketball') {
    const description = detail ? 'role="img" aria-label="Top-down basketball court with three illustrative player trajectories"' : 'aria-hidden="true"';
    return `<div class="court-cover" ${description}>
      <div class="court-lines">
        <div class="court-key"></div><div class="court-key"></div>
        <div class="court-route court-route-cyan"></div><div class="court-route court-route-purple"></div><div class="court-route court-route-amber"></div>
      </div>
      <span class="court-legend">Illustrative player trajectories</span>
    </div>`;
  }
  const description = detail ? 'role="img" aria-label="Production flow adapted from Figure 2. Parts become subassemblies, then finished goods. Disassembling finished goods recovers subassemblies for reuse."' : 'aria-hidden="true"';
  return `<div class="production-cover" ${description}>
    <div class="production-flow">
      <span class="flow-part">Parts</span><span class="flow-arrow">→</span>
      <span class="flow-part">Subassemblies</span><span class="flow-arrow">→</span>
      <span class="flow-part">Finished goods</span>
      <span class="flow-loop">Disassemble &amp; reuse</span>
    </div>
  </div>`;
}
