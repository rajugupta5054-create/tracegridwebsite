// Shared Layout, Executive Navigation, Navy Anchor Footer, Tracker Modal & Legal Modal

const NAV_ITEMS = [
  { id: 'home', label: 'Home', href: '/' },
  { id: 'services', label: 'Services', href: '/services' },
  { id: 'solutions', label: 'Solutions', href: '/solutions' },
  { id: 'about', label: 'About & FAQ', href: '/about' },
  { id: 'contact', label: 'Contact', href: '/contact' },
];

function renderSharedChrome() {
  const activePage = document.body.dataset.page || 'home';
  const headerMount = document.getElementById('site-header');
  const footerMount = document.getElementById('site-footer');

  if (headerMount) {
    const desktopLinks = NAV_ITEMS.map((item) => {
      const isActive = item.id === activePage;
      const cls = isActive
        ? 'text-[#0b1f3a] font-semibold relative after:absolute after:-bottom-1.5 after:inset-x-0 after:h-[2.5px] after:bg-[#83d7ea] after:rounded-full'
        : 'text-slate-600 hover:text-[#0b1f3a] font-medium transition-colors';
      return `<a href="${item.href}" class="${cls}">${item.label}</a>`;
    }).join('');

    const mobileLinks = NAV_ITEMS.map((item) => {
      const isActive = item.id === activePage;
      const cls = isActive
        ? 'mobile-nav-link block px-3.5 py-3 rounded-lg text-base font-semibold bg-[#83d7ea]/25 text-[#0b1f3a] border border-[#83d7ea]'
        : 'mobile-nav-link block px-3.5 py-3 rounded-lg text-base text-slate-700 hover:bg-slate-100';
      return `<a href="${item.href}" class="${cls}">${item.label}</a>`;
    }).join('');

    headerMount.className = 'min-h-[80px] lg:min-h-[96px]';
    headerMount.innerHTML = `
      <header id="navbar" class="fixed top-0 inset-x-0 z-50 transition-all duration-300 border-b border-slate-200/70 bg-white/85 backdrop-blur-md">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex items-center justify-between h-20 lg:h-24 gap-3">
            <a href="/" class="flex items-center group focus:outline-none shrink-0">
              <img src="/assets/tracegrid-logo-light.png" alt="TraceGrid Solutions" class="h-11 sm:h-14 lg:h-16 w-auto max-w-[190px] sm:max-w-none object-contain transition-transform duration-200 group-hover:scale-[1.02]" />
            </a>

            <nav class="hidden lg:flex items-center gap-6 xl:gap-8 text-sm">
              ${desktopLinks}
            </nav>

            <div class="hidden lg:flex items-center gap-2.5 xl:gap-3 shrink-0">
              <button type="button" onclick="openTrackerModal()" class="inline-flex items-center gap-1.5 px-3.5 xl:px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:border-[#0b1f3a] text-slate-700 hover:text-[#0b1f3a] font-medium text-sm transition-all cursor-pointer">
                <svg class="w-4 h-4 text-sky-700" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <span>Track Request</span>
              </button>
              <a href="/contact" class="inline-flex items-center gap-2 px-4 xl:px-5 py-2.5 rounded-lg bg-[#0b1f3a] hover:bg-[#123058] text-white font-semibold text-sm transition-all shadow-md shadow-[#0b1f3a]/15">
                <span>Start a Project</span>
                <svg class="w-4 h-4 text-[#83d7ea]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </a>
            </div>

            <button id="mobile-menu-btn" type="button" class="lg:hidden p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#0b1f3a] hover:bg-slate-100 border border-slate-200" aria-label="Toggle Menu" aria-expanded="false">
              <svg id="menu-icon-open" class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              <svg id="menu-icon-close" class="w-6 h-6 hidden" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div id="mobile-menu" class="hidden lg:hidden border-b border-slate-200 px-4 py-4 space-y-1.5 shadow-xl max-h-[calc(100dvh-5rem)] overflow-y-auto">
          ${mobileLinks}
          <button type="button" onclick="closeMobileMenu(); openTrackerModal();" class="w-full text-left px-3.5 py-3 rounded-lg text-base font-medium text-sky-700 hover:bg-slate-100 cursor-pointer">Track Request Status</button>
          <a href="/contact" class="mobile-nav-link block px-3.5 py-3 rounded-xl bg-[#0b1f3a] hover:bg-[#123058] text-white font-semibold text-base text-center mt-2">Start a Project</a>
        </div>
      </header>
    `;
  }

  if (footerMount) {
    footerMount.innerHTML = `
      <footer class="bg-[#0b1f3a] text-slate-300 border-t border-slate-800">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
          <div class="grid sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-white/10">
            <div class="lg:col-span-5 space-y-4">
              <img src="/assets/tracegrid-logo.png" alt="TraceGrid Solutions" class="h-11 sm:h-12 w-auto object-contain" />
              <p class="text-sm text-slate-300/90 max-w-sm leading-relaxed">
                Tracing Ideas into Working Software. Custom software engineering, modern web platforms, and dependable application maintenance.
              </p>
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-[#83d7ea]/30 text-[11px] font-mono text-[#83d7ea]">
                <span>MSME Registered &bull; UDYAM-TN-28-0238013</span>
              </div>
            </div>

            <div class="lg:col-span-3 space-y-3">
              <div class="text-xs font-semibold uppercase tracking-wider text-[#83d7ea]">Navigation</div>
              <ul class="space-y-2 text-sm">
                <li><a href="/" class="hover:text-[#83d7ea] transition-colors">Home</a></li>
                <li><a href="/services" class="hover:text-[#83d7ea] transition-colors">Services &amp; Engagement</a></li>
                <li><a href="/solutions" class="hover:text-[#83d7ea] transition-colors">Solution Blueprints</a></li>
                <li><a href="/about" class="hover:text-[#83d7ea] transition-colors">About Us &amp; FAQ</a></li>
                <li><a href="/contact" class="hover:text-[#83d7ea] transition-colors">Contact &amp; Client Portal</a></li>
              </ul>
            </div>

            <div class="lg:col-span-4 space-y-3">
              <div class="text-xs font-semibold uppercase tracking-wider text-[#83d7ea]">Direct Contact</div>
              <ul class="space-y-2 text-sm">
                <li><a href="mailto:rajugupta5054@gmail.com" class="hover:text-[#83d7ea] transition-colors break-all sm:break-normal">rajugupta5054@gmail.com</a></li>
                <li><a href="tel:+918248389588" class="hover:text-[#83d7ea] transition-colors">+91 82483 89588</a></li>
                <li><a href="https://wa.me/918248389588" target="_blank" rel="noopener noreferrer" class="hover:text-[#83d7ea] transition-colors">WhatsApp Direct &rarr;</a></li>
                <li class="pt-1">
                  <button type="button" onclick="openTrackerModal()" class="text-xs font-semibold text-[#83d7ea] hover:underline cursor-pointer">Track Existing Request &rarr;</button>
                </li>
              </ul>
            </div>
          </div>

          <div class="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>&copy; ${new Date().getFullYear()} TraceGrid Solutions. All rights reserved.</p>
            <div class="flex items-center gap-5">
              <button type="button" onclick="openLegalModal('privacy')" class="hover:text-[#83d7ea] transition-colors cursor-pointer">Privacy Policy</button>
              <button type="button" onclick="openLegalModal('terms')" class="hover:text-[#83d7ea] transition-colors cursor-pointer">Terms of Service</button>
            </div>
          </div>
        </div>
      </footer>

      <div id="tracker-modal" class="fixed inset-0 z-50 hidden items-center justify-center p-3 sm:p-4 bg-[#0b1f3a]/60 backdrop-blur-sm">
        <div class="relative w-full max-w-lg rounded-2xl bg-white border border-slate-200 p-5 sm:p-8 shadow-2xl max-h-[92dvh] overflow-y-auto">
          <button onclick="closeTrackerModal()" class="absolute top-4 right-4 p-2 text-slate-400 hover:text-[#0b1f3a] cursor-pointer" aria-label="Close tracker">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider aqua-pill">Client Portal</span>
          <h3 class="font-display text-2xl font-bold text-[#0b1f3a] mt-2">Track Request Status</h3>
          <p class="text-slate-600 text-sm mt-1 mb-5">Enter your Reference ID and the email address used during submission.</p>

          <form id="tracker-form" class="space-y-4">
            <div>
              <label for="track-ref" class="block text-xs font-medium text-slate-700 mb-1.5">Reference ID *</label>
              <input id="track-ref" type="text" required placeholder="e.g. TG-2026-0001" class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-[#0b1f3a] font-mono text-base sm:text-sm uppercase focus:outline-none focus:border-[#0284c7] focus:bg-white" />
            </div>
            <div>
              <label for="track-email" class="block text-xs font-medium text-slate-700 mb-1.5">Email Address *</label>
              <input id="track-email" type="email" required placeholder="name@company.com" class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-[#0b1f3a] text-base sm:text-sm focus:outline-none focus:border-[#0284c7] focus:bg-white" />
            </div>
            <button type="submit" class="w-full min-h-[44px] py-2.5 rounded-xl bg-[#0b1f3a] hover:bg-[#123058] text-white font-semibold text-base sm:text-sm transition-all cursor-pointer">
              Check Status
            </button>
          </form>

          <div id="tracker-result" class="hidden mt-5 p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm"></div>
        </div>
      </div>

      <div id="legal-modal" class="fixed inset-0 z-50 hidden items-center justify-center p-3 sm:p-4 bg-[#0b1f3a]/60 backdrop-blur-sm">
        <div class="relative w-full max-w-xl rounded-2xl bg-white border border-slate-200 p-5 sm:p-8 shadow-2xl max-h-[90dvh] overflow-y-auto">
          <button onclick="closeLegalModal()" class="absolute top-4 right-4 p-2 text-slate-400 hover:text-[#0b1f3a] cursor-pointer" aria-label="Close legal dialog">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <div id="legal-modal-content" class="space-y-4 text-sm text-slate-600 leading-relaxed"></div>
        </div>
      </div>
    `;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderSharedChrome();

  const navbar = document.getElementById('navbar');
  if (navbar) {
    const onScroll = () => {
      if (window.scrollY > 16) {
        navbar.classList.add('is-scrolled');
      } else {
        navbar.classList.remove('is-scrolled');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const iconOpen = document.getElementById('menu-icon-open');
  const iconClose = document.getElementById('menu-icon-close');

  window.closeMobileMenu = () => {
    if (!mobileMenu) return;
    mobileMenu.classList.add('hidden');
    if (iconOpen) iconOpen.classList.remove('hidden');
    if (iconClose) iconClose.classList.add('hidden');
    if (mobileBtn) mobileBtn.setAttribute('aria-expanded', 'false');
  };

  const toggleMobile = (forceClose = false) => {
    if (!mobileMenu) return;
    const hidden = mobileMenu.classList.contains('hidden');
    if (forceClose || !hidden) {
      window.closeMobileMenu();
    } else {
      mobileMenu.classList.remove('hidden');
      if (iconOpen) iconOpen.classList.add('hidden');
      if (iconClose) iconClose.classList.remove('hidden');
      if (mobileBtn) mobileBtn.setAttribute('aria-expanded', 'true');
    }
  };

  if (mobileBtn) mobileBtn.addEventListener('click', () => toggleMobile());
  document.querySelectorAll('.mobile-nav-link').forEach((el) => {
    el.addEventListener('click', () => toggleMobile(true));
  });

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
      { threshold: 0.01, rootMargin: '40px 0px' }
    );
    reveals.forEach((el) => obs.observe(el));
    setTimeout(() => {
      reveals.forEach((el) => el.classList.add('is-visible'));
    }, 900);
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  const trackerForm = document.getElementById('tracker-form');
  if (trackerForm) {
    trackerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const refVal = document.getElementById('track-ref').value.trim();
      const emailVal = document.getElementById('track-email').value.trim();
      await performStatusLookup(refVal, emailVal, 'tracker-result');
    });
  }

  [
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
      closeTrackerModal();
      closeLegalModal();
      if (typeof closeBlueprintModal === 'function') closeBlueprintModal();
    }
  });
});

async function performStatusLookup(refId, email, targetBoxId = 'tracker-result') {
  const resultBox = document.getElementById(targetBoxId);
  if (!resultBox) return;

  resultBox.classList.remove('hidden');
  resultBox.innerHTML = '<span class="text-slate-500">Checking request status...</span>';

  try {
    const params = new URLSearchParams({ ref: refId, email });
    const res = await fetch(`/api/inquiry/status?${params.toString()}`);
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      resultBox.innerHTML = '';
      const errP = document.createElement('p');
      errP.className = 'text-rose-600 font-medium';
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
    header.className = 'flex items-center justify-between gap-2 pb-2 border-b border-slate-200';
    const refSpan = document.createElement('span');
    refSpan.className = 'font-mono font-semibold text-[#0b1f3a]';
    refSpan.textContent = data.ref_id;
    const statusBadge = document.createElement('span');
    statusBadge.className = 'px-2.5 py-0.5 rounded-full text-xs font-semibold aqua-pill';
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
      row.className = 'flex flex-wrap justify-between gap-2 text-xs';
      const l = document.createElement('span');
      l.className = 'text-slate-500';
      l.textContent = label;
      const v = document.createElement('span');
      v.className = 'text-[#0b1f3a] font-medium text-right break-words';
      v.textContent = value;
      row.appendChild(l);
      row.appendChild(v);
      wrapper.appendChild(row);
    });

    resultBox.appendChild(wrapper);
  } catch {
    resultBox.innerHTML = '<p class="text-rose-600 font-medium">Unable to reach server. Please try again later.</p>';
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
      <span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider aqua-pill">Legal</span>
      <h3 class="font-display text-2xl font-bold text-[#0b1f3a]">Privacy Policy</h3>
      <p>TraceGrid Solutions collects only the contact and project details you voluntarily submit through our consultation and support forms (such as your name, business email, phone number, company name, and project description).</p>
      <p>We use this information solely to respond to your inquiry, provide requested engineering or support services, and allow you to track your request status using your Reference ID. We never sell, rent, or share your contact details with third-party marketers.</p>
      <p>To request updates or deletion of your submitted inquiry data, contact <a href="mailto:rajugupta5054@gmail.com" class="text-[#0284c7] underline font-medium">rajugupta5054@gmail.com</a>.</p>
    `;
  } else {
    content.innerHTML = `
      <span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider aqua-pill">Legal</span>
      <h3 class="font-display text-2xl font-bold text-[#0b1f3a]">Terms of Service</h3>
      <p>Information published on this website outlines the software engineering, web platform, and IT consulting capabilities offered by TraceGrid Solutions.</p>
      <p>Submitting an inquiry or support request initiates a consultation discussion and does not constitute a binding contract until a formal Statement of Work (SOW) or service agreement is executed by both parties.</p>
      <p>For questions regarding active service engagements or support SLAs, please contact <a href="mailto:rajugupta5054@gmail.com" class="text-[#0284c7] underline font-medium">rajugupta5054@gmail.com</a> or call <a href="tel:+918248389588" class="text-[#0284c7] underline font-medium">+91 82483 89588</a>.</p>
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
