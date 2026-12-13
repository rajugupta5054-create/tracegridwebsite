// Services Page — Short Engagement Options

const ENGAGEMENT_MODELS = [
  {
    title: 'One-Time Project',
    description: 'For a new website or custom software built from start to launch at an agreed price.',
    points: [
      'Clear scope & quote upfront',
      'Preview links during build',
      'Full source code handover',
    ],
  },
  {
    title: 'Monthly Support',
    description: 'For existing software or websites that need regular backups, fixes, and updates.',
    points: [
      'Fast bug & error fixes',
      'Routine backups & updates',
      'Monthly hours for small changes',
    ],
  },
  {
    title: 'Fixing Existing Code',
    description: 'For older programs that need bug fixes, speed tuning, or new features added.',
    points: [
      'Honest code & database check',
      'Targeted fixes without full rebuilds',
      'Clean notes for future edits',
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
        <div class="md:col-span-7 space-y-2">
          <h3 class="font-display text-xl font-bold text-[#0b1f3a]">${m.title}</h3>
          <p class="text-slate-600 text-sm sm:text-base leading-relaxed">${m.description}</p>
        </div>
        <div class="md:col-span-5 space-y-2 border-t md:border-t-0 md:border-l border-slate-200 pt-4 md:pt-0 md:pl-6">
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
