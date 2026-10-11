import { api } from '../api.js';
import { icon } from '../icons.js';

export async function renderLotes(container, showToast) {
    container.innerHTML = `
        <div class="spinner-container" id="lotes-init-spinner">
            <div class="spinner"></div>
            <span class="spinner-text">Cargando catálogos de base de datos...</span>
        </div>
        
        <div id="lotes-view-content" style="display: none;">
            <div>
                <h1>
                    ${icon('package', { size: 24, color: '#38bdf8' })}
                    <span>Lotes de Inventario</span>
                </h1>
                <p class="subtitle">Registra nuevos lotes y visualiza el catálogo de órdenes en vivo con vinculación de proveedores.</p>
            </div>
            
            <div class="split-layout">
                <!-- Columna Izquierda: Formulario de Registro -->
                <div class="split-form">
                    <div class="card">
                        <h3>
                            ${icon('plus', { size: 18, color: '#38bdf8' })}
                            <span>Registrar Nuevo Lote</span>
                        </h3>
                        <form id="create-lote-form" style="margin-top: 1.25rem;">
                            <div class="form-group">
                                <label for="lote-id">
                                    ${icon('tag', { size: 14, color: '#94a3b8' })}
                                    <span>Código de Lote (ID Caso)</span>
                                </label>
                                <input type="text" id="lote-id" placeholder="ej. ENT-26-9001" required pattern="^[A-Za-z0-9-]+$" title="Solo letras, números y guiones">
                            </div>
                            
                            <div class="form-group">
                                <label for="lote-material">
                                    ${icon('layers', { size: 14, color: '#94a3b8' })}
                                    <span>Material (SKU)</span>
                                </label>
                                <select id="lote-material" required>
                                    <option value="">Selecciona un material...</option>
                                </select>
                            </div>

                            <!-- Panel Interactivo de Proveedores Asociados al Material -->
                            <div id="material-provider-preview" style="display: none; background: rgba(14, 165, 233, 0.08); border: 1px solid rgba(14, 165, 233, 0.25); border-radius: 8px; padding: 0.85rem; margin-bottom: 1.25rem;">
                                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem;">
                                    <span style="font-size: 0.75rem; font-weight: 700; color: #38bdf8; text-transform: uppercase; display: flex; align-items: center; gap: 0.35rem;">
                                        ${icon('factory', { size: 14 })}
                                        <span>Detalle del Material & Proveedores</span>
                                    </span>
                                    <span id="preview-mat-cat" style="font-size: 0.72rem; background: rgba(14, 165, 233, 0.2); color: #7dd3fc; padding: 1px 6px; border-radius: 4px;"></span>
                                </div>
                                <div style="font-size: 0.78rem; color: var(--text-muted); margin-bottom: 0.5rem;">
                                    Proveedores que suministran este material (haz clic para seleccionar):
                                </div>
                                <div id="preview-mat-provs-list" style="display: flex; flex-direction: column; gap: 0.35rem;">
                                    <!-- Chips de proveedores inyectados por JS -->
                                </div>
                            </div>
                            
                            <div class="form-group">
                                <label for="lote-proveedor">
                                    ${icon('factory', { size: 14, color: '#94a3b8' })}
                                    <span>Proveedor de Insumos</span>
                                </label>
                                <select id="lote-proveedor" required>
                                    <option value="">Selecciona un proveedor...</option>
                                </select>
                            </div>

                            <!-- Ficha rápida del proveedor seleccionado -->
                            <div id="selected-prov-badge" style="display: none; background: rgba(255, 255, 255, 0.03); border: 1px solid var(--border-color); border-radius: 6px; padding: 0.6rem 0.8rem; margin-bottom: 1.25rem; font-size: 0.8rem; display: flex; justify-content: space-between; align-items: center;">
                                <div>
                                    <span style="color: var(--text-muted);">Proveedor activo: </span>
                                    <strong id="selected-prov-name" style="color: #38bdf8;"></strong>
                                </div>
                                <button type="button" id="btn-quick-view-prov" style="background: none; border: none; color: #38bdf8; font-size: 0.75rem; cursor: pointer; text-decoration: underline; padding: 0; display: inline-flex; align-items: center; gap: 0.25rem;">
                                    ${icon('eye', { size: 13 })}
                                    <span>Ver Ficha</span>
                                </button>
                            </div>
                            
                            <div class="form-group">
                                <label for="lote-cantidad">
                                    ${icon('bar-chart', { size: 14, color: '#94a3b8' })}
                                    <span>Cantidad</span>
                                </label>
                                <input type="number" id="lote-cantidad" min="1" placeholder="ej. 500" required>
                            </div>
                            
                            <div class="form-group">
                                <label for="lote-costo">
                                    ${icon('dollar', { size: 14, color: '#94a3b8' })}
                                    <span>Costo del Lote (S/.)</span>
                                </label>
                                <input type="number" id="lote-costo" min="0" step="0.01" placeholder="ej. 1250.50" required>
                            </div>
                            
                            <div class="form-group">
                                <label for="lote-prioridad">
                                    ${icon('target', { size: 14, color: '#94a3b8' })}
                                    <span>Prioridad de Producción</span>
                                </label>
                                <select id="lote-prioridad" required>
                                    <option value="Normal">Normal</option>
                                    <option value="Alta">Alta</option>
                                    <option value="Urgente">Urgente</option>
                                </select>
                            </div>
                            
                            <button type="submit" class="btn btn-primary btn-block" style="margin-top: 1.25rem;">
                                ${icon('save', { size: 16 })}
                                <span>Registrar Lote</span>
                            </button>
                        </form>
                    </div>
                </div>
                
                <!-- Columna Derecha: Tabla de Lotes Existentes -->
                <div class="split-view">
                    <div class="card" style="min-height: 500px;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; gap: 1rem; flex-wrap: wrap;">
                            <h3>
                                ${icon('package', { size: 18, color: '#38bdf8' })}
                                <span>Lotes Registrados en Vivo</span>
                            </h3>
                            <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap;">
                                <button class="btn btn-secondary" id="btn-inject-simulated" style="font-size: 0.82rem; padding: 0.45rem 0.85rem;">
                                    ${icon('zap', { size: 14, color: '#f59e0b' })}
                                    <span>Simular Datos (1000 Eventos)</span>
                                </button>
                                <div style="position: relative; width: 240px;">
                                    <input type="text" id="lotes-search-input" placeholder="Buscar por código, material..." style="width: 100%; padding: 0.45rem 0.75rem; font-size: 0.82rem; margin-bottom: 0;">
                                </div>
                            </div>
                        </div>
                        
                        <div class="table-responsive">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Código</th>
                                        <th>Material</th>
                                        <th>Cant.</th>
                                        <th>Proveedor</th>
                                        <th>Costo (S/.)</th>
                                        <th>Prio.</th>
                                    </tr>
                                </thead>
                                <tbody id="lotes-table-body">
                                    <!-- Cargado por JS -->
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Modal Ficha Rápida del Proveedor -->
        <div id="modal-lote-prov" class="modal-overlay" style="display: none;">
            <div class="modal-content-card" style="max-width: 620px;">
                <div class="modal-header">
                    <div>
                        <h3 id="modal-lote-prov-title" style="margin: 0; color: #38bdf8;">Ficha de Proveedor</h3>
                        <span id="modal-lote-prov-meta" style="font-size: 0.8rem; color: var(--text-muted);"></span>
                    </div>
                    <button type="button" id="btn-close-lote-prov-modal" style="background: none; border: none; color: var(--text-muted); font-size: 1.4rem; cursor: pointer; line-height: 1;">&times;</button>
                </div>
                <div class="modal-body">
                    <div id="modal-lote-prov-body">
                        <!-- Inyectado por JS -->
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" id="btn-close-lote-prov-modal-footer">Cerrar</button>
                </div>
            </div>
        </div>
    `;

    const initSpinner = document.getElementById('lotes-init-spinner');
    const viewContent = document.getElementById('lotes-view-content');

    const selectMat = document.getElementById('lote-material');
    const selectProv = document.getElementById('lote-proveedor');
    const matProvPreview = document.getElementById('material-provider-preview');
    const previewMatCat = document.getElementById('preview-mat-cat');
    const previewMatProvsList = document.getElementById('preview-mat-provs-list');
    const selectedProvBadge = document.getElementById('selected-prov-badge');
    const selectedProvName = document.getElementById('selected-prov-name');
    const btnQuickViewProv = document.getElementById('btn-quick-view-prov');

    // Modal elements
    const modalProv = document.getElementById('modal-lote-prov');
    const modalProvTitle = document.getElementById('modal-lote-prov-title');
    const modalProvMeta = document.getElementById('modal-lote-prov-meta');
    const modalProvBody = document.getElementById('modal-lote-prov-body');
    const btnCloseProvModal = document.getElementById('btn-close-lote-prov-modal');
    const btnCloseProvModalFooter = document.getElementById('btn-close-lote-prov-modal-footer');

    const closeProvModal = () => { modalProv.style.display = 'none'; };
    btnCloseProvModal.addEventListener('click', closeProvModal);
    btnCloseProvModalFooter.addEventListener('click', closeProvModal);
    modalProv.addEventListener('click', (e) => {
        if (e.target === modalProv) closeProvModal();
    });

    let catalogsData = null;
    let lotesList = [];
    let materialesProveedoresList = [];

    try {
        const getCatFn = api.getCatalogs || api.getCatalogos;
        const [catalogs, matProvs] = await Promise.all([
            getCatFn ? getCatFn() : Promise.resolve({ materiales: [], proveedores: [] }),
            api.getMaterialesProveedores()
        ]);

        catalogsData = catalogs;
        materialesProveedoresList = matProvs || [];

        // Poblar Materiales
        catalogs.materiales.forEach(mat => {
            const opt = document.createElement('option');
            opt.value = mat.id;
            opt.innerText = `${mat.sku} (${mat.categoria} - ${mat.unidad})`;
            selectMat.appendChild(opt);
        });

        // Poblar Proveedores
        catalogs.proveedores.forEach(prov => {
            const opt = document.createElement('option');
            opt.value = prov.id;
            opt.innerText = prov.nombre;
            selectProv.appendChild(opt);
        });

        initSpinner.style.display = 'none';
        viewContent.style.display = 'block';

        await loadLotesTable();

    } catch (error) {
        showToast('Error al inicializar la pantalla de lotes: ' + error.message, 'error');
    }

    // Interacción al seleccionar material
    selectMat.addEventListener('change', () => {
        const matId = parseInt(selectMat.value);
        if (!matId) {
            matProvPreview.style.display = 'none';
            return;
        }

        const matInfo = materialesProveedoresList.find(m => m.id_material === matId);
        if (!matInfo) {
            matProvPreview.style.display = 'none';
            return;
        }

        previewMatCat.textContent = `${matInfo.categoria} | ${matInfo.unidad_medida}`;
        previewMatProvsList.innerHTML = '';

        if (matInfo.proveedores && matInfo.proveedores.length > 0) {
            matInfo.proveedores.forEach((p, idx) => {
                const btnChip = document.createElement('button');
                btnChip.type = 'button';
                btnChip.style.display = 'flex';
                btnChip.style.justifyContent = 'space-between';
                btnChip.style.alignItems = 'center';
                btnChip.style.width = '100%';
                btnChip.style.padding = '0.45rem 0.65rem';
                btnChip.style.background = 'rgba(255, 255, 255, 0.03)';
                btnChip.style.border = '1px solid rgba(14, 165, 233, 0.25)';
                btnChip.style.borderRadius = '5px';
                btnChip.style.color = '#f8fafc';
                btnChip.style.fontSize = '0.78rem';
                btnChip.style.cursor = 'pointer';
                btnChip.style.transition = 'all 0.15s ease';

                btnChip.innerHTML = `
                    <span style="display: flex; align-items: center; gap: 0.35rem;">
                        ${icon('factory', { size: 13, color: '#38bdf8' })}
                        <strong>${p.nombre}</strong>
                        ${idx === 0 ? '<span class="badge badge-success" style="font-size:0.65rem; padding:1px 5px;">Frecuente</span>' : ''}
                    </span>
                    <span style="color: #38bdf8; font-size: 0.75rem;">${p.total_entregas} entregas | S/. ${p.costo_promedio.toFixed(2)} prom.</span>
                `;

                btnChip.addEventListener('click', () => {
                    selectProv.value = p.id_proveedor;
                    updateSelectedProvBadge(p.nombre, p.id_proveedor);
                    showToast(`Proveedor '${p.nombre}' seleccionado`, 'info');
                });

                previewMatProvsList.appendChild(btnChip);
            });

            if (!selectProv.value) {
                const topProv = matInfo.proveedores[0];
                selectProv.value = topProv.id_proveedor;
                updateSelectedProvBadge(topProv.nombre, topProv.id_proveedor);
            }
        } else {
            previewMatProvsList.innerHTML = '<span style="color:var(--text-muted); font-size:0.8rem;">Sin historial previo de compras para este material. Puedes seleccionar cualquier proveedor disponible.</span>';
        }

        matProvPreview.style.display = 'block';
    });

    selectProv.addEventListener('change', () => {
        const provId = parseInt(selectProv.value);
        if (provId) {
            const provObj = catalogsData.proveedores.find(p => p.id === provId);
            if (provObj) {
                updateSelectedProvBadge(provObj.nombre, provId);
            }
        } else {
            selectedProvBadge.style.display = 'none';
        }
    });

    function updateSelectedProvBadge(name, id) {
        selectedProvName.textContent = name;
        selectedProvBadge.style.display = 'flex';
        btnQuickViewProv.onclick = () => openProvDetailModal(id);
    }

    async function openProvDetailModal(id) {
        modalProvTitle.innerHTML = `${icon('factory', { size: 16 })} <span>Cargando proveedor...</span>`;
        modalProvMeta.textContent = '';
        modalProvBody.innerHTML = '<div class="spinner-container"><div class="spinner"></div></div>';
        modalProv.style.display = 'flex';

        try {
            const data = await api.getProveedorDetail(id);
            modalProvTitle.innerHTML = `${icon('factory', { size: 18, color: '#38bdf8' })} <span>${data.nombre}</span>`;
            modalProvMeta.textContent = `ID #${data.id_proveedor} | ${data.total_lotes} lotes suministrados`;

            const matsHtml = data.materiales && data.materiales.length > 0
                ? data.materiales.map(m => `
                    <div style="display:flex; justify-content:space-between; padding:0.4rem 0; border-bottom:1px solid rgba(255,255,255,0.04); font-size:0.82rem;">
                        <span>${icon('package', { size: 12, color: '#94a3b8' })} <strong>${m.sku_descripcion}</strong> (${m.categoria})</span>
                        <span style="color:#10b981; font-weight:600;">${m.entregas} entregas (S/. ${m.costo_promedio.toFixed(2)})</span>
                    </div>
                `).join('')
                : '<p style="color:var(--text-muted); font-size:0.82rem;">Sin materiales registrados aún.</p>';

            modalProvBody.innerHTML = `
                <div style="margin-bottom:1rem;">
                    <h4 style="font-size:0.88rem; color:#38bdf8; margin-bottom:0.4rem; display:flex; align-items:center; gap:0.35rem;">
                        ${icon('layers', { size: 14 })} Materiales que provee:
                    </h4>
                    ${matsHtml}
                </div>
                <div>
                    <h4 style="font-size:0.88rem; color:#a78bfa; margin-bottom:0.4rem; display:flex; align-items:center; gap:0.35rem;">
                        ${icon('history', { size: 14 })} Últimos lotes entregados:
                    </h4>
                    <div style="max-height:160px; overflow-y:auto; font-size:0.8rem;">
                        ${data.lotes && data.lotes.length > 0 
                            ? data.lotes.slice(0, 5).map(l => `
                                <div style="display:flex; justify-content:space-between; padding:0.3rem 0; border-bottom:1px solid rgba(255,255,255,0.03);">
                                    <span><strong>${l.id_caso}</strong>: ${l.material} (${l.cantidad} ${l.unidad_medida})</span>
                                    <span>S/. ${l.costo.toFixed(2)}</span>
                                </div>
                            `).join('')
                            : '<span style="color:var(--text-muted);">Sin lotes registrados.</span>'
                        }
                    </div>
                </div>
            `;
        } catch (err) {
            modalProvBody.innerHTML = `<p style="color:var(--error);">Error al cargar detalle: ${err.message}</p>`;
        }
    }

    const form = document.getElementById('create-lote-form');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const loteData = {
            id_caso: document.getElementById('lote-id').value.trim(),
            id_material: parseInt(selectMat.value),
            cantidad: parseInt(document.getElementById('lote-cantidad').value),
            id_proveedor: parseInt(selectProv.value),
            costo_lote_soles: parseFloat(document.getElementById('lote-costo').value),
            prioridad_produccion: document.getElementById('lote-prioridad').value
        };

        try {
            const res = await api.createLote(loteData);
            if (res.success) {
                showToast(res.message, 'success');
                form.reset();
                matProvPreview.style.display = 'none';
                selectedProvBadge.style.display = 'none';
                await loadLotesTable();
            }
        } catch (error) {
            showToast(error.message, 'error');
        }
    });

    async function loadLotesTable() {
        const tbody = document.getElementById('lotes-table-body');
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">Cargando lotes...</td></tr>';

        try {
            lotesList = await api.getLotes();
            renderLotesRows(lotesList);
        } catch (error) {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--error);">Error: ${error.message}</td></tr>`;
        }
    }

    function renderLotesRows(list) {
        const tbody = document.getElementById('lotes-table-body');
        if (list.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; color: var(--text-muted); padding: 2rem;">No hay lotes en vivo registrados aún.</td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = list.map(l => {
            const badgeClass = l.prioridad_produccion === 'Urgente' ? 'badge-error'
                : l.prioridad_produccion === 'Alta' ? 'badge-warning' : 'badge-success';
            return `
                <tr>
                    <td style="font-weight: 700; color: #38bdf8;">${l.id_caso}</td>
                    <td>
                        <div style="font-weight: 600;">${l.sku_descripcion}</div>
                        <div style="font-size: 0.78rem; color: var(--text-muted);">${l.categoria}</div>
                    </td>
                    <td>${l.cantidad} <span style="font-size: 0.78rem; color: var(--text-muted);">${l.unidad_medida}</span></td>
                    <td>
                        <button type="button" class="btn-table-prov" data-prov="${l.proveedor}" style="background:none; border:none; color:#f8fafc; cursor:pointer; padding:0; text-align:left; text-decoration:underline; display:inline-flex; align-items:center; gap:0.35rem;">
                            ${icon('factory', { size: 13, color: '#38bdf8' })}
                            <span>${l.proveedor}</span>
                        </button>
                    </td>
                    <td>S/. ${l.costo_lote_soles.toFixed(2)}</td>
                    <td><span class="badge ${badgeClass}">${l.prioridad_produccion}</span></td>
                </tr>
            `;
        }).join('');

        document.querySelectorAll('.btn-table-prov').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const provName = e.currentTarget.getAttribute('data-prov');
                const provObj = catalogsData?.proveedores.find(p => p.nombre === provName);
                if (provObj) {
                    openProvDetailModal(provObj.id);
                }
            });
        });
    }

    const searchInput = document.getElementById('lotes-search-input');
    searchInput.addEventListener('input', () => {
        const query = searchInput.value.toLowerCase().trim();
        const filtered = lotesList.filter(l =>
            l.id_caso.toLowerCase().includes(query) ||
            l.sku_descripcion.toLowerCase().includes(query) ||
            l.proveedor.toLowerCase().includes(query)
        );
        renderLotesRows(filtered);
    });

    const injectBtn = document.getElementById('btn-inject-simulated');
    injectBtn.addEventListener('click', async () => {
        if (!confirm('¿Estás seguro de inyectar aproximadamente 1000 eventos distribuidos en múltiples lotes aleatorios?')) return;
        injectBtn.disabled = true;
        injectBtn.innerHTML = `${icon('refresh', { size: 14, class: 'spin' })} <span>Inyectando...</span>`;
        try {
            const res = await api.injectSimulationData();
            if (res.success) {
                showToast(res.message, 'success');
                await loadLotesTable();
            }
        } catch (error) {
            showToast(error.message || 'Error al inyectar simulación.', 'error');
        } finally {
            injectBtn.disabled = false;
            injectBtn.innerHTML = `${icon('zap', { size: 14, color: '#f59e0b' })} <span>Simular Datos (1000 Eventos)</span>`;
        }
    });
}
