// What We Build Page — Short Software Examples & Details Modal

const EXAMPLES = [
  {
    title: 'Billing, Stock & Office Tools',
    overview: 'Replace scattered spreadsheets with one web tool for orders, invoices, stock alerts, and daily reports.',
    parts: [
      { name: 'Staff screens', detail: 'Simple forms and tables with separate logins for staff and owners.' },
      { name: 'Invoices & exports', detail: 'Automatic PDF invoices, stock warnings, and Excel reports.' },
      { name: 'Safe backups', detail: 'Stored in an SQL database with daily backups.' },
    ],
    tools: ['React / HTML5', 'Python / Node.js', 'PostgreSQL'],
  },
  {
    title: 'Websites & Client Portals',
    overview: 'Fast company websites built for phones and laptops, with optional login portals for clients.',
    parts: [
      { name: 'Mobile & laptop ready', detail: 'Clean layout that reads easily on any screen size.' },
      { name: 'Easy contact', detail: 'Direct phone, email, WhatsApp, and inquiry forms.' },
      { name: 'Request tracking', detail: 'Clients can check their inquiry status with a Reference ID.' },
    ],
    tools: ['HTML5 & Tailwind', 'JavaScript', 'Python Backend'],
  },
  {
    title: 'Software Fixes & Care',
    overview: 'Stepping in to fix bugs, speed up slow pages, and maintain websites or programs you already own.',
    parts: [
      { name: 'Code checkup', detail: 'Find out why pages are slow or throwing errors.' },
      { name: 'Targeted fixes', detail: 'Clean patches without forcing an unnecessary rewrite.' },
      { name: 'Monthly care', detail: 'Regular backups, updates, and quick help when needed.' },
    ],
    tools: ['Bug Fixing', 'SQL Tuning', 'Backups & Hosting'],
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

    <div class="space-y-2.5 pt-1">
      ${item.parts
        .map(
          (p) => `
        <div class="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
          <div class="text-xs font-semibold text-[#0b1f3a] mb-0.5">${p.name}</div>
          <p class="text-slate-600 text-sm">${p.detail}</p>
        </div>
      `
        )
        .join('')}
    </div>

    <div class="pt-1 flex flex-wrap gap-2">
      ${item.tools
        .map((t) => `<span class="text-xs px-2.5 py-1 rounded-md bg-[#dff2fc] text-[#0b1f3a] font-medium">${t}</span>`)
        .join('')}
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
