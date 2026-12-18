import { kalmanSpeedChart } from './kalman-chart.js';

const caseSections = [
  { id: 'problem', label: 'Problem' },
  { id: 'approach', label: 'Approach' },
  { id: 'results', label: 'Results' },
];

function laserAlignmentCase() {
  return [
    {
      label: 'System',
      heading: 'How the robot decides when to adjust the beam',
      body: `<p>A beam can hit the center of a camera and still point in the wrong direction. I programmed a six-axis FAIRINO FR5 to position the laser source and move a CCD camera between two points along the beam. I connected the arm, gripper, camera and two piezoelectric actuators in a feedback loop.</p>
        <ol class="case-method-list laser-checks">
          <li><strong>Is the reading reliable?</strong> Once the gripper releases the camera and withdraws, my software locates the spot in two batches of 14 frames. If the two estimates differ by more than 2 pixels, the controller stops before sending a correction.</li>
          <li><strong>Will the spot stay in view?</strong> Before moving an actuator, the controller predicts where the spot will land at both camera positions. If it would drift too far sideways, the robot shifts both measurement positions laterally and measures again. If the spot disappears, the controller can search a limited range of actuator settings to find it.</li>
          <li><strong>Adjust or verify?</strong> The controller compares the near and far coordinates to choose which axis to correct. Once the error falls within tolerance on the long baseline, it holds the actuator settings and sends the robot back for an independent check.</li>
        </ol>
        <div class="model-equation laser-delta"><span>Δx = x<sub>far</sub> − x<sub>near</sub></span><span>Δy = y<sub>far</sub> − y<sub>near</sub></span></div>`,
    },
    {
      label: 'Bisection',
      heading: 'How my bisection algorithm adapts the step size',
      body: `<p>Small adjustments can disappear in camera noise. A large one can overshoot the target. I designed the controller to use the motion it actually observes to choose the next step.</p>
        <ol class="case-method-list laser-checks">
          <li><strong>Find a useful scale.</strong> In one bench test, a single step produced a horizontal reading of 0.009 px against 0.48 px of frame variation. With the camera fixed, my search doubles the probe size (1, 2, 4, 8, …) until the shift is clear or the spot approaches the edge of the sensor.</li>
          <li><strong>Return by sight.</strong> A 1,024-step probe moved the spot 89.26 px horizontally. Reversing all 1,024 steps still left a 3.86 px offset. The controller uses the camera to guide the spot back, then halves the step whenever it crosses the target or comes within one move of it.</li>
          <li><strong>Use the previous readings.</strong> During two-position alignment, the controller starts with a calibrated estimate and can refine it from the measured response. When the error changes sign, it finds the closest pair of settings on opposite sides of zero and tests their midpoint.</li>
        </ol>
        <p class="case-outcome">In one bench test, Δx went from −24.03 to +61.60 px. The controller reversed direction and moved halfway back. The next reading was still positive at +47.27 px, so it kept the same direction and halved the move again.</p>
        <figure class="laser-trace">
          <figcaption class="benchmark-heading">Actuator steps per move · example from the controller simulation</figcaption>
          <svg viewBox="0 0 340 144" role="img" aria-label="Simulated move sizes. Probe from 1 to 128 by doubling. Return with 128, 64, 32 and 16. Approach with four moves of 128 and one of 64.">
            <g fill="none" stroke="currentColor" opacity=".3" stroke-dasharray="2 3">
              <path d="M34 36H330M34 48H330M34 72H330M34 96H330M34 120H330"/>
              <path d="M172 24V129M244 24V129"/>
            </g>
            <g font-size="12" fill="currentColor" text-anchor="end">
              <text x="28" y="40">128</text><text x="28" y="52">64</text><text x="28" y="76">16</text>
              <text x="28" y="100">4</text><text x="28" y="124">1</text>
            </g>
            ${[
              ['Probe', 'var(--purple)', 37, [1, 2, 4, 8, 16, 32, 64, 128]],
              ['Return', 'var(--cyan)', 181, [128, 64, 32, 16]],
              ['Approach', 'var(--amber)', 253, [128, 128, 128, 128, 64]],
            ].map(([label, color, start, steps]) => {
              const points = steps.map((size, i) => [start + i * 18, 120 - 12 * Math.log2(size)]);
              return `<g fill="${color}">
                <text x="${start + 9 * (steps.length - 1)}" y="15" font-size="13" text-anchor="middle">${label}</text>
                <polyline points="${points.join(' ')}" fill="none" stroke="${color}" stroke-width="2"/>
                ${points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('')}
              </g>`;
            }).join('')}
          </svg>
        </figure>`,
    },
    {
      heading: 'Verified on physical hardware',
      body: `<p>On December 17, 2026, I tested the complete system. After coarse alignment, the spot shifted just 3.03 px over 50 mm. When I extended the baseline to 200 mm, the discrepancy grew to 37.99 px. The longer baseline revealed how much alignment work remained.</p>
        <p class="case-outcome">The first correction at 200 mm brought the discrepancy down to 4.56 px. I repeated the camera transfer without changing the actuator settings and measured 8.69 px. Both readings passed the 10 px limit, but the difference shows why I required a second check.</p>
        <table class="benchmark-table laser-results" aria-label="Final hardware verification">
          <tbody>
            <tr><th scope="row">Coarse alignment baseline</th><td>50 mm</td></tr>
            <tr><th scope="row">Fine alignment baseline</th><td>200 mm</td></tr>
            <tr><th scope="row">Initial fine-stage discrepancy</th><td>37.99 px</td></tr>
            <tr><th scope="row">First verification</th><td class="gain">4.56 px</td></tr>
            <tr><th scope="row">Second verification</th><td class="gain">8.69 px</td></tr>
            <tr><th scope="row">Acceptance threshold</th><td>≤ 10 px</td></tr>
            <tr class="benchmark-featured"><th scope="row">Final status</th><td class="gain">Passed</td></tr>
          </tbody>
        </table>
        <p class="benchmark-note">Discrepancy is the distance between spot coordinates, √(Δx² + Δy²). In this final run, the first correction estimated from the calibrated response met the fine-stage threshold. No further bisection steps were needed.</p>`,
    },
  ];
}

function basketballCase() {
  return [
    {
      heading: 'Four views, one trajectory per player',
      body: `<p>A player can disappear behind a defender in one camera while remaining visible in another. A track in any one image also describes motion in pixels, so it cannot directly tell us how far that player moved on the court.</p>
        <p>The project needed a common clock, a shared court coordinate system, and a consistent player identity across views. The output had to be stable enough to calculate speed and acceleration. A single position jump can otherwise look like a sprint or a sudden change in load.</p>`,
    },
    {
      heading: 'From image recognition to reliable motion estimates',
      body: `<div class="case-steps case-steps-grid">
        <div><h4>Image recognition and 3D reconstruction</h4>
          <ol class="case-method-list">
            <li><strong>Synchronize the views.</strong> Match camera audio against a reference stream, convert timing offsets to frame offsets, and read the same instant from all four cameras.</li>
            <li><strong>Detect and track in 2D.</strong> RTMDet detects player boxes, RTMPose estimates body keypoints, and OC-SORT links detections over time within each view.</li>
            <li><strong>Match identities across views.</strong> SOLIDER appearance embeddings from labeled player crops form a reference gallery. Each track carries candidate identities and matching scores into reconstruction.</li>
            <li><strong>Triangulate and associate in 3D.</strong> Undistort keypoints using camera calibration, group compatible views by ray geometry, and reconstruct a pose from at least two views. Use the appearance scores and 3D track continuity to associate players across frames.</li>
          </ol></div>
        <div><h4>Kalman filtering and trajectory post-processing</h4>
          <p>The profiling tool tracks a six-dimensional court-plane state: position, velocity, and acceleration along both axes. Each sample first advances the state and its uncertainty using a constant-acceleration model. A valid XY observation then corrects the prediction.</p>
          <p>Displacement, speed, and acceleration checks flag implausible samples. The default filter clips large prediction residuals so a single bad position has limited influence. Missing observations take the prediction-only path. The tool exports both raw and filtered speed and acceleration, plus distance derived from the filtered positions.</p>
          <p>The match-report stage also checks reconstructed tracks for abrupt jumps, fills recoverable gaps, and uses shorter smoothing windows during faster movement before aggregating speed bands, sprint counts, and movement load.</p></div>
      </div>
      <div class="approach-model"><span>From positions to speed</span>
        <div class="model-equation">Court-plane speed ≈ displacement ÷ 0.2 s</div>
        <p>The reports use horizontal court displacement for speed. Acceleration comes from changes in speed across adjacent samples.</p>
      </div>`,
    },
    {
      heading: 'Filtering limits false speed spikes',
      body: `<p>The reporting pipeline processed 26K+ video frames across four camera views and generated an automated profile for each of eight players. A 0.2-second reporting interval gave five samples per second for reviewing how movement changed over a play.</p>
        <p>The chart uses a synthetic track run through the project’s profiling tool with its default settings. At 1.2 seconds, an injected position jump gives a raw speed of 22.10 m/s and a filtered estimate of 3.27 m/s.</p>
        ${kalmanSpeedChart()}
        <p class="benchmark-heading" id="case-report-heading">What the reports contained</p>
        <table class="benchmark-table case-report-table" aria-labelledby="case-report-heading">
          <thead><tr><th scope="col">Metric</th><th scope="col">How the report derives it</th></tr></thead>
          <tbody>
            <tr><th scope="row">Speed and acceleration</th><td>Changes in court-plane position, followed by changes in speed over time.</td></tr>
            <tr><th scope="row">Distance and intensity</th><td>Distance accumulated in speed bands, with time spent in each band.</td></tr>
            <tr><th scope="row">Sprints</th><td>Counts each continuous stretch above the configured sprint-speed threshold as one effort.</td></tr>
            <tr><th scope="row">Movement load</th><td>An acceleration-based estimate accumulated during movement.</td></tr>
          </tbody>
        </table>
        <p class="case-outcome">My focus was the path from reconstructed tracks to usable player reports, including trajectory quality control, movement metrics, and support for on-site testing and delivery.</p>`,
    },
  ];
}

const modeledProfits = [
  ['1', '15.98', '15.85'],
  ['2', '8.30', '8.45'],
  ['3', '14.19', '13.81'],
  ['4', '10.53', '10.82'],
  ['5', '8.62', '8.39'],
  ['6', '18.59', '18.34'],
];

function productionCase() {
  const downstreamChoices = 512;
  const weightSettings = 9 ** 3;
  const exhaustiveEvaluations = 128 * 128 * 32 * downstreamChoices;
  const distinctEvaluations = weightSettings * downstreamChoices;
  const scriptEvaluations = 2 * distinctEvaluations;
  const reductionFactor = Math.round(exhaustiveEvaluations / scriptEvaluations);
  const formatCount = count => count.toLocaleString('en-US');

  return [
    {
      heading: 'When does inspection pay for itself?',
      body: `<p>The manufacturer buys components, assembles products, and covers the cost of replacing defective units returned by customers. It can inspect parts or finished products, and it can disassemble defective units to reuse components in a second production pass.</p>
        <p>Each decision changes the economics of the next stage. Inspecting early costs money but can avoid wasted assembly and returns. Disassembly can recover value, though it adds cost and leaves uncertainty about the recovered parts. We wanted a policy that could weigh those effects together and show how the answer changed as defect rates moved.</p>`,
    },
    {
      heading: 'Multi-TOPSIS',
      body: `<p>I proposed Multi-TOPSIS to link subassembly decisions to final assembly. We reranked upstream policies under different weights, carried the resulting candidates into the final assembly model, and compared complete policies by expected profit.</p>
      <div class="approach-model case-method-feature"><span>Rank upstream · evaluate downstream</span>
        <ol class="case-method-list">
          <li><strong>Evaluate three criteria.</strong> For each subassembly policy, calculate total cost, defect rate, and output quantity. Prefer lower cost, lower defect rate, and higher output.</li>
          <li><strong>Sweep the weights.</strong> Run the TOPSIS ranking for each cost–quality–quantity weight triple. For that setting, retain the highest-ranked policy for each of the three subassemblies.</li>
          <li><strong>Test each upstream combination downstream.</strong> Carry its cost, defect rate, and quantity into the finished-product model. Evaluate final assembly and retain the full policy with the highest modeled profit among the candidates.</li>
        </ol>
      </div>
      <div class="case-steps case-steps-grid">
        <div><h4>Set separate acceptance and rejection rules</h4>
          <p>Starting from the supplier’s stated 10% defect rate, we used one-sided tests with 95% confidence for rejecting a lot and 90% confidence for accepting it. The sample-size calculation tied those rules to the tolerated sampling error.</p></div>
        <div><h4>Cross-check the two-part profit model</h4>
          <p>Seven binary decisions described inspection and disassembly across two passes. We evaluated all 128 policies using the expected-profit expression and compared the results with an item-level production simulation using 10,000 units of each component type.</p></div>
        <div><h4>Check how sensitive profit is to defect estimates</h4>
          <p>We varied sampled defect rates, evaluated profit again, and used local sensitivity to estimate the effect of small changes. That linked the accepted uncertainty in profit back to the precision needed from sampling.</p></div>
      </div>
      <div class="approach-model"><span>What the policy optimizes</span>
        <div class="model-equation">Expected profit = sales revenue − total modeled cost</div>
        <p>Modeled costs include purchases, inspection, assembly, disassembly, and customer replacements.</p>
      </div>`,
    },
    {
      heading: 'Screen upstream choices before pricing the full line',
      body: `<div class="performance-highlight">
          <div><strong>≈${reductionFactor}×</strong><p>Reduction in full-line profit evaluations</p></div>
          <div class="rate-comparison search-comparison">
            <span>Exhaustive baseline<b>${formatCount(exhaustiveEvaluations)}</b></span>
            <span>Multi-TOPSIS script<b>${formatCount(scriptEvaluations)}</b></span>
          </div>
        </div>
        <p>Exhaustive search would combine every subassembly policy with every final-assembly policy. Multi-TOPSIS replaces that Cartesian product with a shortlist: one upstream combination per weight setting, carried into the same final-assembly model.</p>
        <p class="benchmark-heading" id="case-search-heading">Search workload for the eight-component problem</p>
        <table class="benchmark-table case-report-table" aria-labelledby="case-search-heading">
          <thead><tr><th scope="col">Step</th><th scope="col">Exhaustive</th><th scope="col">Multi-TOPSIS</th></tr></thead>
          <tbody>
            <tr><th scope="row">Upstream search</th><td>128 × 128 × 32 policy combinations</td><td>One combination per weight setting</td></tr>
            <tr><th scope="row">Downstream search</th><td>${downstreamChoices} choices per combination</td><td>${downstreamChoices} choices per weight setting</td></tr>
            <tr><th scope="row">Distinct evaluations per search</th><td>${formatCount(exhaustiveEvaluations)}</td><td>${formatCount(distinctEvaluations)} across ${weightSettings} weight settings</td></tr>
          </tbody>
        </table>
        <p class="benchmark-note">The headline compares the modeled exhaustive count with the supplied script’s loop count. The script evaluates each downstream policy twice, and the table counts each once per weight setting. These figures cover profit evaluations. Upstream ranking work is separate, and the report gives no paired elapsed times.</p>
        <p>Table 5 of the contest report lists ¥38.93 in modeled profit per input component set for the selected policy. The shortlist controls the search workload, and its coverage depends on the weights tested.</p>
        <h4>Two-component baseline: similar profits, different policies</h4>
        <p>Across the six supplied two-component scenarios, the largest gap between the two maximum-profit estimates was ¥0.38 per input component pair. Policy choices still differed. In scenario 1, the analytical model deferred component inspection to the second pass, while the simulation chose to inspect both components in the first pass. Both favored disassembling returned units.</p>
        <p class="benchmark-heading" id="case-profit-heading">Maximum modeled profit per input component pair, CNY</p>
        <table class="benchmark-table" aria-labelledby="case-profit-heading">
          <thead><tr><th scope="col">Scenario</th><th scope="col">Analytical</th><th scope="col">Simulation</th></tr></thead>
          <tbody>${modeledProfits.map(([scenario, analytical, simulation]) => `<tr><th scope="row">${scenario}</th><td>${analytical}</td><td>${simulation}</td></tr>`).join('')}</tbody>
        </table>
        <p class="benchmark-note">Values from Table 3 of the team’s contest report. Each column reports the best policy under its own model.</p>
        <p>In scenario 2, both methods selected the same policy: inspect both incoming components, skip finished-product inspection, and disassemble returns. For the larger production line, the TOPSIS shortlist made it possible to compare upstream choices against downstream profit. The result depends on which policies make the shortlist.</p>
        <p class="case-outcome">The team earned National Second Prize and Shanghai First Prize in CUMCM 2024.</p>`,
    },
  ];
}

const caseContent = { 'laser-alignment': laserAlignmentCase, basketball: basketballCase, 'production-decisions': productionCase };

export function projectCaseStudy(project, { escape, link }) {
  const content = caseContent[project.id]();
  const sections = caseSections.map(({ id, label }, i) => ({ id, label: content[i].label ?? label }));
  return `<article class="case-study">
    <p class="case-deck">${escape(project.description)}</p>
    ${project.team ? `<p class="case-team"><strong>Team</strong> ${escape(project.team)}</p>` : ''}
    <nav class="case-nav" aria-label="Case study sections">${sections.map((section, i) => `<a href="#case-${section.id}">0${i + 1} ${section.label}</a>`).join('')}</nav>
    ${sections.map(({ id, label }, i) => `<section class="case-section" id="case-${id}">
      <span class="section-index">0${i + 1} / ${label.toUpperCase()}</span>
      <h3>${content[i].heading}</h3>
      ${content[i].body}
    </section>`).join('')}
    ${project.links ? `<div class="case-footer">${project.links.map(item => link(item.url, escape(item.label), 'purple-link')).join('')}</div>` : ''}
  </article>`;
}
