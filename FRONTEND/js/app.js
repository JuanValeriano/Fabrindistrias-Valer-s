import { api } from './api.js';
import { icon } from './icons.js';
import { renderLogin } from './components/login.js';
import { renderSidebar } from './components/sidebar.js';
import { renderProfile } from './components/profile.js';
import { renderAdminPanel } from './components/adminPanel.js';
import { renderDashboard } from './components/dashboard.js';
import { renderMonthlyComparison } from './components/monthlyComparison.js';

const state = {
    currentView: 'login',
    id_ejecucion: null,
    nombre_analisis: null,
    metadata: null,
    currentFilters: null,
    analysisData: null,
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

function normalizeView(view) {
    if (!view) return 'history';
    if (view.includes('Historial') || view === 'history') return 'history';
    if (view.includes('Comparativa') || view === 'monthly') return 'monthly';
    if (view.includes('Backup') || view.includes('backup') || view.includes('respaldo')) return 'backup';
    if (view.includes('Administrador') || view === 'admin') return 'admin';
    if (view.includes('Perfil') || view === 'profile') return 'profile';
    return view;
}

export async function navigateTo(viewName) {
    const appElement = document.getElementById('app');
    const isLoggedIn = sessionStorage.getItem('logeado') === 'true';
    const userRole = sessionStorage.getItem('rol');

    if (viewName !== 'login' && (!isLoggedIn || userRole !== 'admin')) {
        if (isLoggedIn && userRole !== 'admin') {
            sessionStorage.clear();
            showToast('Acceso no autorizado: Solo los administradores pueden ingresar a Minería de Procesos.', 'error');
        }
        state.currentView = 'login';
        renderLogin(appElement, navigateTo, showToast);
        return;
    }

    if (viewName === 'login' && isLoggedIn) {
        viewName = 'history';
    }

    const normalized = normalizeView(viewName);
    state.currentView = normalized;

    if (normalized === 'login') {
        renderLogin(appElement, navigateTo, showToast);
        return;
    }

    appElement.innerHTML = `
        <div class="main-layout">
            <aside class="sidebar" id="app-sidebar"></aside>
            <main class="main-content" id="app-main-view"></main>
        </div>
    `;

    const sidebarContainer = document.getElementById('app-sidebar');
    const mainViewContainer = document.getElementById('app-main-view');

    updateSidebar(sidebarContainer);

    if (normalized === 'history') {
        if (state.id_ejecucion && state.analysisData) {
            renderDashboard(mainViewContainer, state.analysisData, state.id_ejecucion, state.currentFilters, showToast);
        } else {
            mainViewContainer.innerHTML = `
                <div>
                    <h1>
                        ${icon('history', { size: 24, color: '#818cf8' })}
                        <span>Historial de Análisis</span>
                    </h1>
                    <p class="subtitle">Consulta modelos de procesos generados anteriormente.</p>
                </div>
                <div class="alert alert-info" style="margin-top: 1.5rem;">
                    <h4>
                        ${icon('info', { size: 16, color: '#38bdf8' })}
                        <span>Selecciona un análisis histórico</span>
                    </h4>
                    <p>Busca en el menú del panel lateral un análisis registrado en PostgreSQL y presiona "Cargar Análisis" para visualizar el mapa de variantes y métricas de desempeño.</p>
                </div>
            `;
        }
    } else if (normalized === 'monthly') {
        await renderMonthlyComparison(mainViewContainer, showToast);
    } else if (normalized === 'admin') {
        await renderAdminPanel(mainViewContainer, showToast, 'usuarios');
    } else if (normalized === 'profile') {
        renderProfile(mainViewContainer, showToast);
    }
}

function updateSidebar(container) {
    renderSidebar(
        container,
        state.currentView,
        navigateTo,
        onAnalysisLoadSuccess,
        onApplyFilters,
        state.currentFilters,
        state.metadata
    );
}

async function onAnalysisLoadSuccess(id_ejecucion) {
    const mainViewContainer = document.getElementById('app-main-view');
    mainViewContainer.innerHTML = `
        <div class="spinner-container">
            <div class="spinner"></div>
            <span class="spinner-text">Cargando registros e inyectando datos de PostgreSQL...</span>
        </div>
    `;

    try {
        const data = await api.queryAnalysis(id_ejecucion, {});

        state.id_ejecucion = id_ejecucion;
        state.metadata = data.metadata;
        state.analysisData = data;

        state.currentFilters = {
            f_inicio: data.metadata.fecha_min,
            f_fin: data.metadata.fecha_max,
            var_seleccionada: 'Todas',
            emps_seleccionados: data.metadata.empleados
        };

        showToast('Análisis cargado correctamente.', 'success');
        navigateTo('history');

    } catch (error) {
        showToast(`Error al consultar datos del análisis: ${error.message}`, 'error');
        navigateTo(state.currentView);
    }
}

async function onApplyFilters(newFilters) {
    const mainViewContainer = document.getElementById('app-main-view');
    mainViewContainer.innerHTML = `
        <div class="spinner-container">
            <div class="spinner"></div>
            <span class="spinner-text">Filtrando y recalculando indicadores operativos...</span>
        </div>
    `;

    try {
        const data = await api.queryAnalysis(state.id_ejecucion, newFilters);

        state.analysisData = data;
        state.currentFilters = newFilters;

        showToast('Filtros aplicados correctamente.', 'success');
        navigateTo('history');

    } catch (error) {
        showToast(`Error al aplicar filtros: ${error.message}`, 'error');
        navigateTo(state.currentView);
    }
}

window.addEventListener('DOMContentLoaded', () => {
    const isLoggedIn = sessionStorage.getItem('logeado') === 'true';
    if (isLoggedIn) {
        navigateTo('history');
    } else {
        navigateTo('login');
    }
});
