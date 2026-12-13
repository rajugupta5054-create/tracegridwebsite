// Services Page — Plain-English Engagement Options

const ENGAGEMENT_MODELS = [
  {
    title: 'One-Time Project Build',
    description:
      'Best when you need a new website, internal tool, or custom software built from scratch with a clear scope, agreed timeline, and fixed milestones.',
    points: [
      'Written scope & price before work begins',
      'Regular preview links to test features early',
      'Full source code & deployment handed over to you',
    ],
  },
  {
    title: 'Monthly Support & Maintenance',
    description:
      'Best when you already have a website or software running and want a dependable engineer on call to fix bugs, update features, and watch backups.',
    points: [
      'Fast response when something breaks or slows down',
      'Routine server, security, and dependency updates',
      'Monthly hours included for small feature additions',
    ],
  },
  {
    title: 'Modifying & Fixing Existing Code',
    description:
      'Best when an older program needs new features added, speed improvements, or bug fixes after its original developer moved on.',
    points: [
      'Honest review of your current code & database',
      'Targeted fixes without rewriting everything unnecessarily',
      'Clean documentation so future updates stay simple',
    ],
  },
];

document.addEventListener('DOMContentLoaded', () => {
  const tabs = document.querySelectorAll('.model-tab');
  const card = document.getElementById('engagement-card');
  if (!card || tabs.length === 0) return;

  const renderModel = (index) => {
    const m = ENGAGEMENT_MODELS[index];
    if (!m) return;
    card.innerHTML = `
      <div class="grid md:grid-cols-12 gap-6 items-start">
        <div class="md:col-span-7 space-y-2.5">
          <h3 class="font-display text-xl font-bold text-[#0b1f3a]">${m.title}</h3>
          <p class="text-slate-600 text-sm sm:text-base leading-relaxed">${m.description}</p>
        </div>
        <div class="md:col-span-5 space-y-2 border-t md:border-t-0 md:border-l border-slate-200 pt-4 md:pt-0 md:pl-6">
          <div class="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">What is included</div>
          ${m.points
            .map(
              (p) => `
            <div class="flex items-start gap-2 text-sm text-slate-700">
              <span class="text-[#0369a1] font-semibold">&ndash;</span>
              <span>${p}</span>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `;
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      renderModel(Number(tab.dataset.model));
    });
  });

  renderModel(0);
});
