// What We Build Page — Practical Software Examples & Details Modal

const EXAMPLES = [
  {
    title: 'Billing, Stock & Office Workflow Software',
    overview:
      'Many businesses run on dozens of Excel sheets and WhatsApp messages until things start getting missed. We build simple, reliable web tools tailored to how your office actually tracks orders, invoices, stock, and staff updates.',
    parts: [
      { name: 'Screens for your staff', detail: 'Clean forms and tables with separate logins for staff, managers, and owners.' },
      { name: 'Calculations & reports', detail: 'Automatic invoice PDFs, GST-ready summaries, low-stock alerts, and Excel exports.' },
      { name: 'Safe data storage', detail: 'Organized SQL database with daily backups so nothing gets lost.' },
    ],
    tools: ['React / HTML5', 'Python / Node.js', 'PostgreSQL', 'PDF & Excel Export'],
  },
  {
    title: 'Company Websites & Customer Portals',
    overview:
      'A clear, fast website builds immediate trust when new customers search for your business. For service companies, we also add login portals where clients can submit requests, download documents, or check order status.',
    parts: [
      { name: 'Mobile-friendly pages', detail: 'Designed to read cleanly on phones, tablets, and laptops without zooming or clutter.' },
      { name: 'Contact & inquiry tools', detail: 'Direct email, phone, WhatsApp links, and forms that save inquiries neatly.' },
      { name: 'Search-ready markup', detail: 'Fast loading pages structured properly so Google indexes your business cleanly.' },
    ],
    tools: ['Responsive Web Design', 'Tailwind CSS', 'JavaScript', 'Python Backend'],
  },
  {
    title: 'Fixing & Maintaining Existing Software',
    overview:
      'Already have a website or custom program that throws errors, loads slowly, or needs new features? We step in, figure out how it works, fix what is broken, and keep it healthy going forward.',
    parts: [
      { name: 'Code & database checkup', detail: 'Find out why pages are slow, where errors come from, and what packages are outdated.' },
      { name: 'Targeted bug fixes', detail: 'Clean patches and database query fixes without forcing an expensive full rewrite.' },
      { name: 'Ongoing monthly care', detail: 'Regular backups, security checks, and quick help whenever your team needs an adjustment.' },
    ],
    tools: ['Code Review', 'Bug Fixing', 'SQL Tuning', 'Backups & Hosting'],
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
  const item = EXAMPLES[index];
  const modal = document.getElementById('blueprint-modal');
  const content = document.getElementById('blueprint-modal-content');
  if (!item || !modal || !content) return;

  content.innerHTML = `
    <h3 class="font-display text-2xl font-bold text-[#0b1f3a]">${item.title}</h3>
    <p class="text-slate-600 text-sm leading-relaxed">${item.overview}</p>

    <div class="space-y-3 pt-2">
      ${item.parts
        .map(
          (p) => `
        <div class="p-4 rounded-lg bg-slate-50 border border-slate-200">
          <div class="text-xs font-semibold text-[#0b1f3a] mb-1">${p.name}</div>
          <p class="text-slate-600 text-sm">${p.detail}</p>
        </div>
      `
        )
        .join('')}
    </div>

    <div class="pt-2">
      <div class="text-xs font-medium text-slate-500 mb-2">Common tools we use for this:</div>
      <div class="flex flex-wrap gap-2">
        ${item.tools
          .map((t) => `<span class="text-xs px-2.5 py-1 rounded-md bg-[#dff2fc] text-[#0b1f3a] font-medium">${t}</span>`)
          .join('')}
      </div>
    </div>

    <div class="pt-4 border-t border-slate-200 flex flex-wrap justify-end gap-3">
      <button onclick="closeBlueprintModal()" class="min-h-[44px] px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium cursor-pointer">Close</button>
      <a href="/contact" class="min-h-[44px] inline-flex items-center px-5 py-2 rounded-lg bg-[#0b1f3a] hover:bg-[#14335e] text-white text-sm font-medium">Ask About This</a>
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
