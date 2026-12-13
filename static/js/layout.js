// Shared Studio Navigation, Footer, Status Tracker, Legal Modals & Subtle Reveal

function getActivePage() {
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
  if (path === '/' || path === '/index.html' || path === '/pages/home.html') return 'home';
  if (path.includes('/services')) return 'services';
  if (path.includes('/work') || path.includes('/our-work') || path.includes('/solutions')) return 'work';
  if (path.includes('/about')) return 'about';
  if (path.includes('/contact')) return 'contact';
  return '';
}

function renderStudioChrome() {
  const active = getActivePage();
  const navSlot = document.getElementById('site-header');
  const footerSlot = document.getElementById('site-footer');

  const navItems = [
    { id: 'home', label: 'HOME', href: '/' },
    { id: 'services', label: 'SERVICES', href: '/services' },
    { id: 'work', label: 'OUR WORK', href: '/work' },
    { id: 'about', label: 'ABOUT', href: '/about' },
    { id: 'contact', label: 'CONTACT', href: '/contact' },
  ];

  if (navSlot) {
    navSlot.innerHTML = `
      <a href="#main-content" class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80] focus:px-4 focus:py-2 focus:rounded focus:bg-[#075985] focus:text-[#ffffff] focus:text-sm focus:font-semibold">
        Skip to content
      </a>
      <header id="navbar" class="fixed top-0 inset-x-0 z-50">
        <div class="max-w-7xl mx-auto px-5 sm:px-8">
          <div class="flex items-center justify-between h-[84px] sm:h-[92px] lg:h-[96px] gap-4">
            <a href="/" class="flex items-center shrink-0 focus:outline-none" aria-label="TraceGrid Solutions Home">
              <img src="/assets/tracegrid-logo-light.png" alt="TraceGrid Solutions" class="h-14 sm:h-16 lg:h-[74px] w-auto max-w-[230px] sm:max-w-[280px] object-contain" />
            </a>

            <nav class="hidden lg:flex items-center gap-8" aria-label="Primary Navigation">
              ${navItems
                .map(
                  (item) => `
                  <a href="${item.href}" class="studio-nav-link text-xs font-semibold tracking-[0.12em] py-1 ${
                    active === item.id ? 'is-active' : ''
                  }">${item.label}</a>
                `
                )
                .join('')}
            </nav>

            <div class="flex items-center gap-3">
              <a href="/contact" class="hidden sm:inline-flex items-center justify-center min-h-[42px] px-5 py-2 rounded-[4px] bg-[#38bdf8] hover:bg-[#075985] text-[#172b3a] hover:text-[#ffffff] text-sm font-semibold transition-colors">
                Let's Talk
              </a>
              <button
                id="mobile-menu-btn"
                type="button"
                aria-label="Toggle navigation menu"
                aria-expanded="false"
                class="lg:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-[4px] border border-[#dceaf3] text-[#172b3a] hover:bg-[#f0f9ff] transition-colors cursor-pointer"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4 7h16M4 12h16M4 17h16"></path>
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div id="mobile-menu" class="lg:hidden border-t border-[#dceaf3] bg-[#ffffff]">
          <div class="max-w-7xl mx-auto px-5 py-4 space-y-1">
            ${navItems
              .map(
                (item) => `
                <a href="${item.href}" class="flex items-center justify-between min-h-[44px] px-3 py-2 rounded-[4px] text-xs font-semibold tracking-[0.12em] ${
                  active === item.id
                    ? 'bg-[#e0f2fe] text-[#075985]'
                    : 'text-[#172b3a] hover:bg-[#f0f9ff] hover:text-[#075985]'
                }">
                  <span>${item.label}</span>
                  ${active === item.id ? '<span class="w-1.5 h-1.5 rounded-full bg-[#38bdf8]"></span>' : ''}
                </a>
              `
              )
              .join('')}
            <div class="pt-3 mt-2 border-t border-[#dceaf3]">
              <a href="/contact" class="btn-studio-sky w-full text-center">Let's Talk</a>
            </div>
          </div>
        </div>
      </header>
    `;
  }

  if (footerSlot) {
    footerSlot.innerHTML = `
      <footer class="bg-[#075985] text-[#ffffff] border-t border-[#dceaf3]/20">
        <div class="max-w-7xl mx-auto px-5 sm:px-8 pt-16 pb-10">
          <div class="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#e0f2fe]/25">
            <div class="md:col-span-5 space-y-5">
              <a href="/" class="inline-block" aria-label="TraceGrid Solutions Home">
                <img src="/assets/tracegrid-logo.png" alt="TraceGrid Solutions" class="h-16 sm:h-20 w-auto max-w-[280px] sm:max-w-[320px] object-contain" />
              </a>
              <div>
                <div class="text-xs font-semibold uppercase tracking-[0.16em] text-[#e0f2fe]">TRACEGRID SOLUTIONS</div>
                <p class="mt-2 font-display text-lg font-medium text-[#ffffff]">Tracing Ideas into Working Software.</p>
              </div>
              <p class="text-sm text-[#e0f2fe] leading-relaxed max-w-sm">
                Independent software studio developing websites, custom software applications, and practical digital tools built carefully from first idea to delivery.
              </p>
            </div>

            <div class="md:col-span-2 space-y-3">
              <h3 class="text-xs font-semibold uppercase tracking-[0.14em] text-[#ffffff]">Quick Links</h3>
              <ul class="space-y-2 text-sm text-[#e0f2fe]">
                <li><a href="/" class="hover:text-[#38bdf8] transition-colors">Home</a></li>
                <li><a href="/services" class="hover:text-[#38bdf8] transition-colors">Services</a></li>
                <li><a href="/work" class="hover:text-[#38bdf8] transition-colors">Our Work</a></li>
                <li><a href="/about" class="hover:text-[#38bdf8] transition-colors">About</a></li>
                <li><a href="/contact" class="hover:text-[#38bdf8] transition-colors">Contact</a></li>
              </ul>
            </div>

            <div class="md:col-span-3 space-y-3">
              <h3 class="text-xs font-semibold uppercase tracking-[0.14em] text-[#ffffff]">Services</h3>
              <ul class="space-y-2 text-sm text-[#e0f2fe]">
                <li><a href="/services#custom-software" class="hover:text-[#38bdf8] transition-colors">Custom Software Development</a></li>
                <li><a href="/services#website-design" class="hover:text-[#38bdf8] transition-colors">Website Design &amp; Development</a></li>
                <li><a href="/services#software-support" class="hover:text-[#38bdf8] transition-colors">Software Support &amp; Maintenance</a></li>
              </ul>
            </div>

            <div class="md:col-span-2 space-y-3">
              <h3 class="text-xs font-semibold uppercase tracking-[0.14em] text-[#ffffff]">Studio</h3>
              <ul class="space-y-2 text-sm text-[#e0f2fe]">
                <li><a href="/contact" class="hover:text-[#38bdf8] transition-colors">Start a Conversation</a></li>
                <li><button type="button" onclick="openTrackerModal()" class="text-left hover:text-[#38bdf8] transition-colors cursor-pointer">Track Request Status</button></li>
                <li><button type="button" onclick="openLegalModal('privacy')" class="text-left hover:text-[#38bdf8] transition-colors cursor-pointer">Privacy Policy</button></li>
                <li><button type="button" onclick="openLegalModal('terms')" class="text-left hover:text-[#38bdf8] transition-colors cursor-pointer">Terms &amp; Conditions</button></li>
              </ul>
            </div>
          </div>

          <div class="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#e0f2fe]">
            <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span class="inline-flex items-center gap-2 px-2.5 py-1 rounded-[4px] border border-[#38bdf8]/45 bg-[#ffffff]/10 text-[#ffffff]">
                <span class="w-1.5 h-1.5 rounded-full bg-[#38bdf8]"></span>
                Udyam Registered Micro Enterprise
              </span>
              <span class="font-mono tracking-wide text-[#ffffff]">UDYAM-TN-28-0238013</span>
            </div>
            <div>
              &copy; 2026 TraceGrid Solutions. Premium Sky Blue. Clean White. Real Software Solutions.
            </div>
          </div>
        </div>
      </footer>

      <!-- Inquiry Status Tracker Modal -->
      <div id="tracker-modal" class="hidden fixed inset-0 z-[70] items-center justify-center p-4 bg-[#172b3a]/65 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="tracker-modal-title">
        <div class="bg-[#ffffff] text-[#172b3a] rounded-[6px] max-w-md w-full p-6 sm:p-7 space-y-5 shadow-2xl border border-[#dceaf3]">
          <div class="flex items-start justify-between gap-4">
            <div>
              <p class="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#64748b]">Project Inquiry Lookup</p>
              <h3 id="tracker-modal-title" class="font-display text-xl font-bold text-[#172b3a] mt-1">Track Request Status</h3>
              <p class="text-sm text-[#64748b] mt-1">Enter your reference ID and the email address used in your inquiry.</p>
            </div>
            <button type="button" onclick="closeTrackerModal()" aria-label="Close modal" class="min-w-[36px] min-h-[36px] rounded-[4px] border border-[#dceaf3] flex items-center justify-center text-[#172b3a] hover:bg-[#f0f9ff] cursor-pointer">&times;</button>
          </div>
          <form id="tracker-form" class="space-y-4">
            <div>
              <label for="track-ref" class="block text-xs font-semibold uppercase tracking-wider text-[#64748b] mb-1.5">Reference ID</label>
              <input id="track-ref" type="text" required placeholder="e.g. TG-2026-0001" class="studio-input font-mono text-sm" />
            </div>
            <div>
              <label for="track-email" class="block text-xs font-semibold uppercase tracking-wider text-[#64748b] mb-1.5">Email Address</label>
              <input id="track-email" type="email" required placeholder="you@example.com" class="studio-input text-sm" />
            </div>
            <button type="submit" class="btn-studio-sky w-full cursor-pointer">Check Status</button>
          </form>
          <div id="tracker-result" class="hidden p-4 rounded-[4px] text-sm"></div>
        </div>
      </div>

      <!-- Legal / Policy Modal -->
      <div id="legal-modal" class="hidden fixed inset-0 z-[70] items-center justify-center p-4 bg-[#172b3a]/65 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="legal-modal-title">
        <div class="bg-[#ffffff] text-[#172b3a] rounded-[6px] max-w-2xl w-full p-6 sm:p-8 max-h-[85vh] overflow-y-auto space-y-5 shadow-2xl border border-[#dceaf3]">
          <div class="flex items-start justify-between gap-4 pb-4 border-b border-[#dceaf3]">
            <h3 id="legal-modal-title" class="font-display text-2xl font-bold text-[#172b3a]">Legal Notice</h3>
            <button type="button" onclick="closeLegalModal()" aria-label="Close modal" class="min-w-[36px] min-h-[36px] rounded-[4px] border border-[#dceaf3] flex items-center justify-center text-[#172b3a] hover:bg-[#f0f9ff] cursor-pointer">&times;</button>
          </div>
          <div id="legal-modal-body" class="text-sm text-[#172b3a] space-y-4 leading-relaxed"></div>
          <div class="pt-4 border-t border-[#dceaf3] flex justify-end">
            <button type="button" onclick="closeLegalModal()" class="btn-studio-navy cursor-pointer">Close</button>
          </div>
        </div>
      </div>
    `;
  }
}

function initNavigationControls() {
  const navbar = document.getElementById('navbar');
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  const onScroll = () => {
    if (!navbar) return;
    navbar.classList.toggle('is-scrolled', window.scrollY > 18);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      mobileBtn.setAttribute('aria-expanded', String(isOpen));
    });
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        mobileBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  ['tracker-modal', 'legal-modal'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('click', (e) => {
      if (e.target === el) {
        if (id === 'tracker-modal') closeTrackerModal();
        if (id === 'legal-modal') closeLegalModal();
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeTrackerModal();
      closeLegalModal();
    }
  });

  const trackerForm = document.getElementById('tracker-form');
  if (trackerForm) {
    trackerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const refVal = document.getElementById('track-ref').value.trim();
      const emailVal = document.getElementById('track-email').value.trim();
      const resBox = document.getElementById('tracker-result');
      await performStatusLookup(refVal, emailVal, resBox);
    });
  }
}

function initScrollReveal() {
  const elements = document.querySelectorAll('[data-reveal]');
  if (!elements.length) return;

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
  );

  elements.forEach((el) => observer.observe(el));
}

async function performStatusLookup(refVal, emailVal, resBox) {
  if (!resBox) return;
  resBox.className = 'p-4 rounded-[4px] text-sm bg-[#f0f9ff] border border-[#dceaf3] text-[#64748b]';
  resBox.textContent = 'Checking inquiry status...';

  try {
    const res = await fetch(
      `/api/inquiry/status?ref=${encodeURIComponent(refVal)}&email=${encodeURIComponent(emailVal)}`
    );
    const data = await res.json();
    if (!res.ok) {
      resBox.className = 'p-4 rounded-[4px] text-sm bg-[#fef2f2] border border-[#fecaca] text-[#991b1b]';
      resBox.textContent = data.error || 'No matching request was found for those details.';
      return;
    }
    resBox.className = 'p-4 rounded-[4px] text-sm bg-[#e0f2fe] border border-[#38bdf8] text-[#172b3a]';
    const safeName = escapeHtml(data.name || '');
    const safeRef = escapeHtml(data.ref_id || '');
    const safeFocus = escapeHtml(data.focus || 'General Inquiry');
    const safeStatus = escapeHtml(data.status || 'New');
    const safeUpdate = escapeHtml(data.customer_update || '');
    const dateStr = data.submitted_at ? new Date(data.submitted_at).toLocaleDateString() : '—';
    resBox.innerHTML = `
      <div class="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[#38bdf8]/45">
        <span class="font-mono font-bold text-[#172b3a]">${safeRef}</span>
        <span class="px-2.5 py-0.5 rounded-[4px] bg-[#075985] text-[#ffffff] text-xs font-semibold">${safeStatus}</span>
      </div>
      <div class="text-xs text-[#172b3a] space-y-1.5">
        <div><strong>Submitted by:</strong> ${safeName}</div>
        <div><strong>Service:</strong> ${safeFocus}</div>
        <div><strong>Submitted on:</strong> ${dateStr}</div>
        ${
          safeUpdate
            ? `<div class="pt-2 mt-2 border-t border-[#38bdf8]/35"><strong>Latest Update:</strong> ${safeUpdate}</div>`
            : ''
        }
      </div>
    `;
  } catch (err) {
    resBox.className = 'p-4 rounded-[4px] text-sm bg-[#fef2f2] border border-[#fecaca] text-[#991b1b]';
    resBox.textContent = 'Unable to reach the server right now. Please try again.';
  }
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}

function openTrackerModal(prefillRef, prefillEmail) {
  const modal = document.getElementById('tracker-modal');
  if (!modal) return;
  if (prefillRef) document.getElementById('track-ref').value = prefillRef;
  if (prefillEmail) document.getElementById('track-email').value = prefillEmail;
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
  const titleEl = document.getElementById('legal-modal-title');
  const bodyEl = document.getElementById('legal-modal-body');
  if (!modal || !titleEl || !bodyEl) return;

  if (type === 'privacy') {
    titleEl.textContent = 'Privacy Policy';
    bodyEl.innerHTML = `
      <p><strong>TraceGrid Solutions</strong> (Udyam Registration No. <span class="font-mono">UDYAM-TN-28-0238013</span>) handles project inquiry details strictly for communication and scoping regarding requested software or web services.</p>
      <p><strong>Information Collected:</strong> When you submit an inquiry on our Contact page, we record your name, email address, optional phone number, selected service, and project description along with a generated reference ID.</p>
      <p><strong>How We Use Information:</strong> Inquiry data is used only to respond to your message, review project scope, and allow you to look up your inquiry status using your reference ID and email address. We do not sell or share inquiry details with third-party marketers.</p>
      <p><strong>Data Requests:</strong> To update or request removal of an inquiry record, please reach out through our <a href="/contact" class="underline decoration-[#38bdf8] decoration-2 underline-offset-4 font-medium text-[#075985]">Contact page</a> with your reference ID.</p>
    `;
  } else {
    titleEl.textContent = 'Terms & Conditions';
    bodyEl.innerHTML = `
      <p>These terms govern informational use of the <strong>TraceGrid Solutions</strong> website (<span class="font-mono">UDYAM-TN-28-0238013</span>).</p>
      <p><strong>Project Inquiries:</strong> Submitting an inquiry form starts an initial conversation and does not constitute a binding contract. Project scope, delivery timelines, and commercial terms are agreed separately in writing before work begins.</p>
      <p><strong>Work Showcase Accuracy:</strong> Projects displayed on Our Work (TraceForge, Project SANKET, and GeoTrace) represent studio initiatives and software prototypes built by TraceGrid Solutions and should not be construed as third-party commercial endorsements.</p>
      <p><strong>Website Content:</strong> All copy, branding, and original materials on this site belong to TraceGrid Solutions unless otherwise noted.</p>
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

document.addEventListener('DOMContentLoaded', () => {
  renderStudioChrome();
  initNavigationControls();
  initScrollReveal();
});
