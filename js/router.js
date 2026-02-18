// ========================================
// SMART PG FINDER - SPA Router
// ========================================

import Auth from './auth.js';

const routes = {};
let currentPage = null;

const Router = {
    register(path, pageModule, options = {}) {
        routes[path] = { module: pageModule, ...options };
    },

    async navigate(path) {
        if (window.location.hash !== path) {
            window.location.hash = path;
            return;
        }
        await this._render(path);
    },

    async _render(hash) {
        const path = hash.replace('#', '') || '/';
        const [routePath, params] = this._matchRoute(path);
        const route = routes[routePath];

        if (!route) {
            this._renderNotFound();
            return;
        }

        // Role guard
        if (route.roles) {
            const role = Auth.getRole();
            if (!Auth.isLoggedIn()) {
                window.location.hash = '#/login';
                return;
            }
            if (!route.roles.includes(role)) {
                window.location.hash = Auth.getDashboardRoute(role);
                return;
            }
        }

        if (route.requiresAuth && !Auth.isLoggedIn()) {
            window.location.hash = '#/login';
            return;
        }

        const appEl = document.getElementById('app');
        if (!appEl) return;

        // Clean up previous page
        if (currentPage && currentPage.destroy) {
            currentPage.destroy();
        }

        try {
            const pageModule = route.module;
            currentPage = pageModule;

            // Render
            const html = pageModule.render(params);
            appEl.innerHTML = html;

            // Post-render init
            if (pageModule.afterRender) {
                await pageModule.afterRender(params);
            }

            // Update active nav links
            this._updateActiveLinks(hash);

            // Scroll to top
            window.scrollTo(0, 0);
        } catch (error) {
            console.error('Router render error:', error);
            appEl.innerHTML = `
        <div class="page-container">
          <div class="empty-state">
            <i class="fas fa-exclamation-triangle empty-state-icon"></i>
            <h3 class="empty-state-title">Something went wrong</h3>
            <p class="empty-state-text">${error.message}</p>
            <a href="#/" class="btn btn-primary">Go Home</a>
          </div>
        </div>`;
        }
    },

    _matchRoute(path) {
        // Direct match
        if (routes[path]) return [path, {}];

        // Parameterized match (e.g., /pg/:id)
        for (const routePath of Object.keys(routes)) {
            const routeParts = routePath.split('/');
            const pathParts = path.split('/');

            if (routeParts.length !== pathParts.length) continue;

            const params = {};
            let match = true;

            for (let i = 0; i < routeParts.length; i++) {
                if (routeParts[i].startsWith(':')) {
                    params[routeParts[i].slice(1)] = pathParts[i];
                } else if (routeParts[i] !== pathParts[i]) {
                    match = false;
                    break;
                }
            }

            if (match) return [routePath, params];
        }

        return [null, {}];
    },

    _renderNotFound() {
        const appEl = document.getElementById('app');
        if (appEl) {
            appEl.innerHTML = `
        <div class="page-container">
          <div class="empty-state">
            <i class="fas fa-compass empty-state-icon"></i>
            <h3 class="empty-state-title">Page Not Found</h3>
            <p class="empty-state-text">The page you're looking for doesn't exist.</p>
            <a href="#/" class="btn btn-primary">Go Home</a>
          </div>
        </div>`;
        }
    },

    _updateActiveLinks(hash) {
        document.querySelectorAll('.navbar-link, .sidebar-link').forEach(link => {
            const href = link.getAttribute('href') || link.getAttribute('data-href');
            if (href === hash) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    },

    init() {
        window.addEventListener('hashchange', () => {
            this._render(window.location.hash);
        });

        // Initial route
        if (!window.location.hash) {
            window.location.hash = '#/';
        } else {
            this._render(window.location.hash);
        }
    }
};

export default Router;
