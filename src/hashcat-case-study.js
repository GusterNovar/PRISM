// Medians and ranges reported in hashcat/hashcat#5025. Rates are H/s.
export const benchmarks = [
  { input: '7-Zip', mode: '11600', pairs: 5, before: '73,753', after: '75,171', change: '+1.92%', range: '73,234–74,124 → 74,587–75,771' },
  { input: 'RAR3', mode: '23800', pairs: 5, before: '5,163.7', after: '5,163.0', change: '−0.01%', range: '4,993.2–5,171.5 → 4,985.3–5,213.3' },
  { input: 'PKZIP · stored', mode: '17240', pairs: 5, before: '27,211', after: '28,471', change: '+4.63%', range: '25,545–28,600 → 26,320–29,437' },
  { input: 'DEFLATE · stored blocks', mode: '17240', pairs: 5, before: '22,379,615', after: '29,552,908', change: '+32.05%', range: '17,715,448–23,417,806 → 27,693,859–30,296,277' },
  { input: 'DEFLATE · fixed Huffman', mode: '17240', pairs: 10, before: '21,602,442', after: '29,034,776', change: '+34.41%', range: '17,938,838–22,980,925 → 17,254,953–30,026,320' },
  { input: 'DEFLATE · dynamic Huffman', mode: '17240', pairs: 5, before: '22,349,138', after: '29,624,699', change: '+32.55%', range: '11,732,882–23,289,112 → 29,422,163–30,881,875' },
];

export function hashcatCaseStudy({ escape, link }) {
  const pr = n => `https://github.com/hashcat/hashcat/pull/${n}`;
  return `<article class="case-study">
    <p class="case-deck">How a large ZIP in CRUX led me to extend hashcat’s PKZIP recovery path.</p>
    <nav class="case-nav" aria-label="Case study sections"><a href="#case-problem">01 Problem</a><a href="#case-approach">02 Approach</a><a href="#case-results">03 Results</a></nav>
    <section id="case-problem" class="case-section">
      <span class="section-index">01 / PROBLEM</span><h3>It started with a ZIP that would not crack.</h3>
      <p>While developing ${link('https://github.com/GusterNovar/CRUX','CRUX')}, my local ZIP password recovery CLI, I hit a roadblock: the large ZIP I needed to recover could not be cracked through hashcat’s existing PKZIP workflow.</p>
      <p>The native PKZIP path used by CRUX had a 320 KiB data-buffer limit. Larger members needed a verification path that did not require their full contents to fit in that buffer.</p>
      <p>That failure became the starting point for a different approach: could verification consume the archive as a stream, keeping its buffers bounded as the input grew?</p>
    </section>
    <section id="case-approach" class="case-section">
      <span class="section-index">02 / APPROACH</span><h3>Stream the archive. Then remove the overhead.</h3>
      <div class="case-steps"><div><h4>Streaming verification</h4><p>I added mode <code>17240</code> for large traditional ZipCrypto members. GPU filtering is followed by host-side decryption, optional DEFLATE decompression, and full CRC and length verification in chunks. ZIP input is read directly, with bounded host buffers and support for ZIP64, data descriptors and explicit member selection.</p>
      <div class="approach-model"><span>Verification buffer model</span><div class="model-equation">M<sub>buffers</sub> ≈ W × B</div><p>W workers, each with a fixed buffer budget B. Verification buffers stay bounded as the ZIP member grows.</p></div>
      ${link(pr(5017),'Implementation · PR #5017','purple-link')}</div>
      <div><h4>Single-worker scheduling</h4><p>I also removed repeated thread creation and joining from the single-worker HOOK23 path. One worker runs in the calling thread; multiple workers retain the existing threaded path.</p>
      <div class="approach-model"><span>Simplified per-batch time model</span><div class="model-equation">T<sub>before</sub> ≈ T<sub>work</sub> + T<sub>create</sub> + T<sub>join</sub></div><div class="model-equation">T<sub>after</sub> ≈ T<sub>work</sub></div><p>T<sub>work</sub> collects the useful batch work; the single-worker path removes the thread lifecycle overhead.</p></div>
      <p class="model-result">For equal work, throughput is inversely proportional to time: <span>R<sub>after</sub> / R<sub>before</sub> ≈ T<sub>before</sub> / T<sub>after</sub></span>. The fixed-Huffman medians give <strong>1.3441× throughput</strong>, equivalent to about <strong>25.6% less time per unit of work</strong>.</p>
      ${link(pr(5025),'Optimization · PR #5025','cyan-link')}</div></div>
    </section>
    <section id="case-results" class="case-section">
      <span class="section-index">03 / RESULTS</span><h3>Large-ZIP support, with measured speed gains.</h3>
      <p>The streaming mode brings large stored and DEFLATE PKZIP members into the direct-ZIP workflow. The scheduling change improves throughput on the tested DEFLATE workloads, with the largest median gain in the fixed-Huffman case.</p>
      <div class="performance-highlight"><div><strong>+34.41%</strong><p>Median throughput · fixed-Huffman DEFLATE</p></div><div class="rate-comparison"><span>Before<b>21.602 <small>MH/s</small></b></span><span>After<b>29.035 <small>MH/s</small></b></span></div></div>
      <p class="benchmark-heading" id="benchmark-heading">Single-worker scheduling · median throughput (H/s)<span class="table-hint">Swipe to compare all columns →</span></p>
      <div class="benchmark-scroll" tabindex="0" role="region" aria-label="Benchmark table; scroll horizontally on small screens"><table class="benchmark-table" aria-labelledby="benchmark-heading"><thead><tr><th scope="col">Input / mode</th><th scope="col">Pairs</th><th scope="col">Before</th><th scope="col">After</th><th scope="col">Change</th></tr></thead><tbody>${benchmarks.map(b=>`<tr${b.pairs===10?' class="benchmark-featured"':''}><th scope="row">${escape(b.input)}<small>${escape(b.mode)}</small></th><td>${b.pairs}</td><td>${escape(b.before)}</td><td>${escape(b.after)}</td><td class="${b.change.startsWith('+')?'gain':'neutral'}">${escape(b.change)}</td></tr>`).join('')}</tbody></table></div>
      <p class="benchmark-note">Same Windows CUDA device, inputs and launch parameters; seven seconds per run with alternating before/after order. Rates exclude initialization and JIT. Fixed Huffman improved in nine of ten pairs; one pair was 19.56% slower. Stored-PKZIP ranges overlap, and RAR3 was essentially unchanged.</p>
      <details class="benchmark-method"><summary>Test setup & observed ranges</summary><p>Existing modes compare upstream <code>fdfdc0dd3b</code> with and without the patch. Mode 17240 applies the same scheduling change to PR #5017. Inputs use a 12-digit numeric mask, <code>-w 1 --hook-threads 1</code>. Existing modes use <code>-n 1 -u 1024 -T 64</code>; stored PKZIP uses <code>-n 1 -u 1 -T 32</code>; DEFLATE uses <code>-n 16 -u 1 -T 64</code>.</p><p>Stored inputs contain 1 MiB of repeating bytes. Fixed and dynamic streams compress the same data at level 6; DEFLATE stored blocks use 1 MiB of incompressible data at level 6. These measurements cover Windows CUDA; other platforms and backends were not benchmarked.</p><ul>${benchmarks.map(b=>`<li><b>${escape(b.input)}</b><span>${escape(b.range)} H/s</span></li>`).join('')}</ul><p>Ranges show minimum–maximum before → after. ${link(pr(5025),'Full benchmark record','cyan-link')}</p></details>
      <div class="validation-results"><h4>Checked beyond the benchmark</h4><p>All 57 direct-ZIP checks passed on Windows, and on Linux with PoCL using one and two workers. Mode 17240 passed all 90 edge-test cells on both platforms; four existing ZIP modes each passed 130 edge cells. Tests covered ZIP64, descriptors, corrupt input and changes to source files. macOS was not tested.</p><p>For the scheduling patch, 7-Zip and RAR3 recovered their example passwords and rejected wrong ones with one and two workers. The 7-Zip edge suite passed 133 cells with one worker and 401 with two, using the Windows argument and line-ending adapter described in the PR.</p></div>
      <p class="case-outcome">What began as a roadblock in CRUX became two merged contributions to ${link('https://github.com/hashcat/hashcat','hashcat')}. CRUX now uses official builds containing these changes for large PKZIP members, without a separate fork.</p>
    </section>
    <footer class="case-footer">${link('https://github.com/GusterNovar/CRUX','CRUX')}${link('https://github.com/hashcat/hashcat','hashcat')}<span>October 2026</span></footer>
  </article>`;
}
