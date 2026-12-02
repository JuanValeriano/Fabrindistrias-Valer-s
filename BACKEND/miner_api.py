import pm4py
import pandas as pd
import os

def descubrir_proceso(df, tipo_grafo="frecuencia", id_ejecucion="temp"):
    df = df.copy()
    col_timestamp = 'Timestamp' if 'Timestamp' in df.columns else 'fecha_hora'
    df[col_timestamp] = pd.to_datetime(df[col_timestamp])
    
    case_id_col = 'ID_Caso' if 'ID_Caso' in df.columns else 'id_caso'
    act_col = 'Actividad' if 'Actividad' in df.columns else 'actividad'
    
    dataframe_formateado = pm4py.format_dataframe(
        df, 
        case_id=case_id_col, 
        activity_key=act_col, 
        timestamp_key=col_timestamp
    )
    
    static_dir = os.path.join(os.path.dirname(__file__), "static")
    if not os.path.exists(static_dir):
        os.makedirs(static_dir)
        
    ruta_imagen = os.path.join(static_dir, f"grafo_{id_ejecucion}_{tipo_grafo}.png")
    
    if os.path.exists(ruta_imagen):
        try:
            os.remove(ruta_imagen)
        except Exception:
            pass
            
    if tipo_grafo == "desempeño":
        dfg, start_activities, end_activities = pm4py.discover_performance_dfg(dataframe_formateado)
        pm4py.save_vis_performance_dfg(
            dfg, 
            start_activities, 
            end_activities, 
            ruta_imagen,
            aggregation_measure="mean"
        )
    else:
        dfg, start_activities, end_activities = pm4py.discover_dfg(dataframe_formateado)
        pm4py.save_vis_dfg(
            dfg, 
            start_activities, 
            end_activities, 
            ruta_imagen
        )
    
    return ruta_imagen

def obtener_variantes(df):
    df_sorted = df.copy()
    case_id_col = 'ID_Caso' if 'ID_Caso' in df.columns else 'id_caso'
    act_col = 'Actividad' if 'Actividad' in df.columns else 'actividad'
    timestamp_col = 'Timestamp' if 'Timestamp' in df.columns else 'fecha_hora'
    
    df_sorted[timestamp_col] = pd.to_datetime(df_sorted[timestamp_col])
    df_sorted = df_sorted.sort_values(by=[case_id_col, timestamp_col])
    
    case_variants = df_sorted.groupby(case_id_col)[act_col].apply(lambda x: tuple(x.tolist()))
    variant_counts = case_variants.value_counts().reset_index()
    variant_counts.columns = ['Actividades', 'Cantidad']
    
    total_casos = len(case_variants)
    variant_counts['Porcentaje'] = (variant_counts['Cantidad'] / total_casos) * 100
    variant_counts['Variante_ID'] = [f"Variante {i+1}" for i in range(len(variant_counts))]
    variant_counts = variant_counts[['Variante_ID', 'Actividades', 'Cantidad', 'Porcentaje']]
    
    variant_map = dict(zip(variant_counts['Actividades'], variant_counts['Variante_ID']))
    case_to_variant = {case_id: variant_map[activities] for case_id, activities in case_variants.items()}
    
    return variant_counts, case_to_variant

def calcular_tiempos_ciclo(df):
    df_copy = df.copy()
    case_id_col = 'ID_Caso' if 'ID_Caso' in df.columns else 'id_caso'
    timestamp_col = 'Timestamp' if 'Timestamp' in df.columns else 'fecha_hora'
    
    df_copy[timestamp_col] = pd.to_datetime(df_copy[timestamp_col])
    df_sorted = df_copy.sort_values(by=[case_id_col, timestamp_col])
    case_times = df_sorted.groupby(case_id_col)[timestamp_col].agg(Inicio='min', Fin='max').reset_index()
    case_times['Duracion_Horas'] = (case_times['Fin'] - case_times['Inicio']).dt.total_seconds() / 3600.0
    return case_times

def calcular_matriz_traspaso(df):
    df_sorted = df.copy()
    case_id_col = 'ID_Caso' if 'ID_Caso' in df.columns else 'id_caso'
    emp_col = 'Empleado' if 'Empleado' in df.columns else 'empleado'
    timestamp_col = 'Timestamp' if 'Timestamp' in df.columns else 'fecha_hora'
    
    if emp_col not in df.columns:
        return pd.DataFrame()
        
    df_sorted[timestamp_col] = pd.to_datetime(df_sorted[timestamp_col])
    df_sorted = df_sorted.sort_values(by=[case_id_col, timestamp_col])
    
    df_sorted['Siguiente_Empleado'] = df_sorted.groupby(case_id_col)[emp_col].shift(-1)
    handovers = df_sorted.dropna(subset=['Siguiente_Empleado'])
    
    if handovers.empty:
        return pd.DataFrame()
        
    matrix_df = handovers.groupby([emp_col, 'Siguiente_Empleado']).size().reset_index(name='Frecuencia')
    pivot_matrix = matrix_df.pivot(index=emp_col, columns='Siguiente_Empleado', values='Frecuencia').fillna(0)
    return pivot_matrix


def calcular_metricas_avanzadas(df_vista, meta_horas=48.0):
    """
    Calcula indicadores de Calidad, Logística, Exactitud de Inventarios,
    Evaluación Económica, Clasificación de Materiales y Comparativa Sistema vs Manual.
    """
    if df_vista is None or df_vista.empty or 'id_caso' not in df_vista.columns:
        return {}

    df = df_vista.copy()
    col_tiempo = 'timestamp' if 'timestamp' in df.columns else 'fecha_hora'
    if col_tiempo in df.columns:
        df[col_tiempo] = pd.to_datetime(df[col_tiempo], errors='coerce')
        df = df.sort_values(by=['id_caso', col_tiempo])

    casos_unicos = df.drop_duplicates(subset=['id_caso']).copy()
    total_lotes = len(casos_unicos)
    if total_lotes == 0:
        return {}

    if col_tiempo in df.columns:
        tiempos = df.groupby('id_caso')[col_tiempo].agg(inicio='min', fin='max')
        tiempos['duracion_horas'] = (tiempos['fin'] - tiempos['inicio']).dt.total_seconds() / 3600.0
        casos_unicos = casos_unicos.set_index('id_caso').join(tiempos[['duracion_horas']]).reset_index()
    else:
        casos_unicos['duracion_horas'] = 0.0

    col_cal = 'estado_calidad' if 'estado_calidad' in df.columns else None
    col_act = 'actividad' if 'actividad' in df.columns else None
    col_prov = 'proveedor' if 'proveedor' in df.columns else None
    lotes_con_falla = set()
    lotes_rechazados = set()
    lotes_observados = set()
    lotes_reproceso = set()

    if col_cal:
        estados_norm = df[col_cal].fillna('Aprobado').astype(str).str.strip().str.lower()
        df['_estado_norm'] = estados_norm
        lotes_rechazados = set(df[estados_norm.str.contains('rechaz', na=False)]['id_caso'].unique())
        lotes_observados = set(df[estados_norm.str.contains('observ|cuarent', na=False)]['id_caso'].unique())
        lotes_con_falla = lotes_rechazados | lotes_observados

    if col_act:
        acts_norm = df[col_act].fillna('').astype(str).str.strip().str.lower()
        lotes_devolucion = set(df[acts_norm.str.contains('devoluc', na=False)]['id_caso'].unique())
        lotes_con_falla |= lotes_devolucion

        inspecciones = df[acts_norm.str.contains('inspecci', na=False)].groupby('id_caso').size()
        lotes_doble_inspeccion = set(inspecciones[inspecciones > 1].index)
        lotes_reproceso = lotes_doble_inspeccion | lotes_devolucion

    aprobados_primera = max(0, total_lotes - len(lotes_con_falla | lotes_reproceso))
    tasa_aprobacion_primera = round((aprobados_primera / total_lotes) * 100, 1)
    tasa_reproceso = round((len(lotes_reproceso) / total_lotes) * 100, 1)
    tasa_rechazo = round((len(lotes_rechazados) / total_lotes) * 100, 1)

    estados_distribucion = {}
    if col_cal:
        estados_distribucion = df[col_cal].fillna('Sin Estado').value_counts().to_dict()

    proveedores_calidad = []
    if col_prov:
        for prov, grp in casos_unicos.groupby(col_prov):
            p_lotes = len(grp)
            p_ids = set(grp['id_caso'].unique())
            p_fallas = len(p_ids & lotes_con_falla)
            p_aprob = p_lotes - p_fallas
            proveedores_calidad.append({
                "proveedor": str(prov),
                "total_lotes": int(p_lotes),
                "aprobados": int(p_aprob),
                "con_fallas": int(p_fallas),
                "porcentaje_aprobacion": round((p_aprob / p_lotes) * 100, 1) if p_lotes > 0 else 100.0
            })
        proveedores_calidad.sort(key=lambda x: (x['porcentaje_aprobacion'], -x['total_lotes']))

    lotes_a_tiempo = set(casos_unicos[casos_unicos['duracion_horas'] <= meta_horas]['id_caso'].unique())
    lotes_tiempo_y_completos = lotes_a_tiempo - lotes_con_falla
    tasa_entregas_tiempo_completas = round((len(lotes_tiempo_y_completos) / total_lotes) * 100, 1)
    tiempo_por_etapa = []
    if col_act and col_tiempo in df.columns:
        df_trans = df[['id_caso', col_act, col_tiempo]].dropna().copy()
        df_trans['sig_act'] = df_trans.groupby('id_caso')[col_act].shift(-1)
        df_trans['sig_ts'] = df_trans.groupby('id_caso')[col_tiempo].shift(-1)
        df_trans = df_trans.dropna(subset=['sig_act', 'sig_ts'])
        df_trans['horas'] = (df_trans['sig_ts'] - df_trans[col_tiempo]).dt.total_seconds() / 3600.0
        df_trans = df_trans[df_trans['horas'] >= 0]
        if not df_trans.empty:
            etapas = df_trans.groupby([col_act, 'sig_act'])['horas'].agg(['mean', 'count']).reset_index()
            etapas = etapas.sort_values(by='mean', ascending=False).head(8)
            for _, row in etapas.iterrows():
                tiempo_por_etapa.append({
                    "etapa": f"{row[col_act]} → {row['sig_act']}",
                    "promedio_horas": round(float(row['mean']), 2),
                    "frecuencia": int(row['count'])
                })

    rendimiento_turnos = []
    if 'turno' in df.columns:
        for turno, grp in df.groupby('turno'):
            ids_t = grp['id_caso'].unique()
            dur_t = casos_unicos[casos_unicos['id_caso'].isin(ids_t)]['duracion_horas'].mean()
            rendimiento_turnos.append({
                "turno": str(turno),
                "total_eventos": int(len(grp)),
                "total_lotes": int(len(ids_t)),
                "tiempo_promedio_horas": round(float(dur_t), 2) if pd.notna(dur_t) else 0.0
            })

    comparativa_prioridad = []
    if 'prioridad_produccion' in casos_unicos.columns:
        for prio, grp in casos_unicos.groupby('prioridad_produccion'):
            comparativa_prioridad.append({
                "prioridad": str(prio),
                "total_lotes": int(len(grp)),
                "tiempo_promedio_horas": round(float(grp['duracion_horas'].mean()), 2)
            })

    lotes_trazados = set(df['id_caso'].unique())
    if col_act:
        acts_lower = df[col_act].fillna('').astype(str).str.lower()
        lotes_con_registro = set(df[acts_lower.str.contains('registro|ubicaci|despacho', na=False)]['id_caso'].unique())
        lotes_trazados = lotes_con_registro if lotes_con_registro else lotes_trazados

    lotes_exactos = lotes_trazados - lotes_con_falla
    exactitud_inventarios_pct = round((len(lotes_exactos) / total_lotes) * 100, 1)
    exactitud_documental_pct = round((len(lotes_trazados) / total_lotes) * 100, 1)
    nivel_confiabilidad = "Óptimo" if exactitud_inventarios_pct >= 95 else ("Aceptable" if exactitud_inventarios_pct >= 85 else "Crítico")

    exactitud_por_categoria = []
    col_cat = 'categoria_material' if 'categoria_material' in casos_unicos.columns else None
    if col_cat:
        for cat, grp in casos_unicos.groupby(col_cat):
            c_ids = set(grp['id_caso'].unique())
            c_exactos = len(c_ids & lotes_exactos)
            exactitud_por_categoria.append({
                "categoria": str(cat),
                "total_lotes": int(len(grp)),
                "exactitud_pct": round((c_exactos / len(grp)) * 100, 1)
            })
        exactitud_por_categoria.sort(key=lambda x: x['exactitud_pct'])

    col_costo = 'costo_lote_soles' if 'costo_lote_soles' in casos_unicos.columns else None
    col_cant = 'cantidad' if 'cantidad' in casos_unicos.columns else None

    if col_costo:
        casos_unicos[col_costo] = pd.to_numeric(casos_unicos[col_costo], errors='coerce').fillna(0.0)
        inversion_total = float(casos_unicos[col_costo].sum())
        perdidas_calidad = float(casos_unicos[casos_unicos['id_caso'].isin(lotes_con_falla)][col_costo].sum())
        dinero_retenido_demoras = float(casos_unicos[casos_unicos['duracion_horas'] > meta_horas][col_costo].sum())
    else:
        inversion_total = 0.0
        perdidas_calidad = 0.0
        dinero_retenido_demoras = 0.0

    total_unidades = float(pd.to_numeric(casos_unicos[col_cant], errors='coerce').fillna(0.0).sum()) if col_cant else 0.0
    costo_promedio_lote = round(inversion_total / total_lotes, 2) if total_lotes > 0 else 0.0
    costo_promedio_unidad = round(inversion_total / total_unidades, 2) if total_unidades > 0 else 0.0
    ahorro_potencial_estimado = round(perdidas_calidad + (dinero_retenido_demoras * 0.15), 2)

    inversion_por_proveedor = []
    if col_prov and col_costo:
        for prov, grp in casos_unicos.groupby(col_prov):
            inv_p = float(grp[col_costo].sum())
            perd_p = float(grp[grp['id_caso'].isin(lotes_con_falla)][col_costo].sum())
            inversion_por_proveedor.append({
                "proveedor": str(prov),
                "total_lotes": int(len(grp)),
                "inversion_total": round(inv_p, 2),
                "perdidas_calidad": round(perd_p, 2)
            })
        inversion_por_proveedor.sort(key=lambda x: x['inversion_total'], reverse=True)

    col_sku = 'sku_descripcion' if 'sku_descripcion' in casos_unicos.columns else None
    materiales_clasificados = []
    categorias_resumen = []
    resumen_clases = {"Alta Importancia": {"cantidad": 0, "inversion": 0.0}, "Importancia Media": {"cantidad": 0, "inversion": 0.0}, "Básico": {"cantidad": 0, "inversion": 0.0}}

    if col_sku and col_costo:
        mat_grp = casos_unicos.groupby(col_sku).agg(
            categoria=(col_cat, 'first') if col_cat else ('id_caso', lambda x: 'General'),
            unidad=('unidad_medida', 'first') if 'unidad_medida' in casos_unicos.columns else ('id_caso', lambda x: 'Unidades'),
            lotes=('id_caso', 'count'),
            unidades=(col_cant, 'sum') if col_cant else ('id_caso', 'count'),
            inversion=(col_costo, 'sum')
        ).reset_index().sort_values(by='inversion', ascending=False)

        acumulado = 0.0
        for _, row in mat_grp.iterrows():
            inv = float(row['inversion'])
            pct = (inv / inversion_total * 100) if inversion_total > 0 else 0.0
            acumulado += pct
            if acumulado <= 80.0 or len(materiales_clasificados) == 0:
                clase = "Alta Importancia"
            elif acumulado <= 95.0:
                clase = "Importancia Media"
            else:
                clase = "Básico"

            resumen_clases[clase]["cantidad"] += 1
            resumen_clases[clase]["inversion"] = round(resumen_clases[clase]["inversion"] + inv, 2)

            sku_ids = set(casos_unicos[casos_unicos[col_sku] == row[col_sku]]['id_caso'].unique())
            fallas_sku = len(sku_ids & lotes_con_falla)

            materiales_clasificados.append({
                "material": str(row[col_sku]),
                "categoria": str(row['categoria']),
                "unidad_medida": str(row['unidad']),
                "lotes": int(row['lotes']),
                "unidades": int(row['unidades']),
                "inversion_total": round(inv, 2),
                "porcentaje_inversion": round(pct, 1),
                "porcentaje_acumulado": round(min(acumulado, 100.0), 1),
                "clasificacion": clase,
                "lotes_con_falla": int(fallas_sku)
            })

    if col_cat and col_costo:
        cat_grp = casos_unicos.groupby(col_cat).agg(
            lotes=('id_caso', 'count'),
            unidades=(col_cant, 'sum') if col_cant else ('id_caso', 'count'),
            inversion=(col_costo, 'sum')
        ).reset_index().sort_values(by='inversion', ascending=False)
        for _, row in cat_grp.iterrows():
            inv = float(row['inversion'])
            categorias_resumen.append({
                "categoria": str(row[col_cat]),
                "lotes": int(row['lotes']),
                "unidades": int(row['unidades']),
                "inversion_total": round(inv, 2),
                "porcentaje": round((inv / inversion_total * 100), 1) if inversion_total > 0 else 0.0
            })

    horas_manual_por_lote = 0.5
    horas_sistema_por_lote = 0.02
    horas_ahorradas = round(total_lotes * (horas_manual_por_lote - horas_sistema_por_lote), 1)
    ahorro_operativo_soles = round(horas_ahorradas * 25.0, 2)

    sistema_vs_manual = {
        "total_lotes_evaluados": total_lotes,
        "horas_ahorradas": horas_ahorradas,
        "ahorro_operativo_soles": ahorro_operativo_soles,
        "exactitud_sistema_pct": exactitud_inventarios_pct,
        "exactitud_manual_estimada_pct": 85.0,
        "comparativa": [
            {
                "aspecto": "Registro y Seguimiento por Lote",
                "manual": "25 a 35 minutos por lote (llenado de guías en papel y transcripción a Excel)",
                "sistema": "Menos de 1 minuto (registro directo en línea con validación automática)",
                "beneficio": f"Ahorro de {horas_ahorradas} horas de trabajo en los {total_lotes} lotes evaluados"
            },
            {
                "aspecto": "Detección de Demoras y Cuellos de Botella",
                "manual": "Al final de la semana o fin de mes al cruzar planillas manualmente",
                "sistema": "Inmediata en tiempo real con alertas visuales automáticas",
                "beneficio": "Reducción directa del tiempo de respuesta ante retrasos"
            },
            {
                "aspecto": "Exactitud de Inventarios",
                "manual": "82% - 88% (errores frecuentes de digitación, pérdida de hojas y conteo)",
                "sistema": f"{exactitud_inventarios_pct}% medido en operación real sin duplicados",
                "beneficio": "Control confiable de existencias y materiales en almacén"
            },
            {
                "aspecto": "Control de Calidad y Devoluciones",
                "manual": "Anotaciones aisladas sin historial por proveedor ni cálculo de pérdidas",
                "sistema": f"Trazabilidad completa por lote y proveedor ({tasa_aprobacion_primera}% aprobación directa)",
                "beneficio": "Identificación inmediata de proveedores con fallas recurrentes"
            },
            {
                "aspecto": "Cálculo de Costos y Valorización",
                "manual": "Consolidación manual propensa a omisiones y fórmulas rotas",
                "sistema": f"Valorización instantánea (S/ {inversion_total:,.2f} controlados en el periodo)",
                "beneficio": f"Visibilidad financiera inmediata (S/ {ahorro_operativo_soles:,.2f} en ahorro operativo)"
            }
        ]
    }

    return {
        "calidad": {
            "total_lotes": total_lotes,
            "aprobados_primera": aprobados_primera,
            "tasa_aprobacion_primera": tasa_aprobacion_primera,
            "lotes_reproceso": len(lotes_reproceso),
            "tasa_reproceso": tasa_reproceso,
            "lotes_rechazados": len(lotes_rechazados),
            "lotes_observados": len(lotes_observados),
            "tasa_rechazo": tasa_rechazo,
            "estados_distribucion": estados_distribucion,
            "proveedores_calidad": proveedores_calidad
        },
        "logistica": {
            "entregas_tiempo_completas": len(lotes_tiempo_y_completos),
            "tasa_entregas_tiempo_completas": tasa_entregas_tiempo_completas,
            "tiempo_por_etapa": tiempo_por_etapa,
            "rendimiento_turnos": rendimiento_turnos,
            "comparativa_prioridad": comparativa_prioridad
        },
        "inventarios": {
            "exactitud_inventarios_pct": exactitud_inventarios_pct,
            "exactitud_documental_pct": exactitud_documental_pct,
            "lotes_sin_discrepancia": len(lotes_exactos),
            "lotes_con_discrepancia": total_lotes - len(lotes_exactos),
            "nivel_confiabilidad": nivel_confiabilidad,
            "exactitud_por_categoria": exactitud_por_categoria
        },
        "economia": {
            "inversion_total": round(inversion_total, 2),
            "perdidas_calidad": round(perdidas_calidad, 2),
            "dinero_retenido_demoras": round(dinero_retenido_demoras, 2),
            "costo_promedio_lote": costo_promedio_lote,
            "costo_promedio_unidad": costo_promedio_unidad,
            "ahorro_potencial_estimado": ahorro_potencial_estimado,
            "inversion_por_proveedor": inversion_por_proveedor
        },
        "clasificacion_materiales": {
            "resumen_clases": resumen_clases,
            "categorias": categorias_resumen,
            "materiales": materiales_clasificados
        },
        "sistema_vs_manual": sistema_vs_manual
    }

