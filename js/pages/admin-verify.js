// SMART PG FINDER - Admin Verify PGs
import DB from '../db.js';
import { showToast, floodBadge } from '../utils.js';

const AdminVerify = {
  render() {
    return `
      <div class="app-layout">
        <aside class="sidebar">
          <div class="sidebar-section">
            <div class="sidebar-section-title">Admin</div>
            <a href="#/admin/dashboard" class="sidebar-link"><i class="fas fa-tachometer-alt"></i> Dashboard</a>
            <a href="#/admin/verify" class="sidebar-link active"><i class="fas fa-check-circle"></i> Verify PGs</a>
            <a href="#/admin/alerts" class="sidebar-link"><i class="fas fa-bell"></i> Alerts</a>
            <a href="#/admin/flood" class="sidebar-link"><i class="fas fa-water"></i> Flood Zones</a>
          </div>
        </aside>
        <main class="main-content">
          <div class="page-container">
            <div class="page-header animate-fade-in">
              <h1 class="page-title"><i class="fas fa-check-circle" style="color:var(--clr-accent)"></i> Verify PG Listings</h1>
              <p class="page-subtitle">Review and approve or reject PG listings.</p>
            </div>
            <div id="verify-list"><div class="empty-state"><div class="spinner"></div></div></div>
          </div>
        </main>
      </div>`;
  },

  async afterRender() {
    const container = document.getElementById('verify-list');
    try {
      const pgs = await DB.getUnverifiedPGs();
      if (pgs.length === 0) {
        container.innerHTML = `<div class="empty-state"><i class="fas fa-check-circle empty-state-icon" style="color:var(--clr-success)"></i><h3 class="empty-state-title">All Clear!</h3><p class="empty-state-text">No PGs pending verification.</p></div>`;
        return;
      }

      container.innerHTML = `
        <table class="admin-table">
          <thead><tr><th>PG Name</th><th>Area</th><th>Rent</th><th>Owner</th><th>Flood Zone</th><th>Actions</th></tr></thead>
          <tbody>
            ${pgs.map(pg => `
              <tr>
                <td style="font-weight:var(--fw-semibold)">${pg.name}</td>
                <td>${pg.area}</td>
                <td>₹${(pg.rent || 0).toLocaleString()}</td>
                <td>${pg.ownerName || 'N/A'}</td>
                <td><span class="badge ${floodBadge(pg.floodZone)}">${pg.floodZone || 'N/A'}</span></td>
                <td>
                  <div class="flex gap-2">
                    <button class="btn btn-primary btn-sm approve-btn" data-id="${pg.id}"><i class="fas fa-check"></i> Approve</button>
                    <button class="btn btn-danger btn-sm remove-btn" data-id="${pg.id}"><i class="fas fa-trash"></i> Remove</button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>`;

      container.querySelectorAll('.approve-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          await DB.updatePG(btn.dataset.id, { verified: true });
          showToast('PG approved!', 'success');
          this.afterRender();
        });
      });
      container.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (confirm('Remove this PG listing permanently?')) {
            await DB.deletePG(btn.dataset.id);
            showToast('PG removed', 'info');
            this.afterRender();
          }
        });
      });
    } catch (e) { container.innerHTML = '<p>Error loading PGs.</p>'; }
  }
};

export default AdminVerify;
