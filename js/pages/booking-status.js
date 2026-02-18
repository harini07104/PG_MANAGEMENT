// SMART PG FINDER - Booking Status Page
import Auth from '../auth.js';
import DB from '../db.js';
import { statusBadge } from '../utils.js';

const BookingStatusPage = {
  render() {
    return `
      <div class="app-layout">
        <aside class="sidebar">
          <div class="sidebar-section">
            <div class="sidebar-section-title">Navigation</div>
            <a href="#/student/dashboard" class="sidebar-link"><i class="fas fa-home"></i> Dashboard</a>
            <a href="#/search" class="sidebar-link"><i class="fas fa-search"></i> Search PGs</a>
            <a href="#/compare" class="sidebar-link"><i class="fas fa-balance-scale"></i> Compare</a>
            <a href="#/student/bookings" class="sidebar-link active"><i class="fas fa-calendar"></i> My Bookings</a>
          </div>
        </aside>
        <main class="main-content">
          <div class="page-container">
            <div class="page-header animate-fade-in">
              <h1 class="page-title"><i class="fas fa-calendar-alt" style="color:var(--clr-accent)"></i> My Bookings</h1>
              <p class="page-subtitle">Track the status of all your booking requests.</p>
            </div>
            <div id="bookings-list"><div class="empty-state"><div class="spinner"></div></div></div>
          </div>
        </main>
      </div>`;
  },

  async afterRender() {
    const user = Auth.getCurrentUser();
    if (!user) return;
    const container = document.getElementById('bookings-list');

    try {
      const bookings = await DB.getStudentBookings(user.uid);
      if (bookings.length === 0) {
        container.innerHTML = `<div class="empty-state"><i class="fas fa-calendar-times empty-state-icon"></i><h3 class="empty-state-title">No Bookings Yet</h3><p class="empty-state-text">Request a booking from any PG listing.</p><a href="#/search" class="btn btn-primary"><i class="fas fa-search"></i> Find PGs</a></div>`;
        return;
      }

      let html = '';
      for (const b of bookings) {
        const pg = await DB.getPG(b.pgId);
        const badgeClass = statusBadge(b.status);
        const icon = b.status === 'accepted' ? 'fa-check-circle' : b.status === 'rejected' ? 'fa-times-circle' : 'fa-clock';
        html += `
          <div class="booking-card animate-fade-in">
            <div class="flex items-center gap-4">
              <div class="avatar">${(pg?.name || 'P')[0]}</div>
              <div>
                <div style="font-weight:var(--fw-semibold)">${pg ? pg.name : b.pgName || 'Unknown'}</div>
                <div style="font-size:var(--fs-xs);color:var(--clr-text-muted)">${pg ? pg.area : ''} ${pg ? '• ₹' + pg.rent.toLocaleString() + '/mo' : ''}</div>
              </div>
            </div>
            <div class="flex items-center gap-3">
              <span class="badge ${badgeClass}"><i class="fas ${icon}"></i> ${b.status.charAt(0).toUpperCase() + b.status.slice(1)}</span>
              ${pg ? `<a href="#/pg/${b.pgId}" class="btn btn-ghost btn-sm"><i class="fas fa-eye"></i></a>` : ''}
            </div>
          </div>`;
      }
      container.innerHTML = html;
    } catch (e) {
      container.innerHTML = '<p style="color:var(--clr-text-muted)">Error loading bookings.</p>';
    }
  }
};

export default BookingStatusPage;
