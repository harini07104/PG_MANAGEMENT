// SMART PG FINDER - Admin Dashboard
import DB from '../db.js';

const AdminDashboard = {
    render() {
        return `
      <div class="app-layout">
        <aside class="sidebar">
          <div class="sidebar-section">
            <div class="sidebar-section-title">Admin</div>
            <a href="#/admin/dashboard" class="sidebar-link active"><i class="fas fa-tachometer-alt"></i> Dashboard</a>
            <a href="#/admin/verify" class="sidebar-link"><i class="fas fa-check-circle"></i> Verify PGs</a>
            <a href="#/admin/alerts" class="sidebar-link"><i class="fas fa-bell"></i> Alerts</a>
            <a href="#/admin/flood" class="sidebar-link"><i class="fas fa-water"></i> Flood Zones</a>
          </div>
        </aside>
        <main class="main-content">
          <div class="page-container">
            <div class="page-header animate-fade-in">
              <h1 class="page-title">Admin Dashboard</h1>
              <p class="page-subtitle">Monitor and manage the PG platform.</p>
            </div>
            <div class="dashboard-stats animate-fade-in-up stagger-1">
              <div class="stat-card"><div class="stat-icon stat-icon-accent"><i class="fas fa-building"></i></div><div><div class="stat-value" id="stat-total-pgs">0</div><div class="stat-label">Total PGs</div></div></div>
              <div class="stat-card"><div class="stat-icon stat-icon-warning"><i class="fas fa-clock"></i></div><div><div class="stat-value" id="stat-unverified">0</div><div class="stat-label">Pending Verification</div></div></div>
              <div class="stat-card"><div class="stat-icon stat-icon-danger"><i class="fas fa-bell"></i></div><div><div class="stat-value" id="stat-active-alerts">0</div><div class="stat-label">Active Alerts</div></div></div>
              <div class="stat-card"><div class="stat-icon stat-icon-secondary"><i class="fas fa-users"></i></div><div><div class="stat-value" id="stat-bookings">0</div><div class="stat-label">Total Bookings</div></div></div>
            </div>
            <div class="dashboard-grid">
              <div class="card animate-fade-in-up stagger-2">
                <h4 style="margin-bottom:var(--sp-4)">Quick Actions</h4>
                <div class="flex flex-col gap-2">
                  <a href="#/admin/verify" class="sidebar-link"><i class="fas fa-check-circle"></i> Verify PG Listings</a>
                  <a href="#/admin/alerts" class="sidebar-link"><i class="fas fa-bell"></i> Manage Alerts</a>
                  <a href="#/admin/flood" class="sidebar-link"><i class="fas fa-water"></i> Flood Zones</a>
                </div>
              </div>
              <div class="card animate-fade-in-up stagger-3">
                <h4 style="margin-bottom:var(--sp-4)">Recent Unverified PGs</h4>
                <div id="recent-unverified"><p style="color:var(--clr-text-muted);font-size:var(--fs-sm)">Loading...</p></div>
              </div>
            </div>
          </div>
        </main>
      </div>`;
    },

    async afterRender() {
        try {
            const allPGs = await DB.getAllPGs();
            const unverified = allPGs.filter(p => !p.verified);
            const alerts = await DB.getActiveAlerts();

            document.getElementById('stat-total-pgs').textContent = allPGs.length;
            document.getElementById('stat-unverified').textContent = unverified.length;
            document.getElementById('stat-active-alerts').textContent = alerts.length;

            try {
                const bookings = await DB.getAll('bookings');
                document.getElementById('stat-bookings').textContent = bookings.length;
            } catch (e) { /* ignore */ }

            if (unverified.length > 0) {
                document.getElementById('recent-unverified').innerHTML = unverified.slice(0, 5).map(pg =>
                    `<div class="flex justify-between items-center" style="padding:var(--sp-2) 0;border-bottom:1px solid var(--clr-border)">
            <div><span style="font-weight:var(--fw-medium)">${pg.name}</span><span style="font-size:var(--fs-xs);color:var(--clr-text-muted);margin-left:var(--sp-2)">${pg.area}</span></div>
            <a href="#/admin/verify" class="btn btn-ghost btn-sm"><i class="fas fa-eye"></i></a>
          </div>`
                ).join('');
            } else {
                document.getElementById('recent-unverified').innerHTML = '<p style="color:var(--clr-text-muted);font-size:var(--fs-sm)">All PGs verified! ✅</p>';
            }
        } catch (e) { console.error(e); }
    }
};

export default AdminDashboard;
