import { icon } from '../icons.js';

const formatPEN = (val) => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(val || 0);

export function renderTabSystemVsManual(container, data) {
    const comp = data?.metricas_avanzadas?.sistema_vs_manual;
    if (!comp || !comp.comparativa) {
        container.innerHTML = `<div class="card" style="margin-top: 1rem;"><p style="color: var(--text-muted);">No hay datos suficientes para generar el cuadro comparativo.</p></div>`;
        return;
    }

    container.innerHTML = `
        <div style="margin-top: 1rem;">
            <!-- Tarjetas de Impacto -->
            <div class="kpi-grid" style="margin-bottom: 1.5rem;">
                <div class="card kpi-card">
                    <span class="kpi-label" style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('clock', { size: 16, color: '#38bdf8' })}
                        <span>Tiempo Ahorrado</span>
                    </span>
                    <span class="kpi-value" style="color: #38bdf8;">${comp.horas_ahorradas} hrs</span>
                    <span class="kpi-footer">Frente al registro manual en papel/Excel</span>
                </div>

                <div class="card kpi-card">
                    <span class="kpi-label" style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('dollar', { size: 16, color: '#34d399' })}
                        <span>Ahorro Operativo Estimado</span>
                    </span>
                    <span class="kpi-value" style="color: #34d399;">${formatPEN(comp.ahorro_operativo_soles)}</span>
                    <span class="kpi-footer">En ${comp.total_lotes_evaluados} lotes procesados</span>
                </div>

                <div class="card kpi-card">
                    <span class="kpi-label" style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('check-circle', { size: 16, color: '#10b981' })}
                        <span>Exactitud con el Sistema</span>
                    </span>
                    <span class="kpi-value" style="color: #10b981;">${comp.exactitud_sistema_pct}%</span>
                    <span class="kpi-footer">vs ~${comp.exactitud_manual_estimada_pct}% en trabajo manual</span>
                </div>
            </div>

            <!-- Cuadro Comparativo -->
            <div class="card">
                <h3 style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.4rem;">
                    ${icon('trending-up', { size: 20, color: '#818cf8' })}
                    <span>Cuadro Comparativo: Sistema vs. Trabajo Manual</span>
                </h3>
                <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 1.25rem;">
                    Comparación directa de cómo mejora el control del almacén con el sistema frente a la gestión tradicional en papel o planillas.
                </p>

                <div class="table-responsive">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th style="width: 22%;">Área Evaluada</th>
                                <th style="width: 26%; color: #f87171;">Trabajo Manual (Mano Humana)</th>
                                <th style="width: 26%; color: #34d399;">Con el Sistema Valer's</th>
                                <th style="width: 26%; color: #a5b4fc;">Mejora Obtenida</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${comp.comparativa.map(row => `
                                <tr>
                                    <td><strong>${row.aspecto}</strong></td>
                                    <td style="color: var(--text-muted);">${row.manual}</td>
                                    <td style="color: #e2e8f0;">${row.sistema}</td>
                                    <td><strong style="color: #818cf8;">${row.beneficio}</strong></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
}
