// ========================================
// SMART PG FINDER - Search & Filter Page
// ========================================

import DB from '../db.js';
import Scoring from '../scoring.js';

import { showToast, AREAS, floodBadge } from '../utils.js';

const SearchPage = {
  allPGs: [],
  filteredPGs: [],
  compareList: JSON.parse(localStorage.getItem('compareList') || '[]'),

  render() {
    return `
      <div class="page-container">
        <div class="page-header animate-fade-in">
          <h1 class="page-title"><i class="fas fa-search" style="color:var(--clr-accent)"></i> Find Your PG</h1>
          <p class="page-subtitle">Use smart filters to discover the perfect PG in Chennai.</p>
        </div>
        <div class="search-layout">
          <aside class="filter-sidebar card animate-slide-left">
            <h4 style="margin-bottom:var(--sp-5)"><i class="fas fa-sliders-h" style="color:var(--clr-accent)"></i> Filters</h4>

            <div class="filter-section">
              <div class="filter-section-title"><i class="fas fa-rupee-sign"></i> Budget Range</div>
              <input type="range" id="filter-budget" class="range-slider" min="3000" max="25000" step="500" value="15000">
              <div class="range-values"><span>₹3,000</span><span id="budget-value">₹15,000</span><span>₹25,000</span></div>
            </div>

            <div class="filter-section">
              <div class="filter-section-title"><i class="fas fa-map"></i> Area</div>
              <select id="filter-area" class="form-select">
                <option value="">All Areas</option>
                ${AREAS.map(a => `<option value="${a}">${a}</option>`).join('')}
              </select>
            </div>

            <div class="filter-section">
              <div class="filter-section-title"><i class="fas fa-venus-mars"></i> Gender</div>
              <select id="filter-gender" class="form-select">
                <option value="">Any</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="unisex">Unisex</option>
              </select>
            </div>

            <div class="divider"></div>
            <div class="filter-section">
              <div class="filter-section-title"><i class="fas fa-shield-alt"></i> Safety Filters</div>
              <label class="form-check"><input type="checkbox" id="filter-flood-safe"> Flood-safe areas only</label>
              <label class="form-check"><input type="checkbox" id="filter-cctv"> CCTV available</label>
              <label class="form-check"><input type="checkbox" id="filter-guard"> Security guard</label>
              <label class="form-check"><input type="checkbox" id="filter-police"> Police station nearby</label>
            </div>

            <div class="divider"></div>
            <div class="filter-section">
              <div class="filter-section-title"><i class="fas fa-concierge-bell"></i> Convenience</div>
              <label class="form-check"><input type="checkbox" id="filter-wifi"> WiFi</label>
              <label class="form-check"><input type="checkbox" id="filter-ac"> AC</label>
              <label class="form-check"><input type="checkbox" id="filter-food"> Food included</label>
              <label class="form-check"><input type="checkbox" id="filter-power"> Power backup</label>
              <label class="form-check"><input type="checkbox" id="filter-water"> Reliable water</label>
            </div>

            <button id="apply-filters" class="btn btn-primary w-full" style="margin-top:var(--sp-4)">
              <i class="fas fa-filter"></i> Apply Filters
            </button>
            <button id="clear-filters" class="btn btn-ghost w-full" style="margin-top:var(--sp-2)">
              Clear All
            </button>
          </aside>

          <div class="search-results">
            <div class="results-header">
              <span class="results-count" id="results-count">Loading...</span>
              <div class="flex gap-3 items-center">
                <select id="sort-by" class="form-select" style="width:auto">
                  <option value="score">Sort by Score</option>
                  <option value="rent-low">Rent: Low to High</option>
                  <option value="rent-high">Rent: High to Low</option>
                  <option value="rating">Rating</option>
                </select>
                <a href="#/compare" class="btn btn-outline btn-sm" id="compare-btn">
                  <i class="fas fa-balance-scale"></i> Compare (<span id="compare-count">${this.compareList.length}</span>)
                </a>
              </div>
            </div>
            <div id="pg-results" class="results-grid">
              <div class="empty-state"><div class="spinner"></div></div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  async afterRender() {
    // Load PGs
    try {
      this.allPGs = await DB.getVerifiedPGs();
    } catch (e) {
      this.allPGs = [];
    }
    this._applyFilters();

    // Budget slider
    document.getElementById('filter-budget').addEventListener('input', (e) => {
      document.getElementById('budget-value').textContent = '₹' + parseInt(e.target.value).toLocaleString();
    });

    // Apply filters
    document.getElementById('apply-filters').addEventListener('click', () => this._applyFilters());

    // Clear filters
    document.getElementById('clear-filters').addEventListener('click', () => {
      document.getElementById('filter-budget').value = 15000;
      document.getElementById('budget-value').textContent = '₹15,000';
      document.getElementById('filter-area').value = '';
      document.getElementById('filter-gender').value = '';
      document.querySelectorAll('.filter-sidebar input[type="checkbox"]').forEach(cb => cb.checked = false);
      this._applyFilters();
    });

    // Sort
    document.getElementById('sort-by').addEventListener('change', () => this._renderResults());
  },

  _applyFilters() {
    const maxBudget = parseInt(document.getElementById('filter-budget').value);
    const area = document.getElementById('filter-area').value;
    const gender = document.getElementById('filter-gender').value;
    const floodSafe = document.getElementById('filter-flood-safe').checked;
    const cctv = document.getElementById('filter-cctv').checked;
    const guard = document.getElementById('filter-guard').checked;
    const police = document.getElementById('filter-police').checked;
    const wifi = document.getElementById('filter-wifi').checked;
    const ac = document.getElementById('filter-ac').checked;
    const food = document.getElementById('filter-food').checked;
    const power = document.getElementById('filter-power').checked;
    const water = document.getElementById('filter-water').checked;

    this.filteredPGs = this.allPGs.filter(pg => {
      if (pg.rent > maxBudget) return false;
      if (area && pg.area !== area) return false;
      if (gender && pg.genderAllowed !== gender) return false;
      if (floodSafe && pg.floodZone !== 'safe') return false;
      if (cctv && !pg.facilities?.cctv) return false;
      if (guard && !pg.facilities?.securityGuard) return false;
      if (police && (!pg.distances?.police || pg.distances.police > 2)) return false;
      if (wifi && !pg.facilities?.wifi) return false;
      if (ac && !pg.facilities?.ac) return false;
      if (food && !pg.facilities?.food) return false;
      if (power && !pg.facilities?.powerBackup) return false;
      if (water && !pg.facilities?.waterSupply) return false;
      return true;
    });

    // Score all
    this.filteredPGs = Scoring.rankPGs(this.filteredPGs, { maxBudget });
    this._renderResults();
  },

  _renderResults() {
    const sortBy = document.getElementById('sort-by').value;
    let sorted = [...this.filteredPGs];
    if (sortBy === 'rent-low') sorted.sort((a, b) => a.rent - b.rent);
    else if (sortBy === 'rent-high') sorted.sort((a, b) => b.rent - a.rent);
    else if (sortBy === 'rating') sorted.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));

    document.getElementById('results-count').textContent = `${sorted.length} PGs found`;

    const container = document.getElementById('pg-results');
    if (sorted.length === 0) {
      container.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><i class="fas fa-search empty-state-icon"></i><h3 class="empty-state-title">No PGs Found</h3><p class="empty-state-text">Try adjusting your filters.</p></div>`;
      return;
    }

    container.innerHTML = sorted.map(pg => this._pgCard(pg)).join('');

    // Compare click handlers
    container.querySelectorAll('.compare-toggle').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this._toggleCompare(btn.dataset.id);
      });
    });
  },

  _pgCard(pg) {
    const scoreClass = Scoring.getScoreClass(pg.score.total);
    const floodClass = floodBadge(pg.floodZone);
    const inCompare = this.compareList.includes(pg.id);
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
          </div>
          <div class="pg-card-price">₹${(pg.rent || 0).toLocaleString()}<span>/month</span></div>
        </div>
        <div class="pg-card-footer">
          <div class="pg-card-score"><div class="score-circle ${scoreClass}">${pg.score.total}</div><span>${Scoring.getScoreLabel(pg.score.total)}</span></div>
          <button class="btn btn-ghost btn-sm compare-toggle" data-id="${pg.id}" onclick="event.stopPropagation()">
            <i class="fas fa-${inCompare ? 'check-circle' : 'plus-circle'}"></i> ${inCompare ? 'Added' : 'Compare'}
          </button>
        </div>
      </div>`;
  },

  _toggleCompare(pgId) {
    const idx = this.compareList.indexOf(pgId);
    if (idx > -1) {
      this.compareList.splice(idx, 1);
    } else {
      if (this.compareList.length >= 3) {
        showToast('You can compare up to 3 PGs only.', 'warning');
        return;
      }
      this.compareList.push(pgId);
    }
    localStorage.setItem('compareList', JSON.stringify(this.compareList));
    document.getElementById('compare-count').textContent = this.compareList.length;
    this._renderResults();
  }
};

export default SearchPage;
