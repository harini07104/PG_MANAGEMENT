// ========================================
// SMART PG FINDER - Authentication (Node.js API)
// ========================================

const API_URL = 'http://localhost:3000/api/auth';

let currentUser = JSON.parse(localStorage.getItem('user')) || null;

const Auth = {
    getCurrentUser() { return currentUser; },
    isLoggedIn() { return currentUser !== null; },
    getRole() { return currentUser ? currentUser.role : null; },

    async register(email, password, name, role) {
        try {
            const res = await fetch(`${API_URL}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, name, role })
            });
            const data = await res.json();
            if (data.success) {
                currentUser = data.user;
                localStorage.setItem('user', JSON.stringify(currentUser));
                return { success: true, user: currentUser };
            }
            return { success: false, error: data.error };
        } catch (e) {
            return { success: false, error: 'Network error' };
        }
    },

    async login(email, password) {
        try {
            const res = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();
            if (data.success) {
                currentUser = data.user;
                localStorage.setItem('user', JSON.stringify(currentUser));
                return { success: true, user: currentUser };
            }
            return { success: false, error: data.error };
        } catch (e) {
            return { success: false, error: 'Network error' };
        }
    },

    async logout() {
        currentUser = null;
        localStorage.removeItem('user');
    },

    onAuthChange(cb) {
        // Simple callback execution since we don't have real streams
        cb(currentUser);
    },

    getDashboardRoute(role) {
        switch (role) {
            case 'owner': return '#/owner/dashboard';
            case 'admin': return '#/admin/dashboard';
            default: return '#/student/dashboard';
        }
    }
};

export default Auth;
