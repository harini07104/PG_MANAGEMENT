// ========================================
// SMART PG FINDER - API Adapter for Node.js Backend
// ========================================

const API_URL = 'http://localhost:3000/api';

const DB = {
    // ---- Generic Methods ----
    async _fetch(endpoint, method = 'GET', body = null) {
        const options = { method, headers: { 'Content-Type': 'application/json' } };
        if (body) options.body = JSON.stringify(body);
        try {
            const res = await fetch(`${API_URL}${endpoint}`, options);
            if (!res.ok) throw new Error(`API Error: ${res.statusText}`);
            return await res.json();
        } catch (e) {
            console.error('Fetch error:', e);
            throw e;
        }
    },

    // ---- Users ----
    async getUser(uid) {
        // In our simple API, login returns user data. 
        // We might not need explicit get user unless refreshing.
        // For now, we assume local auth syncs this or implemented via specific route if needed.
        return null;
    },

    async createUser(uid, data) {
        // Handled by /auth/register
        return;
    },

    // ---- PGs ----
    async addPG(data) {
        const res = await this._fetch('/pgs', 'POST', data);
        return res.id;
    },

    async get(col, id) {
        if (col === 'pgs') return this._fetch(`/pgs/${id}`);
        return null;
    },

    async getAll(col, filters = []) {
        if (col === 'pgs') {
            // Note: Server-side filtering not fully implemented in this demo server.js
            // We fetch all and filter client side for now to match interface
            const all = await this._fetch('/pgs');
            let data = all;
            filters.forEach(([field, op, value]) => {
                data = data.filter(item => {
                    if (op === '==') return item[field] === value;
                    return true;
                });
            });
            return data;
        } else if (col === 'alerts') {
            return this._fetch('/alerts');
        }
        return [];
    },

    // Specific Domain Methods matching old interface
    async getOwnerPGs(ownerId) {
        // Client side filter again for simplicity
        const all = await this._fetch('/pgs');
        return all.filter(p => p.owner_id === ownerId || p.ownerId === ownerId);
    },

    async getVerifiedPGs() {
        const all = await this._fetch('/pgs');
        return all.filter(p => p.verified);
    },

    async getUnverifiedPGs() {
        const all = await this._fetch('/pgs');
        return all.filter(p => !p.verified);
    },

    async update(col, id, data) {
        if (col === 'pgs') return this._fetch(`/pgs/${id}`, 'PUT', data);
        if (col === 'bookings') return this._fetch(`/bookings/${id}`, 'PUT', data);
    },

    async delete(col, id) {
        if (col === 'pgs') return this._fetch(`/pgs/${id}`, 'DELETE');
        if (col === 'alerts') return this._fetch(`/alerts/${id}`, 'DELETE');
    },

    // ---- Bookings ----
    async createBooking(data) {
        return this._fetch('/bookings', 'POST', data);
    },

    async getStudentBookings(studentId) {
        return this._fetch(`/bookings/student/${studentId}`);
    },

    async getOwnerBookings(ownerId) {
        return this._fetch(`/bookings/owner/${ownerId}`);
    },

    // ---- Reviews ----
    async addReview(data) {
        return this._fetch('/reviews', 'POST', data);
    },

    async getPGReviews(pgId) {
        return this._fetch(`/reviews/${pgId}`);
    },

    // ---- Alerts ----
    async addAlert(data) {
        return this._fetch('/alerts', 'POST', data);
    },

    async getActiveAlerts() {
        return this._fetch('/alerts');
    }
};

export default DB;
