import { icon } from './icons.js';
import { renderLogin } from './components/login.js';
import { renderLotes } from './components/lotes.js';
import { renderEventos } from './components/eventos.js';
import { renderProveedores } from './components/proveedores.js';

const state = {
    currentView: 'login',
};

export function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `alert-toast alert-toast-${type}`;
    
    const iconName = type === 'success' ? 'check-circle' : type === 'error' ? 'alert-triangle' : 'info';
    toast.innerHTML = `
        ${icon(iconName, { size: 18 })}
        <span>${message}</span>
        <button class="alert-toast-close" aria-label="Cerrar">&times;</button>
    `;

    container.appendChild(toast);

    const timer = setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 250);
    }, 4000);

    toast.querySelector('.alert-toast-close').addEventListener('click', () => {
        clearTimeout(timer);
        toast.remove();
    });
}

export async function navigateTo(viewName) {
    const appElement = document.getElementById('app');
    const isLoggedIn = sessionStorage.getItem('logeado_erp') === 'true';

    if (viewName !== 'login' && !isLoggedIn) {
        state.currentView = 'login';
        renderLogin(appElement, navigateTo, showToast);
        return;
    }

    if (viewName === 'login' && isLoggedIn) {
        viewName = 'lotes';
    }

    state.currentView = viewName;

    if (viewName === 'login') {
        renderLogin(appElement, navigateTo, showToast);
        return;
    }

    const usuario = sessionStorage.getItem('usuario_erp') || 'Usuario';
    const rol = sessionStorage.getItem('rol_erp') || 'usuario';

    appElement.innerHTML = `
        <header class="navbar">
            <div class="navbar-brand">
                <div class="navbar-logo">
                    <span class="brand-icon-box">
                        ${icon('package', { size: 18 })}
                    </span>
                    <span>Valer's ERP</span>
                </div>
                <span class="navbar-tag">Inventarios</span>
            </div>
            <div class="navbar-menu">
                <button class="nav-link ${viewName === 'lotes' ? 'active' : ''}" id="nav-lotes">
                    ${icon('package', { size: 16 })}
                    <span>Lotes</span>
                </button>
                <button class="nav-link ${viewName === 'proveedores' ? 'active' : ''}" id="nav-proveedores">
                    ${icon('factory', { size: 16 })}
                    <span>Proveedores</span>
                </button>
                <button class="nav-link ${viewName === 'eventos' ? 'active' : ''}" id="nav-eventos">
                    ${icon('refresh', { size: 16 })}
                    <span>Eventos</span>
                </button>
            </div>
            <div class="navbar-user">
                <div class="user-pill">
                    ${icon('user', { size: 14, color: '#94a3b8' })}
                    <span>${usuario}</span>
                    <span class="user-role-badge">${rol}</span>
                </div>
                <button class="btn btn-ghost-danger" id="nav-logout" title="Cerrar Sesión">
                    ${icon('log-out', { size: 14 })}
                    <span>Salir</span>
                </button>
            </div>
        </header>
        <div id="erp-content" class="container"></div>
    `;

    const erpContent = document.getElementById('erp-content');

    document.getElementById('nav-lotes').addEventListener('click', () => navigateTo('lotes'));
    document.getElementById('nav-proveedores').addEventListener('click', () => navigateTo('proveedores'));
    document.getElementById('nav-eventos').addEventListener('click', () => navigateTo('eventos'));
    document.getElementById('nav-logout').addEventListener('click', () => {
        sessionStorage.clear();
        navigateTo('login');
    });

    if (viewName === 'lotes') {
        await renderLotes(erpContent, showToast);
    } else if (viewName === 'proveedores') {
        await renderProveedores(erpContent, showToast);
    } else if (viewName === 'eventos') {
        await renderEventos(erpContent, showToast);
    }
}

window.addEventListener('DOMContentLoaded', () => {
    const isLoggedIn = sessionStorage.getItem('logeado_erp') === 'true';
    if (isLoggedIn) {
        navigateTo('lotes');
    } else {
        navigateTo('login');
    }
});
