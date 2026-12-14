import { kalmanSpeedChart } from './kalman-chart.js';

const caseSections = [
  { id: 'problem', label: 'Problem' },
  { id: 'approach', label: 'Approach' },
  { id: 'results', label: 'Results' },
];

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

const caseContent = { basketball: basketballCase, 'production-decisions': productionCase };

export function projectCaseStudy(project, { escape, link }) {
  const content = caseContent[project.id]();
  return `<article class="case-study">
    <p class="case-deck">${escape(project.description)}</p>
    ${project.team ? `<p class="case-team"><strong>Team</strong> ${escape(project.team)}</p>` : ''}
    <nav class="case-nav" aria-label="Case study sections">${caseSections.map((section, i) => `<a href="#case-${section.id}">0${i + 1} ${section.label}</a>`).join('')}</nav>
    ${caseSections.map(({ id, label }, i) => `<section class="case-section" id="case-${id}">
      <span class="section-index">0${i + 1} / ${label.toUpperCase()}</span>
      <h3>${content[i].heading}</h3>
      ${content[i].body}
    </section>`).join('')}
    ${project.links ? `<div class="case-footer">${project.links.map(item => link(item.url, escape(item.label), 'purple-link')).join('')}</div>` : ''}
  </article>`;
}
