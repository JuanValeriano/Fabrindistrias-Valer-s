import { api } from '../api.js';
import { icon } from '../icons.js';

export async function renderEventos(container, showToast) {
    container.innerHTML = `
        <div class="spinner-container" id="eventos-init-spinner">
            <div class="spinner"></div>
            <span class="spinner-text">Cargando catálogos de base de datos...</span>
        </div>
        
        <div id="eventos-view-content" style="display: none;">
            <div>
                <h1>
                    ${icon('refresh', { size: 24, color: '#38bdf8' })}
                    <span>Registro de Eventos</span>
                </h1>
                <p class="subtitle">Registra el avance físico de los lotes y audita su trazabilidad histórica en tiempo real.</p>
            </div>
            
            <div class="split-layout">
                <!-- Columna Izquierda: Formulario de Registro -->
                <div class="split-form">
                    <div class="card">
                        <h3>
                            ${icon('activity', { size: 18, color: '#38bdf8' })}
                            <span>Registrar Evento Operativo</span>
                        </h3>
                        <form id="create-event-form" style="margin-top: 1.25rem;">
                            <div class="form-group">
                                <label for="event-lote">
                                    ${icon('package', { size: 14, color: '#94a3b8' })}
                                    <span>Lote a Registrar</span>
                                </label>
                                <select id="event-lote" required>
                                    <option value="">Selecciona un lote...</option>
                                </select>
                            </div>
                            
                            <div class="form-group">
                                <label for="event-actividad">
                                    ${icon('activity', { size: 14, color: '#94a3b8' })}
                                    <span>Actividad / Paso Operativo</span>
                                </label>
                                <select id="event-actividad" required>
                                    <option value="">Selecciona una actividad...</option>
                                </select>
                            </div>
                            
                            <div class="form-group">
                                <label for="event-empleado">
                                    ${icon('user', { size: 14, color: '#94a3b8' })}
                                    <span>Operario Responsable</span>
                                </label>
                                <select id="event-empleado" required>
                                    <option value="">Selecciona un operario...</option>
                                </select>
                            </div>
                            
                            <div class="form-group">
                                <label for="event-calidad">
                                    ${icon('shield-check', { size: 14, color: '#94a3b8' })}
                                    <span>Control de Calidad (QA Status)</span>
                                </label>
                                <select id="event-calidad" required>
                                    <option value="Pendiente">Pendiente (Por Defecto)</option>
                                    <option value="Aprobado">Aprobado</option>
                                    <option value="Rechazado">Rechazado</option>
                                </select>
                            </div>
                            
                            <div class="form-group">
                                <label for="event-ubicacion">
                                    ${icon('map-pin', { size: 14, color: '#94a3b8' })}
                                    <span>Ubicación Física Actual</span>
                                </label>
                                <select id="event-ubicacion" required>
                                    <option value="">Selecciona una ubicación...</option>
                                </select>
                            </div>
                            
                            <div class="form-group">
                                <label for="event-time">
                                    ${icon('clock', { size: 14, color: '#94a3b8' })}
                                    <span>Fecha y Hora de Registro</span>
                                </label>
                                <input type="datetime-local" id="event-time" required>
                            </div>
                            
                            <button type="submit" class="btn btn-primary btn-block" style="margin-top: 1.25rem;">
                                ${icon('save', { size: 16 })}
                                <span>Registrar Evento</span>
                            </button>
                        </form>
                    </div>
                </div>
                
                <!-- Columna Derecha: Trazabilidad y Línea de Tiempo -->
                <div class="split-view">
                    <div class="card" style="min-height: 500px;">
                        <h3>
                            ${icon('history', { size: 18, color: '#38bdf8' })}
                            <span>Línea de Tiempo del Lote (Trazabilidad)</span>
                        </h3>
                        <p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 1rem;" id="timeline-lote-desc">
                            Selecciona un lote para auditar el historial de movimientos.
                        </p>
                        
                        <div id="timeline-viewport" class="timeline-container">
                            <div style="text-align: center; color: var(--text-muted); padding: 4rem 1rem; display: flex; flex-direction: column; align-items: center; gap: 0.75rem;">
                                ${icon('calendar', { size: 32, color: '#475569' })}
                                <span>Selecciona un lote a la izquierda para cargar su línea de tiempo.</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    const initSpinner = document.getElementById('eventos-init-spinner');
    const viewContent = document.getElementById('eventos-view-content');

    const selectLote = document.getElementById('event-lote');
    const selectAct = document.getElementById('event-actividad');
    const selectEmp = document.getElementById('event-empleado');
    const selectLoc = document.getElementById('event-ubicacion');
    const selectCal = document.getElementById('event-calidad');

    const tzoffset = (new Date()).getTimezoneOffset() * 60000;
    const localISOTime = (new Date(Date.now() - tzoffset)).toISOString().slice(0, 16);
    document.getElementById('event-time').value = localISOTime;

    try {
        const catalogs = await (api.getCatalogs ? api.getCatalogs() : api.getCatalogos());

        catalogs.actividades.forEach(act => {
            const opt = document.createElement('option');
            opt.value = act.id;
            opt.innerText = act.nombre;
            selectAct.appendChild(opt);
        });

        catalogs.empleados.forEach(emp => {
            const opt = document.createElement('option');
            opt.value = emp.id;
            opt.innerText = `${emp.nombre} (${emp.rol} - ${emp.turno})`;
            selectEmp.appendChild(opt);
        });

        catalogs.ubicaciones.forEach(loc => {
            const opt = document.createElement('option');
            opt.value = loc.id;
            opt.innerText = loc.nombre;
            selectLoc.appendChild(opt);
        });

        await reloadLotesList();

        initSpinner.style.display = 'none';
        viewContent.style.display = 'block';

    } catch (error) {
        showToast('Error al cargar la pantalla de eventos: ' + error.message, 'error');
    }

    selectLote.addEventListener('change', () => {
        const idCaso = selectLote.value;
        loadTimeline(idCaso);
    });

    const form = document.getElementById('create-event-form');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const idCaso = selectLote.value;
        const payload = {
            id_caso: idCaso,
            id_actividad: parseInt(selectAct.value),
            timestamp: document.getElementById('event-time').value,
            id_empleado: parseInt(selectEmp.value),
            estado_calidad: selectCal.value,
            id_ubicacion: parseInt(selectLoc.value)
        };

        try {
            const res = await api.createEvento(payload);
            if (res.success) {
                showToast(res.message, 'success');
                selectAct.value = '';
                await loadTimeline(idCaso);
            }
        } catch (error) {
            showToast(error.message, 'error');
        }
    });

    async function reloadLotesList() {
        const selectedVal = selectLote.value;
        selectLote.innerHTML = '<option value="">Selecciona un lote...</option>';
        try {
            const lotes = await api.getLotes();
            lotes.forEach(l => {
                const opt = document.createElement('option');
                opt.value = l.id_caso;
                opt.innerText = `${l.id_caso} - ${l.sku_descripcion} (${l.proveedor})`;
                if (l.id_caso === selectedVal) opt.selected = true;
                selectLote.appendChild(opt);
            });
        } catch (err) {
            console.error('Error cargando lotes desplegables:', err);
        }
    }

    async function loadTimeline(idCaso) {
        const timelineViewport = document.getElementById('timeline-viewport');
        const descText = document.getElementById('timeline-lote-desc');

        if (!idCaso) {
            descText.innerText = 'Selecciona un lote para auditar el historial de movimientos.';
            timelineViewport.innerHTML = `
                <div style="text-align: center; color: var(--text-muted); padding: 4rem 1rem; display: flex; flex-direction: column; align-items: center; gap: 0.75rem;">
                    ${icon('calendar', { size: 32, color: '#475569' })}
                    <span>Selecciona un lote a la izquierda para cargar su línea de tiempo.</span>
                </div>
            `;
            return;
        }

        descText.innerText = `Mostrando auditoría del lote ${idCaso}.`;
        timelineViewport.innerHTML = `
            <div class="spinner-container" style="padding: 2rem 0;">
                <div class="spinner" style="width: 25px; height: 25px;"></div>
                <span class="spinner-text" style="font-size: 0.8rem;">Cargando trazabilidad...</span>
            </div>
        `;

        try {
            const events = await api.getTrazabilidad(idCaso);

            if (events.length === 0) {
                timelineViewport.innerHTML = `
                    <div style="text-align: center; color: var(--text-muted); padding: 4rem 1rem; display: flex; flex-direction: column; align-items: center; gap: 0.75rem;">
                        ${icon('info', { size: 28, color: '#f59e0b' })}
                        <span>Este lote no tiene eventos registrados. Registra el paso 'Recepción en Puerta' para comenzar.</span>
                    </div>
                `;
                return;
            }

            let timelineHtml = '<div class="timeline">';

            events.forEach(ev => {
                let badgeClass = 'badge-info';
                let itemClass = '';
                let statusIcon = icon('info', { size: 12 });

                if (ev.estado_calidad === 'Aprobado') {
                    badgeClass = 'badge-success';
                    itemClass = 'completed';
                    statusIcon = icon('check-circle', { size: 12 });
                } else if (ev.estado_calidad === 'Rechazado') {
                    badgeClass = 'badge-error';
                    itemClass = 'rejected';
                    statusIcon = icon('x-circle', { size: 12 });
                } else if (ev.estado_calidad === 'Pendiente') {
                    badgeClass = 'badge-warning';
                    statusIcon = icon('clock', { size: 12 });
                }

                timelineHtml += `
                    <div class="timeline-item ${itemClass}">
                        <div class="timeline-date">
                            ${icon('clock', { size: 12, color: '#64748b' })}
                            <span>${ev.timestamp}</span>
                        </div>
                        <div class="timeline-title">${ev.actividad}</div>
                        <div class="timeline-detail">
                            <span class="timeline-meta-badge">
                                ${icon('map-pin', { size: 12, color: '#94a3b8' })}
                                <span>${ev.ubicacion}</span>
                            </span>
                            <span class="timeline-meta-badge">
                                ${icon('user', { size: 12, color: '#94a3b8' })}
                                <span>${ev.empleado} (${ev.rol})</span>
                            </span>
                            <span class="badge ${badgeClass}">
                                ${statusIcon}
                                <span>${ev.estado_calidad}</span>
                            </span>
                        </div>
                    </div>
                `;
            });

            timelineHtml += '</div>';
            timelineViewport.innerHTML = timelineHtml;

        } catch (error) {
            timelineViewport.innerHTML = `
                <div style="text-align: center; color: var(--error); padding: 4rem 1rem; display: flex; flex-direction: column; align-items: center; gap: 0.5rem;">
                    ${icon('alert-triangle', { size: 24, color: 'var(--error)' })}
                    <span>Error al consultar trazabilidad: ${error.message}</span>
                </div>
            `;
        }
    }
}
