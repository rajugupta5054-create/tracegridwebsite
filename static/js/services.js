// Services Page — Engagement Model Switcher

const ENGAGEMENT_MODELS = [
  {
    badge: 'New Platforms & Applications',
    title: 'Project Delivery',
    description:
      'Ideal when you have a defined software application, portal, or corporate website to take from concept to production with predictable milestones and budget.',
    highlights: [
      'Upfront requirements discovery & system architecture',
      'Milestone-driven delivery with weekly stakeholder demos',
      'Full source code ownership & production deployment',
    ],
  },
  {
    badge: 'Ongoing Operations & Care',
    title: 'Managed Support Retainer',
    description:
      'Dedicated monthly engineering capacity to keep your software secure, performant, backed up, and continuously enhanced as your business grows.',
    highlights: [
      'Priority issue resolution & infrastructure monitoring',
      'Scheduled security patches & dependency maintenance',
      'Monthly capacity for new features & UI refinements',
    ],
  },
  {
    badge: 'Strategic Guidance',
    title: 'Technology Advisory',
    description:
      'Focused consulting for leadership teams planning digital transformation, evaluating technical vendors, or modernizing legacy operations.',
    highlights: [
      'Architecture, performance & security assessments',
      'Technology stack & cloud cost optimization',
      'Actionable implementation roadmap for your team',
    ],
  },
];

document.addEventListener('DOMContentLoaded', () => {
  const modelTabs = document.querySelectorAll('.model-tab');
  const card = document.getElementById('engagement-card');
  if (!card || modelTabs.length === 0) return;

  const renderModel = (index) => {
    const m = ENGAGEMENT_MODELS[index];
    if (!m) return;
    card.innerHTML = `
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div class="space-y-3 max-w-xl">
          <span class="inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-[#83d7ea]/45 text-[#0b1f3a] border border-[#0b1f3a]/15">${m.badge}</span>
          <h3 class="font-display text-2xl font-bold text-[#0b1f3a]">${m.title}</h3>
          <p class="text-slate-600 text-sm sm:text-base leading-relaxed">${m.description}</p>
        </div>
        <div class="md:w-80 shrink-0 p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
          <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Key Inclusions</div>
          ${m.highlights
            .map(
              (h) => `
            <div class="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
              <span class="text-sky-700 font-bold mt-0.5">&#10003;</span>
              <span>${h}</span>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `;
  };

  modelTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      modelTabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      renderModel(Number(tab.dataset.model));
    });
  });

  renderModel(0);
});
