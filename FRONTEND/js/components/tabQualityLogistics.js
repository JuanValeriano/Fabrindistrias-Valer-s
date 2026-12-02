import { icon } from '../icons.js';

let charts = {
    qualityChart: null,
    stagesChart: null
};

export function renderTabQualityLogistics(container, data) {
    const m = data?.metricas_avanzadas;
    if (!m || !m.calidad) {
        container.innerHTML = `<div class="card" style="margin-top: 1rem;"><p style="color: var(--text-muted);">No hay datos disponibles para calcular indicadores de calidad e inventarios.</p></div>`;
        return;
    }

    const cal = m.calidad;
    const log = m.logistica;
    const inv = m.inventarios;

    const invColor = inv.exactitud_inventarios_pct >= 95 ? '#10b981' : (inv.exactitud_inventarios_pct >= 85 ? '#f59e0b' : '#ef4444');

    container.innerHTML = `
        <div style="margin-top: 1rem;">
            <!-- Resumen KPIs -->
            <div class="kpi-grid" style="margin-bottom: 1.5rem;">
                <div class="card kpi-card">
                    <span class="kpi-label" style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('check-circle', { size: 16, color: '#10b981' })}
                        <span>Aprobados a la Primera</span>
                    </span>
                    <span class="kpi-value" style="color: #10b981;">${cal.tasa_aprobacion_primera}%</span>
                    <span class="kpi-footer">${cal.aprobados_primera} de ${cal.total_lotes} lotes sin fallas</span>
                </div>

                <div class="card kpi-card">
                    <span class="kpi-label" style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('clock', { size: 16, color: '#38bdf8' })}
                        <span>Entregas a Tiempo y Completas</span>
                    </span>
                    <span class="kpi-value" style="color: #38bdf8;">${log.tasa_entregas_tiempo_completas}%</span>
                    <span class="kpi-footer">${log.entregas_tiempo_completas} lotes dentro del plazo y aprobados</span>
                </div>

                <div class="card kpi-card">
                    <span class="kpi-label" style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('package', { size: 16, color: invColor })}
                        <span>Exactitud de Inventarios</span>
                    </span>
                    <span class="kpi-value" style="color: ${invColor};">${inv.exactitud_inventarios_pct}%</span>
                    <span class="kpi-footer">Estado: <strong>${inv.nivel_confiabilidad}</strong> (${inv.lotes_sin_discrepancia} lotes sin fallas)</span>
                </div>

                <div class="card kpi-card">
                    <span class="kpi-label" style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('refresh', { size: 16, color: '#f59e0b' })}
                        <span>Lotes con Reproceso</span>
                    </span>
                    <span class="kpi-value" style="color: #f59e0b;">${cal.tasa_reproceso}%</span>
                    <span class="kpi-footer">${cal.lotes_reproceso} lotes revisados más de una vez</span>
                </div>
            </div>

            <!-- Gráficos: Calidad y Tiempos por Etapa -->
            <div class="charts-grid" style="margin-bottom: 1.5rem;">
                <div class="chart-container" style="height: auto;">
                    <div class="chart-title" style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('shield-check', { size: 15, color: '#818cf8' })}
                        <span>Control de Calidad</span>
                    </div>
                    <div class="chart-wrapper" style="height: 250px;">
                        <canvas id="chart-quality-states"></canvas>
                    </div>
                </div>

                <div class="chart-container" style="height: auto;">
                    <div class="chart-title" style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('activity', { size: 15, color: '#38bdf8' })}
                        <span>Demora Promedio por Etapa (Horas)</span>
                    </div>
                    <div class="chart-wrapper" style="height: 250px;">
                        <canvas id="chart-logistics-stages"></canvas>
                    </div>
                </div>
            </div>

            <!-- Tablas: Calidad por Proveedor y Exactitud por Categoría -->
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(360px, 1fr)); gap: 1.5rem; margin-bottom: 1.5rem;">
                <div class="card">
                    <h3 style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1rem;">
                        ${icon('factory', { size: 18, color: '#818cf8' })}
                        <span>Calidad por Proveedor</span>
                    </h3>
                    <div class="table-responsive">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Proveedor</th>
                                    <th>Lotes</th>
                                    <th>Con Fallas</th>
                                    <th>Aprobación</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${cal.proveedores_calidad.map(p => `
                                    <tr>
                                        <td><strong>${p.proveedor}</strong></td>
                                        <td>${p.total_lotes}</td>
                                        <td><span style="color: ${p.con_fallas > 0 ? '#f87171' : '#34d399'};">${p.con_fallas}</span></td>
                                        <td><strong>${p.porcentaje_aprobacion}%</strong></td>
                                    </tr>
                                `).join('') || '<tr><td colspan="4">Sin datos</td></tr>'}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="card">
                    <h3 style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1rem;">
                        ${icon('layers', { size: 18, color: '#34d399' })}
                        <span>Exactitud de Inventarios por Categoría</span>
                    </h3>
                    <div class="table-responsive">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Categoría</th>
                                    <th>Lotes</th>
                                    <th>Exactitud</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${inv.exactitud_por_categoria.map(c => `
                                    <tr>
                                        <td><strong>${c.categoria}</strong></td>
                                        <td>${c.total_lotes}</td>
                                        <td>
                                            <span style="color: ${c.exactitud_pct >= 95 ? '#34d399' : (c.exactitud_pct >= 85 ? '#fbbf24' : '#f87171')}; font-weight: 600;">
                                                ${c.exactitud_pct}%
                                            </span>
                                        </td>
                                    </tr>
                                `).join('') || '<tr><td colspan="3">Sin datos</td></tr>'}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- Rendimiento Logístico por Turno y Prioridad -->
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(360px, 1fr)); gap: 1.5rem;">
                <div class="card">
                    <h3 style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1rem;">
                        ${icon('clock', { size: 18, color: '#f59e0b' })}
                        <span>Rendimiento por Turno</span>
                    </h3>
                    <div class="table-responsive">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Turno</th>
                                    <th>Lotes</th>
                                    <th>Movimientos</th>
                                    <th>Tiempo Promedio</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${log.rendimiento_turnos.map(t => `
                                    <tr>
                                        <td><strong>${t.turno}</strong></td>
                                        <td>${t.total_lotes}</td>
                                        <td>${t.total_eventos}</td>
                                        <td>${t.tiempo_promedio_horas} hrs</td>
                                    </tr>
                                `).join('') || '<tr><td colspan="4">Sin datos</td></tr>'}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="card">
                    <h3 style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1rem;">
                        ${icon('zap', { size: 18, color: '#38bdf8' })}
                        <span>Tiempos según Prioridad</span>
                    </h3>
                    <div class="table-responsive">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Prioridad</th>
                                    <th>Lotes</th>
                                    <th>Tiempo Promedio</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${log.comparativa_prioridad.map(pr => `
                                    <tr>
                                        <td><strong>${pr.prioridad}</strong></td>
                                        <td>${pr.total_lotes}</td>
                                        <td>${pr.tiempo_promedio_horas} hrs</td>
                                    </tr>
                                `).join('') || '<tr><td colspan="3">Sin datos</td></tr>'}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    `;

    if (typeof Chart !== 'undefined') {
        const ctxQual = document.getElementById('chart-quality-states');
        if (ctxQual) {
            if (charts.qualityChart) charts.qualityChart.destroy();
            const labels = Object.keys(cal.estados_distribucion);
            const values = Object.values(cal.estados_distribucion);
            charts.qualityChart = new Chart(ctxQual, {
                type: 'doughnut',
                data: {
                    labels: labels,
                    datasets: [{
                        data: values,
                        backgroundColor: ['#10b981', '#f59e0b', '#ef4444', '#6366f1', '#64748b'],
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

        const ctxStg = document.getElementById('chart-logistics-stages');
        if (ctxStg) {
            if (charts.stagesChart) charts.stagesChart.destroy();
            charts.stagesChart = new Chart(ctxStg, {
                type: 'bar',
                data: {
                    labels: log.tiempo_por_etapa.map(e => e.etapa),
                    datasets: [{
                        label: 'Horas promedio',
                        data: log.tiempo_por_etapa.map(e => e.promedio_horas),
                        backgroundColor: 'rgba(56, 189, 248, 0.75)',
                        borderRadius: 4
                    }]
                },
                options: {
                    indexAxis: 'y',
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148, 163, 184, 0.1)' } },
                        y: { ticks: { color: '#cbd5e1', font: { size: 11 } }, grid: { display: false } }
                    }
                }
            });
        }
    }
}
