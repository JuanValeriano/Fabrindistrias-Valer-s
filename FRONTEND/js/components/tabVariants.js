import { icon } from '../icons.js';

let varChart = null;

export function renderTabVariants(container, data) {
    const variants = data.variantes_filtradas || [];

    container.innerHTML = `
        <div class="card" style="margin-top: 1rem; margin-bottom: 2rem;">
            <h3 style="display: flex; align-items: center; gap: 0.5rem;">
                ${icon('git-branch', { size: 20, color: '#818cf8' })}
                <span>Análisis de Variantes de Proceso</span>
            </h3>
            <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 1.5rem;">
                Una <strong>variante</strong> representa una ruta secuencial específica de actividades seguida por los lotes de principio a fin.
            </p>
            
            <div class="kpi-grid" style="margin-bottom: 1.5rem;">
                <div class="card kpi-card" style="background-color: rgba(15, 23, 42, 0.6);">
                    <span class="kpi-label" style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('git-branch', { size: 16, color: '#818cf8' })}
                        <span>Variantes Únicas Descubiertas</span>
                    </span>
                    <span class="kpi-value">${variants.length}</span>
                    <span class="kpi-footer">Rutas diferentes identificadas en la ejecución</span>
                </div>
            </div>
            
            <div class="table-responsive" style="margin-bottom: 2rem;">
                <table>
                    <thead>
                        <tr>
                            <th>ID Variante</th>
                            <th>Secuencia de Actividades</th>
                            <th>Casos</th>
                            <th>Cobertura (%)</th>
                        </tr>
                    </thead>
                    <tbody id="variants-table-body">
                        ${variants.map(v => `
                            <tr>
                                <td style="font-weight: 700; color: #a5b4fc;">${v.id}</td>
                                <td style="font-size: 0.85rem;">${v.actividades}</td>
                                <td>${v.casos}</td>
                                <td><span class="badge badge-primary">${v.cobertura}%</span></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            
            <div class="chart-container" style="height: 350px; margin-bottom: 1.5rem;">
                <div class="chart-title" style="display: flex; align-items: center; gap: 0.4rem;">
                    ${icon('bar-chart', { size: 16, color: '#818cf8' })}
                    <span>Distribución de Cobertura por Variante</span>
                </div>
                <div class="chart-wrapper">
                    <canvas id="chart-variants-coverage"></canvas>
                </div>
            </div>
            
            ${data && data.interpretaciones && data.interpretaciones.variantes ? `
            <div class="business-interpretation" style="padding: 1.25rem; background-color: rgba(15, 23, 42, 0.6); border: 1px solid var(--border-color); border-left: 4px solid var(--primary); border-radius: var(--border-radius);">
                <h4 style="margin-top: 0; color: #a5b4fc; display: flex; align-items: center; gap: 0.5rem; font-size: 1rem; font-weight: 600; margin-bottom: 0.5rem;">
                    ${icon('sparkles', { size: 16, color: '#818cf8' })}
                    <span>Interpretación de Variantes</span>
                </h4>
                <p style="margin-bottom: 0; font-size: 0.95rem; line-height: 1.6; color: var(--text-main);">${data.interpretaciones.variantes}</p>
            </div>
            ` : ''}
        </div>
    `;

    if (varChart) varChart.destroy();

    const varCtx = document.getElementById('chart-variants-coverage').getContext('2d');
    const varLabels = variants.map(v => v.id);
    const varValues = variants.map(v => v.cobertura);

    varChart = new Chart(varCtx, {
        type: 'bar',
        data: {
            labels: varLabels,
            datasets: [{
                label: 'Cobertura (%)',
                data: varValues,
                backgroundColor: '#818cf8',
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
                x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
                y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } }
            }
        }
    });
}
