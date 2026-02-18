// SMART PG FINDER - Profile Page
import Auth from '../auth.js';
import DB from '../db.js';
import { showToast } from '../utils.js';

const ProfilePage = {
    render() {
        return `<div class="page-container"><div class="empty-state"><div class="spinner"></div></div></div>`;
    },

    async afterRender() {
        const user = Auth.getCurrentUser();
        if (!user) { window.location.hash = '#/login'; return; }

        let bookings = [];
        try {
            if (user.role === 'student') bookings = await DB.getStudentBookings(user.uid);
            else if (user.role === 'owner') bookings = await DB.getOwnerBookings(user.uid);
        } catch (e) { console.error(e); }

        document.getElementById('app').innerHTML = `
        <div class="page-container animate-fade-in">
            <div class="page-header">
                <h1 class="page-title">My Profile</h1>
            </div>
            <div class="profile-layout" style="display:grid;gap:var(--sp-6);grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">
                
                <div class="card">
                    <div class="flex items-center gap-4" style="margin-bottom:var(--sp-6)">
                        <div class="avatar" style="width:80px;height:80px;font-size:var(--fs-2xl)">${user.name[0]}</div>
                        <div>
                            <h2 style="font-size:var(--fs-xl);margin-bottom:4px">${user.name}</h2>
                            <p style="color:var(--clr-text-muted)">${user.email}</p>
                            <span class="badge badge-info" style="margin-top:var(--sp-2)">${user.role.toUpperCase()}</span>
                        </div>
                    </div>
                    
                    <button class="btn btn-outline w-full" onclick="Auth.logout().then(()=>{window.location.hash='#/';location.reload();})">
                        <i class="fas fa-sign-out-alt"></i> Logout
                    </button>
                </div>

                <div class="card">
                    <h3 style="margin-bottom:var(--sp-4)">Account Stats</h3>
                    <div class="stats-grid" style="display:grid;gap:var(--sp-4);grid-template-columns:1fr 1fr">
                        <div class="stat-box" style="background:var(--clr-bg-tertiary);padding:var(--sp-4);border-radius:var(--radius-md);text-align:center">
                            <div style="font-size:var(--fs-2xl);font-weight:bold;color:var(--clr-accent)">${bookings.length}</div>
                            <div style="font-size:var(--fs-sm);color:var(--clr-text-muted)">${user.role === 'owner' ? 'Bookings Received' : 'Bookings Made'}</div>
                        </div>
                        <div class="stat-box" style="background:var(--clr-bg-tertiary);padding:var(--sp-4);border-radius:var(--radius-md);text-align:center">
                            <div style="font-size:var(--fs-2xl);font-weight:bold;color:var(--clr-success)">Active</div>
                            <div style="font-size:var(--fs-sm);color:var(--clr-text-muted)">Status</div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
        `;
    }
};

export default ProfilePage;
