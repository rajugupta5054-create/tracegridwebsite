// Services Page — Interactive Starting Guide Switcher

const SERVICE_SCENARIOS = [
  {
    tag: 'Custom Software Development',
    title: 'Building software around a specific workflow',
    summary:
      'Best when spreadsheets, disconnected notes, or manual steps are slowing things down and you need software written specifically for how your work operates.',
    steps: [
      'Share the manual workflow or problem in everyday terms.',
      'We outline the core screens, data structure, and scope.',
      'Iterative builds let you test each part before final handover.',
    ],
  },
  {
    tag: 'Website Design & Development',
    title: 'Launching or refreshing a website people trust',
    summary:
      'Best when you want a grounded, human-sounding website that works smoothly on phones and laptops, presents your work clearly, and connects inquiry forms reliably.',
    steps: [
      'Clarify pages needed, brand voice, and any real photos or assets available.',
      'Design clear editorial layouts with readable typography and mobile responsiveness.',
      'Verify routes, forms, SEO basics, and live deployment.',
    ],
  },
  {
    tag: 'Software Support & Maintenance',
    title: 'Stabilizing and improving software already in place',
    summary:
      'Best when you already have an application or site running, but need bug fixes, layout cleanup, package updates, or small practical enhancements.',
    steps: [
      'Share what is failing or where you want improvements.',
      'We inspect the existing repository and reproduce issues carefully.',
      'Apply clean, targeted fixes without breaking working features.',
    ],
  },
];

document.addEventListener('DOMContentLoaded', () => {
  const tabs = document.querySelectorAll('.model-tab');
  const card = document.getElementById('engagement-card');
  if (!card || tabs.length === 0) return;

  const renderScenario = (index) => {
    const item = SERVICE_SCENARIOS[index];
    if (!item) return;

    card.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div class="lg:col-span-6 space-y-4">
          <span class="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#075985]">
            <span class="inline-block w-1.5 h-1.5 rounded-full bg-[#38bdf8] mr-1.5 align-middle"></span>${item.tag}
          </span>
          <h3 class="font-display text-2xl font-bold text-[#172b3a]">${item.title}</h3>
          <p class="text-sm sm:text-base text-[#64748b] leading-relaxed">${item.summary}</p>
          <div class="pt-2">
            <a href="/contact" class="btn-studio-sky">Start This Conversation &rarr;</a>
          </div>
        </div>
        <div class="lg:col-span-6 bg-[#f0f9ff] border border-[#dceaf3] rounded-[4px] p-5 sm:p-6 space-y-3">
          <div class="text-xs font-semibold uppercase tracking-[0.14em] text-[#075985]">Typical Flow</div>
          ${item.steps
            .map(
              (s, i) => `
              <div class="flex items-start gap-3 text-sm text-[#172b3a]">
                <span class="font-mono text-xs font-bold px-1.5 py-0.5 rounded bg-[#e0f2fe] text-[#075985] mt-0.5">0${i + 1}</span>
                <span>${s}</span>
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
      tabs.forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      renderScenario(Number(tab.dataset.model));
    });
  });

  renderScenario(0);
});
