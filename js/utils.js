export const AREAS = [
    'Tambaram', 'Velachery', 'Chrompet', 'Adyar', 'T. Nagar', 'Anna Nagar',
    'Guindy', 'Porur', 'Sholinganallur', 'OMR', 'Thiruvanmiyur', 'Nungambakkam',
    'Egmore', 'Kodambakkam', 'Vadapalani', 'Ashok Nagar', 'Perungudi', 'Medavakkam',
    'Pallavaram', 'Thoraipakkam', 'Mylapore', 'Besant Nagar', 'Perambur', 'Ambattur'
];

export function showToast(message, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type} animate-slide-in`;
    toast.innerHTML = `
        <i class="fas ${icons[type] || icons.info} toast-icon"></i>
        <span class="toast-message">${message}</span>
        <button class="toast-close" onclick="this.parentElement.remove()"><i class="fas fa-times"></i></button>
    `;

    container.appendChild(toast);

    // Auto remove after 4 seconds
    setTimeout(() => {
        toast.classList.add('animate-fade-out');
        toast.addEventListener('animationend', () => toast.remove());
    }, 4000);
}

export function stars(rating) {
    let html = '';
    for (let i = 1; i <= 5; i++) {
        html += `<i class="fas fa-star" style="color:${i <= Math.round(rating) ? 'var(--clr-amber)' : 'var(--clr-text-muted)'}"></i>`;
    }
    return html;
}

export function floodBadge(zone) {
    return zone === 'safe' ? 'badge-success' : zone === 'moderate' ? 'badge-warning' : 'badge-danger';
}

export function statusBadge(status) {
    return status === 'accepted' ? 'badge-success' : status === 'rejected' ? 'badge-danger' : 'badge-warning';
}

export function featureTag(label, icon, isAvailable) {
    return `<span class="tag" style="background:${isAvailable ? 'var(--clr-success-bg)' : 'var(--clr-bg-tertiary)'};color:${isAvailable ? 'var(--clr-success)' : 'var(--clr-text-muted)'}"><i class="fas ${icon}"></i> ${label}</span>`;
}

export function formatCurrency(amount) {
    return '₹' + (amount || 0).toLocaleString();
}
