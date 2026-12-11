// Home Page — Interactive 5-Phase Delivery Blueprint Studio

const LIFECYCLE_STAGES = [
  {
    code: 'Phase 01 · Discovery & Scope',
    progress: 20,
    title: 'Requirements & Feasibility Mapping',
    summary:
      'We analyze your business workflows, user roles, and technical constraints to establish a clear scope document, milestone roadmap, and transparent estimate prior to development.',
    deliverables: ['Functional Specification', 'Milestone Roadmap', 'Transparent Estimate'],
  },
  {
    code: 'Phase 02 · Architecture & Design',
    progress: 40,
    title: 'System, Database & UI Blueprinting',
    summary:
      'We design normalized data schemas, API contracts, security controls, and responsive interface prototypes so every layer of the platform integrates cleanly.',
    deliverables: ['Data & API Architecture', 'Security Model', 'Interactive UI Design'],
  },
  {
    code: 'Phase 03 · Core Engineering',
    progress: 60,
    title: 'Iterative Development & Quality Assurance',
    summary:
      'Modular, maintainable software built in weekly milestones with automated testing, version control, and live staging previews for stakeholder review.',
    deliverables: ['Staging Previews', 'Automated QA Checks', 'Clean Source Repository'],
  },
  {
    code: 'Phase 04 · Production Deployment',
    progress: 80,
    title: 'Controlled Launch & Handover',
    summary:
      'Managed rollout to cloud or dedicated infrastructure with SSL encryption, environment hardening, automated backups, and complete technical documentation.',
    deliverables: ['Production Setup', 'Automated Backups & SSL', '100% IP & Code Handover'],
  },
  {
    code: 'Phase 05 · Managed Support',
    progress: 100,
    title: 'Continuous Operations & Evolution',
    summary:
      'Proactive post-launch monitoring, rapid issue resolution, security patching, and iterative feature enhancements as your organization scales.',
    deliverables: ['Uptime Monitoring', 'Security Patching', 'Dedicated Support Channel'],
  },
];

document.addEventListener('DOMContentLoaded', () => {
  const stageBtns = document.querySelectorAll('.stage-btn');
  const panel = document.getElementById('lifecycle-panel');
  if (!panel || stageBtns.length === 0) return;

  const renderStage = (index) => {
    const s = LIFECYCLE_STAGES[index];
    if (!s) return;
    panel.innerHTML = `
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-semibold uppercase tracking-wider text-[#0284c7]">${s.code}</span>
        <span class="font-mono text-xs font-semibold text-[#0b1f3a]">${s.progress}%</span>
      </div>
      <div class="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
        <div class="h-full rounded-full transition-all duration-300" style="width: ${s.progress}%; background: linear-gradient(90deg, #0b1f3a 0%, #0284c7 55%, #83d7ea 100%);"></div>
      </div>
      <h3 class="font-display text-lg font-bold text-[#0b1f3a]">${s.title}</h3>
      <p class="text-sm text-slate-600 leading-relaxed">${s.summary}</p>
      <div class="pt-3 border-t border-slate-200">
        <div class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">Key Deliverables</div>
        <div class="flex flex-wrap gap-2">
          ${s.deliverables
            .map((d) => `<span class="text-xs px-2.5 py-1 rounded-md bg-white text-[#0b1f3a] border border-slate-200 font-medium shadow-sm">${d}</span>`)
            .join('')}
        </div>
      </div>
    `;
  };

  stageBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      stageBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderStage(Number(btn.dataset.stage));
    });
  });

  renderStage(0);
});
