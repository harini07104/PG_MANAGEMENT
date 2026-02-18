// SMART PG FINDER - PG Detail Page
import DB from '../db.js';
import Auth from '../auth.js';
import Scoring from '../scoring.js';
import { showToast, stars, featureTag, floodBadge } from '../utils.js';

const PGDetailPage = {
  render() {
    return `<div class="page-container"><div class="empty-state"><div class="spinner"></div><p class="empty-state-text">Loading PG details...</p></div></div>`;
  },

  async afterRender(params) {
    const pgId = params.id;
    if (!pgId) { document.getElementById('app').innerHTML = '<div class="page-container"><p>PG not found.</p></div>'; return; }

    try {
      const pg = await DB.getPG(pgId);
      if (!pg) { document.getElementById('app').innerHTML = '<div class="page-container"><div class="empty-state"><h3>PG Not Found</h3><a href="#/search" class="btn btn-primary">Back to Search</a></div></div>'; return; }

      const reviews = await DB.getPGReviews(pgId);
      const score = Scoring.calculateScore(pg);
      const scoreClass = Scoring.getScoreClass(score.total);
      const floodClass = floodBadge(pg.floodZone);
      const user = Auth.getCurrentUser();

      document.getElementById('app').innerHTML = `
        <div class="page-container animate-fade-in">
          <a href="#/search" class="btn btn-ghost" style="margin-bottom:var(--sp-4)"><i class="fas fa-arrow-left"></i> Back to Search</a>
          <div class="detail-layout">
            <div class="detail-main">
              <div class="detail-hero"><i class="fas fa-building"></i></div>
              <div class="flex items-center justify-between flex-wrap gap-4" style="margin-bottom:var(--sp-6)">
                <div>
                  <h1 style="font-size:var(--fs-2xl);margin-bottom:var(--sp-1)">${pg.name}</h1>
                  <p style="color:var(--clr-text-muted)"><i class="fas fa-map-marker-alt"></i> ${pg.address || pg.area}</p>
                </div>
                <div class="flex items-center gap-4">
                  <div class="score-circle ${scoreClass}" style="width:56px;height:56px;font-size:var(--fs-lg)">${score.total}</div>
                  <div>
                    <div style="font-weight:var(--fw-bold);font-size:var(--fs-xl);color:var(--clr-accent)">₹${(pg.rent || 0).toLocaleString()}</div>
                    <div style="font-size:var(--fs-xs);color:var(--clr-text-muted)">per month</div>
                  </div>
                </div>
              </div>

              <div class="detail-info-grid">
                <div class="detail-info-item"><div class="detail-info-label">Gender</div><div class="detail-info-value">${pg.genderAllowed || 'Unisex'}</div></div>
                <div class="detail-info-item"><div class="detail-info-label">Flood Zone</div><div class="detail-info-value"><span class="badge ${floodClass}">${pg.floodZone || 'Unknown'}</span></div></div>
                <div class="detail-info-item"><div class="detail-info-label">Rating</div><div class="detail-info-value">${stars(pg.averageRating || 0)} (${pg.reviewCount || 0})</div></div>
                <div class="detail-info-item"><div class="detail-info-label">Availability</div><div class="detail-info-value"><span class="badge ${pg.availability ? 'badge-success' : 'badge-danger'}">${pg.availability ? 'Available' : 'Full'}</span></div></div>
              </div>

              <div class="card" style="margin-bottom:var(--sp-6)">
                <h4 style="margin-bottom:var(--sp-4)"><i class="fas fa-shield-alt" style="color:var(--clr-accent)"></i> Safety & Infrastructure</h4>
                <div class="flex flex-wrap gap-3">
                  ${featureTag('CCTV', 'fa-video', pg.facilities?.cctv)}
                  ${featureTag('Security Guard', 'fa-user-shield', pg.facilities?.securityGuard)}
                  ${featureTag('Power Backup', 'fa-bolt', pg.facilities?.powerBackup)}
                  ${featureTag('Water Supply', 'fa-tint', pg.facilities?.waterSupply)}
                  ${featureTag('WiFi', 'fa-wifi', pg.facilities?.wifi)}
                  ${featureTag('AC', 'fa-snowflake', pg.facilities?.ac)}
                  ${featureTag('Food', 'fa-utensils', pg.facilities?.food)}
                  ${featureTag('Laundry', 'fa-tshirt', pg.facilities?.laundry)}
                </div>
              </div>

              <div class="card" style="margin-bottom:var(--sp-6)">
                <h4 style="margin-bottom:var(--sp-4)"><i class="fas fa-route" style="color:var(--clr-secondary)"></i> Nearby Services</h4>
                <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:var(--sp-3)">
                  ${this._distItem('Hospital', 'fa-hospital', pg.distances?.hospital)}
                  ${this._distItem('Grocery', 'fa-shopping-basket', pg.distances?.grocery)}
                  ${this._distItem('Bus Stop', 'fa-bus', pg.distances?.busStop)}
                  ${this._distItem('Metro', 'fa-train', pg.distances?.metro)}
                  ${this._distItem('Police', 'fa-shield-alt', pg.distances?.police)}
                  ${this._distItem('Petrol Bunk', 'fa-gas-pump', pg.distances?.petrol)}
                </div>
              </div>

              <div class="card" style="margin-bottom:var(--sp-6)">
                <h4 style="margin-bottom:var(--sp-4)"><i class="fas fa-chart-bar" style="color:var(--clr-amber)"></i> Smart Score Breakdown</h4>
                ${this._scoreBar('Budget Fit', score.breakdown.budget)}
                ${this._scoreBar('Flood Safety', score.breakdown.floodSafety)}
                ${this._scoreBar('Safety Features', score.breakdown.safety)}
                ${this._scoreBar('Transport Access', score.breakdown.transport)}
                ${this._scoreBar('Nearby Services', score.breakdown.services)}
                ${this._scoreBar('Reviews', score.breakdown.reviews)}
              </div>

              <div class="card">
                <div class="flex items-center justify-between" style="margin-bottom:var(--sp-5)">
                  <h4><i class="fas fa-star" style="color:var(--clr-amber)"></i> Reviews (${reviews.length})</h4>
                </div>
                ${user && user.role === 'student' ? `
                  <div class="card-glass" style="margin-bottom:var(--sp-5);padding:var(--sp-4)">
                    <div class="form-group" style="margin-bottom:var(--sp-3)">
                      <label class="form-label">Your Rating</label>
                      <div class="rating-input" id="review-rating">${[1, 2, 3, 4, 5].map(i => `<i class="fas fa-star" data-val="${i}"></i>`).join('')}</div>
                    </div>
                    <div class="form-group" style="margin-bottom:var(--sp-3)">
                      <textarea id="review-text" class="form-textarea" placeholder="Share your experience..." rows="2"></textarea>
                    </div>
                    <button class="btn btn-primary btn-sm" id="submit-review"><i class="fas fa-paper-plane"></i> Submit Review</button>
                  </div>` : ''}
                <div id="reviews-list">
                  ${reviews.length === 0 ? '<p style="color:var(--clr-text-muted);font-size:var(--fs-sm)">No reviews yet.</p>' :
          reviews.map(r => `
                      <div class="review-card">
                        <div class="review-header">
                          <div class="avatar">${(r.userName || 'U')[0]}</div>
                          <div><div class="review-author">${r.userName || 'Anonymous'}</div><div class="review-date">${stars(r.rating || 0)}</div></div>
                        </div>
                        <p class="review-text">${r.comment || ''}</p>
                      </div>`).join('')}
                </div>
              </div>
            </div>

            <aside class="detail-sidebar">
              <div class="card-glass" style="padding:var(--sp-6)">
                <h4 style="margin-bottom:var(--sp-4)">Quick Actions</h4>
                ${user && user.role === 'student' ? `<button class="btn btn-primary w-full" id="book-btn" style="margin-bottom:var(--sp-3)" ${!pg.availability ? 'disabled' : ''}><i class="fas fa-calendar-plus"></i> Request Booking</button>` : ''}
                <button class="btn btn-outline w-full" id="add-compare-btn" style="margin-bottom:var(--sp-3)"><i class="fas fa-plus-circle"></i> Add to Compare</button>
                <a href="#/search" class="btn btn-ghost w-full"><i class="fas fa-arrow-left"></i> Back to Search</a>
              </div>
            </aside>
          </div>
        </div>`;

      // Event listeners
      this._setupEvents(pgId, pg);
    } catch (e) {
      console.error('PG detail error:', e);
      document.getElementById('app').innerHTML = '<div class="page-container"><div class="empty-state"><h3>Error loading PG</h3><p class="empty-state-text">' + e.message + '</p></div></div>';
    }
  },

  _setupEvents(pgId, pg) {
    // Booking
    const bookBtn = document.getElementById('book-btn');
    if (bookBtn) {
      bookBtn.addEventListener('click', async () => {
        const user = Auth.getCurrentUser();
        if (!user) { window.location.hash = '#/login'; return; }
        bookBtn.disabled = true;
        bookBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Requesting...';
        try {
          await DB.createBooking({ studentId: user.uid, studentName: user.name, pgId, pgName: pg.name, ownerId: pg.ownerId });
          showToast('Booking requested successfully!', 'success');
          bookBtn.innerHTML = '<i class="fas fa-check"></i> Requested';
        } catch (e) { showToast('Booking failed: ' + e.message, 'error'); bookBtn.disabled = false; bookBtn.innerHTML = '<i class="fas fa-calendar-plus"></i> Request Booking'; }
      });
    }

    // Compare
    const compareBtn = document.getElementById('add-compare-btn');
    if (compareBtn) {
      compareBtn.addEventListener('click', () => {
        let list = JSON.parse(localStorage.getItem('compareList') || '[]');
        if (list.includes(pgId)) { showToast('Already in compare list', 'info'); return; }
        if (list.length >= 3) { showToast('Max 3 PGs for comparison', 'warning'); return; }
        list.push(pgId);
        localStorage.setItem('compareList', JSON.stringify(list));
        showToast('Added to compare!', 'success');
        compareBtn.innerHTML = '<i class="fas fa-check-circle"></i> Added';
      });
    }

    // Reviews
    const ratingStars = document.querySelectorAll('#review-rating i');
    let selectedRating = 0;
    ratingStars.forEach(star => {
      star.addEventListener('click', () => {
        selectedRating = parseInt(star.dataset.val);
        ratingStars.forEach((s, i) => { s.classList.toggle('active', i < selectedRating); });
      });
    });
    const submitBtn = document.getElementById('submit-review');
    if (submitBtn) {
      submitBtn.addEventListener('click', async () => {
        const comment = document.getElementById('review-text').value.trim();
        if (selectedRating === 0) { showToast('Please select a rating', 'warning'); return; }
        const user = Auth.getCurrentUser();
        try {
          await DB.addReview({ pgId, userId: user.uid, userName: user.name, rating: selectedRating, comment });
          showToast('Review submitted!', 'success');
          window.location.hash = `#/pg/${pgId}`;
        } catch (e) { showToast('Failed to submit review', 'error'); }
      });
    }
  },


  _distItem(label, icon, dist) {
    const val = dist !== undefined ? `${dist} km` : 'N/A';
    return `<div class="detail-info-item"><div class="detail-info-label"><i class="fas ${icon}" style="margin-right:4px"></i>${label}</div><div class="detail-info-value">${val}</div></div>`;
  },
  _scoreBar(label, value) {
    return `<div style="margin-bottom:var(--sp-3)"><div class="flex justify-between" style="font-size:var(--fs-sm);margin-bottom:4px"><span>${label}</span><span style="color:var(--clr-accent)">${value}%</span></div><div class="progress-bar"><div class="progress-bar-fill" style="width:${value}%"></div></div></div>`;
  },

};

export default PGDetailPage;
