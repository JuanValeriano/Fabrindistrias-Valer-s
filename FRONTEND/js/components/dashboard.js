import { api } from '../api.js';
import { icon } from '../icons.js';
import { renderTabs } from './tabs.js';
import { renderTabProcessMap } from './tabProcessMap.js';
import { renderTabStats } from './tabStats.js';
import { renderTabVariants } from './tabVariants.js';
import { renderTabSLA } from './tabSLA.js';
import { renderTabHandover } from './tabHandover.js';
import { renderTabRawData } from './tabRawData.js';
import { renderTabQualityLogistics } from './tabQualityLogistics.js';
import { renderTabEconomicsMaterials } from './tabEconomicsMaterials.js';
import { renderTabSystemVsManual } from './tabSystemVsManual.js';

export function parseMarkdown(text) {
    if (!text) return '';
    let html = text
        .replace(/### (.*)/g, '<h3>$1</h3>')
        .replace(/## (.*)/g, '<h2>$1</h2>')
        .replace(/# (.*)/g, '<h1>$1</h1>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/^- (.*)/gm, '<li>$1</li>')
        .replace(/\r\n/g, '<br>')
        .replace(/\n\n/g, '<br><br>')
        .replace(/\n/g, '<br>');

    if (html.includes('<li>')) {
        html = html.replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>');
    }
    return html;
}

export function renderDashboard(container, data, id_ejecucion, currentFilters, showToast) {
    if (data.empty) {
        container.innerHTML = `
            <div class="alert alert-danger" style="margin-top: 2rem;">
                <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                    ${icon('alert-triangle', { size: 20, color: 'var(--error)' })}
                    <h4 style="margin: 0;">No hay datos para mostrar</h4>
                </div>
                <p>No se encontraron registros de eventos para los filtros seleccionados. Intenta ampliar el rango de fechas, marcar más operarios en el panel lateral o cambiar la variante seleccionada.</p>
            </div>
        `;
        return;
    }

    const kpis = data.kpis;
    const alert = data.sla_alert;

    const costoFormateado = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(kpis.costo_total);

    let alertHtml = '';
    if (alert.num_retrasados > 0) {
        alertHtml = `
            <div class="alert alert-danger">
                <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                    ${icon('alert-triangle', { size: 20, color: 'var(--error)' })}
                    <h4 style="margin: 0;">ALERTA DE DESEMPEÑO: ${alert.num_retrasados} lotes superaron la meta operativa de ${alert.meta_horas} horas</h4>
                </div>
                <blockquote>
                    <div style="display: flex; align-items: center; gap: 0.4rem; margin-bottom: 0.25rem;">
                        ${icon('sparkles', { size: 15, color: '#f59e0b' })}
                        <strong>Diagnóstico del Sistema:</strong>
                    </div>
                    El <strong>${alert.porcentaje_critico}%</strong> de los procesos analizados rompen la meta de tiempo establecida. 
                    El tiempo de ciclo promedio de estos lotes críticos es de <strong>${alert.promedio_retraso} horas</strong>. 
                    Recomendamos examinar el <strong>Mapa de Procesos</strong> en la pestaña inferior para identificar la actividad de retención.
                </blockquote>
            </div>
        `;
    } else {
        alertHtml = `
            <div class="alert alert-success">
                <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                    ${icon('check-circle', { size: 20, color: 'var(--success)' })}
                    <h4 style="margin: 0;">PROCESO SALUDABLE: Todos los lotes cumplen con la meta operativa de ${alert.meta_horas} horas</h4>
                </div>
                <p>No se detectan cuellos de botella críticos a nivel general en los lotes filtrados.</p>
            </div>
        `;
    }

    container.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; margin-bottom: 1.25rem; gap: 1rem;">
            <div>
                <h1 style="display: flex; align-items: center; gap: 0.6rem;">
                    ${icon('bar-chart', { size: 24, color: '#818cf8' })}
                    <span>Cuadro de Mando de Procesos</span>
                </h1>
                <p class="subtitle" style="margin-bottom: 0;">Visualiza y analiza el flujo de inventario, tiempos y cuellos de botella.</p>
            </div>
            <div style="display: flex; gap: 0.75rem; align-items: center;">
                <button class="btn btn-primary" id="btn-export-pdf" style="display: flex; align-items: center; gap: 0.5rem; padding: 0.6rem 1.2rem; font-size: 0.9rem;">
                    ${icon('file-text', { size: 16 })}
                    <span>Exportar PDF</span>
                </button>
                <button class="btn btn-secondary" id="btn-export-docx" style="display: flex; align-items: center; gap: 0.5rem; padding: 0.6rem 1.2rem; font-size: 0.9rem;">
                    ${icon('download', { size: 16 })}
                    <span>Exportar Word</span>
                </button>
            </div>
        </div>
        
        <!-- KPIs Grid -->
        <div class="kpi-grid">
            <div class="card kpi-card">
                <span class="kpi-label" style="display: flex; align-items: center; gap: 0.4rem;">
                    ${icon('package', { size: 16, color: '#818cf8' })}
                    <span>Total Lotes Procesados</span>
                </span>
                <span class="kpi-value">${kpis.total_lotes}</span>
                <span class="kpi-footer">Lotes únicos en base de datos</span>
            </div>
            <div class="card kpi-card">
                <span class="kpi-label" style="display: flex; align-items: center; gap: 0.4rem;">
                    ${icon('activity', { size: 16, color: '#38bdf8' })}
                    <span>Total Eventos Registrados</span>
                </span>
                <span class="kpi-value">${kpis.total_eventos}</span>
                <span class="kpi-footer">Transacciones del historial de ejecución</span>
            </div>
            <div class="card kpi-card">
                <span class="kpi-label" style="display: flex; align-items: center; gap: 0.4rem;">
                    ${icon('dollar', { size: 16, color: '#34d399' })}
                    <span>Costo Acumulado Total</span>
                </span>
                <span class="kpi-value">${costoFormateado}</span>
                <span class="kpi-footer">Valorización monetaria de lotes</span>
            </div>
        </div>
        
        <!-- SLA Alerts -->
        ${alertHtml}
        
        <!-- Cerebro Analítico Gemini -->
        <div class="card" style="margin-bottom: 2rem; border-left: 4px solid var(--primary);">
            <h3 style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
                ${icon('sparkles', { size: 18, color: '#818cf8' })}
                <span>Análisis Asistido con Inteligencia Artificial (Gemini)</span>
            </h3>
            <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 1.25rem;">
                Genera un diagnóstico ejecutivo automático para identificar la raíz de las desviaciones y optimizar los flujos.
            </p>
            
            <button class="btn btn-secondary" id="btn-generate-insights" style="display: inline-flex; align-items: center; gap: 0.5rem;">
                ${icon('sparkles', { size: 16 })}
                <span>Explicar Resultados con Gemini AI</span>
            </button>
            
            <div id="gemini-insights-container" style="margin-top: 1.5rem; display: none;"></div>
        </div>
        
        <!-- Tabs Section -->
        <div class="tabs-navigation">
            <button class="tab-btn active" data-tab="tab-process-map">
                ${icon('map', { size: 16 })}
                <span>Mapa de Procesos Real</span>
            </button>
            <button class="tab-btn" data-tab="tab-stats">
                ${icon('bar-chart', { size: 16 })}
                <span>Análisis Estadístico</span>
            </button>
            <button class="tab-btn" data-tab="tab-variants">
                ${icon('git-branch', { size: 16 })}
                <span>Análisis de Variantes</span>
            </button>
            <button class="tab-btn" data-tab="tab-sla">
                ${icon('clock', { size: 16 })}
                <span>Tiempos de Ciclo y SLA</span>
            </button>
            <button class="tab-btn" data-tab="tab-quality-logistics">
                ${icon('shield-check', { size: 16 })}
                <span>Calidad e Inventarios</span>
            </button>
            <button class="tab-btn" data-tab="tab-economics-materials">
                ${icon('dollar', { size: 16 })}
                <span>Costos y Materiales</span>
            </button>
            <button class="tab-btn" data-tab="tab-system-vs-manual">
                ${icon('trending-up', { size: 16 })}
                <span>Sistema vs. Manual</span>
            </button>
            <button class="tab-btn" data-tab="tab-handover">
                ${icon('users', { size: 16 })}
                <span>Matriz de Traspaso (SNA)</span>
            </button>
            <button class="tab-btn" data-tab="tab-raw-data">
                ${icon('table', { size: 16 })}
                <span>Datos Crudos</span>
            </button>
        </div>
        
        <!-- Tab Content Containers -->
        <div class="tab-panel active" id="tab-process-map"></div>
        <div class="tab-panel" id="tab-stats"></div>
        <div class="tab-panel" id="tab-variants"></div>
        <div class="tab-panel" id="tab-sla"></div>
        <div class="tab-panel" id="tab-quality-logistics"></div>
        <div class="tab-panel" id="tab-economics-materials"></div>
        <div class="tab-panel" id="tab-system-vs-manual"></div>
        <div class="tab-panel" id="tab-handover"></div>
        <div class="tab-panel" id="tab-raw-data"></div>
    `;

    const geminiBtn = document.getElementById('btn-generate-insights');
    const geminiContainer = document.getElementById('gemini-insights-container');

    if (geminiBtn && geminiContainer) {
        geminiBtn.addEventListener('click', async () => {
            geminiBtn.disabled = true;
            geminiBtn.innerHTML = `
                ${icon('refresh', { size: 16, class: 'spin' })}
                <span>Analizando salud del proceso...</span>
            `;
            geminiContainer.style.display = 'block';
            geminiContainer.innerHTML = `
                <div class="spinner-container" style="padding: 1.5rem 0;">
                    <div class="spinner" style="width: 28px; height: 28px;"></div>
                    <span class="spinner-text">Gemini AI está analizando los cuellos de botella...</span>
                </div>
            `;

            try {
                const reqPayload = {
                    total_lotes: kpis.total_lotes,
                    meta_horas: alert.meta_horas,
                    num_retrasados: alert.num_retrasados,
                    porcentaje_critico: alert.porcentaje_critico,
                    promedio_retraso: alert.promedio_retraso,
                    contexto_negocio: data.contexto_negocio
                };

                const res = await api.getGeminiInsights(reqPayload);
                geminiContainer.innerHTML = `
                    <div class="alert alert-info" style="border: none; margin-bottom: 0;">
                        <div style="font-size: 0.95rem; line-height: 1.6;">
                            ${parseMarkdown(res.insights)}
                        </div>
                    </div>
                `;
            } catch (error) {
                geminiContainer.innerHTML = `
                    <p style="color: var(--error);">${icon('alert-circle', { size: 16, color: 'var(--error)' })} Error al conectar con la API de Gemini: ${error.message}</p>
                `;
            } finally {
                geminiBtn.disabled = false;
                geminiBtn.innerHTML = `
                    ${icon('sparkles', { size: 16 })}
                    <span>Explicar Resultados con Gemini AI</span>
                `;
            }
        });
    }

    const btnPdf = document.getElementById('btn-export-pdf');
    const btnDocx = document.getElementById('btn-export-docx');

    async function handleExport(format, button) {
        const originalHtml = button.innerHTML;
        button.disabled = true;
        button.innerHTML = `
            ${icon('clock', { size: 16, class: 'spin' })}
            <span>Generando ${format.toUpperCase()}...</span>
        `;
        
        const insightsContainer = document.getElementById('gemini-insights-container');
        const insightsText = (insightsContainer && insightsContainer.style.display !== 'none') ? insightsContainer.innerText : null;
        
        try {
            const blob = await api.exportAnalysis(id_ejecucion, format, currentFilters, insightsText);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Reporte_${id_ejecucion}.${format}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            showToast(`Reporte ${format.toUpperCase()} descargado con éxito.`, 'success');
        } catch (error) {
            console.error('Error exporting analysis:', error);
            showToast('Error al exportar el reporte.', 'error');
        } finally {
            button.disabled = false;
            button.innerHTML = originalHtml;
        }
    }

    if (btnPdf) btnPdf.addEventListener('click', () => handleExport('pdf', btnPdf));
    if (btnDocx) btnDocx.addEventListener('click', () => handleExport('docx', btnDocx));

    renderTabs();

    renderTabProcessMap(document.getElementById('tab-process-map'), id_ejecucion, currentFilters, showToast, data);
    renderTabStats(document.getElementById('tab-stats'), data, showToast);
    renderTabVariants(document.getElementById('tab-variants'), data);
    renderTabSLA(document.getElementById('tab-sla'), data);
    renderTabQualityLogistics(document.getElementById('tab-quality-logistics'), data);
    renderTabEconomicsMaterials(document.getElementById('tab-economics-materials'), data);
    renderTabSystemVsManual(document.getElementById('tab-system-vs-manual'), data);
    renderTabHandover(document.getElementById('tab-handover'), data);
    renderTabRawData(document.getElementById('tab-raw-data'), data);
}
