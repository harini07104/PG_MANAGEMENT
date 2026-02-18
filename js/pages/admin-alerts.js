// SMART PG FINDER - Admin Alerts
import DB from '../db.js';
import { showToast } from '../utils.js';

const AdminAlerts = {
  render() {
    return `
      <div class="app-layout">
        <aside class="sidebar">
          <div class="sidebar-section">
            <div class="sidebar-section-title">Admin</div>
            <a href="#/admin/dashboard" class="sidebar-link"><i class="fas fa-tachometer-alt"></i> Dashboard</a>
            <a href="#/admin/verify" class="sidebar-link"><i class="fas fa-check-circle"></i> Verify PGs</a>
            <a href="#/admin/alerts" class="sidebar-link active"><i class="fas fa-bell"></i> Alerts</a>
            <a href="#/admin/flood" class="sidebar-link"><i class="fas fa-water"></i> Flood Zones</a>
          </div>
        </aside>
        <main class="main-content">
          <div class="page-container" style="max-width:800px">
            <div class="page-header animate-fade-in">
              <h1 class="page-title"><i class="fas fa-bell" style="color:var(--clr-warning)"></i> Area Alerts</h1>
              <p class="page-subtitle">Post safety and weather alerts for Chennai areas.</p>
            </div>
            <div class="card animate-fade-in-up" style="margin-bottom:var(--sp-8)">
              <h4 style="margin-bottom:var(--sp-4)">Post New Alert</h4>
              <form id="alert-form">
                <div class="form-row">
                  <div class="form-group"><label class="form-label">Area</label><input type="text" id="alert-area" class="form-input" placeholder="e.g. Velachery" required></div>
                  <div class="form-group"><label class="form-label">Alert Type</label><select id="alert-type" class="form-select"><option value="flood">Flood Warning</option><option value="water">Water Shortage</option><option value="power">Power Cut</option></select></div>
                </div>
                <div class="form-group"><label class="form-label">Message</label><textarea id="alert-message" class="form-textarea" rows="2" placeholder="Describe the alert..." required></textarea></div>
                <button type="submit" class="btn btn-primary"><i class="fas fa-paper-plane"></i> Post Alert</button>
              </form>
            </div>
            <h4 style="margin-bottom:var(--sp-4)">Active Alerts</h4>
            <div id="alerts-list"><div class="empty-state"><div class="spinner"></div></div></div>
          </div>
        </main>
      </div>`;
  },

  async afterRender() {
    document.getElementById('alert-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = {
        area: document.getElementById('alert-area').value.trim(),
        type: document.getElementById('alert-type').value,
        message: document.getElementById('alert-message').value.trim(),
        active: true
      };
      try {
        await DB.addAlert(data);
        showToast('Alert posted!', 'success');
        document.getElementById('alert-form').reset();
        this._loadAlerts();
      } catch (e) { showToast('Error posting alert', 'error'); }
    });

    this._loadAlerts();
  },

  async _loadAlerts() {
    const container = document.getElementById('alerts-list');
    try {
      const alerts = await DB.getActiveAlerts();
      if (alerts.length === 0) {
        container.innerHTML = '<p style="color:var(--clr-text-muted);font-size:var(--fs-sm)">No active alerts.</p>';
        return;
      }
      container.innerHTML = alerts.map(a => {
        const cls = a.type === 'flood' ? 'alert-banner-danger' : a.type === 'water' ? 'alert-banner-warning' : 'alert-banner-info';
        const icon = a.type === 'flood' ? 'fa-water' : a.type === 'water' ? 'fa-tint-slash' : 'fa-bolt';
        return `
          <div class="alert-banner ${cls}" style="margin-bottom:var(--sp-3)">
            <i class="fas ${icon}"></i>
            <div style="flex:1"><strong>${a.area}</strong>: ${a.message}</div>
            <button class="btn btn-ghost btn-sm delete-alert" data-id="${a.id}" style="color:inherit"><i class="fas fa-trash"></i></button>
          </div>`;
      }).join('');

      container.querySelectorAll('.delete-alert').forEach(btn => {
        btn.addEventListener('click', async () => {
          await DB.deleteAlert(btn.dataset.id);
          showToast('Alert removed', 'info');
          this._loadAlerts();
        });
      });
    } catch (e) { container.innerHTML = '<p>Error loading alerts.</p>'; }
  }
};

export default AdminAlerts;
