import { api } from '../api.js';
import { icon } from '../icons.js';

export function renderLogin(container, navigateTo, showToast) {
    container.innerHTML = `
        <div class="login-layout">
            <div class="card login-card">
                <div class="login-logo" style="text-align: center; margin-bottom: 2rem;">
                    <div style="display: inline-flex; align-items: center; justify-content: center; width: 56px; height: 56px; border-radius: 14px; background: rgba(14, 165, 233, 0.12); border: 1px solid rgba(56, 189, 248, 0.3); color: #38bdf8; margin-bottom: 1rem; box-shadow: 0 0 25px rgba(14, 165, 233, 0.2);">
                        ${icon('package', { size: 28 })}
                    </div>
                    <h2 style="font-size: 1.85rem; font-weight: 800; letter-spacing: -0.03em; color: var(--text-main);">
                        Valer's ERP
                    </h2>
                    <p style="color: var(--text-muted); font-size: 0.9rem; margin-top: 0.25rem;">
                        Registro y Control de Inventarios con 2FA
                    </p>
                </div>
                
                <form id="login-form">
                    <div class="form-group">
                        <label for="username">
                            ${icon('user', { size: 14, color: '#94a3b8' })}
                            <span>Usuario</span>
                        </label>
                        <input type="text" id="username" class="form-control" placeholder="Ingresa tu usuario (ej. admin)" required autocomplete="username">
                    </div>
                    
                    <div class="form-group">
                        <label for="password">
                            ${icon('lock', { size: 14, color: '#94a3b8' })}
                            <span>Contraseña</span>
                        </label>
                        <input type="password" id="password" class="form-control" placeholder="Ingresa tu contraseña" required autocomplete="current-password">
                    </div>

                    <div class="form-group">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem;">
                            <label for="token" style="margin: 0; display: flex; align-items: center; gap: 0.45rem;">
                                ${icon('shield-check', { size: 14, color: '#38bdf8' })}
                                <span>Token (Google Authenticator)</span>
                                <span class="badge badge-info" style="font-size: 0.68rem; padding: 1px 6px;">2FA</span>
                            </label>
                            <button type="button" id="btn-open-erp-2fa" style="background: none; border: none; color: #38bdf8; font-size: 0.78rem; cursor: pointer; text-decoration: underline; padding: 0; display: inline-flex; align-items: center; gap: 0.25rem;">
                                ${icon('qr-code', { size: 13 })}
                                <span>Configurar / Ver QR</span>
                            </button>
                        </div>
                        <input type="text" id="token" class="form-control" placeholder="000000" required maxlength="6" pattern="[0-9]{6}" autocomplete="one-time-code" style="letter-spacing: 0.3em; font-family: ui-monospace, monospace; font-size: 1.25rem; text-align: center; font-weight: 700;">
                        <small style="color: var(--text-muted); font-size: 0.78rem; margin-top: 0.35rem;">
                            Código dinámico de 6 dígitos generado en Google Authenticator.
                        </small>
                    </div>
                    
                    <button type="submit" class="btn btn-primary btn-block" style="margin-top: 1.5rem; padding: 0.8rem 1rem;">
                        ${icon('shield-check', { size: 16 })}
                        <span>Iniciar Sesión en ERP</span>
                    </button>
                </form>
            </div>
        </div>

        <!-- Modal para Configurar Google Authenticator 2FA en ERP -->
        <div id="modal-erp-2fa" class="modal-overlay" style="display: none;">
            <div class="modal-content-card">
                <div class="modal-header">
                    <h3>
                        ${icon('shield-check', { size: 18, color: '#38bdf8' })}
                        <span>Configurar Google Authenticator (ERP)</span>
                    </h3>
                    <button type="button" id="btn-close-erp-modal" style="background: none; border: none; color: var(--text-muted); font-size: 1.4rem; cursor: pointer; line-height: 1;">&times;</button>
                </div>
                <div class="modal-body">
                    <p style="color: var(--text-muted); font-size: 0.88rem; margin-bottom: 1rem;">
                        Genera el código QR para vincular tu cuenta con Google Authenticator:
                    </p>
                    
                    <div id="erp-setup-step" style="display: flex; gap: 0.5rem; flex-direction: column; margin-bottom: 1rem;">
                        <div class="form-group" style="margin-bottom: 0.5rem;">
                            <label style="font-size: 0.82rem;">Usuario a configurar</label>
                            <input type="text" id="erp-modal-user" class="form-control" placeholder="Usuario">
                        </div>
                        <div class="form-group" style="margin-bottom: 0.75rem;">
                            <label style="font-size: 0.82rem;">Contraseña de confirmación</label>
                            <input type="password" id="erp-modal-pass" class="form-control" placeholder="Contraseña">
                        </div>
                        <button type="button" id="btn-generate-erp-qr" class="btn btn-primary" style="align-self: flex-start;">
                            ${icon('qr-code', { size: 16 })}
                            <span>Obtener Código QR</span>
                        </button>
                    </div>

                    <div id="erp-qr-result" style="display: none;">
                        <div class="qr-box">
                            <img id="erp-qr-img" class="qr-image" alt="Código QR Google Authenticator" src="">
                            <div style="margin-top: 1rem; text-align: center; width: 100%;">
                                <div style="font-size: 0.78rem; color: var(--text-muted); margin-bottom: 0.35rem;">Clave secreta manual:</div>
                                <div style="display: flex; align-items: center; justify-content: center; gap: 0.5rem;">
                                    <span id="erp-secret-text" class="secret-key-display">--------</span>
                                    <button type="button" id="btn-copy-erp-secret" class="btn btn-secondary" style="padding: 0.35rem 0.65rem; font-size: 0.78rem;" title="Copiar clave">
                                        ${icon('save', { size: 13 })}
                                        <span>Copiar</span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div style="background: rgba(14, 165, 233, 0.08); border-left: 3px solid var(--primary); padding: 0.75rem 1rem; border-radius: 4px; font-size: 0.82rem; line-height: 1.5; margin-bottom: 1rem;">
                            <strong style="color: #38bdf8; display: flex; align-items: center; gap: 0.35rem;">
                                ${icon('info', { size: 14 })} Instrucciones de Enlace:
                            </strong>
                            <ol style="margin-left: 1.25rem; margin-top: 0.35rem; color: var(--text-muted);">
                                <li>Abre <b>Google Authenticator</b> en tu dispositivo móvil.</li>
                                <li>Presiona <b>+</b> y selecciona <b>Escanear código QR</b> (o ingresa la clave manual).</li>
                                <li>Prueba tu código de 6 dígitos aquí abajo para confirmar la vinculación.</li>
                            </ol>
                        </div>

                        <div style="border-top: 1px solid var(--border-color); padding-top: 1rem;">
                            <label style="font-size: 0.82rem; font-weight: 600;">Probar código generado:</label>
                            <div style="display: flex; gap: 0.5rem; margin-top: 0.4rem;">
                                <input type="text" id="erp-input-test-token" class="form-control" placeholder="000000" maxlength="6" style="letter-spacing: 0.2em; text-align: center; font-weight: 700; width: 140px; font-family: ui-monospace, monospace;">
                                <button type="button" id="btn-erp-test-token" class="btn btn-secondary">
                                    ${icon('check', { size: 15 })}
                                    <span>Validar Código</span>
                                </button>
                            </div>
                            <div id="erp-test-feedback" style="font-size: 0.82rem; margin-top: 0.5rem; font-weight: 500;"></div>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" id="btn-erp-use-token" class="btn btn-primary" style="display: none;">
                        ${icon('check-circle', { size: 16 })}
                        <span>Usar en Inicio de Sesión</span>
                    </button>
                    <button type="button" id="btn-close-erp-footer" class="btn btn-secondary">Cerrar</button>
                </div>
            </div>
        </div>
    `;
    
    const form = document.getElementById('login-form');
    const userInput = document.getElementById('username');
    const passInput = document.getElementById('password');
    const tokenInput = document.getElementById('token');

    // Modal elements
    const modal = document.getElementById('modal-erp-2fa');
    const btnOpenSetup = document.getElementById('btn-open-erp-2fa');
    const btnCloseModal = document.getElementById('btn-close-erp-modal');
    const btnCloseFooter = document.getElementById('btn-close-erp-footer');
    const modalUser = document.getElementById('erp-modal-user');
    const modalPass = document.getElementById('erp-modal-pass');
    const btnGenerateQr = document.getElementById('btn-generate-erp-qr');
    const qrResultDiv = document.getElementById('erp-qr-result');
    const qrImg = document.getElementById('erp-qr-img');
    const secretText = document.getElementById('erp-secret-text');
    const btnCopySecret = document.getElementById('btn-copy-erp-secret');
    const inputTestToken = document.getElementById('erp-input-test-token');
    const btnTestToken = document.getElementById('btn-erp-test-token');
    const testFeedback = document.getElementById('erp-test-feedback');
    const btnUseToken = document.getElementById('btn-erp-use-token');

    let currentSetupUser = '';

    btnOpenSetup.addEventListener('click', () => {
        modalUser.value = userInput.value.trim() || 'admin';
        modalPass.value = passInput.value || '';
        modal.style.display = 'flex';
        if (modalUser.value && modalPass.value) {
            btnGenerateQr.click();
        }
    });

    const closeModal = () => {
        modal.style.display = 'none';
    };

    btnCloseModal.addEventListener('click', closeModal);
    btnCloseFooter.addEventListener('click', closeModal);

    btnGenerateQr.addEventListener('click', async () => {
        const u = modalUser.value.trim();
        const p = modalPass.value;
        if (!u) {
            showToast('Ingresa un usuario', 'error');
            return;
        }

        try {
            btnGenerateQr.disabled = true;
            btnGenerateQr.innerHTML = '<span>Generando...</span>';
            const res = await api.setup2FA(u, p || null);
            if (res.success) {
                currentSetupUser = u;
                qrImg.src = res.qr_code;
                secretText.textContent = res.secret;
                qrResultDiv.style.display = 'block';
                testFeedback.textContent = '';
                showToast('Código QR generado con éxito', 'success');
            }
        } catch (err) {
            showToast(err.message || 'Error al obtener configuración 2FA', 'error');
        } finally {
            btnGenerateQr.disabled = false;
            btnGenerateQr.innerHTML = `${icon('qr-code', { size: 16 })} <span>Obtener Código QR</span>`;
        }
    });

    btnCopySecret.addEventListener('click', () => {
        const text = secretText.textContent;
        if (text && text !== '--------') {
            navigator.clipboard.writeText(text);
            showToast('Clave copiada al portapapeles', 'success');
        }
    });

    btnTestToken.addEventListener('click', async () => {
        const token = inputTestToken.value.trim();
        if (!token || token.length !== 6) {
            testFeedback.style.color = '#ef4444';
            testFeedback.innerHTML = `${icon('alert-triangle', { size: 14 })} Ingresa los 6 dígitos del token.`;
            return;
        }

        try {
            const res = await api.verify2FA(currentSetupUser, token);
            if (res.valid) {
                testFeedback.style.color = '#10b981';
                testFeedback.innerHTML = `${icon('check-circle', { size: 14 })} Código verificado con éxito.`;
                btnUseToken.style.display = 'inline-flex';
            } else {
                testFeedback.style.color = '#ef4444';
                testFeedback.innerHTML = `${icon('x-circle', { size: 14 })} Código incorrecto o expirado.`;
            }
        } catch (err) {
            testFeedback.style.color = '#ef4444';
            testFeedback.innerHTML = `${icon('alert-triangle', { size: 14 })} Error: ${err.message}`;
        }
    });

    btnUseToken.addEventListener('click', () => {
        userInput.value = currentSetupUser;
        tokenInput.value = inputTestToken.value.trim();
        closeModal();
        showToast('Token aplicado. Ahora ingresa tu contraseña.', 'info');
        passInput.focus();
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const u = userInput.value.trim();
        const p = passInput.value;
        const t = tokenInput.value.trim();
        
        if (!t) {
            showToast('Por favor ingresa el token de Google Authenticator.', 'error');
            tokenInput.focus();
            return;
        }

        try {
            const data = await api.login(u, p, t);
            if (data.success) {
                sessionStorage.setItem('logeado_erp', 'true');
                sessionStorage.setItem('usuario_erp', data.usuario);
                sessionStorage.setItem('rol_erp', data.rol);
                
                showToast(`Sesión iniciada como ${data.usuario}`, 'success');
                navigateTo('lotes');
            }
        } catch (error) {
            showToast(error.message || 'Error al iniciar sesión', 'error');
        }
    });
}
