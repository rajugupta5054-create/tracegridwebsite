// Contact Page — Inquiry Submission & Inline Request Status Tracker

document.addEventListener('DOMContentLoaded', () => {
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
          errorBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      } finally {
        btn.disabled = false;
        btn.textContent = orig;
      }
    });
  }

  // Inline page tracker form
  const inlineTracker = document.getElementById('inline-tracker-form');
  if (inlineTracker) {
    inlineTracker.addEventListener('submit', async (e) => {
      e.preventDefault();
      const refVal = document.getElementById('inline-track-ref').value.trim();
      const emailVal = document.getElementById('inline-track-email').value.trim();
      await performStatusLookup(refVal, emailVal, 'inline-tracker-result');
    });
  }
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
  const inlineRef = document.getElementById('inline-track-ref');
  const inlineEmail = document.getElementById('inline-track-email');
  if (inlineRef && inlineEmail && last && last.ref_id && last.email) {
    inlineRef.value = last.ref_id;
    inlineEmail.value = last.email;
    performStatusLookup(last.ref_id, last.email, 'inline-tracker-result');
    inlineRef.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  openTrackerModal();
}
