// Protected Admin Dashboard & Inquiry Detail Controller

const adminState = {
  csrfToken: '',
  username: '',
  statuses: ['New', 'Pending', 'Contacted', 'In Progress', 'Completed', 'Closed'],
  currentInquiryId: null,
  searchTimer: null,
};

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}

function formatDateTime(isoStr, dateOnly = false) {
  if (!isoStr) return '—';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return escapeHtml(isoStr);
  return dateOnly
    ? d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
    : d.toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function getStatusBadgeClasses(status) {
  switch (status) {
    case 'New':
      return 'bg-[#dff3fc] text-[#172b3a] border border-[#8ecfef]';
    case 'Pending':
      return 'bg-[#fef9c3] text-[#854d0e] border border-[#fde047]';
    case 'Contacted':
      return 'bg-[#e0f2fe] text-[#075985] border border-[#8ecfef]';
    case 'In Progress':
      return 'bg-[#172b3a] text-[#ffffff] border border-[#172b3a]';
    case 'Completed':
      return 'bg-[#dcfce7] text-[#166534] border border-[#86efac]';
    case 'Closed':
      return 'bg-[#f1f5f9] text-[#64748b] border border-[#cbd5e1]';
    default:
      return 'bg-[#f8fafc] text-[#172b3a] border border-[#e5edf2]';
  }
}

function parseRoute() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/admin';
  if (path.startsWith('/admin/inquiries/')) {
    const idPart = path.slice('/admin/inquiries/'.length).trim();
    if (idPart) return { view: 'detail', id: decodeURIComponent(idPart) };
  }
  if (path === '/admin/inquiries') {
    return { view: 'inquiries', id: null };
  }
  return { view: 'dashboard', id: null };
}

function highlightNav(view) {
  const isList = view === 'inquiries' || view === 'detail';
  const navOverview = document.getElementById('nav-overview');
  const navInq = document.getElementById('nav-inquiries');
  const mOverview = document.getElementById('mnav-overview');
  const mInq = document.getElementById('mnav-inquiries');

  if (navOverview && navInq) {
    navOverview.className = `px-3 py-2 rounded-[4px] font-medium transition-colors ${!isList ? 'bg-[#dff3fc] text-[#172b3a]' : 'text-[#64748b] hover:text-[#172b3a] hover:bg-[#f8fafc]'}`;
    navInq.className = `px-3 py-2 rounded-[4px] font-medium transition-colors ${isList ? 'bg-[#dff3fc] text-[#172b3a]' : 'text-[#64748b] hover:text-[#172b3a] hover:bg-[#f8fafc]'}`;
  }
  if (mOverview && mInq) {
    mOverview.className = `px-3 py-1.5 rounded-[4px] font-semibold ${!isList ? 'bg-[#dff3fc] text-[#172b3a]' : 'bg-[#f8fafc] text-[#64748b]'}`;
    mInq.className = `px-3 py-1.5 rounded-[4px] font-semibold ${isList ? 'bg-[#dff3fc] text-[#172b3a]' : 'bg-[#f8fafc] text-[#64748b]'}`;
  }
}

async function ensureSession() {
  const res = await fetch('/api/admin/auth/status', { cache: 'no-store' });
  const data = await res.json();
  if (!data.authenticated) {
    window.location.replace('/admin/login');
    return false;
  }
  adminState.csrfToken = data.csrf_token || '';
  adminState.username = data.username || 'admin';
  const userLbl = document.getElementById('admin-username-label');
  if (userLbl) userLbl.textContent = adminState.username;
  return true;
}

function renderSettingsBanner(emailConfig, authConfig) {
  const panel = document.getElementById('settings-panel');
  if (!panel) return;

  const emailOk = Boolean(emailConfig && emailConfig.configured);
  const missingList = (emailConfig && emailConfig.missing) || [];
  const secPersistent = Boolean(authConfig && authConfig.persistent_session_secret);

  panel.innerHTML = `
    <div class="space-y-1">
      <div class="flex flex-wrap items-center gap-2 font-semibold text-[#172b3a]">
        <span class="w-2 h-2 rounded-full ${emailOk ? 'bg-[#22c55e]' : 'bg-[#8ecfef]'}"></span>
        <span>Email Notifications: ${emailOk ? 'Configured' : 'Not Configured (Database Storage Active)'}</span>
      </div>
      <p class="text-xs text-[#64748b]">
        ${
          emailOk
            ? `Alerts sent to <strong>${escapeHtml(emailConfig.business_email)}</strong> via ${escapeHtml(emailConfig.smtp_host)}:${escapeHtml(emailConfig.smtp_port)}, plus automatic customer confirmation emails.`
            : `Missing environment variables: <code class="font-mono text-[#172b3a]">${escapeHtml(missingList.join(', '))}</code>. New inquiries continue saving safely in SQLite.`
        }
      </p>
    </div>
    <div class="text-xs text-[#64748b] shrink-0">
      Session Secret: <strong class="text-[#172b3a]">${secPersistent ? 'Configured' : 'Ephemeral (Set SESSION_SECRET)'}</strong>
    </div>
  `;
}

function renderStats(stats) {
  if (!stats) return;
  document.getElementById('stat-total').textContent = stats.total ?? 0;
  document.getElementById('stat-new').textContent = stats.new ?? 0;
  document.getElementById('stat-pending').textContent = stats.pending ?? 0;
  document.getElementById('stat-in-progress').textContent = stats.in_progress ?? 0;
  document.getElementById('stat-completed').textContent = stats.completed ?? 0;
}

function populateFilterOptions(statuses, services) {
  const statusSel = document.getElementById('filter-status');
  const detStatusSel = document.getElementById('det-status-select');
  const serviceSel = document.getElementById('filter-service');

  if (statuses && Array.isArray(statuses)) {
    adminState.statuses = statuses;
    if (statusSel && statusSel.options.length <= 1) {
      statuses.forEach((st) => {
        const opt = document.createElement('option');
        opt.value = st;
        opt.textContent = st;
        statusSel.appendChild(opt);
      });
    }
    if (detStatusSel && detStatusSel.options.length === 0) {
      statuses.forEach((st) => {
        const opt = document.createElement('option');
        opt.value = st;
        opt.textContent = st;
        detStatusSel.appendChild(opt);
      });
    }
  }

  if (services && Array.isArray(services) && serviceSel && serviceSel.options.length <= 1) {
    services.forEach((svc) => {
      const opt = document.createElement('option');
      opt.value = svc;
      opt.textContent = svc;
      serviceSel.appendChild(opt);
    });
  }
}

async function loadDashboardData() {
  const search = document.getElementById('filter-search')?.value.trim() || '';
  const status = document.getElementById('filter-status')?.value || 'ALL';
  const service = document.getElementById('filter-service')?.value || 'ALL';
  const sort = document.getElementById('filter-sort')?.value || 'newest';

  const qs = new URLSearchParams({ search, status, service, sort });
  const res = await fetch(`/api/admin/inquiries?${qs.toString()}`, { cache: 'no-store' });
  if (res.status === 401) {
    window.location.replace('/admin/login');
    return;
  }
  const data = await res.json();

  populateFilterOptions(data.statuses, data.services);
  renderStats(data.stats);
  renderSettingsBanner(data.email_config, data.auth_config);
  renderInquiriesTable(data.inquiries || []);
}

function renderInquiriesTable(rows) {
  const tbody = document.getElementById('inquiries-tbody');
  const emptyBox = document.getElementById('empty-inquiries');
  const countEl = document.getElementById('results-count');
  if (!tbody) return;

  if (countEl) {
    countEl.textContent = `${rows.length} record${rows.length === 1 ? '' : 's'}`;
  }

  if (rows.length === 0) {
    tbody.innerHTML = '';
    if (emptyBox) emptyBox.classList.remove('hidden');
    return;
  }

  if (emptyBox) emptyBox.classList.add('hidden');
  tbody.innerHTML = rows
    .map(
      (r) => `
      <tr class="hover:bg-[#f8fafc] transition-colors">
        <td class="py-3.5 px-4 font-mono text-xs font-semibold text-[#172b3a] whitespace-nowrap">${escapeHtml(r.ref_id)}</td>
        <td class="py-3.5 px-4">
          <div class="font-medium text-[#172b3a]">${escapeHtml(r.name)}</div>
          ${r.company ? `<div class="text-xs text-[#64748b]">${escapeHtml(r.company)}</div>` : ''}
        </td>
        <td class="py-3.5 px-4 text-[#64748b]">${escapeHtml(r.email)}</td>
        <td class="py-3.5 px-4 text-[#172b3a]">${escapeHtml(r.focus)}</td>
        <td class="py-3.5 px-4 text-xs text-[#64748b] whitespace-nowrap">${formatDateTime(r.submitted_at, true)}</td>
        <td class="py-3.5 px-4 whitespace-nowrap">
          <span class="inline-block px-2.5 py-0.5 rounded-[4px] text-xs font-semibold ${getStatusBadgeClasses(r.status)}">
            ${escapeHtml(r.status)}
          </span>
        </td>
        <td class="py-3.5 px-4 text-right whitespace-nowrap">
          <a
            href="/admin/inquiries/${encodeURIComponent(r.id)}"
            data-inquiry-link="${escapeHtml(r.id)}"
            class="inline-flex items-center px-3 py-1.5 rounded-[4px] border border-[#8ecfef] bg-[#ffffff] hover:bg-[#dff3fc] text-xs font-semibold text-[#172b3a] transition-colors"
          >
            View Inquiry
          </a>
        </td>
      </tr>
    `
    )
    .join('');

  tbody.querySelectorAll('a[data-inquiry-link]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      navigateTo(`/admin/inquiries/${link.getAttribute('data-inquiry-link')}`);
    });
  });
}

async function loadInquiryDetail(identifier) {
  const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(identifier)}`, { cache: 'no-store' });
  if (res.status === 401) {
    window.location.replace('/admin/login');
    return;
  }
  const data = await res.json();
  if (!res.ok || !data.inquiry) {
    showDetailFeedback(data.error || 'Inquiry not found.', true);
    return;
  }

  populateFilterOptions(adminState.statuses, null);
  renderInquiryDetail(data.inquiry);
}

function renderInquiryDetail(inq) {
  adminState.currentInquiryId = inq.id;
  document.getElementById('det-id').textContent = inq.id;
  document.getElementById('det-ref').textContent = inq.ref_id;
  document.getElementById('det-name').textContent = inq.name;
  document.getElementById('det-email').textContent = inq.email;
  document.getElementById('det-phone').textContent = inq.phone || 'Not provided';
  document.getElementById('det-company').textContent = inq.company || 'Not provided';
  document.getElementById('det-req-type').textContent = inq.request_type || 'Project Inquiry';
  document.getElementById('det-focus').textContent = inq.focus || 'General';
  document.getElementById('det-submitted').textContent = formatDateTime(inq.submitted_at, false);
  document.getElementById('det-details').textContent = inq.details || 'No project description provided.';

  const badge = document.getElementById('det-status-badge');
  badge.textContent = inq.status;
  badge.className = `px-3 py-1 rounded-[4px] text-xs font-semibold ${getStatusBadgeClasses(inq.status)}`;

  const sel = document.getElementById('det-status-select');
  if (sel) sel.value = inq.status;

  const custInput = document.getElementById('det-customer-update-input');
  const custWrap = document.getElementById('det-customer-update-wrap');
  const custDisp = document.getElementById('det-customer-update-display');
  if (custInput) custInput.value = inq.customer_update || '';
  if (custWrap && custDisp) {
    if (inq.customer_update) {
      custDisp.textContent = inq.customer_update;
      custWrap.classList.remove('hidden');
    } else {
      custWrap.classList.add('hidden');
    }
  }

  const emailBtn = document.getElementById('detail-email-btn');
  if (emailBtn) {
    const subj = `Re: TraceGrid Solutions Inquiry (${inq.ref_id})`;
    const body = `Hello ${inq.name},\n\nThank you for contacting TraceGrid Solutions regarding ${inq.focus} (Reference ID: ${inq.ref_id}).\n\n`;
    emailBtn.href = `mailto:${encodeURIComponent(inq.email)}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
  }

  renderInternalNotes(inq.internal_notes || []);
}

function renderInternalNotes(notes) {
  const list = document.getElementById('internal-notes-list');
  if (!list) return;
  if (!notes.length) {
    list.innerHTML = `<p class="text-xs text-[#64748b] italic">No internal admin notes yet.</p>`;
    return;
  }
  list.innerHTML = notes
    .map(
      (n) => `
      <div class="p-3.5 rounded-[4px] bg-[#f8fafc] border border-[#e5edf2] space-y-1.5">
        <div class="flex items-center justify-between gap-2 text-[11px] text-[#64748b]">
          <span class="font-semibold text-[#172b3a]">${escapeHtml(n.author)}</span>
          <span>${formatDateTime(n.created_at, false)}</span>
        </div>
        <p class="text-sm text-[#172b3a] whitespace-pre-wrap">${escapeHtml(n.note)}</p>
      </div>
    `
    )
    .join('');
}

function showDetailFeedback(message, isError = false) {
  const box = document.getElementById('detail-feedback');
  if (!box) return;
  box.textContent = message;
  box.className = isError
    ? 'p-4 rounded-[4px] text-sm bg-[#fef2f2] border border-[#fecaca] text-[#991b1b]'
    : 'p-4 rounded-[4px] text-sm bg-[#dff3fc]/60 border border-[#8ecfef] text-[#172b3a]';
  box.classList.remove('hidden');
}

function hideDetailFeedback() {
  const box = document.getElementById('detail-feedback');
  if (box) box.classList.add('hidden');
}

async function renderCurrentRoute() {
  const route = parseRoute();
  highlightNav(route.view);

  const loading = document.getElementById('admin-loading');
  const dashView = document.getElementById('dashboard-view');
  const detView = document.getElementById('detail-view');
  const heading = document.getElementById('page-heading');

  hideDetailFeedback();

  if (route.view === 'detail') {
    if (dashView) dashView.classList.add('hidden');
    if (detView) detView.classList.remove('hidden');
    await loadInquiryDetail(route.id);
  } else {
    if (detView) detView.classList.add('hidden');
    if (dashView) dashView.classList.remove('hidden');
    if (heading) {
      heading.textContent = route.view === 'inquiries' ? 'Inquiry Management' : 'Inquiry Management Dashboard';
    }
    await loadDashboardData();
  }

  if (loading) loading.classList.add('hidden');
}

function navigateTo(url) {
  window.history.pushState({}, '', url);
  renderCurrentRoute();
}

document.addEventListener('DOMContentLoaded', async () => {
  const ok = await ensureSession();
  if (!ok) return;

  await renderCurrentRoute();

  window.addEventListener('popstate', () => {
    renderCurrentRoute();
  });

  ['nav-overview', 'mnav-overview', 'nav-inquiries', 'mnav-inquiries', 'back-to-inquiries-btn'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        navigateTo(el.getAttribute('href'));
      });
    }
  });

  document.getElementById('refresh-data-btn')?.addEventListener('click', () => loadDashboardData());

  document.getElementById('filter-search')?.addEventListener('input', () => {
    clearTimeout(adminState.searchTimer);
    adminState.searchTimer = setTimeout(() => loadDashboardData(), 220);
  });
  ['filter-status', 'filter-service', 'filter-sort'].forEach((id) => {
    document.getElementById(id)?.addEventListener('change', () => loadDashboardData());
  });

  document.getElementById('admin-logout-btn')?.addEventListener('click', async () => {
    await fetch('/api/admin/logout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': adminState.csrfToken,
      },
      body: JSON.stringify({}),
    });
    window.location.replace('/admin/login');
  });

  document.getElementById('status-update-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!adminState.currentInquiryId) return;
    hideDetailFeedback();

    const status = document.getElementById('det-status-select')?.value || '';
    const customer_update = document.getElementById('det-customer-update-input')?.value.trim() || '';

    const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(adminState.currentInquiryId)}/status`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': adminState.csrfToken,
      },
      body: JSON.stringify({ status, customer_update }),
    });
    const data = await res.json();
    if (!res.ok || !data.inquiry) {
      showDetailFeedback(data.error || 'Could not update status.', true);
      return;
    }
    renderInquiryDetail(data.inquiry);
    showDetailFeedback(`Status updated cleanly to "${data.inquiry.status}".`);
  });

  document.getElementById('internal-note-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!adminState.currentInquiryId) return;
    hideDetailFeedback();

    const noteEl = document.getElementById('new-note-input');
    const note = noteEl?.value.trim() || '';
    if (!note) return;

    const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(adminState.currentInquiryId)}/notes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': adminState.csrfToken,
      },
      body: JSON.stringify({ note }),
    });
    const data = await res.json();
    if (!res.ok || !data.inquiry) {
      showDetailFeedback(data.error || 'Could not add internal note.', true);
      return;
    }
    if (noteEl) noteEl.value = '';
    renderInquiryDetail(data.inquiry);
    showDetailFeedback('Private internal note added.');
  });
});
