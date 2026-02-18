// ========================================
// SMART PG FINDER - Register Page
// ========================================

import Auth from '../auth.js';
import { showToast } from '../utils.js';

const RegisterPage = {
  selectedRole: 'student',

  render() {
    return `
      <div class="auth-layout">
        <div class="auth-card animate-scale-in">
          <div class="card-glass">
            <h2 class="auth-title">Create Account</h2>
            <p class="auth-subtitle">Join Smart PG Finder to discover the best PGs in Chennai</p>
            <form id="register-form">
              <div class="form-group">
                <label class="form-label">Full Name</label>
                <input type="text" id="reg-name" class="form-input" placeholder="Your full name" required>
              </div>
              <div class="form-group">
                <label class="form-label">Email Address</label>
                <input type="email" id="reg-email" class="form-input" placeholder="you@example.com" required>
              </div>
              <div class="form-group">
                <label class="form-label">Password</label>
                <input type="password" id="reg-password" class="form-input" placeholder="Minimum 6 characters" required minlength="6">
              </div>
              <div class="form-group">
                <label class="form-label">I am a</label>
                <div class="role-selector">
                  <div class="role-option selected" data-role="student">
                    <i class="fas fa-user-graduate"></i>
                    <span>Student</span>
                  </div>
                  <div class="role-option" data-role="owner">
                    <i class="fas fa-building"></i>
                    <span>PG Owner</span>
                  </div>
                </div>
              </div>
              <div id="reg-error" class="form-error hidden"></div>
              <button type="submit" id="reg-btn" class="btn btn-primary w-full" style="padding:var(--sp-4)">
                <i class="fas fa-user-plus"></i> Create Account
              </button>
            </form>
            <p class="auth-footer">
              Already have an account? <a href="#/login">Sign in</a>
            </p>
          </div>
        </div>
      </div>
    `;
  },

  afterRender() {
    // Role selector
    const roleOptions = document.querySelectorAll('.role-option');
    roleOptions.forEach(opt => {
      opt.addEventListener('click', () => {
        roleOptions.forEach(o => o.classList.remove('selected'));
        opt.classList.add('selected');
        this.selectedRole = opt.dataset.role;
      });
    });

    // Form submit
    const form = document.getElementById('register-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('reg-name').value.trim();
      const email = document.getElementById('reg-email').value.trim();
      const password = document.getElementById('reg-password').value;
      const btn = document.getElementById('reg-btn');
      const errorEl = document.getElementById('reg-error');

      btn.disabled = true;
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating account...';
      errorEl.classList.add('hidden');

      const result = await Auth.register(email, password, name, this.selectedRole);

      if (result.success) {
        showToast('Welcome to Smart PG Finder, ' + name + '!', 'success');
        window.location.hash = Auth.getDashboardRoute(this.selectedRole);
      } else {
        errorEl.textContent = result.error;
        errorEl.classList.remove('hidden');
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-user-plus"></i> Create Account';
      }
    });
  }
};

export default RegisterPage;
