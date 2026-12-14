// Output from the profiling tool on a synthetic track sampled every 0.2 s.
const samples = [
  { time: 0.8, raw: 1.95, filtered: 2.02 },
  { time: 1.0, raw: 1.85, filtered: 2.02 },
  { time: 1.2, raw: 22.10, filtered: 3.27 },
  { time: 1.4, raw: null, filtered: 3.45 },
  { time: 1.6, raw: null, filtered: 2.35 },
  { time: 1.8, raw: 1.85, filtered: 1.75 },
  { time: 2.0, raw: 2.05, filtered: 1.54 },
];

const views = [
  { label: 'Full range', maxSpeed: 24, tickStep: 6, description: 'The raw speed spikes to 22.10 m/s at 1.2 seconds. The filtered speed at the same sample is 3.27 m/s.' },
  { label: 'Detail · 0–5 m/s', maxSpeed: 5, tickStep: 1, description: 'A zoomed speed comparison. The raw spike is above the plot. The raw series has a gap at 1.4 and 1.6 seconds while the filtered series continues.' },
];

export function kalmanSpeedChart() {
  return `<figure class="kalman-chart" aria-label="Speed before and after Kalman filtering">
    <div class="kalman-legend"><span class="kalman-raw">Before filtering</span><span class="kalman-filtered">After filtering</span></div>
    <div class="kalman-views">${views.map(({ label, description }, index) => `<div class="kalman-panel">
      <p>${label}</p><canvas class="kalman-plot" data-kalman-view="${index}" role="img" aria-label="${description}">${label}. ${description}</canvas>
    </div>`).join('')}</div>
    <figcaption>The shaded interval marks the gap in raw speed. It takes two consecutive positions to compute raw speed, while the Kalman estimate carries through the missing observation. The raw peak is above the detail view’s scale.</figcaption>
  </figure>`;
}

function drawSeries(context, key, color, dash, x, y) {
  context.strokeStyle = color;
  context.fillStyle = color;
  context.lineWidth = 2;
  context.setLineDash(dash);
  context.beginPath();
  let connected = false;
  for (const sample of samples) {
    if (sample[key] === null) {
      connected = false;
      continue;
    }
    const point = [x(sample.time), y(sample[key])];
    if (connected) context.lineTo(...point);
    else context.moveTo(...point);
    connected = true;
  }
  context.stroke();
  context.setLineDash([]);
  for (const sample of samples.filter(point => point[key] !== null)) {
    context.beginPath();
    context.arc(x(sample.time), y(sample[key]), sample.time === 1.2 ? 3.8 : 2.5, 0, 2 * Math.PI);
    context.fill();
  }
}

function drawChart(canvas, { maxSpeed, tickStep }, width, height) {
  if (!width || !height) return;
  const context = canvas.getContext('2d');
  if (!context) return;
  const pixelRatio = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  context.scale(pixelRatio, pixelRatio);

  const left = 32;
  const right = width - 17;
  const top = 22;
  const bottom = height - 37;
  const x = time => left + (time - 0.8) / 1.2 * (right - left);
  const y = speed => bottom - speed / maxSpeed * (bottom - top);

  context.fillStyle = '#91dce813';
  context.fillRect(x(1.35), top, x(1.65) - x(1.35), bottom - top);
  context.font = '11px sans-serif';
  context.fillStyle = '#bcb8c9';
  context.textAlign = 'right';
  context.textBaseline = 'middle';
  context.strokeStyle = '#393a47';
  for (let speed = 0; speed <= maxSpeed; speed += tickStep) {
    const row = y(speed);
    context.beginPath();
    context.moveTo(left, row);
    context.lineTo(right, row);
    context.stroke();
    context.fillText(String(speed), left - 7, row);
  }

  context.textAlign = 'left';
  context.fillText('Speed (m/s)', 0, 7);
  context.textAlign = 'center';
  for (const time of [0.8, 1.2, 1.6, 2.0]) context.fillText(time.toFixed(1), x(time), bottom + 12);
  context.fillText('Time (s)', (left + right) / 2, height - 6);

  context.save();
  context.beginPath();
  context.rect(left - 5, top, right - left + 10, bottom - top + 4);
  context.clip();
  drawSeries(context, 'raw', '#f6c574', [5, 4], x, y);
  drawSeries(context, 'filtered', '#91dce8', [], x, y);
  context.restore();
}

export function observeKalmanCharts(dialog) {
  const charts = dialog.querySelectorAll('[data-kalman-view]');
  if (!charts.length) return;
  const observer = new ResizeObserver(entries => {
    for (const { target, contentRect } of entries) {
      drawChart(target, views[Number(target.dataset.kalmanView)], contentRect.width, contentRect.height);
    }
  });
  charts.forEach(chart => observer.observe(chart));
  dialog.addEventListener('close', () => observer.disconnect(), { once: true });
}
