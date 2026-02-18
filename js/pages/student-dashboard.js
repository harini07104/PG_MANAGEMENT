// ========================================
// SMART PG FINDER - Student Dashboard
// ========================================

import Auth from '../auth.js';
import DB from '../db.js';
import Scoring from '../scoring.js';
import { stars, floodBadge, statusBadge } from '../utils.js';

const StudentDashboard = {
  render() {
    const user = Auth.getCurrentUser();
    const name = user ? user.name : 'Student';
    return `
      <div class="app-layout">
        <aside class="sidebar">
          <div class="sidebar-section">
            <div class="sidebar-section-title">Navigation</div>
            <a href="#/student/dashboard" class="sidebar-link active"><i class="fas fa-home"></i> Dashboard</a>
            <a href="#/search" class="sidebar-link"><i class="fas fa-search"></i> Search PGs</a>
            <a href="#/compare" class="sidebar-link"><i class="fas fa-balance-scale"></i> Compare</a>
            <a href="#/student/bookings" class="sidebar-link"><i class="fas fa-calendar"></i> My Bookings</a>
          </div>
        </aside>
        <main class="main-content">
          <div class="page-container">
            <div class="page-header animate-fade-in">
              <h1 class="page-title">Welcome, ${name}! 👋</h1>
              <p class="page-subtitle">Find your perfect PG in Chennai with smart recommendations.</p>
            </div>

            <div class="dashboard-stats animate-fade-in-up stagger-1">
              <div class="stat-card">
                <div class="stat-icon stat-icon-accent"><i class="fas fa-calendar-check"></i></div>
                <div><div class="stat-value" id="stat-bookings">0</div><div class="stat-label">My Bookings</div></div>
              </div>
              <div class="stat-card">
                <div class="stat-icon stat-icon-secondary"><i class="fas fa-star"></i></div>
                <div><div class="stat-value" id="stat-reviews">0</div><div class="stat-label">Reviews Given</div></div>
              </div>
              <div class="stat-card">
                <div class="stat-icon stat-icon-warning"><i class="fas fa-bell"></i></div>
                <div><div class="stat-value" id="stat-alerts">0</div><div class="stat-label">Active Alerts</div></div>
              </div>
            </div>

            <div id="dashboard-alerts" class="dashboard-section"></div>

            <div class="dashboard-section animate-fade-in-up stagger-2">
              <div class="dashboard-section-header">
                <h3 class="dashboard-section-title"><i class="fas fa-magic" style="color:var(--clr-accent)"></i> Recommended for You</h3>
                <a href="#/search" class="btn btn-ghost btn-sm">View All <i class="fas fa-arrow-right"></i></a>
              </div>
              <div id="recommended-pgs" class="results-grid">
                <div class="empty-state"><p class="empty-state-text">Loading recommendations...</p></div>
              </div>
            </div>

            <div class="dashboard-section animate-fade-in-up stagger-3">
              <div class="dashboard-section-header">
                <h3 class="dashboard-section-title"><i class="fas fa-clock" style="color:var(--clr-secondary)"></i> Recent Bookings</h3>
                <a href="#/student/bookings" class="btn btn-ghost btn-sm">View All <i class="fas fa-arrow-right"></i></a>
              </div>
              <div id="recent-bookings">
                <div class="empty-state"><p class="empty-state-text">No bookings yet. Start exploring PGs!</p></div>
              </div>
            </div>
          </div>
        </main>
      </div>
    `;
  },

  async afterRender() {
    const user = Auth.getCurrentUser();
    if (!user) return;

    try {
      // Fetch bookings
      const bookings = await DB.getStudentBookings(user.uid);
      document.getElementById('stat-bookings').textContent = bookings.length;

      // Fetch alerts
      const alerts = await DB.getActiveAlerts();
      document.getElementById('stat-alerts').textContent = alerts.length;

      // Show alerts
      if (alerts.length > 0) {
        document.getElementById('dashboard-alerts').innerHTML = alerts.map(a => {
          const cls = a.type === 'flood' ? 'alert-banner-danger' : a.type === 'water' ? 'alert-banner-warning' : 'alert-banner-info';
          const icon = a.type === 'flood' ? 'fa-water' : a.type === 'water' ? 'fa-tint-slash' : 'fa-bolt';
          return `<div class="alert-banner ${cls}"><i class="fas ${icon}"></i> <strong>${a.area}:</strong> ${a.message}</div>`;
        }).join('');
      }

      // Recommended PGs
      const pgs = await DB.getVerifiedPGs();
      if (pgs.length > 0) {
        const ranked = Scoring.rankPGs(pgs, { maxBudget: 12000 });
        const top3 = ranked.slice(0, 3);
        document.getElementById('recommended-pgs').innerHTML = top3.map(pg => this._renderPGCard(pg)).join('');
      } else {
        document.getElementById('recommended-pgs').innerHTML = '<div class="empty-state"><i class="fas fa-search empty-state-icon" style="font-size:2rem"></i><p class="empty-state-text">No PGs listed yet. Check back soon!</p></div>';
      }

      // Recent bookings
      if (bookings.length > 0) {
        const recent = bookings.slice(0, 3);
        const html = [];
        for (const b of recent) {
          const pg = await DB.getPG(b.pgId);
          const statusClass = statusBadge(b.status);
          html.push(`
            <div class="booking-card">
              <div>
                <div style="font-weight:var(--fw-semibold)">${pg ? pg.name : 'Unknown PG'}</div>
                <div style="font-size:var(--fs-xs);color:var(--clr-text-muted)">${pg ? pg.area : ''}</div>
              </div>
              <span class="badge ${statusClass}">${b.status.charAt(0).toUpperCase() + b.status.slice(1)}</span>
            </div>`);
        }
        document.getElementById('recent-bookings').innerHTML = html.join('');
      }
    } catch (e) {
      console.error('Dashboard load error:', e);
    }
  },

  _renderPGCard(pg) {
    const scoreClass = Scoring.getScoreClass(pg.score.total);
    const floodClass = floodBadge(pg.floodZone);
    return `
      <div class="pg-card" onclick="window.location.hash='#/pg/${pg.id}'">
        <div class="pg-card-image">
          <i class="fas fa-building"></i>
          <div class="pg-card-badge"><span class="badge ${floodClass}"><i class="fas fa-water"></i> ${pg.floodZone || 'N/A'}</span></div>
        </div>
        <div class="pg-card-body">
          <div class="pg-card-title">${pg.name}</div>
          <div class="pg-card-area"><i class="fas fa-map-marker-alt"></i> ${pg.area}</div>
          <div class="pg-card-meta">
            ${pg.facilities?.wifi ? '<span class="tag"><i class="fas fa-wifi"></i> WiFi</span>' : ''}
            ${pg.facilities?.ac ? '<span class="tag"><i class="fas fa-snowflake"></i> AC</span>' : ''}
            ${pg.facilities?.food ? '<span class="tag"><i class="fas fa-utensils"></i> Food</span>' : ''}
            <span class="tag"><i class="fas fa-${pg.genderAllowed === 'male' ? 'mars' : pg.genderAllowed === 'female' ? 'venus' : 'venus-mars'}"></i> ${pg.genderAllowed || 'Unisex'}</span>
          </div>
          <div class="pg-card-price">₹${(pg.rent || 0).toLocaleString()}<span>/month</span></div>
        </div>
        <div class="pg-card-footer">
          <div class="pg-card-score">
            <div class="score-circle ${scoreClass}">${pg.score.total}</div>
            <span>${Scoring.getScoreLabel(pg.score.total)}</span>
          </div>
          <div class="rating-stars">${stars(pg.averageRating || 0)}</div>
        </div>
      </div>`;
  },


};

export default StudentDashboard;
