import { api } from '../api.js';
import { icon } from '../icons.js';

export async function renderProveedores(container, showToast, onSelectProveedorForLote = null) {
    container.innerHTML = `
        <div class="spinner-container" id="prov-init-spinner">
            <div class="spinner"></div>
            <span class="spinner-text">Cargando catálogo maestro de proveedores...</span>
        </div>

        <div id="prov-view-content" style="display: none;">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; margin-bottom: 1.5rem;">
                <div>
                    <h1>
                        ${icon('factory', { size: 24, color: '#38bdf8' })}
                        <span>Gestión de Proveedores</span>
                    </h1>
                    <p class="subtitle">Catálogo centralizado de proveedores, registro de productos suministrados, precios y órdenes de recepción.</p>
                </div>
                <div style="display: flex; gap: 0.5rem; align-items: center;">
                    <div style="position: relative; width: 260px;">
                        <input type="text" id="input-search-prov" placeholder="Buscar proveedor o material..." style="width: 100%; padding: 0.5rem 0.8rem; font-size: 0.85rem; margin-bottom: 0;">
                    </div>
                    <button class="btn btn-secondary" id="btn-refresh-prov" title="Actualizar datos" style="padding: 0.5rem 0.75rem;">
                        ${icon('refresh', { size: 15 })}
                    </button>
                </div>
            </div>

            <!-- Resumen de Indicadores -->
            <div class="kpi-grid" style="margin-bottom: 1.5rem;">
                <div class="card kpi-card">
                    <span class="kpi-title">
                        ${icon('factory', { size: 15, color: '#38bdf8' })}
                        <span>Proveedores Activos</span>
                    </span>
                    <span class="kpi-value" id="kpi-total-provs">0</span>
                    <span class="kpi-subtitle">Empresas homologadas</span>
                </div>
                <div class="card kpi-card">
                    <span class="kpi-title">
                        ${icon('package', { size: 15, color: '#10b981' })}
                        <span>Lotes Recibidos</span>
                    </span>
                    <span class="kpi-value" id="kpi-total-lotes-prov">0</span>
                    <span class="kpi-subtitle">Histórico de recepción</span>
                </div>
                <div class="card kpi-card">
                    <span class="kpi-title">
                        ${icon('dollar', { size: 15, color: '#f59e0b' })}
                        <span>Volumen Facturado</span>
                    </span>
                    <span class="kpi-value" id="kpi-total-facturado">S/. 0</span>
                    <span class="kpi-subtitle">Total compras registradas</span>
                </div>
            </div>

            <div class="split-layout">
                <!-- Columna Izquierda: Formulario para añadir Proveedor y Productos -->
                <div class="split-form" style="flex: 1.2 1 440px;">
                    <div class="card">
                        <h3>
                            ${icon('plus', { size: 18, color: '#38bdf8' })}
                            <span>Registrar Nuevo Proveedor</span>
                        </h3>
                        <p style="color: var(--text-muted); font-size: 0.82rem; margin-top: 0.25rem;">
                            Ingresa los datos de la empresa y registra de forma directa los productos, precios, cantidades y fechas suministradas.
                        </p>
                        
                        <form id="create-prov-form" style="margin-top: 1.25rem;">
                            <!-- Datos Generales -->
                            <div class="form-group">
                                <label for="new-prov-nombre">
                                    ${icon('factory', { size: 13, color: '#94a3b8' })}
                                    <span>Razón Social / Nombre del Proveedor <span style="color:#ef4444;">*</span></span>
                                </label>
                                <input type="text" id="new-prov-nombre" placeholder="ej. Curtiduría El Sol SAC" required minlength="3">
                            </div>

                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
                                <div class="form-group">
                                    <label for="new-prov-contacto">
                                        ${icon('user', { size: 13, color: '#94a3b8' })}
                                        <span>Persona de Contacto</span>
                                    </label>
                                    <input type="text" id="new-prov-contacto" placeholder="ej. Carlos Mendoza">
                                </div>
                                <div class="form-group">
                                    <label for="new-prov-telefono">
                                        ${icon('phone', { size: 13, color: '#94a3b8' })}
                                        <span>Teléfono / WhatsApp</span>
                                    </label>
                                    <input type="text" id="new-prov-telefono" placeholder="ej. +51 944 123 456">
                                </div>
                            </div>

                            <div class="form-group">
                                <label for="new-prov-direccion">
                                    ${icon('map-pin', { size: 13, color: '#94a3b8' })}
                                    <span>Dirección / Ubicación</span>
                                </label>
                                <input type="text" id="new-prov-direccion" placeholder="ej. Parque Industrial Mz. B Lt. 4, Trujillo">
                            </div>

                            <!-- Sección Productos y Lote Inicial -->
                            <div style="margin-top: 1.25rem; border-top: 1px solid var(--border-color); padding-top: 1rem;">
                                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
                                    <div>
                                        <h4 style="margin: 0; font-size: 0.92rem; color: #38bdf8; display: flex; align-items: center; gap: 0.4rem;">
                                            ${icon('package', { size: 16 })}
                                            <span>Productos & Suministros</span>
                                        </h4>
                                        <span style="font-size: 0.75rem; color: var(--text-muted);">
                                            Insumos provistos con sus precios, cantidades y fechas de recepción.
                                        </span>
                                    </div>
                                    <button type="button" id="btn-add-prov-item" class="btn btn-secondary" style="font-size: 0.78rem; padding: 0.35rem 0.7rem; white-space: nowrap;">
                                        ${icon('plus', { size: 13 })}
                                        <span>Añadir Producto</span>
                                    </button>
                                </div>

                                <!-- Contenedor de filas dinámicas de productos -->
                                <div id="prov-items-container" style="display: flex; flex-direction: column; gap: 0.75rem;">
                                    <!-- Filas inyectadas por JS -->
                                </div>

                                <!-- Resumen de productos ingresados -->
                                <div id="prov-items-summary" style="display: none; background: rgba(14, 165, 233, 0.08); border: 1px solid rgba(14, 165, 233, 0.25); border-radius: 8px; padding: 0.65rem 0.9rem; margin-top: 0.75rem; font-size: 0.8rem; justify-content: space-between; align-items: center;">
                                    <div>
                                        <span style="color: var(--text-muted);">Productos: </span><strong id="summary-items-count" style="color: #38bdf8;">0</strong>
                                        <span style="margin: 0 0.5rem; color: var(--border-color);">|</span>
                                        <span style="color: var(--text-muted);">Unidades: </span><strong id="summary-items-units" style="color: #10b981;">0</strong>
                                    </div>
                                    <div>
                                        <span style="color: var(--text-muted);">Total: </span><strong id="summary-items-cost" style="color: #f59e0b; font-size: 0.92rem;">S/. 0.00</strong>
                                    </div>
                                </div>
                            </div>

                            <button type="submit" class="btn btn-primary btn-block" style="margin-top: 1.25rem;">
                                ${icon('save', { size: 16 })}
                                <span>Registrar Proveedor y Productos</span>
                            </button>
                        </form>
                    </div>

                    <div class="card" style="margin-top: 1.25rem; background: rgba(14, 165, 233, 0.04); border: 1px dashed rgba(14, 165, 233, 0.25);">
                        <h4 style="font-size: 0.88rem; color: #38bdf8; margin-bottom: 0.4rem; display: flex; align-items: center; gap: 0.35rem;">
                            ${icon('info', { size: 15 })}
                            <span>Sincronización Operativa</span>
                        </h4>
                        <p style="font-size: 0.8rem; color: var(--text-muted); line-height: 1.45;">
                            Al registrar productos en esta pantalla, se generan los lotes y eventos de <b>Recepción en Puerta</b> automáticamente con la fecha especificada, quedando listos para el seguimiento de trazabilidad y minería de procesos.
                        </p>
                    </div>
                </div>

                <!-- Columna Derecha: Catálogo de Proveedores -->
                <div class="split-view" style="flex: 1.5 1 520px;">
                    <div class="card" style="min-height: 500px;">
                        <h3>
                            ${icon('factory', { size: 18, color: '#38bdf8' })}
                            <span>Catálogo de Proveedores Homologados</span>
                        </h3>
                        <p style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 1rem;">
                            Haz clic en <b>Ver Ficha</b> para visualizar los materiales suministrados, datos de contacto e historial de entregas.
                        </p>

                        <div id="prov-cards-grid" style="display: flex; flex-direction: column; gap: 1rem;">
                            <!-- Inyectado por JS -->
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Modal Ficha de Proveedor -->
        <div id="modal-prov-detail" class="modal-overlay" style="display: none;">
            <div class="modal-content-card" style="max-width: 680px;">
                <div class="modal-header">
                    <div>
                        <h3 id="modal-prov-name" style="margin: 0; color: #38bdf8; display: flex; align-items: center; gap: 0.4rem;">
                            Ficha de Proveedor
                        </h3>
                        <div id="modal-prov-meta" style="font-size: 0.78rem; color: var(--text-muted); margin-top: 0.2rem;"></div>
                    </div>
                    <button type="button" id="btn-close-prov-modal" style="background: none; border: none; color: var(--text-muted); font-size: 1.4rem; cursor: pointer; line-height: 1;">&times;</button>
                </div>
                <div class="modal-body">
                    <!-- Tabs del Modal -->
                    <div style="display: flex; gap: 0.5rem; border-bottom: 1px solid var(--border-color); margin-bottom: 1rem;">
                        <button type="button" id="tab-prov-mats" class="btn btn-secondary active" style="padding: 0.4rem 0.8rem; font-size: 0.82rem;">
                            ${icon('layers', { size: 14 })}
                            <span>Materiales Suministrados (<span id="count-prov-mats">0</span>)</span>
                        </button>
                        <button type="button" id="tab-prov-lotes" class="btn btn-secondary" style="padding: 0.4rem 0.8rem; font-size: 0.82rem;">
                            ${icon('package', { size: 14 })}
                            <span>Últimos Lotes (<span id="count-prov-lotes">0</span>)</span>
                        </button>
                    </div>

                    <!-- Panel Materiales -->
                    <div id="panel-prov-mats">
                        <div class="table-responsive">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Material / SKU</th>
                                        <th>Categoría</th>
                                        <th>Unidad</th>
                                        <th>Entregas</th>
                                        <th>Costo Prom.</th>
                                    </tr>
                                </thead>
                                <tbody id="table-prov-mats-body"></tbody>
                            </table>
                        </div>
                    </div>

                    <!-- Panel Lotes -->
                    <div id="panel-prov-lotes" style="display: none;">
                        <div class="table-responsive">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Código Lote</th>
                                        <th>Material</th>
                                        <th>Cantidad</th>
                                        <th>Costo Total</th>
                                        <th>Prioridad</th>
                                    </tr>
                                </thead>
                                <tbody id="table-prov-lotes-body"></tbody>
                            </table>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" id="btn-close-prov-modal-footer">Cerrar</button>
                </div>
            </div>
        </div>
    `;

    const spinner = document.getElementById('prov-init-spinner');
    const content = document.getElementById('prov-view-content');
    const cardsGrid = document.getElementById('prov-cards-grid');
    const createForm = document.getElementById('create-prov-form');
    const inputSearch = document.getElementById('input-search-prov');
    const btnRefresh = document.getElementById('btn-refresh-prov');
    const itemsContainer = document.getElementById('prov-items-container');
    const btnAddItem = document.getElementById('btn-add-prov-item');
    const itemsSummary = document.getElementById('prov-items-summary');
    const summaryCount = document.getElementById('summary-items-count');
    const summaryUnits = document.getElementById('summary-items-units');
    const summaryCost = document.getElementById('summary-items-cost');

    // Modal elements
    const modal = document.getElementById('modal-prov-detail');
    const modalName = document.getElementById('modal-prov-name');
    const modalMeta = document.getElementById('modal-prov-meta');
    const btnCloseModal = document.getElementById('btn-close-prov-modal');
    const btnCloseModalFooter = document.getElementById('btn-close-prov-modal-footer');
    const tabMats = document.getElementById('tab-prov-mats');
    const tabLotes = document.getElementById('tab-prov-lotes');
    const panelMats = document.getElementById('panel-prov-mats');
    const panelLotes = document.getElementById('panel-prov-lotes');
    const tableMatsBody = document.getElementById('table-prov-mats-body');
    const tableLotesBody = document.getElementById('table-prov-lotes-body');
    const countMats = document.getElementById('count-prov-mats');
    const countLotes = document.getElementById('count-prov-lotes');

    let allProveedores = [];
    let allMateriales = [];

    function getNowDateTimeLocal() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    }

    const closeModal = () => { modal.style.display = 'none'; };
    btnCloseModal.addEventListener('click', closeModal);
    btnCloseModalFooter.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    tabMats.addEventListener('click', () => {
        tabMats.classList.add('active');
        tabLotes.classList.remove('active');
        panelMats.style.display = 'block';
        panelLotes.style.display = 'none';
    });

    tabLotes.addEventListener('click', () => {
        tabLotes.classList.add('active');
        tabMats.classList.remove('active');
        panelLotes.style.display = 'block';
        panelMats.style.display = 'none';
    });

    function getMaterialOptionsHtml() {
        if (!allMateriales || allMateriales.length === 0) {
            return '<option value="">Cargando materiales...</option>';
        }
        return allMateriales.map(m => 
            `<option value="${m.id}">${m.sku} - ${m.categoria} [${m.unidad}]</option>`
        ).join('');
    }

    function updateItemsSummary() {
        const rows = itemsContainer.querySelectorAll('.prov-product-row');
        let count = 0;
        let units = 0;
        let cost = 0;

        rows.forEach(r => {
            const mat = r.querySelector('.item-material').value;
            const cant = parseFloat(r.querySelector('.item-cantidad').value) || 0;
            const precio = parseFloat(r.querySelector('.item-precio').value) || 0;

            if (mat || cant > 0 || precio > 0) {
                count++;
                units += cant;
                cost += precio;
            }
        });

        if (count > 0) {
            itemsSummary.style.display = 'flex';
            summaryCount.textContent = count;
            summaryUnits.textContent = units.toLocaleString();
            summaryCost.textContent = `S/. ${cost.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        } else {
            itemsSummary.style.display = 'none';
        }
    }

    function addProductRow(prefill = {}) {
        const row = document.createElement('div');
        row.className = 'prov-product-row card';
        row.style.padding = '0.85rem';
        row.style.marginBottom = '0';
        row.style.background = 'rgba(255, 255, 255, 0.02)';
        row.style.border = '1px solid rgba(255, 255, 255, 0.08)';
        row.style.borderRadius = '8px';

        const index = itemsContainer.children.length + 1;
        const defaultDate = prefill.fecha || getNowDateTimeLocal();

        row.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                <span style="font-size: 0.78rem; font-weight: 700; color: #38bdf8; display: flex; align-items: center; gap: 0.35rem;" class="item-number-label">
                    ${icon('package', { size: 13 })}
                    <span>Producto / Suministro #${index}</span>
                </span>
                <button type="button" class="btn-remove-item" style="background: none; border: none; color: #ef4444; cursor: pointer; font-size: 0.78rem; padding: 2px 6px; display: inline-flex; align-items: center; gap: 0.25rem;">
                    ${icon('trash', { size: 13 })}
                    <span>Quitar</span>
                </button>
            </div>

            <div class="form-group" style="margin-bottom: 0.5rem;">
                <label style="font-size: 0.75rem; margin-bottom: 0.2rem;">Producto / Material (SKU) <span style="color:#ef4444;">*</span></label>
                <select class="item-material" required style="padding: 0.45rem 0.6rem; font-size: 0.85rem;">
                    <option value="">Selecciona material...</option>
                    ${getMaterialOptionsHtml()}
                </select>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; margin-bottom: 0.5rem;">
                <div class="form-group" style="margin-bottom: 0;">
                    <label style="font-size: 0.75rem; margin-bottom: 0.2rem;">Cantidad <span style="color:#ef4444;">*</span></label>
                    <input type="number" class="item-cantidad" min="1" placeholder="ej. 350" required style="padding: 0.45rem 0.6rem; font-size: 0.85rem;" value="${prefill.cantidad || ''}">
                </div>
                <div class="form-group" style="margin-bottom: 0;">
                    <label style="font-size: 0.75rem; margin-bottom: 0.2rem;">Precio / Costo Total (S/.) <span style="color:#ef4444;">*</span></label>
                    <input type="number" class="item-precio" min="0" step="0.01" placeholder="ej. 1450.00" required style="padding: 0.45rem 0.6rem; font-size: 0.85rem;" value="${prefill.precio || ''}">
                </div>
            </div>

            <div style="display: grid; grid-template-columns: 1.2fr 1fr; gap: 0.5rem; margin-bottom: 0.5rem;">
                <div class="form-group" style="margin-bottom: 0;">
                    <label style="font-size: 0.75rem; margin-bottom: 0.2rem;">Fecha de Recepción <span style="color:#ef4444;">*</span></label>
                    <input type="datetime-local" class="item-fecha" required style="padding: 0.45rem 0.6rem; font-size: 0.82rem;" value="${defaultDate}">
                </div>
                <div class="form-group" style="margin-bottom: 0;">
                    <label style="font-size: 0.75rem; margin-bottom: 0.2rem;">Prioridad</label>
                    <select class="item-prioridad" style="padding: 0.45rem 0.6rem; font-size: 0.82rem;">
                        <option value="Normal">Normal</option>
                        <option value="Alta">Alta</option>
                        <option value="Urgente">Urgente</option>
                    </select>
                </div>
            </div>

            <div class="form-group" style="margin-bottom: 0;">
                <label style="font-size: 0.72rem; margin-bottom: 0.2rem; color: var(--text-muted);">Código de Lote (Opcional - dejar vacío para autogenerar)</label>
                <input type="text" class="item-lote" placeholder="ej. LOT-26-801" style="padding: 0.4rem 0.6rem; font-size: 0.8rem;" value="${prefill.codigo_lote || ''}">
            </div>
        `;

        if (prefill.id_material) {
            row.querySelector('.item-material').value = prefill.id_material;
        }

        row.querySelector('.btn-remove-item').addEventListener('click', () => {
            row.remove();
            renumberRows();
            updateItemsSummary();
        });

        row.querySelectorAll('input, select').forEach(el => {
            el.addEventListener('input', updateItemsSummary);
            el.addEventListener('change', updateItemsSummary);
        });

        itemsContainer.appendChild(row);
        updateItemsSummary();
    }

    function renumberRows() {
        const rows = itemsContainer.querySelectorAll('.prov-product-row');
        rows.forEach((r, idx) => {
            const label = r.querySelector('.item-number-label');
            if (label) label.innerHTML = `${icon('package', { size: 13 })} <span>Producto / Suministro #${idx + 1}</span>`;
        });
    }

    btnAddItem.addEventListener('click', () => {
        addProductRow();
    });

    async function loadInitialData() {
        try {
            const getCatFn = api.getCatalogs || api.getCatalogos;
            const [provs, catalogs] = await Promise.all([
                api.getProveedores(),
                getCatFn ? getCatFn() : Promise.resolve({ materiales: [] })
            ]);

            allProveedores = provs;
            allMateriales = catalogs.materiales || [];

            renderStats();
            renderCards(allProveedores);

            itemsContainer.innerHTML = '';
            addProductRow();

            spinner.style.display = 'none';
            content.style.display = 'block';
        } catch (err) {
            spinner.style.display = 'none';
            showToast('Error al cargar datos de proveedores: ' + err.message, 'error');
        }
    }

    async function loadProveedores() {
        try {
            allProveedores = await api.getProveedores();
            renderStats();
            renderCards(allProveedores);
        } catch (err) {
            showToast('Error al actualizar catálogo de proveedores: ' + err.message, 'error');
        }
    }

    function renderStats() {
        document.getElementById('kpi-total-provs').textContent = allProveedores.length;
        const totalLotes = allProveedores.reduce((acc, p) => acc + (p.total_lotes || 0), 0);
        document.getElementById('kpi-total-lotes-prov').textContent = totalLotes;
        const totalFact = allProveedores.reduce((acc, p) => acc + (p.total_facturado || 0), 0);
        document.getElementById('kpi-total-facturado').textContent = `S/. ${totalFact.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`;
    }

    function renderCards(list) {
        cardsGrid.innerHTML = '';
        if (list.length === 0) {
            cardsGrid.innerHTML = '<p style="color: var(--text-muted); padding: 1.5rem; text-align: center;">No se encontraron proveedores que coincidan con la búsqueda.</p>';
            return;
        }

        list.forEach(p => {
            const card = document.createElement('div');
            card.className = 'card';
            card.style.background = 'rgba(255, 255, 255, 0.02)';
            card.style.border = '1px solid var(--border-color)';
            card.style.padding = '1.25rem';
            card.style.transition = 'var(--transition-fast)';

            const catsHtml = p.categorias && p.categorias.length > 0
                ? p.categorias.map(c => `<span style="background: rgba(14, 165, 233, 0.12); color: #38bdf8; font-size: 0.72rem; padding: 2px 7px; border-radius: 4px; font-weight: 600;">${c}</span>`).join(' ')
                : '<span style="color: var(--text-muted); font-size: 0.78rem;">Sin categoría asignada</span>';

            const matsListHtml = p.materiales && p.materiales.length > 0
                ? p.materiales.slice(0, 3).map(m => `
                    <div style="font-size: 0.78rem; color: var(--text-main); display: flex; align-items: center; gap: 0.35rem; margin-bottom: 0.2rem;">
                        ${icon('package', { size: 12, color: '#94a3b8' })}
                        <span>${m.sku_descripcion} (${m.entregas} entregas)</span>
                    </div>
                `).join('')
                : '<span style="color: var(--text-muted); font-size: 0.78rem;">Sin entregas registradas aún</span>';

            const contactDetailsHtml = (p.contacto || p.telefono || p.direccion) ? `
                <div style="display: flex; gap: 0.75rem; flex-wrap: wrap; margin-top: 0.35rem; margin-bottom: 0.5rem; font-size: 0.78rem; color: var(--text-muted);">
                    ${p.contacto ? `<span style="display: inline-flex; align-items: center; gap: 0.3rem;">${icon('user', { size: 12, color: '#38bdf8' })} <strong>${p.contacto}</strong></span>` : ''}
                    ${p.telefono ? `<span style="display: inline-flex; align-items: center; gap: 0.3rem;">${icon('phone', { size: 12, color: '#10b981' })} ${p.telefono}</span>` : ''}
                    ${p.direccion ? `<span style="display: inline-flex; align-items: center; gap: 0.3rem;">${icon('map-pin', { size: 12, color: '#f59e0b' })} ${p.direccion}</span>` : ''}
                </div>
            ` : '';

            card.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 0.75rem;">
                    <div>
                        <h4 style="font-size: 1.05rem; font-weight: 700; color: #f8fafc; margin: 0 0 0.25rem 0; display: flex; align-items: center; gap: 0.45rem;">
                            ${icon('factory', { size: 16, color: '#38bdf8' })}
                            <span>${p.nombre}</span>
                        </h4>
                        ${contactDetailsHtml}
                        <div style="display: flex; gap: 0.4rem; flex-wrap: wrap; margin-bottom: 0.4rem;">
                            ${catsHtml}
                        </div>
                    </div>
                    <div style="text-align: right;">
                        <span style="font-size: 1.1rem; font-weight: 800; color: #10b981;">
                            ${p.total_lotes} <span style="font-size: 0.78rem; font-weight: 400; color: var(--text-muted);">lotes</span>
                        </span>
                        <div style="font-size: 0.8rem; color: var(--text-muted);">
                            S/. ${(p.total_facturado || 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                        </div>
                    </div>
                </div>

                <div style="border-top: 1px solid var(--border-color); padding-top: 0.75rem; margin-top: 0.5rem; display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 0.75rem;">
                    <div>
                        <div style="font-size: 0.75rem; color: var(--text-muted); margin-bottom: 0.25rem;">Materiales frecuentes:</div>
                        <div>${matsListHtml}</div>
                    </div>
                    <button class="btn btn-secondary btn-view-prov-detail" data-id="${p.id_proveedor}" style="font-size: 0.82rem; padding: 0.4rem 0.85rem;">
                        ${icon('eye', { size: 14 })}
                        <span>Ver Ficha Completa</span>
                    </button>
                </div>
            `;
            cardsGrid.appendChild(card);
        });

        document.querySelectorAll('.btn-view-prov-detail').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                openProveedorDetail(id);
            });
        });
    }

    async function openProveedorDetail(id) {
        modalName.innerHTML = `${icon('factory', { size: 18, color: '#38bdf8' })} <span>Cargando proveedor...</span>`;
        modalMeta.innerHTML = '';
        tableMatsBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Cargando materiales...</td></tr>';
        tableLotesBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Cargando lotes...</td></tr>';
        modal.style.display = 'flex';

        try {
            const data = await api.getProveedorDetail(id);
            modalName.innerHTML = `${icon('factory', { size: 18, color: '#38bdf8' })} <span>${data.nombre}</span>`;
            
            const contactItems = [];
            if (data.contacto) contactItems.push(`${icon('user', { size: 12 })} ${data.contacto}`);
            if (data.telefono) contactItems.push(`${icon('phone', { size: 12 })} ${data.telefono}`);
            if (data.direccion) contactItems.push(`${icon('map-pin', { size: 12 })} ${data.direccion}`);

            modalMeta.innerHTML = `
                <div>ID: #${data.id_proveedor} | ${data.total_lotes} lotes entregados</div>
                ${contactItems.length > 0 ? `<div style="margin-top: 0.25rem; color: #38bdf8; display: flex; gap: 0.75rem; flex-wrap: wrap;">${contactItems.join(' ')}</div>` : ''}
            `;

            countMats.textContent = data.materiales ? data.materiales.length : 0;
            countLotes.textContent = data.lotes ? data.lotes.length : 0;

            // Renderizar materiales
            if (data.materiales && data.materiales.length > 0) {
                tableMatsBody.innerHTML = data.materiales.map(m => `
                    <tr>
                        <td style="font-weight: 600;">${m.sku_descripcion}</td>
                        <td><span style="font-size:0.75rem; background:rgba(14,165,233,0.12); color:#38bdf8; padding:2px 6px; border-radius:4px;">${m.categoria}</span></td>
                        <td>${m.unidad_medida}</td>
                        <td style="font-weight:700; color:#10b981;">${m.entregas}</td>
                        <td>S/. ${m.costo_promedio.toFixed(2)}</td>
                    </tr>
                `).join('');
            } else {
                tableMatsBody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">Sin materiales suministrados registrados.</td></tr>';
            }

            // Renderizar lotes
            if (data.lotes && data.lotes.length > 0) {
                tableLotesBody.innerHTML = data.lotes.map(l => `
                    <tr>
                        <td style="font-weight:700; color:#38bdf8;">${l.id_caso}</td>
                        <td>${l.material}</td>
                        <td>${l.cantidad} ${l.unidad_medida}</td>
                        <td style="font-weight:600;">S/. ${l.costo.toFixed(2)}</td>
                        <td><span class="badge ${l.prioridad === 'Urgente' ? 'badge-error' : l.prioridad === 'Alta' ? 'badge-warning' : 'badge-success'}">${l.prioridad}</span></td>
                    </tr>
                `).join('');
            } else {
                tableLotesBody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">Sin lotes registrados para este proveedor.</td></tr>';
            }

        } catch (err) {
            showToast('Error al abrir detalle: ' + err.message, 'error');
            closeModal();
        }
    }

    // Filtro de búsqueda
    inputSearch.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        if (!query) {
            renderCards(allProveedores);
            return;
        }

        const filtered = allProveedores.filter(p => {
            const matchesName = p.nombre.toLowerCase().includes(query);
            const matchesContact = p.contacto && p.contacto.toLowerCase().includes(query);
            const matchesPhone = p.telefono && p.telefono.toLowerCase().includes(query);
            const matchesCat = p.categorias && p.categorias.some(c => c.toLowerCase().includes(query));
            const matchesMats = p.materiales && p.materiales.some(m => m.sku_descripcion.toLowerCase().includes(query));
            return matchesName || matchesContact || matchesPhone || matchesCat || matchesMats;
        });
        renderCards(filtered);
    });

    btnRefresh.addEventListener('click', loadProveedores);

    // Formulario de creación
    createForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const nombre = document.getElementById('new-prov-nombre').value.trim();
        if (!nombre) {
            showToast('El nombre del proveedor es obligatorio', 'warning');
            return;
        }

        const contacto = document.getElementById('new-prov-contacto').value.trim();
        const telefono = document.getElementById('new-prov-telefono').value.trim();
        const direccion = document.getElementById('new-prov-direccion').value.trim();

        const rows = itemsContainer.querySelectorAll('.prov-product-row');
        const productos = [];

        for (const r of rows) {
            const matVal = r.querySelector('.item-material').value;
            const cantVal = r.querySelector('.item-cantidad').value;
            const precioVal = r.querySelector('.item-precio').value;
            const fechaVal = r.querySelector('.item-fecha').value;
            const prioVal = r.querySelector('.item-prioridad').value;
            const loteVal = r.querySelector('.item-lote').value.trim();

            if (matVal || cantVal || precioVal) {
                if (!matVal) {
                    showToast('Por favor selecciona el material en todos los productos ingresados.', 'warning');
                    return;
                }
                const cant = parseFloat(cantVal);
                if (isNaN(cant) || cant <= 0) {
                    showToast('La cantidad debe ser un número mayor a 0.', 'warning');
                    return;
                }
                const precio = parseFloat(precioVal);
                if (isNaN(precio) || precio < 0) {
                    showToast('El precio o costo debe ser mayor o igual a 0.', 'warning');
                    return;
                }
                if (!fechaVal) {
                    showToast('Por favor ingresa la fecha de recepción del producto.', 'warning');
                    return;
                }

                productos.push({
                    id_material: parseInt(matVal),
                    cantidad: cant,
                    precio: precio,
                    fecha: fechaVal,
                    prioridad: prioVal,
                    codigo_lote: loteVal || null
                });
            }
        }

        const payload = {
            nombre,
            contacto: contacto || null,
            telefono: telefono || null,
            direccion: direccion || null,
            productos: productos.length > 0 ? productos : null
        };

        try {
            const res = await api.createProveedor(payload);
            if (res.success) {
                showToast(res.message, 'success');
                createForm.reset();
                itemsContainer.innerHTML = '';
                addProductRow();
                await loadProveedores();
            }
        } catch (err) {
            showToast(err.message || 'Error al registrar proveedor', 'error');
        }
    });

    await loadInitialData();
}
