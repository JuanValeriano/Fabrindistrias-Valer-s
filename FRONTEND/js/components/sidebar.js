import { api } from '../api.js';
import { icon } from '../icons.js';

export function renderSidebar(container, activeMenu, navigateTo, onUploadSuccess, onApplyFilters, currentFilters = null, metadata = null) {
    const usuario = sessionStorage.getItem('usuario_actual') || 'Usuario';
    const rol = sessionStorage.getItem('rol') || 'usuario';

    const normalizedActive = (activeMenu || '').toLowerCase().includes('historial') || activeMenu === 'history' ? 'history'
        : (activeMenu || '').toLowerCase().includes('comparativa') || activeMenu === 'monthly' ? 'monthly'
        : (activeMenu || '').toLowerCase().includes('administrador') || activeMenu === 'admin' ? 'admin'
        : (activeMenu || '').toLowerCase().includes('perfil') || activeMenu === 'profile' ? 'profile'
        : activeMenu;

    const menuItems = [
        { id: 'history', label: 'Historial de Análisis', iconName: 'history' },
        { id: 'monthly', label: 'Comparativa Mensual', iconName: 'trending-up' },
        ...(rol === 'admin' ? [{ id: 'admin', label: 'Panel de Administrador', iconName: 'settings' }] : []),
        { id: 'profile', label: 'Mi Perfil', iconName: 'user' }
    ];

    let sidebarHtml = `
        <div class="sidebar-header">
            <div class="brand-badge">
                <div class="brand-icon-box">
                    ${icon('compass', { size: 20 })}
                </div>
                <div>
                    <h2 class="sidebar-title">Valer's PM</h2>
                    <span class="brand-subtitle">Process Intelligence</span>
                </div>
            </div>
        </div>

        <div class="user-badge">
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                ${icon('user', { size: 14, color: '#818cf8' })}
                <span>Usuario: <strong>${usuario}</strong></span>
            </div>
            <div style="display: flex; align-items: center; gap: 0.5rem;">
                ${icon('shield', { size: 14, color: '#94a3b8' })}
                <span>Rol: <strong>${rol.charAt(0).toUpperCase() + rol.slice(1)}</strong></span>
            </div>
        </div>
        
        <nav class="sidebar-menu">
            ${menuItems.map(item => `
                <button class="menu-item ${normalizedActive === item.id ? 'active' : ''}" data-view="${item.id}">
                    <span class="menu-icon">${icon(item.iconName, { size: 18 })}</span>
                    <span>${item.label}</span>
                </button>
            `).join('')}
            <button class="menu-item menu-item-danger" id="btn-logout">
                <span class="menu-icon">${icon('log-out', { size: 18 })}</span>
                <span>Cerrar Sesión</span>
            </button>
        </nav>
    `;

    if (normalizedActive === 'history') {
        sidebarHtml += `
            <div class="filter-section">
                <div class="filter-group">
                    <label style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('upload', { size: 15, color: '#34d399' })}
                        <span>Importar Archivo (.xlsx / .csv)</span>
                    </label>
                    <input type="file" id="input-upload-file" accept=".csv,.xlsx,.xls" class="form-control" style="font-size: 0.82rem; padding: 0.4rem;">
                </div>
                <button class="btn btn-primary btn-block" id="btn-upload-file" disabled style="margin-bottom: 0.4rem;">
                    ${icon('upload', { size: 16 })}
                    <span>Subir y Analizar</span>
                </button>
                <div id="upload-status-msg" style="font-size: 0.78rem; margin-bottom: 0.85rem; display: none;"></div>

                <div class="filter-group">
                    <label style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('download', { size: 15, color: '#818cf8' })}
                        <span>Cargar Histórico</span>
                    </label>
                    <select id="select-history-analysis" class="form-control" style="font-size: 0.9rem;">
                        <option value="">Cargando historial...</option>
                    </select>
                </div>
                <button class="btn btn-secondary btn-block" id="btn-load-history" disabled>
                    ${icon('activity', { size: 16 })}
                    <span>Cargar Análisis</span>
                </button>
            </div>
        `;
    }

    const isAnalysisView = normalizedActive === 'history';
    if (isAnalysisView && metadata) {
        const fInicio = currentFilters?.f_inicio || metadata.fecha_min;
        const fFin = currentFilters?.f_fin || metadata.fecha_max;
        const selectedVar = currentFilters?.var_seleccionada || 'Todas';

        sidebarHtml += `
            <div class="filter-section" id="data-filters-section">
                <label style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.9rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.5rem;">
                    ${icon('filter', { size: 16, color: '#818cf8' })}
                    <span>Filtros de Búsqueda</span>
                </label>
                
                <div class="filter-group">
                    <label style="display: flex; align-items: center; gap: 0.35rem;">
                        ${icon('calendar', { size: 14, color: '#94a3b8' })}
                        <span>Rango de Fechas</span>
                    </label>
                    <div class="date-range-row">
                        <input type="date" id="filter-date-start" value="${fInicio}" min="${metadata.fecha_min}" max="${metadata.fecha_max}">
                        <span style="color: var(--text-muted); font-size: 0.85rem;">a</span>
                        <input type="date" id="filter-date-end" value="${fFin}" min="${metadata.fecha_min}" max="${metadata.fecha_max}">
                    </div>
                </div>
                
                <div class="filter-group">
                    <label style="display: flex; align-items: center; gap: 0.35rem;">
                        ${icon('git-branch', { size: 14, color: '#94a3b8' })}
                        <span>Variantes de Proceso</span>
                    </label>
                    <select id="filter-variant" class="form-control">
                        <option value="Todas" ${selectedVar === 'Todas' ? 'selected' : ''}>Todas las variantes</option>
                        ${metadata.variantes.map(v => `
                            <option value="${v.id}" ${selectedVar === v.id ? 'selected' : ''}>${v.id}</option>
                        `).join('')}
                    </select>
                </div>
                
                <div class="filter-group">
                    <label style="display: flex; align-items: center; gap: 0.35rem;">
                        ${icon('users', { size: 14, color: '#94a3b8' })}
                        <span>Filtrar por Empleado</span>
                    </label>
                    <input type="text" id="filter-employee-search" placeholder="Buscar por nombre..." style="margin-bottom: 0.5rem;">
                    <div class="checkbox-list-container" id="employee-checkboxes-list">
                        <!-- Checkboxes inyectados por JS -->
                    </div>
                </div>
                
                <button class="btn btn-primary btn-block" id="btn-apply-filters" style="margin-top: 0.5rem;">
                    ${icon('check', { size: 16 })}
                    <span>Aplicar Filtros</span>
                </button>
            </div>
        `;
    }

    container.innerHTML = sidebarHtml;

    container.querySelectorAll('.menu-item[data-view]').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetView = btn.getAttribute('data-view');
            navigateTo(targetView);
        });
    });

    const logoutBtn = document.getElementById('btn-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            sessionStorage.clear();
            navigateTo('login');
        });
    }

    if (normalizedActive === 'history') {
        const inputUpload = document.getElementById('input-upload-file');
        const btnUpload = document.getElementById('btn-upload-file');
        const uploadStatus = document.getElementById('upload-status-msg');

        if (inputUpload && btnUpload) {
            inputUpload.addEventListener('change', () => {
                btnUpload.disabled = !(inputUpload.files && inputUpload.files.length > 0);
                if (uploadStatus) uploadStatus.style.display = 'none';
            });

            btnUpload.addEventListener('click', async () => {
                const file = inputUpload.files && inputUpload.files[0];
                if (!file) return;
                const originalHtml = btnUpload.innerHTML;
                btnUpload.disabled = true;
                btnUpload.innerHTML = `<span>Subiendo...</span>`;
                if (uploadStatus) uploadStatus.style.display = 'none';

                try {
                    const res = await api.uploadFile(file);
                    if (res && res.id_ejecucion) {
                        if (uploadStatus) {
                            uploadStatus.style.display = 'block';
                            uploadStatus.style.color = '#34d399';
                            uploadStatus.textContent = 'Archivo procesado. Cargando análisis...';
                        }
                        onUploadSuccess(res.id_ejecucion);
                    }
                } catch (err) {
                    if (uploadStatus) {
                        uploadStatus.style.display = 'block';
                        uploadStatus.style.color = '#f87171';
                        uploadStatus.textContent = err.message || 'Error al subir archivo';
                    }
                } finally {
                    btnUpload.disabled = false;
                    btnUpload.innerHTML = originalHtml;
                }
            });
        }

        const selectHist = document.getElementById('select-history-analysis');
        const loadBtn = document.getElementById('btn-load-history');

        if (selectHist && loadBtn) {
            api.getHistory().then(history => {
                selectHist.innerHTML = '';
                if (!history || history.length === 0) {
                    selectHist.innerHTML = '<option value="">Sin análisis registrados</option>';
                    return;
                }
                selectHist.innerHTML = '<option value="">Selecciona un análisis...</option>';
                history.forEach(item => {
                    const opt = document.createElement('option');
                    opt.value = item.id_ejecucion;
                    opt.innerText = item.nombre_analisis;
                    selectHist.appendChild(opt);
                });
            }).catch(err => {
                selectHist.innerHTML = '<option value="">Error al cargar historial</option>';
            });

            selectHist.addEventListener('change', () => {
                loadBtn.disabled = !selectHist.value;
            });

            loadBtn.addEventListener('click', () => {
                const idVal = selectHist.value;
                if (idVal) {
                    onUploadSuccess(idVal);
                }
            });
        }
    }

    if (isAnalysisView && metadata) {
        const searchInput = document.getElementById('filter-employee-search');
        const checkboxContainer = document.getElementById('employee-checkboxes-list');
        const applyBtn = document.getElementById('btn-apply-filters');

        const empsVal = currentFilters?.emps_seleccionados || metadata.empleados;

        function populateEmployees(filterText = '') {
            if (!checkboxContainer) return;
            checkboxContainer.innerHTML = '';
            metadata.empleados.forEach(emp => {
                if (emp.toString().toLowerCase().includes(filterText.toLowerCase())) {
                    const isChecked = empsVal.includes(emp);
                    const label = document.createElement('label');
                    label.className = 'checkbox-item';
                    label.innerHTML = `
                        <input type="checkbox" class="emp-checkbox" value="${emp}" ${isChecked ? 'checked' : ''}>
                        <span>${emp}</span>
                    `;
                    checkboxContainer.appendChild(label);
                }
            });
        }

        if (searchInput) {
            searchInput.addEventListener('input', () => {
                populateEmployees(searchInput.value);
            });
        }

        populateEmployees();

        if (applyBtn) {
            applyBtn.addEventListener('click', () => {
                const startDate = document.getElementById('filter-date-start').value;
                const endDate = document.getElementById('filter-date-end').value;
                const variant = document.getElementById('filter-variant').value;

                const selectedEmps = [];
                checkboxContainer.querySelectorAll('.emp-checkbox:checked').forEach(chk => {
                    selectedEmps.push(chk.value);
                });

                const filters = {
                    f_inicio: startDate,
                    f_fin: endDate,
                    var_seleccionada: variant,
                    emps_seleccionados: selectedEmps
                };

                onApplyFilters(filters);
            });
        }
    }
}
