// Admin Login Handler — Bootstrap CSRF Token & Authenticate Session

document.addEventListener('DOMContentLoaded', async () => {
  const form = document.getElementById('admin-login-form');
  const csrfInput = document.getElementById('login-csrf');
  const errBox = document.getElementById('login-error');
  const warnBox = document.getElementById('config-warning');
  const submitBtn = document.getElementById('login-submit-btn');

  try {
    const res = await fetch('/api/admin/auth/status', { cache: 'no-store' });
    const data = await res.json();
    if (data.authenticated) {
      window.location.replace('/admin');
      return;
    }
    if (csrfInput && data.login_csrf_token) {
      csrfInput.value = data.login_csrf_token;
    }
    if (warnBox && data.auth_config && !data.auth_config.admin_configured) {
      warnBox.classList.remove('hidden');
    }
  } catch (e) {
    showErr('Unable to verify server security status. Please refresh.');
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      hideErr();

      const username = document.getElementById('admin-username')?.value.trim() || '';
      const password = document.getElementById('admin-password')?.value || '';
      const csrf_token = csrfInput?.value || '';

      if (!username || !password) {
        showErr('Please enter both username and password.');
        return;
      }

      const origText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Signing in...';

      try {
        const res = await fetch('/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password, csrf_token }),
        });
        const data = await res.json();
        if (!res.ok || !data.authenticated) {
          showErr(data.error || 'Authentication failed.');
          // Refresh CSRF token if needed
          const refresh = await fetch('/api/admin/auth/status', { cache: 'no-store' });
          const rData = await refresh.json();
          if (csrfInput && rData.login_csrf_token) {
            csrfInput.value = rData.login_csrf_token;
          }
          return;
        }
        window.location.replace('/admin');
      } catch (err) {
        showErr('Network error while signing in. Please try again.');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = origText;
      }
    });
  }

  function showErr(msg) {
    if (!errBox) return;
    errBox.textContent = msg;
    errBox.classList.remove('hidden');
  }

  function hideErr() {
    if (!errBox) return;
    errBox.classList.add('hidden');
    errBox.textContent = '';
  }
});
