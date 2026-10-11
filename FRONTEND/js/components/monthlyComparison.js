import { api } from '../api.js';
import { icon } from '../icons.js';

export async function renderMonthlyComparison(container, showToast) {
    container.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem; margin-bottom: 1.5rem;">
            <div>
                <h1 style="display: flex; align-items: center; gap: 0.6rem;">
                    ${icon('trending-up', { size: 24, color: '#818cf8' })}
                    <span>Comparativa Histórica Mensual</span>
                </h1>
                <p class="subtitle" style="margin-bottom: 0;">Evolución mes a mes del proceso, control de metas SLA y detección de mejoras operativas.</p>
            </div>
            <div style="display: flex; gap: 0.75rem; align-items: center;">
                <select id="monthly-exec-select" class="form-control" style="width: 280px; font-size: 0.9rem;">
                    <option value="">Cargando ejecuciones...</option>
                </select>
                <button id="btn-refresh-monthly" class="btn btn-secondary" style="display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.55rem 0.9rem;">
                    ${icon('refresh', { size: 15 })}
                    <span>Actualizar</span>
                </button>
            </div>
        </div>

        <div id="monthly-loading" class="spinner-container" style="min-height: 350px;">
            <div class="spinner"></div>
            <span class="spinner-text">Calculando comparativa histórica y métricas de mejora...</span>
        </div>

        <div id="monthly-content" style="display: none;">
            <!-- Resumen Global Banner -->
            <div id="monthly-banner" style="background: linear-gradient(135deg, rgba(99, 102, 241, 0.12) 0%, rgba(56, 189, 248, 0.08) 100%); border: 1px solid rgba(99, 102, 241, 0.25); border-radius: var(--border-radius); padding: 1.25rem 1.5rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
                <div>
                    <span id="banner-tag" style="display: inline-flex; align-items: center; gap: 0.35rem; padding: 4px 10px; border-radius: 9999px; font-size: 0.8rem; font-weight: 700; background: var(--success); color: white; margin-bottom: 0.4rem;">
                        TENDENCIA
                    </span>
                    <h3 id="banner-title" style="margin: 0; font-size: 1.2rem; font-weight: 700;"></h3>
                    <p id="banner-desc" style="margin: 0.3rem 0 0 0; color: var(--text-muted); font-size: 0.9rem; max-width: 800px;"></p>
                </div>
                <div style="text-align: right;">
                    <div style="font-size: 0.8rem; color: var(--text-muted);">Periodo Analizado</div>
                    <div id="banner-period" style="font-weight: 700; font-size: 1.1rem; color: #a5b4fc;"></div>
                </div>
            </div>

            <!-- KPI Cards Grid -->
            <div class="kpi-grid" style="margin-bottom: 1.5rem;">
                <div class="card kpi-card">
                    <span class="kpi-label" style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('clock', { size: 16, color: '#818cf8' })}
                        <span>Tiempo Ciclo Último Mes</span>
                    </span>
                    <span class="kpi-value" id="kpi-tiempo-ultimo">--</span>
                    <span class="kpi-footer" id="kpi-delta-tiempo">--</span>
                </div>
                <div class="card kpi-card">
                    <span class="kpi-label" style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('target', { size: 16, color: '#38bdf8' })}
                        <span>Cumplimiento SLA</span>
                    </span>
                    <span class="kpi-value" id="kpi-sla-ultimo">--</span>
                    <span class="kpi-footer" id="kpi-delta-sla">--</span>
                </div>
                <div class="card kpi-card">
                    <span class="kpi-label" style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('package', { size: 16, color: '#34d399' })}
                        <span>Lotes Procesados</span>
                    </span>
                    <span class="kpi-value" id="kpi-casos-ultimo">--</span>
                    <span class="kpi-footer" id="kpi-total-periodo">--</span>
                </div>
                <div class="card kpi-card">
                    <span class="kpi-label" style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('alert-triangle', { size: 16, color: '#f87171' })}
                        <span>Casos Críticos (Retrasados)</span>
                    </span>
                    <span class="kpi-value" id="kpi-retrasados-ultimo">--</span>
                    <span class="kpi-footer" id="kpi-retrasados-sub">--</span>
                </div>
            </div>

            <!-- Gráficas Visuales -->
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(420px, 1fr)); gap: 1.5rem; margin-bottom: 1.5rem;">
                <!-- Gráfica 1: Evolución del Tiempo de Ciclo -->
                <div class="card">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                        <h3 style="display: flex; align-items: center; gap: 0.4rem; font-size: 1.1rem;">
                            ${icon('clock', { size: 18, color: '#818cf8' })}
                            <span>Evolución de Tiempo de Ciclo vs SLA</span>
                        </h3>
                        <span style="font-size: 0.8rem; background: rgba(245, 158, 11, 0.15); color: #fbbf24; padding: 2px 8px; border-radius: 4px; font-weight: 600;" id="badge-meta-sla">
                            Meta: -- h
                        </span>
                    </div>
                    <div id="chart-tiempo-ciclo" style="width: 100%; min-height: 260px; display: flex; align-items: flex-end; gap: 1rem; padding: 1.5rem 0.5rem 0.5rem 0.5rem;"></div>
                    <div style="display: flex; justify-content: center; gap: 1.5rem; margin-top: 0.75rem; font-size: 0.8rem; color: var(--text-muted);">
                        <span><span style="display:inline-block; width:10px; height:10px; background:#6366f1; border-radius:2px; margin-right:4px;"></span> Tiempo Promedio (h)</span>
                        <span><span style="display:inline-block; width:10px; height:2px; background:#f59e0b; margin-right:4px; vertical-align:middle;"></span> Meta SLA (Horas)</span>
                    </div>
                </div>

                <!-- Gráfica 2: Cumplimiento de SLA Mes a Mes -->
                <div class="card">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                        <h3 style="display: flex; align-items: center; gap: 0.4rem; font-size: 1.1rem;">
                            ${icon('target', { size: 18, color: '#38bdf8' })}
                            <span>Tasa de Cumplimiento SLA (%)</span>
                        </h3>
                        <span style="font-size: 0.8rem; color: var(--text-muted);">A tiempo vs Retrasados</span>
                    </div>
                    <div id="chart-cumplimiento-sla" style="width: 100%; min-height: 260px; display: flex; align-items: flex-end; gap: 1.5rem; padding: 1.5rem 0.5rem 0.5rem 0.5rem;"></div>
                    <div style="display: flex; justify-content: center; gap: 1.5rem; margin-top: 0.75rem; font-size: 0.8rem; color: var(--text-muted);">
                        <span><span style="display:inline-block; width:10px; height:10px; background:#10b981; border-radius:2px; margin-right:4px;"></span> A Tiempo (%)</span>
                        <span><span style="display:inline-block; width:10px; height:10px; background:#ef4444; border-radius:2px; margin-right:4px;"></span> Retrasado (%)</span>
                    </div>
                </div>
            </div>

            <!-- Tabla Comparativa Detallada -->
            <div class="card" style="margin-bottom: 1.5rem;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                    <h3 style="display: flex; align-items: center; gap: 0.4rem;">
                        ${icon('table', { size: 18, color: '#818cf8' })}
                        <span>Matriz Comparativa Mes a Mes</span>
                    </h3>
                    <span style="font-size: 0.85rem; color: var(--text-muted);">Indicadores y estado de variación por periodo</span>
                </div>
                <div class="table-responsive">
                    <table>
                        <thead>
                            <tr>
                                <th>Periodo</th>
                                <th>Lotes</th>
                                <th>Tiempo Prom. (h)</th>
                                <th>SLA %</th>
                                <th>A Tiempo</th>
                                <th>Retrasados</th>
                                <th>Delta Tiempo</th>
                                <th>Delta SLA</th>
                                <th>Estado</th>
                                <th>Diagnóstico</th>
                            </tr>
                        </thead>
                        <tbody id="monthly-table-body"></tbody>
                    </table>
                </div>
            </div>

            <!-- Conclusiones Operativas -->
            <div class="card" style="background: rgba(15, 23, 42, 0.7); border-left: 4px solid var(--primary);">
                <h4 style="display: flex; align-items: center; gap: 0.5rem; margin: 0 0 0.5rem 0; color: #a5b4fc;">
                    ${icon('sparkles', { size: 18, color: '#818cf8' })}
                    <span>Conclusiones y Recomendaciones de Mejora</span>
                </h4>
                <div id="monthly-conclusions" style="font-size: 0.9rem; line-height: 1.6; color: var(--text-muted);"></div>
            </div>
        </div>
    `;

    const selectExec = document.getElementById('monthly-exec-select');
    const btnRefresh = document.getElementById('btn-refresh-monthly');
    const loadingDiv = document.getElementById('monthly-loading');
    const contentDiv = document.getElementById('monthly-content');

    async function loadExecutionsList() {
        try {
            const list = await api.getHistory();
            selectExec.innerHTML = '';
            
            const liveOpt = document.createElement('option');
            liveOpt.value = 'LIVE';
            liveOpt.textContent = 'Datos en Vivo (ERP)';
            selectExec.appendChild(liveOpt);

            if (Array.isArray(list)) {
                list.forEach(item => {
                    if (item.id_ejecucion !== 'LIVE') {
                        const opt = document.createElement('option');
                        opt.value = item.id_ejecucion;
                        opt.textContent = `${item.nombre_analisis || item.id_ejecucion}`;
                        selectExec.appendChild(opt);
                    }
                });
            }
        } catch (err) {
            selectExec.innerHTML = '<option value="LIVE">Datos en Vivo (ERP)</option>';
        }
    }

    async function loadMonthlyData() {
        loadingDiv.style.display = 'flex';
        contentDiv.style.display = 'none';

        const id_ejec = selectExec.value || 'LIVE';

        try {
            const res = await api.getMonthlyComparison(id_ejec);
            if (!res.success || !res.meses || res.meses.length === 0) {
                loadingDiv.style.display = 'none';
                contentDiv.style.display = 'block';
                contentDiv.innerHTML = `
                    <div class="alert alert-warning" style="margin-top: 1rem;">
                        <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                            ${icon('alert-triangle', { size: 18, color: '#f59e0b' })}
                            <h4 style="margin: 0;">Sin datos suficientes</h4>
                        </div>
                        <p>No se encontraron suficientes eventos con fechas válidas en esta ejecución para construir la comparativa histórica.</p>
                    </div>
                `;
                return;
            }

            renderView(res);
            loadingDiv.style.display = 'none';
            contentDiv.style.display = 'block';
        } catch (err) {
            loadingDiv.style.display = 'none';
            showToast(err.message || 'Error al obtener la comparativa histórica', 'error');
        }
    }

    function renderView(data) {
        const meses = data.meses;
        const global = data.resumen_global;
        const metaSla = data.meta_sla_horas || 48.0;

        document.getElementById('badge-meta-sla').textContent = `Meta: ${metaSla} h`;

        const bannerTitle = document.getElementById('banner-title');
        const bannerDesc = document.getElementById('banner-desc');
        const bannerPeriod = document.getElementById('banner-period');
        const bannerTag = document.getElementById('banner-tag');

        bannerTitle.textContent = global.tendencia_general || 'Rendimiento Histórico';
        bannerDesc.textContent = global.resumen_texto || '';
        bannerPeriod.textContent = `${global.mes_inicio} - ${global.mes_fin}`;

        if (global.mejora_global_tiempo_pct < -2) {
            bannerTag.style.background = '#10b981';
            bannerTag.innerHTML = `${icon('trending-up', { size: 14, color: '#ffffff' })} MEJORA ACUMULADA: ${Math.abs(global.mejora_global_tiempo_pct)}%`;
        } else if (global.mejora_global_tiempo_pct > 2) {
            bannerTag.style.background = '#ef4444';
            bannerTag.innerHTML = `${icon('trending-down', { size: 14, color: '#ffffff' })} VARIACIÓN: +${global.mejora_global_tiempo_pct}%`;
        } else {
            bannerTag.style.background = '#6366f1';
            bannerTag.innerHTML = `${icon('minus', { size: 14, color: '#ffffff' })} ESTABILIDAD OPERATIVA`;
        }

        const ultimo = meses[meses.length - 1];
        const totalPeriodoLotes = meses.reduce((acc, m) => acc + m.total_casos, 0);

        document.getElementById('kpi-tiempo-ultimo').textContent = `${ultimo.tiempo_promedio_horas} h`;
        
        const deltaTiempoEl = document.getElementById('kpi-delta-tiempo');
        if (ultimo.estado === 'BASE') {
            deltaTiempoEl.textContent = 'Primer mes registrado';
            deltaTiempoEl.style.color = 'var(--text-muted)';
        } else if (ultimo.delta_tiempo_horas < 0) {
            deltaTiempoEl.innerHTML = `<span style="color: #10b981; display: inline-flex; align-items: center; gap: 0.25rem;">${icon('trending-up', { size: 13, color: '#10b981' })} Mejora de ${Math.abs(ultimo.delta_tiempo_horas)}h (${Math.abs(ultimo.delta_tiempo_pct)}%)</span>`;
        } else if (ultimo.delta_tiempo_horas > 0) {
            deltaTiempoEl.innerHTML = `<span style="color: #ef4444; display: inline-flex; align-items: center; gap: 0.25rem;">${icon('trending-down', { size: 13, color: '#ef4444' })} Incremento de +${ultimo.delta_tiempo_horas}h (+${ultimo.delta_tiempo_pct}%)</span>`;
        } else {
            deltaTiempoEl.innerHTML = `<span style="color: #fbbf24; display: inline-flex; align-items: center; gap: 0.25rem;">${icon('minus', { size: 13, color: '#fbbf24' })} Sin variación vs mes anterior</span>`;
        }

        document.getElementById('kpi-sla-ultimo').textContent = `${ultimo.pct_cumplimiento_sla}%`;
        const deltaSlaEl = document.getElementById('kpi-delta-sla');
        if (ultimo.estado === 'BASE') {
            deltaSlaEl.textContent = 'Línea de base';
            deltaSlaEl.style.color = 'var(--text-muted)';
        } else if (ultimo.delta_sla_pct > 0) {
            deltaSlaEl.innerHTML = `<span style="color: #10b981; display: inline-flex; align-items: center; gap: 0.25rem;">${icon('trending-up', { size: 13, color: '#10b981' })} +${ultimo.delta_sla_pct}% vs mes previo</span>`;
        } else if (ultimo.delta_sla_pct < 0) {
            deltaSlaEl.innerHTML = `<span style="color: #ef4444; display: inline-flex; align-items: center; gap: 0.25rem;">${icon('trending-down', { size: 13, color: '#ef4444' })} ${ultimo.delta_sla_pct}% vs mes previo</span>`;
        } else {
            deltaSlaEl.innerHTML = `<span style="color: #fbbf24; display: inline-flex; align-items: center; gap: 0.25rem;">${icon('minus', { size: 13, color: '#fbbf24' })} Estable vs mes previo</span>`;
        }

        document.getElementById('kpi-casos-ultimo').textContent = ultimo.total_casos;
        document.getElementById('kpi-total-periodo').textContent = `Total periodo: ${totalPeriodoLotes} lotes`;

        document.getElementById('kpi-retrasados-ultimo').textContent = ultimo.casos_retrasados;
        document.getElementById('kpi-retrasados-sub').textContent = `${ultimo.casos_a_tiempo} a tiempo de ${ultimo.total_casos}`;

        renderBarChart(meses, metaSla);
        renderSlaChart(meses);
        renderTable(meses);
        renderConclusions(meses, global, metaSla);
    }

    function renderBarChart(meses, metaSla) {
        const container = document.getElementById('chart-tiempo-ciclo');
        container.innerHTML = '';

        const maxTiempo = Math.max(...meses.map(m => m.tiempo_promedio_horas), metaSla, 10) * 1.15;

        meses.forEach(m => {
            const barHeightPct = Math.min(100, Math.max(10, (m.tiempo_promedio_horas / maxTiempo) * 100));
            const isImprovement = m.estado === 'MEJORA';
            const isWorse = m.estado === 'DETERIORO';
            const barColor = isImprovement ? '#10b981' : isWorse ? '#ef4444' : '#6366f1';

            const col = document.createElement('div');
            col.style.flex = '1';
            col.style.display = 'flex';
            col.style.flexDirection = 'column';
            col.style.alignItems = 'center';
            col.style.height = '100%';
            col.style.justifyContent = 'flex-end';

            col.innerHTML = `
                <div style="font-size: 0.8rem; font-weight: 700; color: ${barColor}; margin-bottom: 0.35rem;">
                    ${m.tiempo_promedio_horas}h
                </div>
                <div style="width: 100%; max-width: 50px; height: ${barHeightPct}%; background: linear-gradient(180deg, ${barColor} 0%, rgba(99, 102, 241, 0.3) 100%); border-radius: 6px 6px 0 0; transition: height 0.5s ease; position: relative;" title="${m.mes_nombre}: ${m.tiempo_promedio_horas} horas promedio">
                </div>
                <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.5rem; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; width: 100%;">
                    ${m.mes_nombre.split(' ')[0]}
                </div>
            `;
            container.appendChild(col);
        });
    }

    function renderSlaChart(meses) {
        const container = document.getElementById('chart-cumplimiento-sla');
        container.innerHTML = '';

        meses.forEach(m => {
            const pctAprob = m.pct_cumplimiento_sla;
            const pctRetr = Math.max(0, 100 - pctAprob);

            const col = document.createElement('div');
            col.style.flex = '1';
            col.style.display = 'flex';
            col.style.flexDirection = 'column';
            col.style.alignItems = 'center';
            col.style.height = '100%';
            col.style.justifyContent = 'flex-end';

            col.innerHTML = `
                <div style="font-size: 0.8rem; font-weight: 700; color: ${pctAprob >= 90 ? '#10b981' : '#f59e0b'}; margin-bottom: 0.35rem;">
                    ${pctAprob}%
                </div>
                <div style="width: 100%; max-width: 45px; height: 180px; display: flex; flex-direction: column; justify-content: flex-end; border-radius: 6px; overflow: hidden; background: #1e293b;" title="${m.mes_nombre}: ${pctAprob}% A tiempo, ${pctRetr.toFixed(1)}% Retrasado">
                    <div style="height: ${pctRetr}%; background: #ef4444; width: 100%;" title="Retrasados: ${pctRetr.toFixed(1)}%"></div>
                    <div style="height: ${pctAprob}%; background: #10b981; width: 100%;" title="A Tiempo: ${pctAprob}%"></div>
                </div>
                <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.5rem; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; width: 100%;">
                    ${m.mes_nombre.split(' ')[0]}
                </div>
            `;
            container.appendChild(col);
        });
    }

    function renderTable(meses) {
        const tbody = document.getElementById('monthly-table-body');
        tbody.innerHTML = '';

        meses.forEach(m => {
            const tr = document.createElement('tr');

            let badgeHtml = '';
            if (m.estado === 'MEJORA') {
                badgeHtml = `<span class="badge badge-success" style="display: inline-flex; align-items: center; gap: 0.25rem;">${icon('trending-up', { size: 12, color: 'var(--success)' })} MEJORA</span>`;
            } else if (m.estado === 'DETERIORO') {
                badgeHtml = `<span class="badge badge-danger" style="display: inline-flex; align-items: center; gap: 0.25rem;">${icon('trending-down', { size: 12, color: 'var(--error)' })} DETERIORO</span>`;
            } else if (m.estado === 'ESTABLE') {
                badgeHtml = `<span class="badge badge-warning" style="display: inline-flex; align-items: center; gap: 0.25rem;">${icon('minus', { size: 12, color: 'var(--warning)' })} ESTABLE</span>`;
            } else {
                badgeHtml = `<span class="badge" style="background: rgba(148, 163, 184, 0.15); color: #94a3b8; display: inline-flex; align-items: center; gap: 0.25rem;">${icon('info', { size: 12, color: '#94a3b8' })} BASE</span>`;
            }

            const deltaTiempoTxt = m.estado === 'BASE' 
                ? '<span style="color: var(--text-muted);">-</span>' 
                : m.delta_tiempo_horas < 0 
                    ? `<span style="color: #10b981; font-weight: 600;">${m.delta_tiempo_horas}h (${m.delta_tiempo_pct}%)</span>`
                    : m.delta_tiempo_horas > 0
                        ? `<span style="color: #ef4444; font-weight: 600;">+${m.delta_tiempo_horas}h (+${m.delta_tiempo_pct}%)</span>`
                        : '<span>0.0h (0%)</span>';

            const deltaSlaTxt = m.estado === 'BASE'
                ? '<span style="color: var(--text-muted);">-</span>'
                : m.delta_sla_pct > 0
                    ? `<span style="color: #10b981; font-weight: 600;">+${m.delta_sla_pct}%</span>`
                    : m.delta_sla_pct < 0
                        ? `<span style="color: #ef4444; font-weight: 600;">${m.delta_sla_pct}%</span>`
                        : '<span>0.0%</span>';

            tr.innerHTML = `
                <td style="font-weight: 600;">${m.mes_nombre}</td>
                <td>${m.total_casos}</td>
                <td style="font-weight: 600; color: #a5b4fc;">${m.tiempo_promedio_horas} h</td>
                <td style="font-weight: 600; color: ${m.pct_cumplimiento_sla >= 90 ? '#10b981' : '#f59e0b'};">${m.pct_cumplimiento_sla}%</td>
                <td><span style="color: #10b981;">${m.casos_a_tiempo}</span></td>
                <td><span style="color: ${m.casos_retrasados > 0 ? '#ef4444' : 'var(--text-muted)'};">${m.casos_retrasados}</span></td>
                <td>${deltaTiempoTxt}</td>
                <td>${deltaSlaTxt}</td>
                <td>${badgeHtml}</td>
                <td style="font-size: 0.85rem; color: var(--text-muted);">${m.diagnostico}</td>
            `;
            tbody.appendChild(tr);
        });
    }

    function renderConclusions(meses, global, metaSla) {
        const container = document.getElementById('monthly-conclusions');
        if (meses.length <= 1) {
            container.innerHTML = `<p>Se ha evaluado el primer mes disponible (${meses[0]?.mes_nombre}). Conforme se sigan registrando operaciones en los meses sucesivos, se trazarán automáticamente los deltas comparativos de optimización.</p>`;
            return;
        }

        const mesesMejora = meses.filter(m => m.estado === 'MEJORA').length;
        const totalComparados = meses.length - 1;

        let conclusionHtml = `
            <p><strong>Resumen de Rendimiento Histórico:</strong> Durante el transcurso de los <strong>${meses.length} meses analizados</strong> (${global.mes_inicio} a ${global.mes_fin}), se registraron <strong>${mesesMejora} periodos con mejora directa</strong> de ${totalComparados} posibles.</p>
            <ul style="margin-left: 1.5rem; margin-top: 0.5rem; margin-bottom: 0.5rem;">
                <li><strong>Eficiencia Temporal:</strong> El tiempo medio de ciclo pasó de <strong>${meses[0].tiempo_promedio_horas}h</strong> a <strong>${meses[meses.length - 1].tiempo_promedio_horas}h</strong> (variación global de <strong>${global.mejora_global_tiempo_pct > 0 ? '+' : ''}${global.mejora_global_tiempo_pct}%</strong>).</li>
                <li><strong>Garantía de Servicio (SLA):</strong> El cumplimiento del límite de ${metaSla} horas se ubica actualmente en <strong>${meses[meses.length - 1].pct_cumplimiento_sla}%</strong>.</li>
                <li><strong>Veredicto Operativo:</strong> ${global.resumen_texto}</li>
            </ul>
        `;
        container.innerHTML = conclusionHtml;
    }

    selectExec.addEventListener('change', loadMonthlyData);
    btnRefresh.addEventListener('click', loadMonthlyData);

    await loadExecutionsList();
    await loadMonthlyData();
}
