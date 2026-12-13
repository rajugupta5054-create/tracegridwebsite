// Our Work / Projects Page — Project Brief Modal Controller

const STUDIO_PROJECTS = [
  {
    code: 'PROJECT 01 · TRACEFORGE',
    status: 'Studio R&D / Active Prototype',
    title: 'TraceForge',
    subtitle: 'Blockchain-enabled Digital Thread Traceability Platform',
    overview:
      'TraceForge focuses on verifiable provenance and digital thread tracking. Each step an item or batch goes through is recorded in sequence and anchored cryptographically so later inspections can validate record integrity.',
    problem:
      'Distributed workflows rely heavily on manual spreadsheets and disconnected partner logs, making audit trails fragile and slow to verify when defects or compliance checks arise.',
    highlights: [
      'Chronological event linkage connecting origin, handling, and inspection stages',
      'Cryptographic digest generation to surface tampering or missing sequence entries',
      'Clean search interface for tracing batch ancestry without sorting raw log files',
    ],
    stack: ['Distributed Ledger Logic', 'Python API Services', 'Audit Trail Model', 'Web Dashboard'],
    note: 'Developed as an internal studio R&D platform by TraceGrid Solutions.',
  },
  {
    code: 'PROJECT 02 · PROJECT SANKET',
    status: 'Active Research Prototype',
    title: 'Project SANKET',
    subtitle: 'AI-assisted multilingual investigative interview analysis platform',
    overview:
      'Project SANKET helps reviewers manage long recorded interviews in multiple languages. It structures transcripts with timestamps and topic notes so human analysts can verify facts cleanly.',
    problem:
      'Reviewing multi-hour field or investigative interviews across regional languages manually takes considerable time and increases the risk of overlooking key timeline details.',
    highlights: [
      'Multilingual speech-to-text drafting paired with speaker segments',
      'Timeline markers linking review notes directly back to audio timestamps',
      'Human-in-the-loop editing and structured summary export',
    ],
    stack: ['Python', 'Speech & NLP Tooling', 'Time-Coded Review UI', 'Case Indexing'],
    note: 'Built as a studio software prototype focused on responsible human-guided review.',
  },
  {
    code: 'PROJECT 03 · GEOTRACE',
    status: 'Concept & Community Prototype',
    title: 'GeoTrace',
    subtitle: 'Community awareness and location-awareness initiative',
    overview:
      'GeoTrace brings neighborhood-level visibility into an organized geospatial interface, helping residents and local volunteers view and communicate location-specific updates clearly.',
    problem:
      'Important neighborhood conditions and local awareness notes often scatter across informal messaging apps without accurate location context.',
    highlights: [
      'Map-centered entry and discovery designed for clear spatial understanding',
      'Mobile-first submission flow built to work cleanly on everyday smartphones',
      'Simple categorization so residents can find relevant local updates fast',
    ],
    stack: ['Geospatial Web Maps', 'HTML5 / JavaScript', 'Location Data Services', 'Mobile-First UI'],
    note: 'Developed as a community awareness initiative by TraceGrid Solutions.',
  },
];

document.addEventListener('DOMContentLoaded', () => {
  const modal = document.getElementById('project-modal');
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeProjectModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeProjectModal();
  });
});

function openProjectModal(index) {
  const project = STUDIO_PROJECTS[index];
  const modal = document.getElementById('project-modal');
  const content = document.getElementById('project-modal-content');
  if (!project || !modal || !content) return;

  content.innerHTML = `
    <div class="flex items-start justify-between gap-4 pb-4 border-b border-[#e5edf2]">
      <div>
        <div class="font-mono text-xs font-semibold text-[#64748b]">
          <span class="inline-block w-1.5 h-1.5 rounded-full bg-[#8ecfef] mr-1.5 align-middle"></span>${project.code}
        </div>
        <h3 id="project-modal-title" class="font-display text-2xl sm:text-3xl font-bold text-[#172b3a] mt-1">${project.title}</h3>
        <p class="text-sm font-medium text-[#64748b] mt-1">${project.subtitle}</p>
      </div>
      <button type="button" onclick="closeProjectModal()" aria-label="Close modal" class="min-w-[36px] min-h-[36px] rounded-[4px] border border-[#e5edf2] flex items-center justify-center text-[#172b3a] hover:bg-[#f8fafc] cursor-pointer">&times;</button>
    </div>

    <div class="space-y-4 text-sm text-[#475569] leading-relaxed">
      <div>
        <span class="inline-block px-2.5 py-1 rounded-[4px] bg-[#dff3fc] text-[#172b3a] text-xs font-semibold">${project.status}</span>
      </div>
      <div>
        <h4 class="text-xs font-semibold uppercase tracking-[0.12em] text-[#64748b] mb-1">Overview</h4>
        <p>${project.overview}</p>
      </div>
      <div>
        <h4 class="text-xs font-semibold uppercase tracking-[0.12em] text-[#64748b] mb-1">Problem Addressed</h4>
        <p>${project.problem}</p>
      </div>
      <div>
        <h4 class="text-xs font-semibold uppercase tracking-[0.12em] text-[#64748b] mb-2">Core Capabilities</h4>
        <ul class="space-y-1.5">
          ${project.highlights
            .map((h) => `<li class="flex items-start gap-2"><span class="text-[#8ecfef] font-bold">&bull;</span><span>${h}</span></li>`)
            .join('')}
        </ul>
      </div>
      <div>
        <h4 class="text-xs font-semibold uppercase tracking-[0.12em] text-[#64748b] mb-2">Technology Stack</h4>
        <div class="flex flex-wrap gap-2">
          ${project.stack
            .map((s) => `<span class="px-2.5 py-1 rounded-[4px] bg-[#f8fafc] border border-[#e5edf2] text-xs font-medium text-[#172b3a]">${s}</span>`)
            .join('')}
        </div>
      </div>
      <p class="text-xs text-[#64748b] italic">${project.note}</p>
    </div>

    <div class="pt-4 border-t border-[#e5edf2] flex flex-wrap justify-end gap-3">
      <button type="button" onclick="closeProjectModal()" class="btn-studio-outline cursor-pointer">Close</button>
      <a href="/contact" class="btn-studio-sky">Discuss This Project</a>
    </div>
  `;

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.body.style.overflow = 'hidden';
}

function closeProjectModal() {
  const modal = document.getElementById('project-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  document.body.style.overflow = '';
}
