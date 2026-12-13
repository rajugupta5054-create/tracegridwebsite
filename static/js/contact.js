// Contact Page — Inquiry Form Submission & Genuine Success/Error Handling

let lastSubmitted = { refId: '', email: '' };

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('consultation-form');
  const formWrap = document.getElementById('consultation-form-wrap');
  const successBox = document.getElementById('consultation-success');
  const errorBox = document.getElementById('form-error');
  const submitBtn = document.getElementById('submit-inquiry-btn');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (errorBox) {
        errorBox.classList.add('hidden');
        errorBox.textContent = '';
      }

      const name = document.getElementById('name')?.value.trim() || '';
      const email = document.getElementById('email')?.value.trim() || '';
      const phone = document.getElementById('phone')?.value.trim() || '';
      const focus = document.getElementById('focus')?.value.trim() || '';
      const details = document.getElementById('details')?.value.trim() || '';
      const companyEl = document.getElementById('company');
      const requestTypeEl = document.getElementById('request_type');

      if (name.length < 2) {
        showFormError('Please enter your full name (at least 2 characters).');
        document.getElementById('name')?.focus();
        return;
      }

      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        showFormError('Please enter a valid email address so we can reply.');
        document.getElementById('email')?.focus();
        return;
      }

      const payload = {
        name,
        email,
        phone,
        company: companyEl ? companyEl.value.trim() : '',
        request_type: requestTypeEl ? requestTypeEl.value : 'Project Inquiry',
        focus: focus || 'Custom Software Development',
        details,
      };

      const defaultLabel = submitBtn ? submitBtn.textContent : 'Send Project Inquiry';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      try {
        const res = await fetch('/api/consultation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();

        // Only reveal success view if backend persisted the record and returned a real reference ID
        if (res.status !== 201 || !res.ok || !data.ref_id) {
          showFormError(data.error || 'Could not submit your inquiry. Please check the fields and try again.');
          return;
        }

        lastSubmitted = { refId: data.ref_id, email };
        const refEl = document.getElementById('success-ref-id');
        const statusEl = document.getElementById('success-status');
        if (refEl) refEl.textContent = data.ref_id;
        if (statusEl) statusEl.textContent = data.status || 'Received';

        if (formWrap) formWrap.classList.add('hidden');
        if (successBox) successBox.classList.remove('hidden');
        form.reset();
      } catch (err) {
        showFormError('Unable to reach the server right now. Please try again in a moment.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = defaultLabel;
        }
      }
    });
  }

  const inlineTracker = document.getElementById('inline-tracker-form');
  if (inlineTracker) {
    inlineTracker.addEventListener('submit', async (e) => {
      e.preventDefault();
      const refVal = document.getElementById('inline-track-ref')?.value.trim() || '';
      const emailVal = document.getElementById('inline-track-email')?.value.trim() || '';
      const resBox = document.getElementById('inline-tracker-result');
      if (typeof performStatusLookup === 'function') {
        await performStatusLookup(refVal, emailVal, resBox);
      }
    });
  }

  function showFormError(message) {
    if (!errorBox) return;
    errorBox.textContent = message;
    errorBox.classList.remove('hidden');
    errorBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
});

function resetConsultationForm() {
  const formWrap = document.getElementById('consultation-form-wrap');
  const successBox = document.getElementById('consultation-success');
  const errorBox = document.getElementById('form-error');
  if (errorBox) errorBox.classList.add('hidden');
  if (successBox) successBox.classList.add('hidden');
  if (formWrap) formWrap.classList.remove('hidden');
}

function trackLastSubmitted() {
  const refInput = document.getElementById('inline-track-ref');
  const emailInput = document.getElementById('inline-track-email');
  const inlineTracker = document.getElementById('inline-tracker-form');
  if (refInput && emailInput && inlineTracker && lastSubmitted.refId) {
    refInput.value = lastSubmitted.refId;
    emailInput.value = lastSubmitted.email;
    inlineTracker.dispatchEvent(new Event('submit', { cancelable: true }));
    return;
  }
  if (typeof openTrackerModal === 'function') {
    openTrackerModal(lastSubmitted.refId, lastSubmitted.email);
  }
}
