// SMART PG FINDER - Admin Flood Zones
import DB from '../db.js';
import { showToast, AREAS } from '../utils.js';

const AdminFlood = {
  render() {
    return `
      <div class="app-layout">
        <aside class="sidebar">
          <div class="sidebar-section">
            <div class="sidebar-section-title">Admin</div>
            <a href="#/admin/dashboard" class="sidebar-link"><i class="fas fa-tachometer-alt"></i> Dashboard</a>
            <a href="#/admin/verify" class="sidebar-link"><i class="fas fa-check-circle"></i> Verify PGs</a>
            <a href="#/admin/alerts" class="sidebar-link"><i class="fas fa-bell"></i> Alerts</a>
            <a href="#/admin/flood" class="sidebar-link active"><i class="fas fa-water"></i> Flood Zones</a>
          </div>
        </aside>
        <main class="main-content">
          <div class="page-container" style="max-width:900px">
            <div class="page-header animate-fade-in">
              <h1 class="page-title"><i class="fas fa-water" style="color:var(--clr-info)"></i> Flood Zone Management</h1>
              <p class="page-subtitle">Update flood risk classification for PG listings by area.</p>
            </div>
            <div class="card animate-fade-in-up" style="margin-bottom:var(--sp-6)">
              <h4 style="margin-bottom:var(--sp-4)">Update PG Flood Zones by Area</h4>
              <div class="form-row">
                <div class="form-group"><label class="form-label">Select Area</label><select id="flood-area" class="form-select">${AREAS.map(a => `<option value="${a}">${a}</option>`).join('')}</select></div>
                <div class="form-group"><label class="form-label">Flood Risk Level</label><select id="flood-level" class="form-select"><option value="safe">Safe Zone</option><option value="moderate">Moderate Risk</option><option value="high">High Risk</option></select></div>
              </div>
              <button class="btn btn-primary" id="update-flood-btn"><i class="fas fa-save"></i> Update All PGs in Area</button>
            </div>
            <h4 style="margin-bottom:var(--sp-4)">Current PG Flood Classifications</h4>
            <div id="flood-table"><div class="empty-state"><div class="spinner"></div></div></div>
          </div>
        </main>
      </div>`;
  },

  async afterRender() {
    document.getElementById('update-flood-btn').addEventListener('click', async () => {
      const area = document.getElementById('flood-area').value;
      const level = document.getElementById('flood-level').value;
      try {
        const pgs = await DB.getAllPGs([['area', '==', area]]);
        for (const pg of pgs) {
          await DB.updatePG(pg.id, { floodZone: level });
        }
        showToast(`Updated ${pgs.length} PGs in ${area} to "${level}"`, 'success');
        this._loadTable();
      } catch (e) { showToast('Error updating flood zones', 'error'); }
    });

    this._loadTable();
  },

  async _loadTable() {
    const container = document.getElementById('flood-table');
    try {
      const pgs = await DB.getAllPGs();
      if (pgs.length === 0) { container.innerHTML = '<p style="color:var(--clr-text-muted)">No PGs in database.</p>'; return; }

      // Group by area
      const byArea = {};
      pgs.forEach(pg => {
        if (!byArea[pg.area]) byArea[pg.area] = [];
        byArea[pg.area].push(pg);
      });

      container.innerHTML = `
        <table class="admin-table">
          <thead><tr><th>Area</th><th>PGs</th><th>Safe</th><th>Moderate</th><th>High</th></tr></thead>
          <tbody>
            ${Object.entries(byArea).map(([area, areaPgs]) => {
        const safe = areaPgs.filter(p => p.floodZone === 'safe').length;
        const mod = areaPgs.filter(p => p.floodZone === 'moderate').length;
        const high = areaPgs.filter(p => p.floodZone === 'high').length;
        return `<tr><td style="font-weight:var(--fw-semibold)">${area}</td><td>${areaPgs.length}</td><td><span class="badge badge-success">${safe}</span></td><td><span class="badge badge-warning">${mod}</span></td><td><span class="badge badge-danger">${high}</span></td></tr>`;
      }).join('')}
          </tbody>
        </table>`;
    } catch (e) { container.innerHTML = '<p>Error loading data.</p>'; }
  }
};

export default AdminFlood;
