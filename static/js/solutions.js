// Solutions Page — Production Architecture Blueprints & Modal

const BLUEPRINTS = [
  {
    tag: 'Enterprise Operations',
    title: 'Operations & Billing Management Suite',
    overview:
      'Designed for organizations outgrowing disconnected spreadsheets and manual workflows. Centralizes daily operations, invoicing, inventory tracking, and executive reporting into one secure web platform.',
    layers: [
      { name: 'User Interface Layer', detail: 'Responsive React / Next.js workspace with role-based permissions for staff, managers, and executives.' },
      { name: 'Application & API Layer', detail: 'Python or Node.js REST services with strict validation, audit trails, and automated PDF/Excel reporting.' },
      { name: 'Data & Continuity Layer', detail: 'PostgreSQL relational database backed by daily encrypted automated snapshots.' },
    ],
    stack: ['React / Next.js', 'Python / Node.js', 'PostgreSQL', 'Tailwind CSS', 'Automated Backups'],
  },
  {
    tag: 'Digital Products',
    title: 'Customer Portal & SaaS Platform',
    overview:
      'Ideal for service organizations and product teams launching a customer-facing portal, booking system, or subscription software platform.',
    layers: [
      { name: 'Client Experience Layer', detail: 'Fast, mobile-responsive interface featuring streamlined onboarding, account management, and live status tracking.' },
      { name: 'Security & Commerce Layer', detail: 'Token/session authentication, granular access control, and payment gateway / webhook integrations.' },
      { name: 'Infrastructure Layer', detail: 'Automated notifications and cloud-hosted deployment with SSL and high availability.' },
    ],
    stack: ['TypeScript', 'Next.js / HTML5', 'REST & Webhooks', 'Cloud Hosting', 'SSL & Security'],
  },
  {
    tag: 'Modernization',
    title: 'Legacy Stabilization & Maintenance',
    overview:
      'Built for businesses with an existing application or website that requires performance tuning, defect resolution, or reliable ongoing engineering stewardship.',
    layers: [
      { name: 'Diagnostic & Security Audit', detail: 'Comprehensive review of source code, server configuration, and database performance bottlenecks.' },
      { name: 'Stabilization & Optimization', detail: 'Resolving critical defects, indexing slow SQL queries, and upgrading outdated dependencies.' },
      { name: 'Ongoing Governance', detail: 'Establishing Git version control, automated backups, and structured monthly maintenance coverage.' },
    ],
    stack: ['System Audit', 'SQL Optimization', 'Dependency Upgrades', 'Git & CI/CD', 'Managed SLAs'],
  },
];

document.addEventListener('DOMContentLoaded', () => {
  const modal = document.getElementById('blueprint-modal');
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeBlueprintModal();
    });
  }
});

function openBlueprint(index) {
  const bp = BLUEPRINTS[index];
  const modal = document.getElementById('blueprint-modal');
  const content = document.getElementById('blueprint-modal-content');
  if (!bp || !modal || !content) return;

  content.innerHTML = `
    <span class="inline-block px-3 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider aqua-pill">${bp.tag}</span>
    <h3 class="font-display text-2xl font-bold text-[#0b1f3a]">${bp.title}</h3>
    <p class="text-slate-600 text-sm leading-relaxed">${bp.overview}</p>

    <div class="space-y-3 pt-2">
      ${bp.layers
        .map(
          (layer) => `
        <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 border-l-4 border-l-[#83d7ea]">
          <div class="text-xs font-semibold uppercase tracking-wider text-[#0284c7] mb-1">${layer.name}</div>
          <p class="text-slate-600 text-sm">${layer.detail}</p>
        </div>
      `
        )
        .join('')}
    </div>

    <div class="pt-2">
      <div class="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Technology Stack</div>
      <div class="flex flex-wrap gap-2">
        ${bp.stack
          .map((t) => `<span class="text-xs px-2.5 py-1 rounded-md bg-slate-100 text-[#0b1f3a] border border-slate-200 font-medium">${t}</span>`)
          .join('')}
      </div>
    </div>

    <div class="pt-4 border-t border-slate-200 flex flex-wrap justify-end gap-3">
      <button onclick="closeBlueprintModal()" class="min-h-[44px] px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium cursor-pointer">Close</button>
      <a href="/contact" class="min-h-[44px] inline-flex items-center px-5 py-2 rounded-lg bg-[#0b1f3a] hover:bg-[#123058] text-white text-sm font-semibold">Discuss This Solution</a>
    </div>
  `;

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.body.style.overflow = 'hidden';
}

function closeBlueprintModal() {
  const modal = document.getElementById('blueprint-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  document.body.style.overflow = '';
}
