/* auth.js */
document.addEventListener('DOMContentLoaded', () => {
  redirectIfLoggedIn();

  const form     = document.getElementById('login-form');
  const errorMsg = document.getElementById('error-msg');
  const btn      = document.getElementById('login-btn');

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    if (!username || !password) {
      errorMsg.textContent = 'Please enter username and password.';
      errorMsg.classList.add('show');
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Signing in…';
    errorMsg.classList.remove('show');

    try {
      const res = await API.login(username, password);
      saveAuth(res.token, res.username);
      window.location.href = 'dashboard.html';
    } catch (err) {
      errorMsg.textContent = err.message || 'Login failed.';
      errorMsg.classList.add('show');
      btn.disabled = false;
      btn.textContent = 'Sign In';
    }
  });
});
