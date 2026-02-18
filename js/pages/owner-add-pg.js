// SMART PG FINDER - Add/Edit PG Form
import Auth from '../auth.js';
import DB from '../db.js';
import { showToast, AREAS } from '../utils.js';

const OwnerAddPG = {
  editId: null,

  render() {
    return `
      <div class="app-layout">
        <aside class="sidebar">
          <div class="sidebar-section">
            <div class="sidebar-section-title">Owner Menu</div>
            <a href="#/owner/dashboard" class="sidebar-link"><i class="fas fa-home"></i> Dashboard</a>
            <a href="#/owner/add-pg" class="sidebar-link active"><i class="fas fa-plus-circle"></i> Add PG</a>
            <a href="#/owner/bookings" class="sidebar-link"><i class="fas fa-inbox"></i> Booking Requests</a>
          </div>
        </aside>
        <main class="main-content">
          <div class="page-container" style="max-width:800px">
            <div class="page-header animate-fade-in">
              <h1 class="page-title" id="form-title"><i class="fas fa-plus-circle" style="color:var(--clr-accent)"></i> Add New PG</h1>
              <p class="page-subtitle">Fill in your PG details to list it on Smart PG Finder.</p>
            </div>
            <form id="pg-form" class="card animate-fade-in-up">
              <h4 style="margin-bottom:var(--sp-5);color:var(--clr-accent)"><i class="fas fa-info-circle"></i> Basic Details</h4>
              <div class="form-row">
                <div class="form-group"><label class="form-label">PG Name *</label><input type="text" id="pg-name" class="form-input" required></div>
                <div class="form-group"><label class="form-label">Area *</label><select id="pg-area" class="form-select" required><option value="">Select Area</option>${AREAS.map(a => `<option value="${a}">${a}</option>`).join('')}</select></div>
              </div>
              <div class="form-group"><label class="form-label">Full Address</label><input type="text" id="pg-address" class="form-input" placeholder="Street, Landmark, Pincode"></div>
              <div class="form-row">
                <div class="form-group"><label class="form-label">Monthly Rent (₹) *</label><input type="number" id="pg-rent" class="form-input" min="1000" required></div>
                <div class="form-group"><label class="form-label">Gender Allowed *</label><select id="pg-gender" class="form-select" required><option value="unisex">Unisex</option><option value="male">Male Only</option><option value="female">Female Only</option></select></div>
              </div>

              <div class="divider"></div>
              <h4 style="margin-bottom:var(--sp-5);color:var(--clr-secondary)"><i class="fas fa-shield-alt"></i> Safety & Infrastructure</h4>
              <div class="form-row">
                <label class="form-check"><input type="checkbox" id="pg-cctv"> CCTV</label>
                <label class="form-check"><input type="checkbox" id="pg-guard"> Security Guard</label>
                <label class="form-check"><input type="checkbox" id="pg-power"> Power Backup</label>
                <label class="form-check"><input type="checkbox" id="pg-water"> Water Supply Reliable</label>
              </div>
              <div class="form-group" style="margin-top:var(--sp-4)">
                <label class="form-label">Flood Risk Zone *</label>
                <select id="pg-flood" class="form-select" required><option value="safe">Safe Zone</option><option value="moderate">Moderate Risk</option><option value="high">High Risk</option></select>
              </div>

              <div class="divider"></div>
              <h4 style="margin-bottom:var(--sp-5);color:var(--clr-amber)"><i class="fas fa-route"></i> Nearby Services (distance in km)</h4>
              <div class="form-row">
                <div class="form-group"><label class="form-label">Hospital</label><input type="number" id="dist-hospital" class="form-input" step="0.1" min="0" placeholder="e.g. 1.5"></div>
                <div class="form-group"><label class="form-label">Grocery Store</label><input type="number" id="dist-grocery" class="form-input" step="0.1" min="0" placeholder="e.g. 0.3"></div>
              </div>
              <div class="form-row">
                <div class="form-group"><label class="form-label">Bus Stop</label><input type="number" id="dist-bus" class="form-input" step="0.1" min="0" placeholder="e.g. 0.2"></div>
                <div class="form-group"><label class="form-label">Metro Station</label><input type="number" id="dist-metro" class="form-input" step="0.1" min="0" placeholder="e.g. 1.0"></div>
              </div>
              <div class="form-row">
                <div class="form-group"><label class="form-label">Police Station</label><input type="number" id="dist-police" class="form-input" step="0.1" min="0" placeholder="e.g. 2.0"></div>
                <div class="form-group"><label class="form-label">Petrol Bunk</label><input type="number" id="dist-petrol" class="form-input" step="0.1" min="0" placeholder="e.g. 0.8"></div>
              </div>

              <div class="divider"></div>
              <h4 style="margin-bottom:var(--sp-5);color:var(--clr-success)"><i class="fas fa-concierge-bell"></i> Facilities</h4>
              <div class="form-row">
                <label class="form-check"><input type="checkbox" id="pg-wifi"> WiFi</label>
                <label class="form-check"><input type="checkbox" id="pg-ac"> AC</label>
                <label class="form-check"><input type="checkbox" id="pg-food"> Food Available</label>
                <label class="form-check"><input type="checkbox" id="pg-laundry"> Laundry</label>
              </div>

              <div class="divider"></div>
              <div id="form-error" class="form-error hidden"></div>
              <div class="flex gap-3" style="margin-top:var(--sp-4)">
                <button type="submit" id="submit-btn" class="btn btn-primary btn-lg"><i class="fas fa-save"></i> Save PG Listing</button>
                <a href="#/owner/dashboard" class="btn btn-ghost btn-lg">Cancel</a>
              </div>
            </form>
          </div>
        </main>
      </div>`;
  },

  async afterRender() {
    // Check for edit mode
    const params = new URLSearchParams(window.location.hash.split('?')[1] || '');
    this.editId = params.get('id');
    if (this.editId) {
      document.getElementById('form-title').innerHTML = '<i class="fas fa-edit" style="color:var(--clr-accent)"></i> Edit PG';
      const pg = await DB.getPG(this.editId);
      if (pg) this._fillForm(pg);
    }

    document.getElementById('pg-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('submit-btn');
      btn.disabled = true;
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';

      const user = Auth.getCurrentUser();
      const data = {
        ownerId: user.uid,
        ownerName: user.name,
        name: document.getElementById('pg-name').value.trim(),
        area: document.getElementById('pg-area').value,
        address: document.getElementById('pg-address').value.trim(),
        rent: parseInt(document.getElementById('pg-rent').value),
        genderAllowed: document.getElementById('pg-gender').value,
        floodZone: document.getElementById('pg-flood').value,
        availability: true,
        facilities: {
          cctv: document.getElementById('pg-cctv').checked,
          securityGuard: document.getElementById('pg-guard').checked,
          powerBackup: document.getElementById('pg-power').checked,
          waterSupply: document.getElementById('pg-water').checked,
          wifi: document.getElementById('pg-wifi').checked,
          ac: document.getElementById('pg-ac').checked,
          food: document.getElementById('pg-food').checked,
          laundry: document.getElementById('pg-laundry').checked
        },
        distances: {
          hospital: parseFloat(document.getElementById('dist-hospital').value) || null,
          grocery: parseFloat(document.getElementById('dist-grocery').value) || null,
          busStop: parseFloat(document.getElementById('dist-bus').value) || null,
          metro: parseFloat(document.getElementById('dist-metro').value) || null,
          police: parseFloat(document.getElementById('dist-police').value) || null,
          petrol: parseFloat(document.getElementById('dist-petrol').value) || null
        }
      };

      try {
        if (this.editId) {
          await DB.updatePG(this.editId, data);
          showToast('PG updated successfully!', 'success');
        } else {
          await DB.addPG(data);
          showToast('PG listed successfully!', 'success');
        }
        window.location.hash = '#/owner/dashboard';
      } catch (e) {
        document.getElementById('form-error').textContent = 'Error: ' + e.message;
        document.getElementById('form-error').classList.remove('hidden');
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-save"></i> Save PG Listing';
      }
    });
  },

  _fillForm(pg) {
    document.getElementById('pg-name').value = pg.name || '';
    document.getElementById('pg-area').value = pg.area || '';
    document.getElementById('pg-address').value = pg.address || '';
    document.getElementById('pg-rent').value = pg.rent || '';
    document.getElementById('pg-gender').value = pg.genderAllowed || 'unisex';
    document.getElementById('pg-flood').value = pg.floodZone || 'safe';
    document.getElementById('pg-cctv').checked = pg.facilities?.cctv || false;
    document.getElementById('pg-guard').checked = pg.facilities?.securityGuard || false;
    document.getElementById('pg-power').checked = pg.facilities?.powerBackup || false;
    document.getElementById('pg-water').checked = pg.facilities?.waterSupply || false;
    document.getElementById('pg-wifi').checked = pg.facilities?.wifi || false;
    document.getElementById('pg-ac').checked = pg.facilities?.ac || false;
    document.getElementById('pg-food').checked = pg.facilities?.food || false;
    document.getElementById('pg-laundry').checked = pg.facilities?.laundry || false;
    if (pg.distances) {
      if (pg.distances.hospital) document.getElementById('dist-hospital').value = pg.distances.hospital;
      if (pg.distances.grocery) document.getElementById('dist-grocery').value = pg.distances.grocery;
      if (pg.distances.busStop) document.getElementById('dist-bus').value = pg.distances.busStop;
      if (pg.distances.metro) document.getElementById('dist-metro').value = pg.distances.metro;
      if (pg.distances.police) document.getElementById('dist-police').value = pg.distances.police;
      if (pg.distances.petrol) document.getElementById('dist-petrol').value = pg.distances.petrol;
    }
  }
};

export default OwnerAddPG;
