// ========================================
// SMART PG FINDER - Home Page
// ========================================

import DB from '../db.js';

const HomePage = {
    render() {
        return `
      <section class="hero">
        <div class="hero-content animate-fade-in-up">
          <div class="hero-badge">
            <i class="fas fa-map-marker-alt"></i> Chennai's #1 PG Discovery Platform
          </div>
          <h1 class="hero-title">
            Find Your Perfect <span class="gradient-text">PG Stay</span> in Chennai
          </h1>
          <p class="hero-subtitle">
            Smart recommendations based on safety scores, flood risk zones, transport access, and real student reviews.
          </p>
          <div class="hero-actions">
            <a href="#/search" class="btn btn-primary btn-lg">
              <i class="fas fa-search"></i> Explore PGs
            </a>
            <a href="#/register" class="btn btn-outline btn-lg">
              <i class="fas fa-user-plus"></i> Get Started
            </a>
          </div>
          <div class="hero-stats stagger-3 animate-fade-in">
            <div class="hero-stat">
              <div class="hero-stat-value">500+</div>
              <div class="hero-stat-label">PG Listings</div>
            </div>
            <div class="hero-stat">
              <div class="hero-stat-value">50+</div>
              <div class="hero-stat-label">Areas Covered</div>
            </div>
            <div class="hero-stat">
              <div class="hero-stat-value">10K+</div>
              <div class="hero-stat-label">Happy Students</div>
            </div>
          </div>
        </div>
      </section>

      <section class="section container">
        <div class="section-header animate-fade-in">
          <h2 class="section-title">Why Smart PG Finder?</h2>
          <p class="section-subtitle">Built for Chennai students who deserve safe, convenient, and affordable living.</p>
        </div>
        <div class="features-grid">
          <div class="feature-card animate-fade-in-up stagger-1">
            <div class="feature-icon feature-icon-1"><i class="fas fa-shield-alt"></i></div>
            <h4 class="feature-title">Safety Scores</h4>
            <p class="feature-desc">Every PG is rated on CCTV, security guards, power backup, and water reliability.</p>
          </div>
          <div class="feature-card animate-fade-in-up stagger-2">
            <div class="feature-icon feature-icon-3"><i class="fas fa-water"></i></div>
            <h4 class="feature-title">Flood Risk Alerts</h4>
            <p class="feature-desc">Know which areas are flood-prone before choosing. Real-time area alerts included.</p>
          </div>
          <div class="feature-card animate-fade-in-up stagger-3">
            <div class="feature-icon feature-icon-2"><i class="fas fa-brain"></i></div>
            <h4 class="feature-title">Smart Recommendations</h4>
            <p class="feature-desc">AI-powered scoring considers budget, safety, transport, and nearby services.</p>
          </div>
          <div class="feature-card animate-fade-in-up stagger-4">
            <div class="feature-icon feature-icon-4"><i class="fas fa-balance-scale"></i></div>
            <h4 class="feature-title">Compare PGs</h4>
            <p class="feature-desc">Side-by-side comparison of up to 3 PGs on rent, safety, and convenience.</p>
          </div>
          <div class="feature-card animate-fade-in-up stagger-5">
            <div class="feature-icon feature-icon-5"><i class="fas fa-star"></i></div>
            <h4 class="feature-title">Verified Reviews</h4>
            <p class="feature-desc">Read real ratings from students on safety, cleanliness, food, and location.</p>
          </div>
          <div class="feature-card animate-fade-in-up stagger-1">
            <div class="feature-icon feature-icon-6"><i class="fas fa-calendar-check"></i></div>
            <h4 class="feature-title">Easy Booking</h4>
            <p class="feature-desc">Request bookings directly. Track status in real-time from your dashboard.</p>
          </div>
        </div>
      </section>

      <section class="section container" id="home-alerts">
        <div class="section-header">
          <h2 class="section-title"><i class="fas fa-bell" style="color:var(--clr-warning)"></i> Area Alerts</h2>
          <p class="section-subtitle">Latest safety and weather alerts for Chennai areas.</p>
        </div>
        <div id="alerts-list" class="alerts-marquee">
          <div class="empty-state" style="width:100%">
            <p class="empty-state-text">No active alerts at the moment.</p>
          </div>
        </div>
      </section>

      <footer class="footer">
        <p class="footer-text">&copy; 2026 Smart PG Finder Chennai. Built for students, by students.</p>
      </footer>
    `;
    },

    async afterRender() {
        try {
            const alerts = await DB.getActiveAlerts();
            const container = document.getElementById('alerts-list');
            if (container && alerts.length > 0) {
                container.innerHTML = alerts.map(a => {
                    const typeClass = a.type === 'flood' ? 'alert-card-flood' :
                        a.type === 'water' ? 'alert-card-water' : 'alert-card-power';
                    const icon = a.type === 'flood' ? 'fa-water' :
                        a.type === 'water' ? 'fa-tint-slash' : 'fa-bolt';
                    return `
            <div class="alert-card ${typeClass}">
              <div class="flex items-center gap-2" style="margin-bottom:var(--sp-2)">
                <i class="fas ${icon}"></i>
                <strong>${a.area || 'Chennai'}</strong>
              </div>
              <p style="font-size:var(--fs-sm)">${a.message}</p>
            </div>`;
                }).join('');
            }
        } catch (e) {
            console.log('Could not load alerts:', e.message);
        }
    }
};

export default HomePage;
