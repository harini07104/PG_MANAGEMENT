// ========================================
// SMART PG FINDER - Main Entry Point
// ========================================

import Auth from './auth.js';
import Router from './router.js';
import DB from './db.js';
import Scoring from './scoring.js'; // Ensure Scoring is initialized if needed, though it's mostly static
import { showToast } from './utils.js';

// Import Pages
import HomePage from './pages/home.js';
import LoginPage from './pages/login.js';
import RegisterPage from './pages/register.js';
import SearchPage from './pages/search.js';
import ComparePage from './pages/compare.js';
import PGDetailPage from './pages/pg-detail.js';
import StudentDashboard from './pages/student-dashboard.js';
import BookingStatusPage from './pages/booking-status.js';
import OwnerDashboard from './pages/owner-dashboard.js';
import OwnerAddPG from './pages/owner-add-pg.js';
import OwnerBookings from './pages/owner-bookings.js';
import AdminDashboard from './pages/admin-dashboard.js';
import AdminVerify from './pages/admin-verify.js';
import AdminAlerts from './pages/admin-alerts.js';
import AdminFlood from './pages/admin-flood.js';
import ProfilePage from './pages/profile.js';

// ---------- App Initialization ----------

// Register Routes
function registerRoutes() {
    Router.register('/', HomePage);
    Router.register('/login', LoginPage);
    Router.register('/register', RegisterPage);
    Router.register('/search', SearchPage);
    Router.register('/compare', ComparePage);
    Router.register('/pg/:id', PGDetailPage);
    Router.register('/profile', ProfilePage, { requiresAuth: true });

    // Protected Routes
    Router.register('/student/dashboard', StudentDashboard, { requiresAuth: true, roles: ['student'] });
    Router.register('/student/bookings', BookingStatusPage, { requiresAuth: true, roles: ['student'] });

    Router.register('/owner/dashboard', OwnerDashboard, { requiresAuth: true, roles: ['owner'] });
    Router.register('/owner/add-pg', OwnerAddPG, { requiresAuth: true, roles: ['owner'] });
    Router.register('/owner/bookings', OwnerBookings, { requiresAuth: true, roles: ['owner'] });

    Router.register('/admin/dashboard', AdminDashboard, { requiresAuth: true, roles: ['admin'] });
    Router.register('/admin/verify', AdminVerify, { requiresAuth: true, roles: ['admin'] });
    Router.register('/admin/alerts', AdminAlerts, { requiresAuth: true, roles: ['admin'] });
    Router.register('/admin/flood', AdminFlood, { requiresAuth: true, roles: ['admin'] });
}

// Update Navbar based on Auth state
function updateNavbar() {
    const user = Auth.getCurrentUser();
    const authDiv = document.getElementById('nav-auth-links');
    if (!authDiv) return;

    if (user) {
        const dashRoute = Auth.getDashboardRoute(user.role);
        authDiv.innerHTML = `
            <a href="${dashRoute}" class="navbar-link"><i class="fas fa-tachometer-alt"></i> Dashboard</a>
            <a href="#/profile" class="navbar-link"><i class="fas fa-user-circle"></i> Profile</a>
            <div class="navbar-user" id="nav-logout-btn">
                <div class="avatar" style="width:32px;height:32px;font-size:var(--fs-xs)">${user.name[0]}</div>
                <div><div class="navbar-user-name">${user.name}</div><div class="navbar-user-role">${user.role}</div></div>
            </div>`;

        // Add logout handler
        document.getElementById('nav-logout-btn').addEventListener('click', async () => {
            await Auth.logout();
            window.location.hash = '#/';
            updateNavbar();
            showToast('Logged out successfully', 'info');
        });
    } else {
        authDiv.innerHTML = `
            <a href="#/login" class="navbar-link"><i class="fas fa-sign-in-alt"></i> Login</a>
            <a href="#/register" class="btn btn-primary btn-sm" style="margin-left:var(--sp-2)"><i class="fas fa-user-plus"></i> Sign Up</a>
        `;
    }
}

// Mobile Menu Setup
function setupMobileMenu() {
    const btn = document.getElementById('mobile-menu-btn');
    const menu = document.getElementById('navbar-menu');
    if (btn && menu) {
        btn.addEventListener('click', () => {
            menu.classList.toggle('active');
            const icon = btn.querySelector('i');
            if (menu.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });

        menu.addEventListener('click', (e) => {
            if (e.target.closest('[data-link]') || e.target.closest('.navbar-link') || e.target.closest('.btn')) {
                menu.classList.remove('active');
                const icon = btn.querySelector('i');
                icon.classList.add('fa-bars');
                icon.classList.remove('fa-times');
            }
        });
    }
}

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    // 1. Register Routes
    registerRoutes();

    // 2. Setup UI
    setupMobileMenu();

    // 3. Auth Listener
    Auth.onAuthChange((user) => {
        updateNavbar();
        // Router will handle navigation based on hash change or initial load
        // But we might want to re-render if on a protected route? 
        // Router.navigate matches hash, if hash didn't change it might not re-render.
        // However, Auth.onAuthChange is async and might happen after initial router load.
        // If user status changes, we should probably reload the current route if it depends on auth.
        // For now, updateNavbar is key.
    });

    // 4. Init Router (handles initial URL and hash changes)
    Router.init();

    // 5. Global Scroll Effect
    window.addEventListener('scroll', () => {
        const navbar = document.getElementById('navbar');
        if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 50);
    });
});
