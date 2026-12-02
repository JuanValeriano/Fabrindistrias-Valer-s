import { api } from '../api.js';
import { icon } from '../icons.js';

export async function renderAdminPanel(container, showToast, initialTab = 'usuarios') {
    container.innerHTML = `
        <div style="margin-bottom: 1.5rem;">
            <h1 style="display: flex; align-items: center; gap: 0.6rem;">
                ${icon('settings', { size: 24, color: '#818cf8' })}
                <span>Gestión del Sistema</span>
            </h1>
            <p class="subtitle" style="margin-bottom: 0;">Panel exclusivo para la administración de usuarios, accesos y metas SLA.</p>
        </div>
        
        <div class="tabs-navigation" style="margin-bottom: 1.5rem;">
            <button class="tab-btn active" id="btn-tab-usuarios" style="display: inline-flex; align-items: center; gap: 0.4rem;">
                ${icon('users', { size: 16 })}
                <span>Gestión de Usuarios</span>
            </button>
            <button class="tab-btn" id="btn-tab-sla" style="display: inline-flex; align-items: center; gap: 0.4rem;">
                ${icon('clock', { size: 16 })}
                <span>Configuración de Alertas (SLA)</span>
            </button>
            <button class="tab-btn" id="btn-tab-backup" style="display: inline-flex; align-items: center; gap: 0.4rem;">
                ${icon('database', { size: 16 })}
                <span>Copia de Seguridad</span>
            </button>
        </div>
        
        <div id="admin-tab-content-usuarios" class="admin-tab-content">
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(360px, 1fr)); gap: 1.5rem;">
                <div>
                    <div class="card">
                        <h3 style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1rem;">
                            ${icon('user-plus', { size: 18, color: '#818cf8' })}
                            <span>Crear Nuevo Usuario</span>
                        </h3>
                        <form id="create-user-form">
                            <div class="form-group">
                                <label for="new-username">Nombre de Usuario</label>
                                <input type="text" id="new-username" class="form-control" placeholder="Nombre de usuario" required autocomplete="username">
                            </div>
                            
                            <div class="form-group">
                                <label for="new-password">Contraseña Inicial</label>
                                <input type="password" id="new-password" class="form-control" placeholder="Contraseña de acceso" required autocomplete="new-password">
                            </div>
                            
                            <div class="form-group">
                                <label for="new-role">Rol de Autorización</label>
                                <select id="new-role" class="form-control">
                                    <option value="usuario">usuario</option>
                                    <option value="admin">admin</option>
                                </select>
                            </div>
                            
                            <button type="submit" class="btn btn-primary btn-block" style="margin-top: 1rem; display: flex; align-items: center; justify-content: center; gap: 0.4rem;">
                                ${icon('plus', { size: 16 })}
                                <span>Registrar Usuario y Configurar 2FA</span>
                            </button>
                        </form>
                    </div>
                </div>
                
                <div>
                    <div class="card" style="height: 100%; min-height: 380px;">
                        <h3 style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1rem;">
                            ${icon('users', { size: 18, color: '#818cf8' })}
                            <span>Usuarios Registrados</span>
                        </h3>
                        <div id="users-list-container" style="display: flex; flex-direction: column; gap: 0.5rem; max-height: 320px; overflow-y: auto;">
                            <div class="spinner-container">
                                <div class="spinner" style="width: 26px; height: 26px;"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        
        <div id="admin-tab-content-sla" class="admin-tab-content" style="display: none;">
            <div class="card" style="max-width: 600px;">
                <h3 style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
                    ${icon('target', { size: 18, color: '#818cf8' })}
                    <span>Meta Global de Operación</span>
                </h3>
                <p class="subtitle" style="margin-bottom: 1.5rem; font-size: 0.85rem;">Define el umbral máximo de tiempo (en horas) aceptable para el ciclo completo de cada lote.</p>
                
                <form id="sla-config-form">
                    <div class="form-group">
                        <label for="meta-tiempo">Meta Máxima de Ciclo (Horas):</label>
                        <input type="number" id="meta-tiempo" class="form-control" step="0.5" required>
                    </div>
                    
                    <button type="submit" class="btn btn-primary" style="margin-top: 0.5rem; display: inline-flex; align-items: center; gap: 0.4rem;">
                        ${icon('save', { size: 16 })}
                        <span>Guardar Configuración</span>
                    </button>
                </form>
            </div>
        </div>

        <div id="admin-tab-content-backup" class="admin-tab-content" style="display: none;">
            <div class="card" style="max-width: 650px;">
                <h3 style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
                    ${icon('database', { size: 18, color: '#818cf8' })}
                    <span>Copia de Seguridad</span>
                </h3>
                <p class="subtitle" style="margin-bottom: 1.25rem; font-size: 0.85rem;">
                    Descarga directamente un archivo SQL ejecutable a tu equipo local.
                </p>

                <div class="form-group" style="margin-bottom: 1.25rem;">
                    <label for="backup-scope-select" style="font-weight: 600; margin-bottom: 0.4rem; display: block;">Alcance del Respaldo:</label>
                    <select id="backup-scope-select" class="form-control">
                        <option value="completo">Respaldo Integral Completo (Catálogos Maestros + Lotes + Trazabilidad)</option>
                        <option value="transaccional">Solo Datos Transaccionales (Lotes de producción y Eventos)</option>
                        <option value="catalogos">Solo Catálogos Maestros (Proveedores, Insumos, Empleados, Usuarios)</option>
                    </select>
                </div>

                <div style="background: rgba(99, 102, 241, 0.08); border-left: 3px solid #818cf8; padding: 0.85rem 1rem; border-radius: 6px; margin-bottom: 1.25rem; font-size: 0.82rem; color: var(--text-muted); line-height: 1.45;">
                    El archivo .sql se guarda en la carpeta de descargas de este equipo
                </div>

                <button type="button" id="btn-download-backup" class="btn btn-primary" style="display: inline-flex; align-items: center; gap: 0.5rem; width: 100%; justify-content: center; padding: 0.75rem 1rem;">
                    ${icon('download', { size: 18 })}
                    <span>Generar y Descargar Backup Local (.sql)</span>
                </button>
            </div>
        </div>

        <!-- Modal Admin 2FA Viewer -->
        <div id="modal-admin-2fa" class="modal-overlay" style="display: none;">
            <div class="modal-content-card">
                <div class="modal-header">
                    <h3 id="modal-admin-2fa-title" style="display: flex; align-items: center; gap: 0.5rem; margin: 0;">
                        ${icon('shield-check', { size: 18, color: '#818cf8' })}
                        <span>Credencial Google Authenticator 2FA</span>
                    </h3>
                    <button type="button" id="btn-close-admin-2fa" class="modal-close-btn">&times;</button>
                </div>
                <div class="modal-body" style="text-align: center;">
                    <p id="modal-admin-2fa-user" style="font-weight: 600; margin-bottom: 0.5rem; color: #a5b4fc; font-size: 1.1rem;"></p>
                    <div class="qr-box">
                        <img id="modal-admin-qr-img" class="qr-image" src="" alt="QR Google Authenticator">
                        <div style="margin-top: 1rem; width: 100%;">
                            <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 0.35rem;">Clave Secreta Manual:</div>
                            <span id="modal-admin-secret" class="secret-key-display">--------</span>
                        </div>
                    </div>
                    <p style="font-size: 0.85rem; color: var(--text-muted); line-height: 1.4; margin-top: 1rem;">
                        El usuario debe escanear este código con la aplicación móvil <b>Google Authenticator</b> para autorizar sus accesos.
                    </p>
                </div>
                <div class="modal-footer">
                    <button type="button" id="btn-reset-admin-2fa" class="btn btn-secondary" style="margin-right: auto; display: inline-flex; align-items: center; gap: 0.4rem;">
                        ${icon('refresh', { size: 15 })}
                        <span>Regenerar Clave 2FA</span>
                    </button>
                    <button type="button" id="btn-close-admin-2fa-footer" class="btn btn-primary">Cerrar</button>
                </div>
            </div>
        </div>
    `;

    const btnUsuarios = document.getElementById('btn-tab-usuarios');
    const btnSLA = document.getElementById('btn-tab-sla');
    const btnBackup = document.getElementById('btn-tab-backup');
    const contentUsuarios = document.getElementById('admin-tab-content-usuarios');
    const contentSLA = document.getElementById('admin-tab-content-sla');
    const contentBackup = document.getElementById('admin-tab-content-backup');

    btnUsuarios.addEventListener('click', () => {
        btnUsuarios.classList.add('active');
        btnSLA.classList.remove('active');
        btnBackup.classList.remove('active');
        contentUsuarios.style.display = 'block';
        contentSLA.style.display = 'none';
        contentBackup.style.display = 'none';
    });

    btnSLA.addEventListener('click', async () => {
        btnSLA.classList.add('active');
        btnUsuarios.classList.remove('active');
        btnBackup.classList.remove('active');
        contentSLA.style.display = 'block';
        contentUsuarios.style.display = 'none';
        contentBackup.style.display = 'none';
        await loadSlaConfig();
    });

    btnBackup.addEventListener('click', () => {
        btnBackup.classList.add('active');
        btnUsuarios.classList.remove('active');
        btnSLA.classList.remove('active');
        contentBackup.style.display = 'block';
        contentUsuarios.style.display = 'none';
        contentSLA.style.display = 'none';
    });

    if (initialTab === 'backup') {
        btnBackup.classList.add('active');
        btnUsuarios.classList.remove('active');
        btnSLA.classList.remove('active');
        contentBackup.style.display = 'block';
        contentUsuarios.style.display = 'none';
        contentSLA.style.display = 'none';
    } else if (initialTab === 'sla') {
        btnSLA.classList.add('active');
        btnUsuarios.classList.remove('active');
        btnBackup.classList.remove('active');
        contentSLA.style.display = 'block';
        contentUsuarios.style.display = 'none';
        contentBackup.style.display = 'none';
    }

    const btnDownloadBackup = document.getElementById('btn-download-backup');
    const backupScopeSelect = document.getElementById('backup-scope-select');

    if (btnDownloadBackup) {
        btnDownloadBackup.addEventListener('click', async () => {
            const scope = backupScopeSelect.value;
            const originalText = btnDownloadBackup.innerHTML;
            btnDownloadBackup.disabled = true;
            btnDownloadBackup.innerHTML = `<span>Generando volcado SQL en memoria...</span>`;
            try {
                const filename = await api.downloadBackup(scope);
                showToast(`Copia de seguridad descargada exitosamente: ${filename}`, 'success');
            } catch (err) {
                console.error('Error al descargar backup:', err);
                showToast(err.message || 'Error al generar la copia de seguridad', 'error');
            } finally {
                btnDownloadBackup.disabled = false;
                btnDownloadBackup.innerHTML = originalText;
            }
        });
    }

    const usersContainer = document.getElementById('users-list-container');
    const currentUser = sessionStorage.getItem('usuario_actual');

    const modalAdmin2fa = document.getElementById('modal-admin-2fa');
    const modalAdminUser = document.getElementById('modal-admin-2fa-user');
    const modalAdminQrImg = document.getElementById('modal-admin-qr-img');
    const modalAdminSecret = document.getElementById('modal-admin-secret');
    const btnCloseAdmin2fa = document.getElementById('btn-close-admin-2fa');
    const btnCloseAdmin2faFooter = document.getElementById('btn-close-admin-2fa-footer');
    const btnResetAdmin2fa = document.getElementById('btn-reset-admin-2fa');

    let currentSelectedUser2fa = '';

    const closeAdminModal = () => {
        modalAdmin2fa.style.display = 'none';
    };

    btnCloseAdmin2fa.addEventListener('click', closeAdminModal);
    btnCloseAdmin2faFooter.addEventListener('click', closeAdminModal);

    async function showUser2faModal(username) {
        currentSelectedUser2fa = username;
        modalAdminUser.textContent = `Usuario: ${username}`;
        modalAdminSecret.textContent = 'Cargando...';
        modalAdminQrImg.src = '';
        modalAdmin2fa.style.display = 'flex';

        try {
            const data = await api.getUser2FA(username);
            if (data.success) {
                modalAdminQrImg.src = data.qr_code;
                modalAdminSecret.textContent = data.secret;
            }
        } catch (err) {
            showToast(err.message || 'Error al obtener 2FA del usuario', 'error');
            closeAdminModal();
        }
    }

    btnResetAdmin2fa.addEventListener('click', async () => {
        if (!currentSelectedUser2fa) return;
        if (confirm(`¿Regenerar la clave 2FA para el usuario '${currentSelectedUser2fa}'? El token anterior dejará de funcionar.`)) {
            try {
                const data = await api.resetUser2FA(currentSelectedUser2fa);
                if (data.success) {
                    modalAdminQrImg.src = data.qr_code;
                    modalAdminSecret.textContent = data.secret;
                    showToast('Clave 2FA regenerada con éxito', 'success');
                }
            } catch (err) {
                showToast(err.message || 'Error al regenerar 2FA', 'error');
            }
        }
    });

    async function loadUsers() {
        try {
            usersContainer.innerHTML = '';
            const users = await api.getUsers();

            if (users.length === 0) {
                usersContainer.innerHTML = '<p style="color: var(--text-muted);">No hay usuarios registrados.</p>';
                return;
            }

            users.forEach(user => {
                const isSelf = user.usuario === currentUser;
                const actionHtml = isSelf
                    ? `<span style="font-size: 0.85rem; color: var(--text-muted); display: inline-flex; align-items: center; gap: 0.3rem;">${icon('lock', { size: 13, color: '#94a3b8' })} Actual</span>`
                    : `<button class="btn btn-danger btn-delete-user" data-username="${user.usuario}" style="padding: 0.35rem 0.7rem; font-size: 0.8rem; display: inline-flex; align-items: center; gap: 0.3rem;">${icon('trash', { size: 13 })} <span>Eliminar</span></button>`;

                const item = document.createElement('div');
                item.className = 'user-list-item';
                item.style.display = 'flex';
                item.style.alignItems = 'center';
                item.style.justifyContent = 'space-between';
                item.style.padding = '0.75rem 1rem';
                item.style.background = 'rgba(15, 23, 42, 0.6)';
                item.style.border = '1px solid var(--border-color)';
                item.style.borderRadius = 'var(--border-radius)';

                item.innerHTML = `
                    <div class="user-info">
                        <span class="user-username" style="font-weight: 600; display: flex; align-items: center; gap: 0.4rem;">
                            ${icon('user', { size: 14, color: '#818cf8' })}
                            <span>${user.usuario}</span>
                        </span>
                        <span class="user-role" style="font-size: 0.8rem; color: var(--text-muted);">Rol: ${user.rol}</span>
                    </div>
                    <div style="display: flex; gap: 0.5rem; align-items: center;">
                        <button class="btn btn-secondary btn-view-2fa" data-username="${user.usuario}" style="padding: 0.35rem 0.7rem; font-size: 0.8rem; display: inline-flex; align-items: center; gap: 0.3rem;">
                            ${icon('qr-code', { size: 13 })}
                            <span>QR 2FA</span>
                        </button>
                        ${actionHtml}
                    </div>
                `;
                usersContainer.appendChild(item);
            });

            document.querySelectorAll('.btn-view-2fa').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const username = e.currentTarget.getAttribute('data-username');
                    showUser2faModal(username);
                });
            });

            document.querySelectorAll('.btn-delete-user').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    const username = e.currentTarget.getAttribute('data-username');
                    if (confirm(`¿Estás seguro de eliminar al usuario '${username}'?`)) {
                        try {
                            const res = await api.deleteUser(username);
                            if (res.success) {
                                showToast(res.message, 'success');
                                await loadUsers();
                            }
                        } catch (err) {
                            showToast(err.message || 'Error al eliminar usuario.', 'error');
                        }
                    }
                });
            });

        } catch (error) {
            usersContainer.innerHTML = `<p style="color: var(--error);">${icon('alert-triangle', { size: 14, color: 'var(--error)' })} Error al cargar la lista: ${error.message}</p>`;
        }
    }

    const createForm = document.getElementById('create-user-form');
    createForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('new-username').value.trim();
        const password = document.getElementById('new-password').value;
        const role = document.getElementById('new-role').value;

        try {
            const res = await api.createUser(username, password, role);
            if (res.success) {
                showToast(res.message, 'success');
                createForm.reset();
                await loadUsers();
                if (res.setup_2fa) {
                    showUser2faModal(username);
                }
            }
        } catch (error) {
            showToast(error.message || 'Error al crear usuario.', 'error');
        }
    });

    const slaInput = document.getElementById('meta-tiempo');
    const slaForm = document.getElementById('sla-config-form');

    async function loadSlaConfig() {
        try {
            const data = await api.getSlaMeta();
            slaInput.value = data.meta_horas;
        } catch (error) {
            showToast('Error al consultar configuración de SLA.', 'error');
        }
    }

    slaForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const metaVal = parseFloat(slaInput.value);
        try {
            const res = await api.updateSlaMeta(metaVal);
            if (res.success) {
                showToast(res.message, 'success');
            }
        } catch (error) {
            showToast(error.message || 'Error al actualizar SLA.', 'error');
        }
    });

    await loadUsers();
}
