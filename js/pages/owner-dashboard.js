// SMART PG FINDER - Owner Dashboard
import Auth from '../auth.js';
import DB from '../db.js';
import { showToast } from '../utils.js';

const OwnerDashboard = {
  render() {
    const user = Auth.getCurrentUser();
    return `
      <div class="app-layout">
        <aside class="sidebar">
          <div class="sidebar-section">
            <div class="sidebar-section-title">Owner Menu</div>
            <a href="#/owner/dashboard" class="sidebar-link active"><i class="fas fa-home"></i> Dashboard</a>
            <a href="#/owner/add-pg" class="sidebar-link"><i class="fas fa-plus-circle"></i> Add PG</a>
            <a href="#/owner/bookings" class="sidebar-link"><i class="fas fa-inbox"></i> Booking Requests</a>
          </div>
        </aside>
        <main class="main-content">
          <div class="page-container">
            <div class="page-header animate-fade-in">
              <h1 class="page-title">Owner Dashboard</h1>
              <p class="page-subtitle">Manage your PG listings and bookings.</p>
            </div>
            <div class="dashboard-stats animate-fade-in-up stagger-1">
              <div class="stat-card"><div class="stat-icon stat-icon-accent"><i class="fas fa-building"></i></div><div><div class="stat-value" id="stat-pgs">0</div><div class="stat-label">My PGs</div></div></div>
              <div class="stat-card"><div class="stat-icon stat-icon-warning"><i class="fas fa-inbox"></i></div><div><div class="stat-value" id="stat-pending">0</div><div class="stat-label">Pending Requests</div></div></div>
              <div class="stat-card"><div class="stat-icon stat-icon-secondary"><i class="fas fa-star"></i></div><div><div class="stat-value" id="stat-avg-rating">-</div><div class="stat-label">Avg Rating</div></div></div>
            </div>
            <div class="dashboard-section animate-fade-in-up stagger-2">
              <div class="dashboard-section-header">
                <h3 class="dashboard-section-title">My PG Listings</h3>
                <a href="#/owner/add-pg" class="btn btn-primary btn-sm"><i class="fas fa-plus"></i> Add PG</a>
              </div>
              <div id="owner-pgs" class="results-grid"><div class="empty-state"><div class="spinner"></div></div></div>
            </div>
          </div>
        </main>
      </div>`;
  },

  async afterRender() {
    const user = Auth.getCurrentUser();
    if (!user) return;
    try {
      const pgs = await DB.getOwnerPGs(user.uid);
      const bookings = await DB.getOwnerBookings(user.uid);
      const pending = bookings.filter(b => b.status === 'pending');

      document.getElementById('stat-pgs').textContent = pgs.length;
      document.getElementById('stat-pending').textContent = pending.length;

      if (pgs.length > 0) {
        const avgRating = pgs.reduce((s, p) => s + (p.averageRating || 0), 0) / pgs.length;
        document.getElementById('stat-avg-rating').textContent = avgRating.toFixed(1);

        document.getElementById('owner-pgs').innerHTML = pgs.map(pg => {
          const verified = pg.verified ? '<span class="badge badge-success"><i class="fas fa-check"></i> Verified</span>' : '<span class="badge badge-warning"><i class="fas fa-clock"></i> Pending</span>';
          return `
            <div class="card">
              <div class="flex justify-between items-start" style="margin-bottom:var(--sp-3)">
                <h4>${pg.name}</h4>${verified}
              </div>
              <p style="font-size:var(--fs-sm);color:var(--clr-text-muted);margin-bottom:var(--sp-2)"><i class="fas fa-map-marker-alt"></i> ${pg.area}</p>
              <p style="font-size:var(--fs-lg);font-weight:var(--fw-bold);color:var(--clr-accent);margin-bottom:var(--sp-4)">₹${(pg.rent || 0).toLocaleString()}/mo</p>
              <div class="flex items-center justify-between">
                <span class="badge ${pg.availability ? 'badge-success' : 'badge-danger'}">${pg.availability ? 'Available' : 'Full'}</span>
                <div class="flex gap-2">
                  <a href="#/owner/add-pg?id=${pg.id}" class="btn btn-ghost btn-sm"><i class="fas fa-edit"></i> Edit</a>
                  <button class="btn btn-ghost btn-sm toggle-avail" data-id="${pg.id}" data-avail="${pg.availability}"><i class="fas fa-toggle-${pg.availability ? 'on' : 'off'}"></i></button>
                  <button class="btn btn-ghost btn-sm delete-pg" data-id="${pg.id}" style="color:var(--clr-danger)"><i class="fas fa-trash"></i></button>
                </div>
              </div>
            </div>`;
        }).join('');

        // Toggle availability
        document.querySelectorAll('.toggle-avail').forEach(btn => {
          btn.addEventListener('click', async () => {
            const id = btn.dataset.id;
            const current = btn.dataset.avail === 'true';
            await DB.updatePG(id, { availability: !current });
            showToast(`PG ${!current ? 'available' : 'marked full'}`, 'success');
            this.afterRender();
          });
        });

        // Delete PG
        document.querySelectorAll('.delete-pg').forEach(btn => {
          btn.addEventListener('click', async () => {
            if (confirm('Delete this PG listing?')) {
              await DB.deletePG(btn.dataset.id);
              showToast('PG deleted', 'success');
              this.afterRender();
            }
          });
        });
      } else {
        document.getElementById('owner-pgs').innerHTML = `<div class="empty-state" style="grid-column:1/-1"><i class="fas fa-building empty-state-icon"></i><h3 class="empty-state-title">No PGs Listed</h3><p class="empty-state-text">Add your first PG listing.</p><a href="#/owner/add-pg" class="btn btn-primary"><i class="fas fa-plus"></i> Add PG</a></div>`;
      }
    } catch (e) {
      console.error('Owner dashboard error:', e);
    }
  }
};

export default OwnerDashboard;
