import { icon } from '../icons.js';

let slaChart = null;

export function renderTabSLA(container, data) {
    const stats = data.ciclo_stats || {};
    const alert = data.sla_alert || {};
    const histograma = data.histograma || { categorias: [], cantidades: [] };
    const slowestCases = data.slowest_cases || [];

    if (!stats.promedio) {
        container.innerHTML = `
            <div class="alert alert-warning" style="margin-top: 1rem;">
                <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                    ${icon('alert-triangle', { size: 18, color: '#f59e0b' })}
                    <h4 style="margin: 0;">Sin Datos de Tiempo</h4>
                </div>
                <p>No se encontraron suficientes datos temporales para calcular los tiempos de ciclo en el subconjunto de datos filtrados.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <div class="card" style="margin-top: 1rem; margin-bottom: 2rem;">
            <h3 style="display: flex; align-items: center; gap: 0.5rem;">
                ${icon('clock', { size: 20, color: '#818cf8' })}
                <span>Análisis de Tiempos de Ciclo (Cycle Time)</span>
            </h3>
            <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 1.5rem;">
                El tiempo de ciclo mide la duración total de un caso, desde su primera actividad hasta la última registrada.
            </p>
            
            <div class="kpi-grid">
                <div class="card kpi-card" style="background-color: rgba(15, 23, 42, 0.6);">
                    <span class="kpi-label" style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('clock', { size: 15, color: '#818cf8' })}
                        <span>Duración Promedio</span>
                    </span>
                    <span class="kpi-value">${stats.promedio} hrs</span>
                </div>
                <div class="card kpi-card" style="background-color: rgba(15, 23, 42, 0.6);">
                    <span class="kpi-label" style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('target', { size: 15, color: '#38bdf8' })}
                        <span>Duración Mediana</span>
                    </span>
                    <span class="kpi-value">${stats.mediana} hrs</span>
                </div>
                <div class="card kpi-card" style="background-color: rgba(15, 23, 42, 0.6);">
                    <span class="kpi-label" style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('zap', { size: 15, color: '#34d399' })}
                        <span>Duración Mínima</span>
                    </span>
                    <span class="kpi-value">${stats.minima} hrs</span>
                </div>
                <div class="card kpi-card" style="background-color: rgba(15, 23, 42, 0.6);">
                    <span class="kpi-label" style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('alert-triangle', { size: 15, color: '#f87171' })}
                        <span>Duración Máxima</span>
                    </span>
                    <span class="kpi-value">${stats.maxima} hrs</span>
                </div>
            </div>
            
            <div class="divider"></div>
            
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 1.5rem; margin-top: 1.5rem;">
                <div style="display: flex; flex-direction: column;">
                    <h3 style="font-size: 1.05rem;">Cumplimiento de SLA Operativo</h3>
                    <div class="card kpi-card" style="margin-top: 0.75rem; background-color: rgba(15, 23, 42, 0.6); flex-grow: 1;">
                        <span class="kpi-label">Tasa de Cumplimiento Global</span>
                        <span class="kpi-value" style="color: ${data.sla_cumplimiento === 100 ? 'var(--success)' : '#f59e0b'};">
                            ${data.sla_cumplimiento}%
                        </span>
                        <span class="kpi-footer" style="color: var(--text-muted);">
                            Meta: ${alert.meta_horas} hrs de ciclo por lote
                        </span>
                    </div>
                </div>
                
                <div>
                    <h3 style="font-size: 1.05rem;">Distribución de Duraciones (Frecuencia)</h3>
                    <div class="chart-container" style="height: 220px; border: none; padding: 0; background: none; margin-top: 0.75rem;">
                        <canvas id="chart-sla-histogram"></canvas>
                    </div>
                </div>
            </div>
            
            ${data && data.interpretaciones && data.interpretaciones.tiempos_ciclo ? `
            <div class="business-interpretation" style="margin-top: 1.5rem; padding: 1.25rem; background-color: rgba(15, 23, 42, 0.6); border: 1px solid var(--border-color); border-left: 4px solid var(--primary); border-radius: var(--border-radius);">
                <h4 style="margin-top: 0; color: #a5b4fc; display: flex; align-items: center; gap: 0.5rem; font-size: 1rem; font-weight: 600; margin-bottom: 0.5rem;">
                    ${icon('sparkles', { size: 16, color: '#818cf8' })}
                    <span>Interpretación del SLA y Tiempos de Ciclo</span>
                </h4>
                <p style="margin-bottom: 0; font-size: 0.95rem; line-height: 1.6; color: var(--text-main);">${data.interpretaciones.tiempos_ciclo}</p>
            </div>
            ` : ''}
            
            <div class="divider"></div>
            
            <h3 style="display: flex; align-items: center; gap: 0.5rem; margin-top: 1.5rem;">
                ${icon('alert-circle', { size: 18, color: '#f87171' })}
                <span>Top 10 Casos con Mayor Desviación Temporal</span>
            </h3>
            <p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 1rem;">
                Listado de los lotes que registraron mayor tiempo de permanencia en el flujo.
            </p>
            
            <div class="table-responsive">
                <table>
                    <thead>
                        <tr>
                            <th>ID Caso</th>
                            <th>Fecha Inicio</th>
                            <th>Fecha Fin</th>
                            <th>Duración Total</th>
                            <th>Estado SLA</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${slowestCases.map(c => `
                            <tr>
                                <td style="font-weight: 600; color: #a5b4fc;">${c.id_caso}</td>
                                <td>${c.inicio}</td>
                                <td>${c.fin}</td>
                                <td style="font-weight: 700;">${c.duracion}</td>
                                <td>
                                    <span class="badge ${c.status === 'Cumple SLA' ? 'badge-success' : 'badge-danger'}" style="display: inline-flex; align-items: center; gap: 0.25rem;">
                                        ${icon(c.status === 'Cumple SLA' ? 'check-circle' : 'alert-circle', { size: 12, color: 'currentColor' })}
                                        <span>${c.status}</span>
                                    </span>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            
            ${data && data.interpretaciones && data.interpretaciones.lotes_criticos ? `
            <div class="business-interpretation" style="margin-top: 1.5rem; padding: 1.25rem; background-color: rgba(15, 23, 42, 0.6); border: 1px solid var(--border-color); border-left: 4px solid var(--error); border-radius: var(--border-radius);">
                <h4 style="margin-top: 0; color: #ef4444; display: flex; align-items: center; gap: 0.5rem; font-size: 1rem; font-weight: 600; margin-bottom: 0.5rem;">
                    ${icon('sparkles', { size: 16, color: '#ef4444' })}
                    <span>Interpretación de Lotes Críticos</span>
                </h4>
                <p style="margin-bottom: 0; font-size: 0.95rem; line-height: 1.6; color: var(--text-main);">${data.interpretaciones.lotes_criticos}</p>
            </div>
            ` : ''}
        </div>
    `;

    if (slaChart) slaChart.destroy();

    const slaCtx = document.getElementById('chart-sla-histogram').getContext('2d');

    slaChart = new Chart(slaCtx, {
        type: 'bar',
        data: {
            labels: histograma.categorias,
            datasets: [{
                label: 'Cantidad',
                data: histograma.cantidades,
                backgroundColor: '#ef4444',
                borderRadius: 4,
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { size: 9 } } },
                y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8', font: { size: 9 } } }
            }
        }
    });
}
