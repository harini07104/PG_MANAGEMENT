// SMART PG FINDER - PG Comparison Page
import DB from '../db.js';
import Scoring from '../scoring.js';

const ComparePage = {
    render() {
        return `
      <div class="page-container animate-fade-in">
        <div class="page-header">
          <h1 class="page-title"><i class="fas fa-balance-scale" style="color:var(--clr-secondary)"></i> Compare PGs</h1>
          <p class="page-subtitle">Side-by-side comparison of selected PGs.</p>
        </div>
        <div id="compare-content"><div class="empty-state"><div class="spinner"></div></div></div>
      </div>`;
    },

    async afterRender() {
        const ids = JSON.parse(localStorage.getItem('compareList') || '[]');
        const container = document.getElementById('compare-content');

        if (ids.length === 0) {
            container.innerHTML = `<div class="empty-state"><i class="fas fa-balance-scale empty-state-icon"></i><h3 class="empty-state-title">No PGs to Compare</h3><p class="empty-state-text">Add PGs from the search page to compare them.</p><a href="#/search" class="btn btn-primary"><i class="fas fa-search"></i> Browse PGs</a></div>`;
            return;
        }

        try {
            const pgs = [];
            for (const id of ids) {
                const pg = await DB.getPG(id);
                if (pg) { pg.score = Scoring.calculateScore(pg); pgs.push(pg); }
            }

            if (pgs.length === 0) { container.innerHTML = '<p style="color:var(--clr-text-muted)">Could not load PG data.</p>'; return; }

            const rows = [
                { label: 'Monthly Rent', key: pg => `₹${(pg.rent || 0).toLocaleString()}`, best: 'min', valKey: pg => pg.rent },
                { label: 'Smart Score', key: pg => `${pg.score.total}/100`, best: 'max', valKey: pg => pg.score.total },
                { label: 'Flood Zone', key: pg => `<span class="badge ${pg.floodZone === 'safe' ? 'badge-success' : pg.floodZone === 'moderate' ? 'badge-warning' : 'badge-danger'}">${pg.floodZone || 'N/A'}</span>` },
                { label: 'Gender', key: pg => pg.genderAllowed || 'Unisex' },
                { label: 'CCTV', key: pg => pg.facilities?.cctv ? '✅' : '❌' },
                { label: 'Security Guard', key: pg => pg.facilities?.securityGuard ? '✅' : '❌' },
                { label: 'Power Backup', key: pg => pg.facilities?.powerBackup ? '✅' : '❌' },
                { label: 'Water Supply', key: pg => pg.facilities?.waterSupply ? '✅' : '❌' },
                { label: 'WiFi', key: pg => pg.facilities?.wifi ? '✅' : '❌' },
                { label: 'AC', key: pg => pg.facilities?.ac ? '✅' : '❌' },
                { label: 'Food', key: pg => pg.facilities?.food ? '✅' : '❌' },
                { label: 'Hospital', key: pg => pg.distances?.hospital ? `${pg.distances.hospital} km` : 'N/A', best: 'min', valKey: pg => pg.distances?.hospital },
                { label: 'Grocery', key: pg => pg.distances?.grocery ? `${pg.distances.grocery} km` : 'N/A', best: 'min', valKey: pg => pg.distances?.grocery },
                { label: 'Bus Stop', key: pg => pg.distances?.busStop ? `${pg.distances.busStop} km` : 'N/A', best: 'min', valKey: pg => pg.distances?.busStop },
                { label: 'Metro', key: pg => pg.distances?.metro ? `${pg.distances.metro} km` : 'N/A', best: 'min', valKey: pg => pg.distances?.metro },
                { label: 'Rating', key: pg => `${(pg.averageRating || 0).toFixed(1)} ⭐ (${pg.reviewCount || 0})`, best: 'max', valKey: pg => pg.averageRating },
                { label: 'Availability', key: pg => pg.availability ? '<span class="badge badge-success">Available</span>' : '<span class="badge badge-danger">Full</span>' },
            ];

            container.innerHTML = `
        <div style="overflow-x:auto">
          <table class="compare-table">
            <thead><tr><th>Feature</th>${pgs.map(pg => `<th><div style="font-weight:var(--fw-bold)">${pg.name}</div><div style="font-size:var(--fs-xs);color:var(--clr-text-muted)">${pg.area}</div></th>`).join('')}</tr></thead>
            <tbody>
              ${rows.map(row => {
                let bestIdx = -1;
                if (row.best && row.valKey) {
                    const vals = pgs.map(pg => row.valKey(pg)).map(v => v === undefined ? null : v);
                    if (vals.some(v => v !== null)) {
                        const filtered = vals.map((v, i) => v !== null ? { v, i } : null).filter(Boolean);
                        if (row.best === 'min') bestIdx = filtered.reduce((a, b) => a.v < b.v ? a : b).i;
                        else bestIdx = filtered.reduce((a, b) => a.v > b.v ? a : b).i;
                    }
                }
                return `<tr><td style="font-weight:var(--fw-medium)">${row.label}</td>${pgs.map((pg, i) => `<td class="${i === bestIdx ? 'compare-best' : ''}">${row.key(pg)}</td>`).join('')}</tr>`;
            }).join('')}
            </tbody>
          </table>
        </div>
        <div style="margin-top:var(--sp-6);display:flex;gap:var(--sp-3)">
          <button class="btn btn-danger" id="clear-compare"><i class="fas fa-trash"></i> Clear Compare List</button>
          <a href="#/search" class="btn btn-outline"><i class="fas fa-search"></i> Back to Search</a>
        </div>`;

            document.getElementById('clear-compare').addEventListener('click', () => {
                localStorage.setItem('compareList', '[]');
                this.afterRender();
            });
        } catch (e) {
            container.innerHTML = '<p>Error loading comparison data.</p>';
        }
    }
};

export default ComparePage;
