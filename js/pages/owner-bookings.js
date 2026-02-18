// SMART PG FINDER - Owner Booking Requests
import Auth from '../auth.js';
import DB from '../db.js';
import { showToast, statusBadge } from '../utils.js';

const OwnerBookings = {
  render() {
    return `
      <div class="app-layout">
        <aside class="sidebar">
          <div class="sidebar-section">
            <div class="sidebar-section-title">Owner Menu</div>
            <a href="#/owner/dashboard" class="sidebar-link"><i class="fas fa-home"></i> Dashboard</a>
            <a href="#/owner/add-pg" class="sidebar-link"><i class="fas fa-plus-circle"></i> Add PG</a>
            <a href="#/owner/bookings" class="sidebar-link active"><i class="fas fa-inbox"></i> Booking Requests</a>
          </div>
        </aside>
        <main class="main-content">
          <div class="page-container">
            <div class="page-header animate-fade-in">
              <h1 class="page-title"><i class="fas fa-inbox" style="color:var(--clr-accent)"></i> Booking Requests</h1>
              <p class="page-subtitle">Accept or reject student booking requests.</p>
            </div>
            <div id="owner-bookings-list"><div class="empty-state"><div class="spinner"></div></div></div>
          </div>
        </main>
      </div>`;
  },

  async afterRender() {
    const user = Auth.getCurrentUser();
    if (!user) return;
    const container = document.getElementById('owner-bookings-list');

    try {
      const bookings = await DB.getOwnerBookings(user.uid);
      if (bookings.length === 0) {
        container.innerHTML = `<div class="empty-state"><i class="fas fa-inbox empty-state-icon"></i><h3 class="empty-state-title">No Booking Requests</h3><p class="empty-state-text">You'll see booking requests from students here.</p></div>`;
        return;
      }

      // Sort: pending first
      bookings.sort((a, b) => (a.status === 'pending' ? -1 : 1) - (b.status === 'pending' ? -1 : 1));

      container.innerHTML = bookings.map(b => {
        const badgeClass = statusBadge(b.status);
        const isPending = b.status === 'pending';
        return `
          <div class="booking-card animate-fade-in">
            <div class="flex items-center gap-4">
              <div class="avatar">${(b.studentName || 'S')[0]}</div>
              <div>
                <div style="font-weight:var(--fw-semibold)">${b.studentName || 'Student'}</div>
                <div style="font-size:var(--fs-xs);color:var(--clr-text-muted)">for <strong>${b.pgName || 'PG'}</strong></div>
              </div>
            </div>
            <div class="flex items-center gap-3">
              ${isPending ? `
                <button class="btn btn-primary btn-sm accept-btn" data-id="${b.id}"><i class="fas fa-check"></i> Accept</button>
                <button class="btn btn-danger btn-sm reject-btn" data-id="${b.id}"><i class="fas fa-times"></i> Reject</button>
              ` : `<span class="badge ${badgeClass}">${b.status.charAt(0).toUpperCase() + b.status.slice(1)}</span>`}
            </div>
          </div>`;
      }).join('');

      // Accept/Reject handlers
      container.querySelectorAll('.accept-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          await DB.updateBookingStatus(btn.dataset.id, 'accepted');
          showToast('Booking accepted!', 'success');
          this.afterRender();
        });
      });
      container.querySelectorAll('.reject-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          await DB.updateBookingStatus(btn.dataset.id, 'rejected');
          showToast('Booking rejected', 'info');
          this.afterRender();
        });
      });
    } catch (e) {
      container.innerHTML = '<p style="color:var(--clr-text-muted)">Error loading bookings.</p>';
    }
  }
};

export default OwnerBookings;
