// TraceGrid Solutions — Executive Delivery Methodology, Solution Architectures & Consultation API

const LIFECYCLE_STAGES = [
  {
    code: 'Phase 01 · Discovery & Scope',
    title: 'Requirements & Feasibility Mapping',
    summary:
      'We analyze your business workflows, user roles, and technical constraints to establish a clear scope document, milestone roadmap, and transparent estimate prior to development.',
    deliverables: ['Functional Specification', 'Milestone Roadmap', 'Transparent Estimate'],
  },
  {
    code: 'Phase 02 · Architecture & Design',
    title: 'System, Database & UI Blueprinting',
    summary:
      'We design normalized data schemas, API contracts, security controls, and responsive interface prototypes so every layer of the platform integrates cleanly.',
    deliverables: ['Data & API Architecture', 'Security Model', 'Interactive UI Design'],
  },
  {
    code: 'Phase 03 · Core Engineering',
    title: 'Iterative Development & Quality Assurance',
    summary:
      'Modular, maintainable software built in weekly milestones with automated testing, version control, and live staging previews for stakeholder review.',
    deliverables: ['Staging Previews', 'Automated QA Checks', 'Clean Source Repository'],
  },
  {
    code: 'Phase 04 · Production Deployment',
    title: 'Controlled Launch & Handover',
    summary:
      'Managed rollout to cloud or dedicated infrastructure with SSL encryption, environment hardening, automated backups, and complete technical documentation.',
    deliverables: ['Production Setup', 'Automated Backups & SSL', '100% IP & Code Handover'],
  },
  {
    code: 'Phase 05 · Managed Support',
    title: 'Continuous Operations & Evolution',
    summary:
      'Proactive post-launch monitoring, rapid issue resolution, security patching, and iterative feature enhancements as your organization scales.',
    deliverables: ['Uptime Monitoring', 'Security Patching', 'Dedicated Support Channel'],
  },
];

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
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Navbar scroll styling
  const navbar = document.getElementById('navbar');
  const onScroll = () => {
    if (window.scrollY > 20) {
      navbar.classList.add('bg-[#070b14]/92', 'backdrop-blur-xl', 'border-slate-800/80', 'shadow-lg');
      navbar.classList.remove('border-transparent');
    } else {
      navbar.classList.remove('bg-[#070b14]/92', 'backdrop-blur-xl', 'border-slate-800/80', 'shadow-lg');
      navbar.classList.add('border-transparent');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile Menu
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const iconOpen = document.getElementById('menu-icon-open');
  const iconClose = document.getElementById('menu-icon-close');

  const toggleMobile = (forceClose = false) => {
    const hidden = mobileMenu.classList.contains('hidden');
    if (forceClose || !hidden) {
      mobileMenu.classList.add('hidden');
      iconOpen.classList.remove('hidden');
      iconClose.classList.add('hidden');
    } else {
      mobileMenu.classList.remove('hidden');
      iconOpen.classList.add('hidden');
      iconClose.classList.remove('hidden');
    }
  };
  if (mobileBtn) mobileBtn.addEventListener('click', () => toggleMobile());
  document.querySelectorAll('.mobile-nav-link').forEach((el) => {
    el.addEventListener('click', () => toggleMobile(true));
  });

  // Delivery Methodology Interactive Tabs
  const stageBtns = document.querySelectorAll('.stage-btn');
  const renderStage = (index) => {
    const s = LIFECYCLE_STAGES[index];
    const panel = document.getElementById('lifecycle-panel');
    if (!s || !panel) return;
    panel.innerHTML = `
      <div class="text-xs font-semibold uppercase tracking-wider text-teal-400">${s.code}</div>
      <h3 class="font-display text-lg font-bold text-white">${s.title}</h3>
      <p class="text-sm text-slate-300 leading-relaxed">${s.summary}</p>
      <div class="pt-3 border-t border-slate-800/80">
        <div class="text-[11px] font-medium uppercase tracking-wider text-slate-400 mb-2">Key Deliverables</div>
        <div class="flex flex-wrap gap-2">
          ${s.deliverables
            .map((d) => `<span class="text-xs px-2.5 py-1 rounded-md bg-slate-900 text-slate-200 border border-slate-800">${d}</span>`)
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

  // Engagement Models Switcher
  const modelTabs = document.querySelectorAll('.model-tab');
  const renderModel = (index) => {
    const m = ENGAGEMENT_MODELS[index];
    const card = document.getElementById('engagement-card');
    if (!m || !card) return;
    card.innerHTML = `
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div class="space-y-3 max-w-xl">
          <span class="inline-block text-xs font-medium px-2.5 py-1 rounded-md bg-teal-500/10 text-teal-300 border border-teal-500/30">${m.badge}</span>
          <h3 class="font-display text-2xl font-bold text-white">${m.title}</h3>
          <p class="text-slate-300 text-sm sm:text-base leading-relaxed">${m.description}</p>
        </div>
        <div class="md:w-80 shrink-0 p-5 rounded-xl bg-[#070b14] border border-slate-800 space-y-2.5">
          <div class="text-xs font-semibold uppercase tracking-wider text-slate-400">Key Inclusions</div>
          ${m.highlights
            .map(
              (h) => `
            <div class="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200">
              <span class="text-teal-400 mt-0.5">&#10003;</span>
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

  // Scroll Reveal
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => obs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  // FAQ Accordion
  document.querySelectorAll('.faq-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const body = btn.nextElementSibling;
      const icon = btn.querySelector('.faq-icon');
      const isExpanded = btn.getAttribute('aria-expanded') === 'true';

      btn.setAttribute('aria-expanded', String(!isExpanded));
      body.classList.toggle('hidden', isExpanded);
      if (icon) icon.classList.toggle('rotate-180', !isExpanded);
    });
  });

  // Consultation / Support Form -> POST /api/consultation
  const form = document.getElementById('consultation-form');
  const formWrap = document.getElementById('consultation-form-wrap');
  const successWrap = document.getElementById('consultation-success');
  const errorBox = document.getElementById('form-error');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (errorBox) {
        errorBox.classList.add('hidden');
        errorBox.textContent = '';
      }

      const btn = form.querySelector('button[type="submit"]');
      const orig = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Submitting...';

      const payload = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone')?.value || '',
        company: document.getElementById('company')?.value || '',
        request_type: document.getElementById('request_type')?.value || 'New Project Consultation',
        focus: document.getElementById('focus').value,
        details: document.getElementById('details').value,
      };

      try {
        const res = await fetch('/api/consultation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || 'Submission failed. Please check your details.');
        }

        window.__lastSubmittedInquiry = {
          ref_id: data.ref_id || '',
          email: payload.email.trim(),
        };
        const refEl = document.getElementById('success-ref-id');
        if (refEl) refEl.textContent = data.ref_id || 'CONFIRMED';

        formWrap.classList.add('hidden');
        successWrap.classList.remove('hidden');
      } catch (err) {
        if (errorBox) {
          errorBox.textContent = err.message || 'Unable to reach server. Please try again.';
          errorBox.classList.remove('hidden');
        }
      } finally {
        btn.disabled = false;
        btn.textContent = orig;
      }
    });
  }

  // Client Request Tracker Form -> GET /api/inquiry/status
  const trackerForm = document.getElementById('tracker-form');
  if (trackerForm) {
    trackerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const refVal = document.getElementById('track-ref').value.trim();
      const emailVal = document.getElementById('track-email').value.trim();
      await performStatusLookup(refVal, emailVal);
    });
  }

  // Modal close handlers (backdrop + Escape)
  [
    ['blueprint-modal', closeBlueprintModal],
    ['tracker-modal', closeTrackerModal],
    ['legal-modal', closeLegalModal],
  ].forEach(([id, closeFn]) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('click', (e) => {
        if (e.target === el) closeFn();
      });
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeBlueprintModal();
      closeTrackerModal();
      closeLegalModal();
    }
  });
});

function resetConsultationForm() {
  const form = document.getElementById('consultation-form');
  const formWrap = document.getElementById('consultation-form-wrap');
  const successWrap = document.getElementById('consultation-success');
  const errorBox = document.getElementById('form-error');
  if (form) form.reset();
  if (errorBox) {
    errorBox.classList.add('hidden');
    errorBox.textContent = '';
  }
  if (successWrap) successWrap.classList.add('hidden');
  if (formWrap) formWrap.classList.remove('hidden');
}

function trackLastSubmitted() {
  const last = window.__lastSubmittedInquiry;
  openTrackerModal();
  if (last && last.ref_id && last.email) {
    document.getElementById('track-ref').value = last.ref_id;
    document.getElementById('track-email').value = last.email;
    performStatusLookup(last.ref_id, last.email);
  }
}

async function performStatusLookup(refId, email) {
  const resultBox = document.getElementById('tracker-result');
  if (!resultBox) return;

  resultBox.classList.remove('hidden');
  resultBox.innerHTML = '<span class="text-slate-400">Checking request status...</span>';

  try {
    const params = new URLSearchParams({ ref: refId, email });
    const res = await fetch(`/api/inquiry/status?${params.toString()}`);
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      resultBox.innerHTML = '';
      const errP = document.createElement('p');
      errP.className = 'text-rose-300';
      errP.textContent = data.error || 'No matching request found.';
      resultBox.appendChild(errP);
      return;
    }

    const formattedDate = data.submitted_at
      ? new Date(data.submitted_at).toLocaleString()
      : 'Recently';

    resultBox.innerHTML = '';
    const wrapper = document.createElement('div');
    wrapper.className = 'space-y-2.5';

    const header = document.createElement('div');
    header.className = 'flex items-center justify-between gap-2 pb-2 border-b border-slate-800';
    const refSpan = document.createElement('span');
    refSpan.className = 'font-mono font-semibold text-teal-400';
    refSpan.textContent = data.ref_id;
    const statusBadge = document.createElement('span');
    statusBadge.className = 'px-2.5 py-0.5 rounded-full text-xs font-medium bg-teal-500/15 text-teal-300 border border-teal-500/30';
    statusBadge.textContent = data.status;
    header.appendChild(refSpan);
    header.appendChild(statusBadge);
    wrapper.appendChild(header);

    [
      ['Client', data.name || '-'],
      ['Type', data.request_type || 'Consultation'],
      ['Service Area', data.focus || '-'],
      ['Submitted', formattedDate],
    ].forEach(([label, value]) => {
      const row = document.createElement('div');
      row.className = 'flex justify-between gap-4 text-xs';
      const l = document.createElement('span');
      l.className = 'text-slate-400';
      l.textContent = label;
      const v = document.createElement('span');
      v.className = 'text-slate-200 font-medium text-right';
      v.textContent = value;
      row.appendChild(l);
      row.appendChild(v);
      wrapper.appendChild(row);
    });

    resultBox.appendChild(wrapper);
  } catch {
    resultBox.innerHTML = '<p class="text-rose-300">Unable to reach server. Please try again later.</p>';
  }
}

function openTrackerModal() {
  const modal = document.getElementById('tracker-modal');
  const resultBox = document.getElementById('tracker-result');
  if (!modal) return;
  if (resultBox) resultBox.classList.add('hidden');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.body.style.overflow = 'hidden';
}

function closeTrackerModal() {
  const modal = document.getElementById('tracker-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  document.body.style.overflow = '';
}

function openLegalModal(type) {
  const modal = document.getElementById('legal-modal');
  const content = document.getElementById('legal-modal-content');
  if (!modal || !content) return;

  if (type === 'privacy') {
    content.innerHTML = `
      <span class="text-xs font-semibold uppercase tracking-wider text-teal-400">Legal</span>
      <h3 class="font-display text-2xl font-bold text-white">Privacy Policy</h3>
      <p>TraceGrid Solutions collects only the contact and project details you voluntarily submit through our consultation and support forms (such as your name, business email, phone number, company name, and project description).</p>
      <p>We use this information solely to respond to your inquiry, provide requested engineering or support services, and allow you to track your request status using your Reference ID. We never sell, rent, or share your contact details with third-party marketers.</p>
      <p>To request updates or deletion of your submitted inquiry data, contact <a href="mailto:rajugupta5054@gmail.com" class="text-teal-400 underline">rajugupta5054@gmail.com</a>.</p>
    `;
  } else {
    content.innerHTML = `
      <span class="text-xs font-semibold uppercase tracking-wider text-teal-400">Legal</span>
      <h3 class="font-display text-2xl font-bold text-white">Terms of Service</h3>
      <p>Information published on this website outlines the software engineering, web platform, and IT consulting capabilities offered by TraceGrid Solutions.</p>
      <p>Submitting an inquiry or support request initiates a consultation discussion and does not constitute a binding contract until a formal Statement of Work (SOW) or service agreement is executed by both parties.</p>
      <p>For questions regarding active service engagements or support SLAs, please contact <a href="mailto:rajugupta5054@gmail.com" class="text-teal-400 underline">rajugupta5054@gmail.com</a> or call <a href="tel:+918248389588" class="text-teal-400 underline">+91 82483 89588</a>.</p>
    `;
  }

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.body.style.overflow = 'hidden';
}

function closeLegalModal() {
  const modal = document.getElementById('legal-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  document.body.style.overflow = '';
}

function openBlueprint(index) {
  const bp = BLUEPRINTS[index];
  const modal = document.getElementById('blueprint-modal');
  const content = document.getElementById('blueprint-modal-content');
  if (!bp || !modal || !content) return;

  content.innerHTML = `
    <span class="text-xs font-semibold uppercase tracking-wider text-teal-400">${bp.tag}</span>
    <h3 class="font-display text-2xl font-bold text-white">${bp.title}</h3>
    <p class="text-slate-300 text-sm leading-relaxed">${bp.overview}</p>

    <div class="space-y-3 pt-2">
      ${bp.layers
        .map(
          (layer) => `
        <div class="p-4 rounded-xl bg-[#070b14] border border-slate-800">
          <div class="text-xs font-semibold uppercase tracking-wider text-sky-400 mb-1">${layer.name}</div>
          <p class="text-slate-300 text-sm">${layer.detail}</p>
        </div>
      `
        )
        .join('')}
    </div>

    <div class="pt-2">
      <div class="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Technology Stack</div>
      <div class="flex flex-wrap gap-2">
        ${bp.stack
          .map((t) => `<span class="text-xs px-2.5 py-1 rounded-md bg-slate-900 text-teal-300 border border-slate-800">${t}</span>`)
          .join('')}
      </div>
    </div>

    <div class="pt-4 border-t border-slate-800 flex justify-end gap-3">
      <button onclick="closeBlueprintModal()" class="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm cursor-pointer">Close</button>
      <a href="#contact" onclick="closeBlueprintModal()" class="px-5 py-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 text-sm font-semibold">Discuss This Solution</a>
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
