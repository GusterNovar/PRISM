const contestResults = 'https://www.mcm.edu.cn/upload_cn/node/733/4rFKQqyT96ee1e63dd8d2408e56df8b2ec172125.pdf';

export const profile = {
  name: 'Jinren Gu',
  preferredName: 'Guster',
  portrait: { src: 'portrait.webp', alt: 'Portrait of Jinren Gu' },
  intro: 'I’m a Fudan undergraduate working on indoor drone navigation and exploring quantitative trading.',
  about: [
    'I study Electronic Information Science and Technology in Fudan’s Photon Program. My research interests are embodied AI and efficient computing.',
    'I study how indoor drones use vision and language to follow directions. If a drone gets every turn right except the last one, how can we use reinforcement learning to reward the earlier decisions?',
    'I like building useful tools and doing math for its own sake. Quantitative trading brings the two together for me. I’m especially curious about how to tell a real signal from a lucky streak.',
    'I unwind with Minecraft, a trip to the gym, or a playlist of Western music, K-pop and Cantopop.',
  ],
  links: { github: 'https://github.com/GusterNovar', scholar: '', email: 'jrgu23@m.fudan.edu.cn', resume: '' },
  news: [
    { month: '2026-12', title: 'Robotic Laser Alignment System · Lab Demonstration', text: 'I built a robotic system that measures how a laser beam drifts and adjusts its direction using camera feedback. In the final demo, it kept the spot displacement below 10 pixels in two consecutive checks over 200 mm.', project: 'laser-alignment', label: 'View project & demo' },
    { month: '2026-12', title: 'EGM PropTrader · Third Place (Team)', text: 'My team placed third in the finals of the EGM simulated trading competition on December 11.', url: 'https://www.moneyweekly.com.cn/egm/index.aspx', label: 'Official competition details' },
    { month: '2026-11', title: 'EGM PropTrader · Top 20 Finalist', text: 'I qualified for the finals as one of 20 individual competitors after the preliminary round of the EGM simulated trading competition.', url: 'https://www.cet.com.cn/cms/show-10678114.html', label: 'Read the preliminary round recap' },
    { month: '2026-10', title: 'hashcat Large-ZIP Streaming · Merged Upstream', text: 'A limitation in CRUX, my ZIP recovery tool, led me to build a streaming verification mode for large ZIP archives.', url: 'https://github.com/hashcat/hashcat/pull/5017', label: 'Read PR #5017' },
    { month: '2026-10', title: 'hashcat PKZIP Verification · 34.41% Median Throughput Gain', text: 'My single-worker scheduling patch reduced thread overhead and was merged into hashcat. The gain was measured on the fixed-Huffman PKZIP benchmark.', url: 'https://github.com/hashcat/hashcat/pull/5025', label: 'Read PR #5025' },
    { month: '2026-09', title: 'Jane Street Guts++ Shanghai · First Place (Team)', text: 'Guts++ is a fast-paced team competition in math and puzzles.' },
    { month: '2026-09', title: 'Fudan University Outstanding Undergraduate Scholarship · Second Prize' },
    { month: '2025-12', title: 'Fudan University Programming Contest · Third Prize' },
    { month: '2025-11', title: 'SportsMate · First Prize', text: 'SportsMate was our entry at Fudan’s AI + Sports Innovation Camp. I built the algorithm for matching sports partners, including user features, matching factors, and compatibility scoring.', url: 'https://news.fudan.edu.cn/2025/1119/c5a147409/page.htm', label: 'Fudan camp recap' },
    { month: '2025-08', title: 'Shanghai Regional Electronic Design Contest · Problem E Entry', text: 'I competed with a team from Fudan University.', url: 'https://nuedc-sh.sjtu.edu.cn/post_detail.php?id=45', label: 'Regional evaluation schedule' },
    { month: '2025-05', title: 'Fudan University Electronic Design Contest · First Prize' },
    { month: '2025-05', title: 'Denghui Undergraduate Research · Compared Biosignal Classifiers', text: 'I compared spiking and convolutional neural networks for biosignal classification and experimented with mapping spiking-network weights to memristor hardware.' },
    { month: '2024-09', title: 'Fudan University Outstanding Undergraduate Scholarship · Second Prize' },
    { month: '2023-09', title: 'Hehechang Freshman Scholarship · Recipient', text: 'Awarded by Tengfei College at Fudan University.' },
  ],
  education: [
    {
      school: 'Fudan University', icon: 'fudan.png', period: 'Sep 2023 – Present',
      program: 'Electronic Information Science and Technology · Photon Program',
      distinction: 'GPA 3.93 / 4.00 · Major rank 3 / 20',
      courses: ['Machine Learning', 'Algorithms and Data Structures', 'Computer Architecture', 'Probability and Statistics'],
      nextStep: 'Direct entry to a PhD program at Fudan University (expected)',
      url: 'https://fit.fudan.edu.cn/Data/View/5805', label: 'Photon Program',
    },
    { school: 'Summer School at Oriel College, Oxford', icon: 'oriel.png', period: 'Aug 2025', program: 'AI: Algorithms & Foundations of Decision Making', distinction: 'Grade A+', summerSchool: true },
    { school: 'Suzhou High School of Jiangsu Province', icon: 'suzhou-high.png', period: 'Sep 2020 – Jun 2023' },
  ],
  internship: {
    company: 'SenseTime', icon: 'sensetime.png', role: 'Algorithm Intern', period: 'Dec 2025 – Feb 2026',
    summary: 'Worked on multi-camera basketball analytics. My work focused on turning reconstructed player trajectories into movement reports through quality checks, filtering, and metric calculation. I also supported on-site testing and delivery.',
  },
  projects: [
    {
      id: 'laser-alignment', title: 'Robotic Laser Alignment System', role: 'Fudan University · Optoelectronics Lab', period: 'Dec 2026',
      description: 'I built a robotic system that measures beam drift with a moving CCD camera and steers the laser with piezoelectric actuators.',
      descriptionSecondary: 'My bisection algorithm uses visual feedback to decide which way to move and how far.',
    },
    {
      id: 'hashcat', title: 'hashcat · PKZIP Streaming & Performance', detailTitle: 'PKZIP streaming & performance', period: 'Oct 2026',
      description: "World's fastest and most advanced password recovery utility",
      descriptionSecondary: 'Open source password recovery accelerator across GPUs and CPUs',
      role: 'Open-source contributor', status: '2 PRs merged', source: 'https://github.com/hashcat/hashcat',
      githubStars: 27535, // Offline fallback from GitHub, December 2026.
    },
    {
      id: 'basketball', title: 'Multi-Camera Basketball Analytics', role: 'SenseTime · Algorithm Intern', period: 'Dec 2025 – Feb 2026',
      description: 'Reconstructed 3D player trajectories from four synchronized camera views to generate automated movement reports.',
      descriptionSecondary: 'Multi-view vision · Kalman trajectory filtering · Eight player profiles',
    },
    {
      id: 'production-decisions', title: 'Production Decisions Under Uncertain Defect Rates', role: 'CUMCM 2024 · Problem B · Team Project',
      description: 'Modeled when an electronics manufacturer should inspect parts, disassemble defective products, or accept the risk of returns.',
      descriptionSecondary: 'Multi-TOPSIS · National Second Prize · Shanghai First Prize',
      team: 'Jinren Gu, Junjie Dai, Fanyue Meng',
      links: [
        { url: 'https://dxs.moe.gov.cn/zx/a/hd_sxjm_sxjmstjp_2024sxjmstjp/241127/1980968.shtml', label: 'Official Problem B review' },
        { url: contestResults, label: 'National competition results' },
      ],
    },
  ],
  research: [],
  awards: [
    { month: '2025-09', title: 'National Scholarship' },
    { month: '2025-07', title: '27th East China Cup Mathematical Modeling Invitational', distinction: 'First Prize', url: 'https://m.saikr.com/contest/notice_detail/32158', label: 'Award announcement' },
    { month: '2024-12', title: '16th Chinese Mathematics Competition', distinction: 'First Prize, Shanghai Division, Non-Mathematics Category A', url: 'https://cdn.zizzs.com/1733966463851%E4%B8%8A%E6%B5%B7%E8%B5%9B%E5%8C%BA%E7%AC%AC%E5%8D%81%E5%85%AD%E5%B1%8A%E5%85%A8%E5%9B%BD%E5%A4%A7%E5%AD%A6%E7%94%9F%E6%95%B0%E5%AD%A6%E7%AB%9E%E8%B5%9B%E8%8E%B7%E5%A5%96%E5%90%8D%E5%8D%95.pdf', label: 'Shanghai Division results' },
    { month: '2024-11', title: '2024 China Undergraduate Mathematical Contest in Modeling', distinction: 'National Second Prize · Shanghai First Prize', project: 'production-decisions', url: contestResults, label: 'National competition results' },
  ],
  interests: { music: 'Western music, K-pop and Cantopop', game: 'Minecraft', sport: 'Working out at the gym' },
};
