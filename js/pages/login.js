// ========================================
// SMART PG FINDER - Login Page
// ========================================

import Auth from '../auth.js';
import { showToast } from '../utils.js';

const LoginPage = {
  render() {
    return `
      <div class="auth-layout">
        <div class="auth-card animate-scale-in">
          <div class="card-glass">
            <h2 class="auth-title">Welcome Back</h2>
            <p class="auth-subtitle">Sign in to your Smart PG Finder account</p>
            <form id="login-form">
              <div class="form-group">
                <label class="form-label">Email Address</label>
                <input type="email" id="login-email" class="form-input" placeholder="you@example.com" required>
              </div>
              <div class="form-group">
                <label class="form-label">Password</label>
                <input type="password" id="login-password" class="form-input" placeholder="Enter your password" required>
              </div>
              <div id="login-error" class="form-error hidden"></div>
              <button type="submit" id="login-btn" class="btn btn-primary w-full" style="margin-top:var(--sp-4);padding:var(--sp-4)">
                <i class="fas fa-sign-in-alt"></i> Sign In
              </button>
            </form>
            <p class="auth-footer">
              Don't have an account? <a href="#/register">Create one</a>
            </p>
          </div>
        </div>
      </div>
    `;
  },

  afterRender() {
    const form = document.getElementById('login-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;
      const btn = document.getElementById('login-btn');
      const errorEl = document.getElementById('login-error');

      btn.disabled = true;
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing in...';
      errorEl.classList.add('hidden');

      const result = await Auth.login(email, password);

      if (result.success) {
        showToast('Welcome back, ' + result.user.name + '!', 'success');
        window.location.hash = Auth.getDashboardRoute(result.user.role);
      } else {
        errorEl.textContent = result.error;
        errorEl.classList.remove('hidden');
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Sign In';
      }
    });
  }
};

export default LoginPage;
