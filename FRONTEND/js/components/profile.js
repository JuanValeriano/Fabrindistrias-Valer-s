import { api } from '../api.js';
import { icon } from '../icons.js';

export function renderProfile(container, showToast) {
    const usuario = sessionStorage.getItem('usuario_actual') || 'Usuario';
    const rol = sessionStorage.getItem('rol') || 'usuario';
    
    container.innerHTML = `
        <div style="margin-bottom: 1.5rem;">
            <h1 style="display: flex; align-items: center; gap: 0.6rem;">
                ${icon('user', { size: 24, color: '#818cf8' })}
                <span>Mi Perfil de Usuario</span>
            </h1>
            <p class="subtitle" style="margin-bottom: 0;">Gestiona tus credenciales y visualiza tu información de acceso al sistema.</p>
        </div>
        
        <div class="card" style="margin-bottom: 1.5rem; max-width: 600px;">
            <h3 style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem;">
                ${icon('shield', { size: 18, color: '#818cf8' })}
                <span>Información de Cuenta</span>
            </h3>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                <div>
                    <span style="font-size: 0.8rem; color: var(--text-muted); display: block;">Usuario Activo</span>
                    <strong style="font-size: 1.05rem; color: var(--text-main);">${usuario}</strong>
                </div>
                <div>
                    <span style="font-size: 0.8rem; color: var(--text-muted); display: block;">Nivel de Autorización</span>
                    <span class="badge badge-primary" style="display: inline-block; margin-top: 0.2rem;">${rol.charAt(0).toUpperCase() + rol.slice(1)}</span>
                </div>
            </div>
        </div>
        
        <div class="card" style="max-width: 600px;">
            <h3 style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
                ${icon('key', { size: 18, color: '#818cf8' })}
                <span>Cambiar Contraseña</span>
            </h3>
            <p class="subtitle" style="margin-bottom: 1.25rem; font-size: 0.85rem;">Por motivos de seguridad corporativa, verifica tu contraseña actual antes de aplicar el cambio.</p>
            
            <form id="change-pass-form">
                <div class="form-group">
                    <label for="pass-actual">Contraseña Actual</label>
                    <input type="password" id="pass-actual" class="form-control" placeholder="Contraseña actual" required autocomplete="current-password">
                </div>
                
                <div class="form-group">
                    <label for="pass-nueva">Nueva Contraseña</label>
                    <input type="password" id="pass-nueva" class="form-control" placeholder="Nueva contraseña" required autocomplete="new-password">
                </div>
                
                <div class="form-group">
                    <label for="pass-confirmar">Confirmar Nueva Contraseña</label>
                    <input type="password" id="pass-confirmar" class="form-control" placeholder="Confirmar nueva contraseña" required autocomplete="new-password">
                </div>
                
                <button type="submit" class="btn btn-primary" style="margin-top: 0.5rem; display: inline-flex; align-items: center; gap: 0.4rem;">
                    ${icon('save', { size: 16 })}
                    <span>Actualizar Contraseña</span>
                </button>
            </form>
        </div>
    `;
    
    const form = document.getElementById('change-pass-form');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const passActual = document.getElementById('pass-actual').value;
        const passNueva = document.getElementById('pass-nueva').value;
        const passConfirmar = document.getElementById('pass-confirmar').value;
        
        if (passNueva !== passConfirmar) {
            showToast('Las contraseñas nuevas no coinciden.', 'error');
            return;
        }
        
        try {
            const res = await api.changePassword(usuario, passActual, passNueva);
            if (res.success) {
                showToast(res.message, 'success');
                form.reset();
            }
        } catch (error) {
            showToast(error.message || 'Error al cambiar contraseña.', 'error');
        }
    });
}
