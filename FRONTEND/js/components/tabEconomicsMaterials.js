import { icon } from '../icons.js';

let charts = {
    catChart: null,
    provEcoChart: null
};

const formatPEN = (val) => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(val || 0);

export function renderTabEconomicsMaterials(container, data) {
    const m = data?.metricas_avanzadas;
    if (!m || !m.economia) {
        container.innerHTML = `<div class="card" style="margin-top: 1rem;"><p style="color: var(--text-muted);">No hay datos disponibles para calcular la evaluación económica ni la clasificación de materiales.</p></div>`;
        return;
    }

    const eco = m.economia;
    const mat = m.clasificacion_materiales;
    const resumen = mat.resumen_clases || {};

    container.innerHTML = `
        <div style="margin-top: 1rem;">
            <!-- Evaluación Económica KPIs -->
            <div class="kpi-grid" style="margin-bottom: 1.5rem;">
                <div class="card kpi-card">
                    <span class="kpi-label" style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('dollar', { size: 16, color: '#34d399' })}
                        <span>Inversión Total en Lotes</span>
                    </span>
                    <span class="kpi-value" style="color: #34d399;">${formatPEN(eco.inversion_total)}</span>
                    <span class="kpi-footer">Promedio por lote: ${formatPEN(eco.costo_promedio_lote)}</span>
                </div>

                <div class="card kpi-card">
                    <span class="kpi-label" style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('alert-triangle', { size: 16, color: '#ef4444' })}
                        <span>Pérdidas por Fallas de Calidad</span>
                    </span>
                    <span class="kpi-value" style="color: #ef4444;">${formatPEN(eco.perdidas_calidad)}</span>
                    <span class="kpi-footer">Lotes observados, rechazados o devueltos</span>
                </div>

                <div class="card kpi-card">
                    <span class="kpi-label" style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('clock', { size: 16, color: '#f59e0b' })}
                        <span>Dinero Retenido por Demoras</span>
                    </span>
                    <span class="kpi-value" style="color: #f59e0b;">${formatPEN(eco.dinero_retenido_demoras)}</span>
                    <span class="kpi-footer">Valor de lotes fuera de tiempo límite</span>
                </div>

                <div class="card kpi-card">
                    <span class="kpi-label" style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('trending-up', { size: 16, color: '#818cf8' })}
                        <span>Ahorro Potencial Estimado</span>
                    </span>
                    <span class="kpi-value" style="color: #818cf8;">${formatPEN(eco.ahorro_potencial_estimado)}</span>
                    <span class="kpi-footer">Recuperable reduciendo fallas y demoras</span>
                </div>
            </div>

            <!-- Gráficos: Inversión por Categoría y por Proveedor -->
            <div class="charts-grid" style="margin-bottom: 1.5rem;">
                <div class="chart-container" style="height: auto;">
                    <div class="chart-title" style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('layers', { size: 15, color: '#818cf8' })}
                        <span>Inversión por Categoría de Material</span>
                    </div>
                    <div class="chart-wrapper" style="height: 250px;">
                        <canvas id="chart-eco-categories"></canvas>
                    </div>
                </div>

                <div class="chart-container" style="height: auto;">
                    <div class="chart-title" style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('factory', { size: 15, color: '#34d399' })}
                        <span>Gasto y Pérdidas por Proveedor</span>
                    </div>
                    <div class="chart-wrapper" style="height: 250px;">
                        <canvas id="chart-eco-providers"></canvas>
                    </div>
                </div>
            </div>

            <!-- Resumen de Clasificación de Materiales -->
            <div class="card" style="margin-bottom: 1.5rem;">
                <h3 style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1rem;">
                    ${icon('package', { size: 18, color: '#818cf8' })}
                    <span>Clasificación de Materiales</span>
                </h3>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1.25rem;">
                    <div style="padding: 1rem; border-radius: 8px; background: rgba(99, 102, 241, 0.1); border-left: 4px solid #818cf8;">
                        <div style="font-size: 0.85rem; color: var(--text-muted);">Alta Importancia</div>
                        <div style="font-size: 1.25rem; font-weight: 700; color: #c7d2fe;">${resumen['Alta Importancia']?.cantidad || 0} materiales</div>
                        <div style="font-size: 0.85rem; color: #a5b4fc;">${formatPEN(resumen['Alta Importancia']?.inversion || 0)}</div>
                    </div>
                    <div style="padding: 1rem; border-radius: 8px; background: rgba(56, 189, 248, 0.1); border-left: 4px solid #38bdf8;">
                        <div style="font-size: 0.85rem; color: var(--text-muted);">Importancia Media</div>
                        <div style="font-size: 1.25rem; font-weight: 700; color: #bae6fd;">${resumen['Importancia Media']?.cantidad || 0} materiales</div>
                        <div style="font-size: 0.85rem; color: #7dd3fc;">${formatPEN(resumen['Importancia Media']?.inversion || 0)}</div>
                    </div>
                    <div style="padding: 1rem; border-radius: 8px; background: rgba(148, 163, 184, 0.1); border-left: 4px solid #94a3b8;">
                        <div style="font-size: 0.85rem; color: var(--text-muted);">Básico</div>
                        <div style="font-size: 1.25rem; font-weight: 700; color: #e2e8f0;">${resumen['Básico']?.cantidad || 0} materiales</div>
                        <div style="font-size: 0.85rem; color: #cbd5e1;">${formatPEN(resumen['Básico']?.inversion || 0)}</div>
                    </div>
                </div>

                <div class="table-responsive">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Material</th>
                                <th>Categoría</th>
                                <th>Clasificación</th>
                                <th>Unidades</th>
                                <th>Inversión</th>
                                <th>Participación</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${mat.materiales.map(item => {
        const badgeColor = item.clasificacion === 'Alta Importancia'
            ? 'background: rgba(99, 102, 241, 0.2); color: #a5b4fc;'
            : item.clasificacion === 'Importancia Media'
                ? 'background: rgba(56, 189, 248, 0.2); color: #7dd3fc;'
                : 'background: rgba(148, 163, 184, 0.2); color: #cbd5e1;';
        return `
                                    <tr>
                                        <td><strong>${item.material}</strong></td>
                                        <td>${item.categoria}</td>
                                        <td><span style="padding: 0.2rem 0.6rem; border-radius: 12px; font-size: 0.78rem; font-weight: 600; ${badgeColor}">${item.clasificacion}</span></td>
                                        <td>${item.unidades} ${item.unidad_medida}</td>
                                        <td><strong>${formatPEN(item.inversion_total)}</strong></td>
                                        <td>${item.porcentaje_inversion}%</td>
                                    </tr>
                                `;
    }).join('') || '<tr><td colspan="6">Sin materiales registrados</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    if (typeof Chart !== 'undefined') {
        const ctxCat = document.getElementById('chart-eco-categories');
        if (ctxCat) {
            if (charts.catChart) charts.catChart.destroy();
            charts.catChart = new Chart(ctxCat, {
                type: 'doughnut',
                data: {
                    labels: mat.categorias.map(c => c.categoria),
                    datasets: [{
                        data: mat.categorias.map(c => c.inversion_total),
                        backgroundColor: ['#6366f1', '#38bdf8', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'bottom', labels: { color: '#cbd5e1' } } }
                }
            });
        }

        const ctxProv = document.getElementById('chart-eco-providers');
        if (ctxProv) {
            if (charts.provEcoChart) charts.provEcoChart.destroy();
            charts.provEcoChart = new Chart(ctxProv, {
                type: 'bar',
                data: {
                    labels: eco.inversion_por_proveedor.map(p => p.proveedor),
                    datasets: [
                        {
                            label: 'Inversión Total (S/)',
                            data: eco.inversion_por_proveedor.map(p => p.inversion_total),
                            backgroundColor: 'rgba(52, 211, 153, 0.75)',
                            borderRadius: 4
                        },
                        {
                            label: 'Pérdidas por Calidad (S/)',
                            data: eco.inversion_por_proveedor.map(p => p.perdidas_calidad),
                            backgroundColor: 'rgba(239, 68, 68, 0.8)',
                            borderRadius: 4
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { labels: { color: '#cbd5e1' } } },
                    scales: {
                        x: { ticks: { color: '#94a3b8' }, grid: { display: false } },
                        y: { ticks: { color: '#cbd5e1' }, grid: { color: 'rgba(148, 163, 184, 0.1)' } }
                    }
                }
            });
        }
    }
}
