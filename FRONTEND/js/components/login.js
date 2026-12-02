import { api } from '../api.js';
import { icon } from '../icons.js';

export function renderLogin(container, navigateTo, showToast) {
    container.innerHTML = `
        <div class="login-container">
            <div class="card login-card">
                <div class="login-logo">
                    <div class="brand-icon-box" style="margin: 0 auto 1rem auto; width: 56px; height: 56px;">
                        ${icon('lock', { size: 28, color: '#818cf8' })}
                    </div>
                    <h2>Acceso al Sistema Valer's</h2>
                    <p>Autenticación segura de dos factores (2FA) con Google Authenticator.</p>
                </div>
                
                <form id="login-form">
                    <div class="form-group">
                        <label for="username" style="display: flex; align-items: center; gap: 0.4rem;">
                            ${icon('user', { size: 14, color: '#94a3b8' })}
                            <span>Usuario</span>
                        </label>
                        <input type="text" id="username" class="form-control" placeholder="Ingresa tu usuario (ej. admin)" required autocomplete="username">
                    </div>
                    
                    <div class="form-group">
                        <label for="password" style="display: flex; align-items: center; gap: 0.4rem;">
                            ${icon('key', { size: 14, color: '#94a3b8' })}
                            <span>Contraseña</span>
                        </label>
                        <input type="password" id="password" class="form-control" placeholder="Ingresa tu contraseña" required autocomplete="current-password">
                    </div>

                    <div class="form-group">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem;">
                            <label for="token" style="margin: 0; display: flex; align-items: center; gap: 0.4rem;">
                                ${icon('shield-check', { size: 15, color: '#818cf8' })}
                                <span>Token (Google Authenticator)</span>
                                <span class="badge badge-primary" style="font-size: 0.7rem; padding: 2px 6px;">2FA</span>
                            </label>
                            <button type="button" id="btn-open-2fa-setup" style="background: none; border: none; color: #818cf8; font-size: 0.8rem; cursor: pointer; text-decoration: underline; padding: 0; display: flex; align-items: center; gap: 0.3rem;">
                                ${icon('qr-code', { size: 13, color: '#818cf8' })}
                                <span>Configurar / Ver QR</span>
                            </button>
                        </div>
                        <input type="text" id="token" class="form-control" placeholder="000000" required maxlength="6" pattern="[0-9]{6}" autocomplete="one-time-code" style="letter-spacing: 0.3em; font-family: monospace; font-size: 1.25rem; text-align: center; font-weight: bold;">
                        <small style="color: var(--text-muted); font-size: 0.8rem; margin-top: 0.25rem; display: block;">
                            Ingresa el código dinámico de 6 dígitos generado por Google Authenticator.
                        </small>
                    </div>
                    
                    <button type="submit" class="btn btn-primary btn-block" style="margin-top: 1.25rem; display: flex; align-items: center; justify-content: center; gap: 0.5rem;">
                        ${icon('shield-check', { size: 18 })}
                        <span>Iniciar Sesión con 2FA</span>
                    </button>
                </form>
            </div>
        </div>

        <!-- Modal para Configurar Google Authenticator 2FA -->
        <div id="modal-2fa" class="modal-overlay" style="display: none;">
            <div class="modal-content-card">
                <div class="modal-header">
                    <h3 style="display: flex; align-items: center; gap: 0.5rem; margin: 0;">
                        ${icon('shield', { size: 18, color: '#818cf8' })}
                        <span>Configurar Google Authenticator (2FA)</span>
                    </h3>
                    <button type="button" id="btn-close-2fa-modal" class="modal-close-btn">&times;</button>
                </div>
                <div class="modal-body">
                    <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 1rem;">
                        Para vincular tu cuenta con Google Authenticator, confirma tus credenciales para generar tu código QR:
                    </p>
                    
                    <div id="setup-auth-step" style="display: flex; gap: 0.5rem; flex-direction: column; margin-bottom: 1rem;">
                        <div class="form-group" style="margin-bottom: 0.5rem;">
                            <label style="font-size: 0.85rem;">Usuario a configurar</label>
                            <input type="text" id="modal-setup-user" class="form-control" placeholder="Usuario">
                        </div>
                        <div class="form-group" style="margin-bottom: 0.75rem;">
                            <label style="font-size: 0.85rem;">Contraseña de confirmación</label>
                            <input type="password" id="modal-setup-pass" class="form-control" placeholder="Contraseña">
                        </div>
                        <button type="button" id="btn-generate-qr" class="btn btn-primary" style="align-self: flex-start; display: flex; align-items: center; gap: 0.4rem;">
                            ${icon('qr-code', { size: 16 })}
                            <span>Obtener Código QR</span>
                        </button>
                    </div>

                    <div id="setup-qr-result" style="display: none;">
                        <div class="qr-box">
                            <img id="qr-code-img" class="qr-image" alt="Código QR Google Authenticator" src="">
                            <div style="margin-top: 1rem; text-align: center; width: 100%;">
                                <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 0.35rem;">Clave secreta manual:</div>
                                <div style="display: flex; align-items: center; justify-content: center; gap: 0.5rem;">
                                    <span id="secret-key-text" class="secret-key-display">--------</span>
                                    <button type="button" id="btn-copy-secret" class="btn btn-secondary" style="padding: 0.4rem 0.6rem; font-size: 0.8rem; display: inline-flex; align-items: center; gap: 0.3rem;" title="Copiar clave">
                                        ${icon('file-text', { size: 14 })}
                                        <span>Copiar</span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div style="background: rgba(99, 102, 241, 0.08); border-left: 3px solid var(--primary); padding: 0.75rem; border-radius: 4px; font-size: 0.85rem; line-height: 1.4; margin-bottom: 1rem;">
                            <strong>Instrucciones:</strong>
                            <ol style="margin-left: 1.2rem; margin-top: 0.35rem; color: var(--text-muted);">
                                <li>Abre <b>Google Authenticator</b> en tu teléfono móvil.</li>
                                <li>Presiona el botón <b>+</b> y selecciona <b>Escanear código QR</b> (o ingresa la clave manual).</li>
                                <li>Ingresa el código temporal de 6 dígitos abajo para verificarlo.</li>
                            </ol>
                        </div>

                        <div style="border-top: 1px solid var(--border-color); padding-top: 1rem;">
                            <label style="font-size: 0.85rem; font-weight: 600;">Probar código generado:</label>
                            <div style="display: flex; gap: 0.5rem; margin-top: 0.4rem;">
                                <input type="text" id="input-test-token" class="form-control" placeholder="000000" maxlength="6" style="letter-spacing: 0.2em; text-align: center; font-weight: bold; width: 140px;">
                                <button type="button" id="btn-test-token" class="btn btn-secondary" style="display: inline-flex; align-items: center; gap: 0.4rem;">
                                    ${icon('check-circle', { size: 16 })}
                                    <span>Validar Código</span>
                                </button>
                            </div>
                            <div id="test-token-feedback" style="font-size: 0.85rem; margin-top: 0.5rem; font-weight: 500;"></div>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" id="btn-use-token-login" class="btn btn-primary" style="display: none; align-items: center; gap: 0.4rem;">
                        ${icon('check', { size: 16 })}
                        <span>Usar en Inicio de Sesión</span>
                    </button>
                    <button type="button" id="btn-close-2fa-footer" class="btn btn-secondary">Cerrar</button>
                </div>
            </div>
        </div>
    `;

    const form = document.getElementById('login-form');
    const userInput = document.getElementById('username');
    const passInput = document.getElementById('password');
    const tokenInput = document.getElementById('token');

    const modal2fa = document.getElementById('modal-2fa');
    const btnOpenSetup = document.getElementById('btn-open-2fa-setup');
    const btnCloseModal = document.getElementById('btn-close-2fa-modal');
    const btnCloseFooter = document.getElementById('btn-close-2fa-footer');
    const modalUser = document.getElementById('modal-setup-user');
    const modalPass = document.getElementById('modal-setup-pass');
    const btnGenerateQr = document.getElementById('btn-generate-qr');
    const qrResultDiv = document.getElementById('setup-qr-result');
    const qrCodeImg = document.getElementById('qr-code-img');
    const secretKeyText = document.getElementById('secret-key-text');
    const btnCopySecret = document.getElementById('btn-copy-secret');
    const inputTestToken = document.getElementById('input-test-token');
    const btnTestToken = document.getElementById('btn-test-token');
    const testFeedback = document.getElementById('test-token-feedback');
    const btnUseToken = document.getElementById('btn-use-token-login');

    let currentSetupUser = '';

    btnOpenSetup.addEventListener('click', () => {
        modalUser.value = userInput.value.trim() || 'admin';
        modalPass.value = passInput.value || '';
        modal2fa.style.display = 'flex';
        if (modalUser.value && modalPass.value) {
            btnGenerateQr.click();
        }
    });

    const closeModal = () => {
        modal2fa.style.display = 'none';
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
            btnGenerateQr.innerHTML = `${icon('refresh', { size: 15, class: 'spin' })} Generando...`;
            const res = await api.setup2FA(u, p || null);
            if (res.success) {
                currentSetupUser = u;
                qrCodeImg.src = res.qr_code;
                secretKeyText.textContent = res.secret;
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
        const text = secretKeyText.textContent;
        if (text && text !== '--------') {
            navigator.clipboard.writeText(text);
            showToast('Clave secreta copiada al portapapeles', 'success');
        }
    });

    btnTestToken.addEventListener('click', async () => {
        const token = inputTestToken.value.trim();
        if (!token || token.length !== 6) {
            testFeedback.style.color = 'var(--error)';
            testFeedback.innerHTML = `${icon('alert-circle', { size: 14, color: 'var(--error)' })} Ingresa los 6 dígitos del token.`;
            return;
        }

        try {
            const res = await api.verify2FA(currentSetupUser, token);
            if (res.valid) {
                testFeedback.style.color = 'var(--success)';
                testFeedback.innerHTML = `${icon('check-circle', { size: 14, color: 'var(--success)' })} Código verificado correctamente. Puedes usarlo para iniciar sesión.`;
                btnUseToken.style.display = 'inline-flex';
            } else {
                testFeedback.style.color = 'var(--error)';
                testFeedback.innerHTML = `${icon('alert-circle', { size: 14, color: 'var(--error)' })} Código incorrecto o expirado. Asegúrate de tener la sincronización horaria automática activada en el móvil.`;
            }
        } catch (err) {
            testFeedback.style.color = 'var(--error)';
            testFeedback.innerHTML = `${icon('alert-circle', { size: 14, color: 'var(--error)' })} Error: ${err.message}`;
        }
    });

    btnUseToken.addEventListener('click', () => {
        userInput.value = currentSetupUser;
        tokenInput.value = inputTestToken.value.trim();
        closeModal();
        showToast('Token aplicado. Ahora presiona Iniciar Sesión.', 'info');
        passInput.focus();
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const usuario = userInput.value.trim();
        const password = passInput.value;
        const token = tokenInput.value.trim();

        if (!token) {
            showToast('Por favor introduce el código de Google Authenticator.', 'error');
            tokenInput.focus();
            return;
        }

        try {
            const data = await api.login(usuario, password, token);
            if (data.success) {
                if (data.rol !== 'admin') {
                    showToast('Acceso denegado: Minería de Procesos es exclusivo para administradores. Tu usuario solo tiene acceso al ERP.', 'error');
                    return;
                }
                sessionStorage.setItem('logeado', 'true');
                sessionStorage.setItem('usuario_actual', data.usuario);
                sessionStorage.setItem('rol', data.rol);

                showToast(`Bienvenido, ${data.usuario}`, 'success');
                navigateTo('history');
            }
        } catch (error) {
            showToast(error.message || 'Error al iniciar sesión', 'error');
        }
    });
}
