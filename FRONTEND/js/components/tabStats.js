import { api } from '../api.js';
import { icon } from '../icons.js';
import { parseMarkdown } from './dashboard.js';

let charts = {
    actChart: null,
    empChart: null,
    timeChart: null
};

export function renderTabStats(container, data, showToast) {
    container.innerHTML = `
        <div class="card" style="margin-top: 1rem; margin-bottom: 2rem;">
            <h3 style="display: flex; align-items: center; gap: 0.5rem;">
                ${icon('bar-chart', { size: 20, color: '#818cf8' })}
                <span>Indicadores de Eficiencia Operativa</span>
            </h3>
            <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 1.5rem;">
                Analiza las cargas de trabajo, distribución de actividades y fluctuaciones del volumen en el tiempo.
            </p>
            
            <div class="charts-grid">
                <div class="chart-container" style="height: auto;">
                    <div class="chart-title" style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('layers', { size: 15, color: '#818cf8' })}
                        <span>Frecuencia de Actividades</span>
                    </div>
                    <div class="chart-wrapper" style="height: 280px;">
                        <canvas id="chart-activities"></canvas>
                    </div>
                    ${data && data.interpretaciones && data.interpretaciones.frecuencia_actividades ? `
                    <div class="business-interpretation" style="margin-top: 1rem; padding: 0.75rem 1rem; background-color: rgba(15, 23, 42, 0.6); border: 1px solid var(--border-color); border-left: 3px solid var(--primary); border-radius: var(--border-radius); font-size: 0.875rem; line-height: 1.5; color: var(--text-main);">
                        ${data.interpretaciones.frecuencia_actividades}
                    </div>
                    ` : ''}
                </div>
                
                <div class="chart-container" style="height: auto;">
                    <div class="chart-title" style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('users', { size: 15, color: '#818cf8' })}
                        <span>Carga de Trabajo por Empleado</span>
                    </div>
                    <div class="chart-wrapper" style="height: 280px;">
                        <canvas id="chart-employees"></canvas>
                    </div>
                    ${data && data.interpretaciones && data.interpretaciones.carga_empleados ? `
                    <div class="business-interpretation" style="margin-top: 1rem; padding: 0.75rem 1rem; background-color: rgba(15, 23, 42, 0.6); border: 1px solid var(--border-color); border-left: 3px solid #f59e0b; border-radius: var(--border-radius); font-size: 0.875rem; line-height: 1.5; color: var(--text-main);">
                        ${data.interpretaciones.carga_empleados}
                    </div>
                    ` : ''}
                </div>
            </div>
            
            <div class="chart-container" style="height: auto; margin-top: 1.5rem;">
                <div class="chart-title" style="display: flex; align-items: center; gap: 0.4rem;">
                    ${icon('trending-up', { size: 16, color: '#34d399' })}
                    <span>Volumen de Eventos en el Tiempo</span>
                </div>
                <div class="chart-wrapper" style="height: 280px;">
                    <canvas id="chart-timeline"></canvas>
                </div>
                ${data && data.interpretaciones && data.interpretaciones.evolucion_temporal ? `
                <div class="business-interpretation" style="margin-top: 1rem; padding: 0.75rem 1rem; background-color: rgba(15, 23, 42, 0.6); border: 1px solid var(--border-color); border-left: 3px solid var(--success); border-radius: var(--border-radius); font-size: 0.875rem; line-height: 1.5; color: var(--text-main);">
                    ${data.interpretaciones.evolucion_temporal}
                </div>
                ` : ''}
            </div>
        </div>
        
        <!-- Gemini Interpretation Section -->
        <div class="card" style="margin-bottom: 2rem; border-left: 4px solid var(--primary);">
            <h3 style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                ${icon('sparkles', { size: 18, color: '#818cf8' })}
                <span>Interpretación Asistida con Inteligencia Artificial (Gemini)</span>
            </h3>
            <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 1.25rem;">
                Genera un informe explicativo sin tecnicismos sobre los patrones observados en las gráficas de rendimiento.
            </p>
            
            <button class="btn btn-primary" id="btn-interpret-stats" style="display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem;">
                ${icon('sparkles', { size: 16 })}
                <span>Explicar Gráficos con Gemini AI</span>
            </button>
            
            <div id="gemini-stats-container" style="margin-top: 1.5rem; display: none;"></div>
        </div>
    `;

    if (charts.actChart) charts.actChart.destroy();
    if (charts.empChart) charts.empChart.destroy();
    if (charts.timeChart) charts.timeChart.destroy();

    const actCtx = document.getElementById('chart-activities').getContext('2d');
    const actCounts = data.act_counts || {};
    const actLabels = Object.keys(actCounts);
    const actValues = Object.values(actCounts);

    charts.actChart = new Chart(actCtx, {
        type: 'bar',
        data: {
            labels: actLabels,
            datasets: [{
                label: 'Cantidad',
                data: actValues,
                backgroundColor: '#6366f1',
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

    const empCtx = document.getElementById('chart-employees').getContext('2d');
    const empCounts = data.emp_counts || {};
    const empLabels = Object.keys(empCounts);
    const empValues = Object.values(empCounts);

    charts.empChart = new Chart(empCtx, {
        type: 'bar',
        data: {
            labels: empLabels,
            datasets: [{
                label: 'Cantidad',
                data: empValues,
                backgroundColor: '#f59e0b',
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

    const timeCtx = document.getElementById('chart-timeline').getContext('2d');
    const timeCounts = data.time_counts || {};
    const timeLabels = Object.keys(timeCounts);
    const timeValues = Object.values(timeCounts);

    charts.timeChart = new Chart(timeCtx, {
        type: 'line',
        data: {
            labels: timeLabels,
            datasets: [{
                label: 'Eventos',
                data: timeValues,
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                fill: true,
                tension: 0.3,
                borderWidth: 2,
                pointRadius: 3,
                pointBackgroundColor: '#10b981'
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

    const btnInterpret = document.getElementById('btn-interpret-stats');
    const containerGemini = document.getElementById('gemini-stats-container');

    btnInterpret.addEventListener('click', async () => {
        btnInterpret.disabled = true;
        btnInterpret.innerHTML = `${icon('refresh', { size: 16, class: 'spin' })} Explicando gráficas con Gemini...`;
        containerGemini.style.display = 'block';
        containerGemini.innerHTML = `
            <div class="spinner-container" style="padding: 1.5rem 0;">
                <div class="spinner" style="width: 28px; height: 28px;"></div>
                <span class="spinner-text">Gemini AI está analizando las tendencias estadísticas...</span>
            </div>
        `;

        try {
            const reqPayload = {
                act_counts: data.act_counts,
                emp_counts: data.emp_counts,
                time_counts: data.time_counts,
                contexto_negocio: data.contexto_negocio
            };

            const res = await api.getGeminiStatsInsights(reqPayload);
            containerGemini.innerHTML = `
                <div class="alert alert-info" style="border: none; margin-bottom: 0;">
                    <div style="font-size: 0.95rem; line-height: 1.6;">
                        ${parseMarkdown(res.insights)}
                    </div>
                </div>
            `;
        } catch (error) {
            containerGemini.innerHTML = `
                <p style="color: var(--error);">${icon('alert-circle', { size: 16, color: 'var(--error)' })} Error al conectar con la API de Gemini: ${error.message}</p>
            `;
        } finally {
            btnInterpret.disabled = false;
            btnInterpret.innerHTML = `${icon('sparkles', { size: 16 })} <span>Explicar Gráficos con Gemini AI</span>`;
        }
    });
}
