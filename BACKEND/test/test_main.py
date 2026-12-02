import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

import pytest
from unittest.mock import patch, MagicMock
import pandas as pd
from fastapi import Response
from fastapi.testclient import TestClient

import BACKEND.database_api
BACKEND.database_api.inicializar_tablas_sistema = MagicMock()
BACKEND.database_api.crear_usuario = MagicMock()
BACKEND.database_api.engine = MagicMock()

from BACKEND.main import app

client = TestClient(app)

def test_login_success():
    with patch("BACKEND.database_api.verificar_login", return_value=(True, "admin", "Autenticación exitosa")) as mock_login:
        payload = {"usuario": "admin", "password": "correct_password", "token": "123456"}
        response = client.post("/api/auth/login", json=payload)
        assert response.status_code == 200
        assert response.json() == {"success": True, "usuario": "admin", "rol": "admin"}
        mock_login.assert_called_once_with("admin", "correct_password", "123456")

def test_login_denied_for_regular_user():
    with patch("BACKEND.database_api.verificar_login", return_value=(True, "usuario", "Autenticación exitosa")):
        payload = {"usuario": "operario1", "password": "correct_password", "token": "123456"}
        response = client.post("/api/auth/login", json=payload)
        assert response.status_code == 403
        assert "ERP" in response.json()["detail"]

def test_login_failure():
    with patch("BACKEND.database_api.verificar_login", return_value=(False, None, "Usuario o contraseña incorrectos")) as mock_login:
        payload = {"usuario": "admin", "password": "wrong_password", "token": "123456"}
        response = client.post("/api/auth/login", json=payload)
        assert response.status_code == 401
        assert response.json()["detail"] == "Usuario o contraseña incorrectos"

def test_login_failure_invalid_token():
    with patch("BACKEND.database_api.verificar_login", return_value=(False, None, "Código de Google Authenticator inválido o expirado")) as mock_login:
        payload = {"usuario": "admin", "password": "correct_password", "token": "000000"}
        response = client.post("/api/auth/login", json=payload)
        assert response.status_code == 401
        assert response.json()["detail"] == "Código de Google Authenticator inválido o expirado"

def test_2fa_setup():
    mock_setup = {
        "usuario": "admin",
        "secret": "JBSWY3DPEHPK3PXP",
        "qr_code": "data:image/png;base64,mockqr",
        "otpauth_url": "otpauth://totp/VALERS%20PM:admin?secret=JBSWY3DPEHPK3PXP"
    }
    with patch("BACKEND.database_api.generar_setup_2fa", return_value=mock_setup):
        response = client.post("/api/auth/2fa/setup", json={"usuario": "admin"})
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert data["secret"] == "JBSWY3DPEHPK3PXP"
        assert "qr_code" in data

def test_2fa_verify():
    with patch("BACKEND.database_api.verificar_token_2fa", return_value=True):
        response = client.post("/api/auth/2fa/verify", json={"usuario": "admin", "token": "123456"})
        assert response.status_code == 200
        assert response.json()["valid"] is True

def test_create_user_success():
    mock_setup = {
        "usuario": "newuser",
        "secret": "TESTSECRET",
        "qr_code": "data:image/png;base64,mock",
        "otpauth_url": "otpauth://totp/newuser"
    }
    with patch("BACKEND.database_api.crear_usuario", return_value="TESTSECRET") as mock_create, \
         patch("BACKEND.database_api.generar_setup_2fa", return_value=mock_setup):
        payload = {"usuario": "newuser", "password": "password123", "rol": "user"}
        response = client.post("/api/users", json=payload)
        assert response.status_code == 200
        assert response.json()["success"] is True
        assert "registrado" in response.json()["message"]
        mock_create.assert_called_once_with("newuser", "password123", "user")

def test_delete_user_success():
    with patch("BACKEND.database_api.eliminar_usuario", return_value=(True, "Usuario eliminado")) as mock_delete:
        response = client.delete("/api/users/newuser")
        assert response.status_code == 200
        assert response.json() == {"success": True, "message": "Usuario eliminado"}
        mock_delete.assert_called_once_with("newuser")

def test_get_meta():
    with patch("BACKEND.database_api.obtener_meta_tiempo", return_value=48.0) as mock_get:
        response = client.get("/api/config/meta")
        assert response.status_code == 200
        assert response.json() == {"meta_horas": 48.0}

def test_update_meta():
    with patch("BACKEND.database_api.guardar_meta_tiempo") as mock_save:
        payload = {"meta_horas": 36.5}
        response = client.post("/api/config/meta", json=payload)
        assert response.status_code == 200
        assert response.json() == {"success": True, "message": "Umbral de tiempo actualizado a 36.5 horas."}
        mock_save.assert_called_once_with(36.5)

def test_get_history():
    mock_history = [{"id_ejecucion": "EXEC_1", "nombre_analisis": "Analisis 1", "fecha_subida": "2026-03-23"}]
    with patch("BACKEND.database_api.obtener_lista_analisis", return_value=mock_history) as mock_hist:
        response = client.get("/api/analysis/history")
        assert response.status_code == 200
        assert response.json() == mock_history

def test_query_analysis_success():
    df_data = {
        "ID_Caso": ["CASE1"],
        "Actividad": ["Recepción en Puerta"],
        "Timestamp": [pd.Timestamp("2026-03-23 10:00:00")],
        "Empleado": ["Luis Gomez"],
        "costo_lote_soles": [500.0]
    }
    df = pd.DataFrame(df_data)
    
    variant_counts = pd.DataFrame({
        "Variante_ID": ["Variante 1"],
        "Actividades": [("Recepción en Puerta",)],
        "Cantidad": [1],
        "Porcentaje": [100.0]
    })
    case_to_variant = {"CASE1": "Variante 1"}
    
    case_durations = pd.DataFrame({
        "ID_Caso": ["CASE1"],
        "Inicio": [pd.Timestamp("2026-03-23 10:00:00")],
        "Fin": [pd.Timestamp("2026-03-23 10:00:00")],
        "Duracion_Horas": [0.0]
    })
    
    matrix_traspaso = pd.DataFrame()

    with patch("BACKEND.database_api.obtener_datos_analisis", return_value=df), \
         patch("BACKEND.database_api.obtener_meta_tiempo", return_value=48.0), \
         patch("BACKEND.miner_api.obtener_variantes", return_value=(variant_counts, case_to_variant)), \
         patch("BACKEND.miner_api.calcular_tiempos_ciclo", return_value=case_durations), \
         patch("BACKEND.miner_api.calcular_matriz_traspaso", return_value=matrix_traspaso), \
         patch("BACKEND.report_generator.generar_interpretaciones_negocio", return_value={"mapa_procesos": "Ok"}):
         
        payload = {
            "f_inicio": None,
            "f_fin": None,
            "var_seleccionada": "Todas",
            "emps_seleccionados": None
        }
        response = client.post("/api/analysis/query/EXEC_1", json=payload)
        assert response.status_code == 200
        res_json = response.json()
        assert res_json["empty"] is False
        assert res_json["kpis"]["total_lotes"] == 1
        assert res_json["kpis"]["costo_total"] == 500.0
        assert res_json["interpretaciones"] == {"mapa_procesos": "Ok"}

def test_get_graph():
    df = pd.DataFrame({"ID_Caso": ["C1"], "Actividad": ["A1"], "Timestamp": [pd.Timestamp("2026-03-23")]})
    case_to_variant = {"C1": "Variante 1"}
    variant_counts = pd.DataFrame()
    
    with patch("BACKEND.database_api.obtener_datos_analisis", return_value=df), \
         patch("BACKEND.miner_api.obtener_variantes", return_value=(variant_counts, case_to_variant)), \
         patch("BACKEND.miner_api.descubrir_proceso", return_value="fake_path.png"), \
         patch("BACKEND.main.FileResponse", return_value=Response(content=b"fake_png", media_type="image/png")):
         
        response = client.get("/api/analysis/graph/EXEC_1?tipo_grafo=frecuencia")
        assert response.status_code == 200
        assert response.content == b"fake_png"

def test_export_pdf_success():
    df = pd.DataFrame({"ID_Caso": ["C1"], "Actividad": ["A1"], "Timestamp": [pd.Timestamp("2026-03-23")]})
    case_to_variant = {"C1": "Variante 1"}
    variant_counts = pd.DataFrame()
    case_durations = pd.DataFrame({
        "ID_Caso": ["C1"],
        "Inicio": [pd.Timestamp("2026-03-23")],
        "Fin": [pd.Timestamp("2026-03-23")],
        "Duracion_Horas": [0.0]
    })
    
    with patch("BACKEND.database_api.obtener_datos_analisis", return_value=df), \
         patch("BACKEND.database_api.obtener_meta_tiempo", return_value=48.0), \
         patch("BACKEND.miner_api.obtener_variantes", return_value=(variant_counts, case_to_variant)), \
         patch("BACKEND.miner_api.calcular_tiempos_ciclo", return_value=case_durations), \
         patch("BACKEND.miner_api.calcular_matriz_traspaso", return_value=pd.DataFrame()), \
         patch("BACKEND.report_generator.generar_graficos_matplotlib", return_value={}), \
         patch("BACKEND.miner_api.descubrir_proceso", return_value="fake.png"), \
         patch("BACKEND.report_generator.generar_interpretaciones_negocio", return_value={}), \
         patch("BACKEND.report_generator.generar_reporte_pdf", return_value=b"pdf_binary_content"):
         
        payload = {
            "format": "pdf",
            "filters": {
                "f_inicio": None,
                "f_fin": None,
                "var_seleccionada": "Todas",
                "emps_seleccionados": None
            },
            "insights": "Gemini insights text"
        }
        response = client.post("/api/analysis/export/EXEC_1", json=payload)
        assert response.status_code == 200
        assert response.content == b"pdf_binary_content"

def test_export_docx_success():
    df = pd.DataFrame({"ID_Caso": ["C1"], "Actividad": ["A1"], "Timestamp": [pd.Timestamp("2026-03-23")]})
    case_to_variant = {"C1": "Variante 1"}
    variant_counts = pd.DataFrame()
    case_durations = pd.DataFrame({
        "ID_Caso": ["C1"],
        "Inicio": [pd.Timestamp("2026-03-23")],
        "Fin": [pd.Timestamp("2026-03-23")],
        "Duracion_Horas": [0.0]
    })
    
    with patch("BACKEND.database_api.obtener_datos_analisis", return_value=df), \
         patch("BACKEND.database_api.obtener_meta_tiempo", return_value=48.0), \
         patch("BACKEND.miner_api.obtener_variantes", return_value=(variant_counts, case_to_variant)), \
         patch("BACKEND.miner_api.calcular_tiempos_ciclo", return_value=case_durations), \
         patch("BACKEND.miner_api.calcular_matriz_traspaso", return_value=pd.DataFrame()), \
         patch("BACKEND.report_generator.generar_graficos_matplotlib", return_value={}), \
         patch("BACKEND.miner_api.descubrir_proceso", return_value="fake.png"), \
         patch("BACKEND.report_generator.generar_interpretaciones_negocio", return_value={}), \
         patch("BACKEND.report_generator.generar_reporte_docx", return_value=b"docx_binary_content"):
         
        payload = {
            "format": "docx",
            "filters": {
                "f_inicio": None,
                "f_fin": None,
                "var_seleccionada": "Todas",
                "emps_seleccionados": None
            },
            "insights": "Gemini insights text"
        }
        response = client.post("/api/analysis/export/EXEC_1", json=payload)
        assert response.status_code == 200
        assert response.content == b"docx_binary_content"

def test_gemini_insights_success():
    mock_model_instance = MagicMock()
    mock_model_instance.generate_content.return_value = MagicMock(text="Gemini text response")
    
    with patch.dict("os.environ", {"GEMINI_API_KEY": "fake_key"}), \
         patch("google.generativeai.GenerativeModel", return_value=mock_model_instance):
         
        payload = {
            "total_lotes": 10,
            "meta_horas": 48.0,
            "num_retrasados": 1,
            "porcentaje_critico": 10.0,
            "promedio_retraso": 5.0,
            "contexto_negocio": "context details"
        }
        response = client.post("/api/analysis/gemini/insights", json=payload)
        assert response.status_code == 200
        assert response.json() == {"insights": "Gemini text response"}

def test_gemini_trends_success():
    mock_model_instance = MagicMock()
    mock_model_instance.generate_content.return_value = MagicMock(text="Gemini trends response")
    
    with patch.dict("os.environ", {"GEMINI_API_KEY": "fake_key"}), \
         patch("google.generativeai.GenerativeModel", return_value=mock_model_instance):
         
        payload = {
            "act_context": "activities",
            "emp_context": "employees",
            "temp_context": "trends"
        }
        response = client.post("/api/analysis/gemini/trends", json=payload)
        assert response.status_code == 200
        assert response.json() == {"trends": "Gemini trends response"}

def test_monthly_comparison_success():
    mock_data = {
        "meses": [
            {
                "mes_key": "2026-03",
                "mes_nombre": "Marzo 2026",
                "total_casos": 10,
                "tiempo_promedio_horas": 35.0,
                "tiempo_mediano_horas": 30.0,
                "casos_retrasados": 1,
                "casos_a_tiempo": 9,
                "pct_cumplimiento_sla": 90.0,
                "costo_promedio": 1200.0,
                "delta_tiempo_horas": 0.0,
                "delta_tiempo_pct": 0.0,
                "delta_sla_pct": 0.0,
                "estado": "BASE",
                "diagnostico": "Mes base"
            }
        ],
        "meta_sla_horas": 48.0,
        "resumen_global": {
            "total_meses": 1,
            "mes_inicio": "Marzo 2026",
            "mes_fin": "Marzo 2026",
            "mejora_global_tiempo_pct": 0.0,
            "mejora_global_sla_pct": 0.0,
            "tendencia_general": "ESTABLE",
            "resumen_texto": "Texto resumen"
        }
    }
    with patch("BACKEND.database_api.obtener_comparativa_mensual", return_value=mock_data):
        response = client.get("/api/analytics/monthly-comparison?id_ejecucion=LIVE")
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert len(data["meses"]) == 1
        assert data["meses"][0]["mes_key"] == "2026-03"

def test_download_database_backup_success():
    mock_conn = MagicMock()
    mock_conn.execute.return_value.fetchone.return_value = ("admin",)
    mock_engine = MagicMock()
    mock_engine.connect.return_value.__enter__.return_value = mock_conn

    with patch("BACKEND.database_api.engine", mock_engine), \
         patch("BACKEND.database_api.generar_backup_sql", return_value=b"-- BACKEND DUMP"):
        response = client.get("/api/admin/backup/download?tipo=completo&usuario=admin")
        assert response.status_code == 200
        assert "attachment" in response.headers["Content-Disposition"]
        assert response.content == b"-- BACKEND DUMP"

def test_download_database_backup_forbidden():
    mock_conn = MagicMock()
    mock_conn.execute.return_value.fetchone.return_value = ("usuario",)
    mock_engine = MagicMock()
    mock_engine.connect.return_value.__enter__.return_value = mock_conn

    with patch("BACKEND.database_api.engine", mock_engine):
        response = client.get("/api/admin/backup/download?tipo=completo&usuario=operario1")
        assert response.status_code == 403
        assert "exclusiva para administradores" in response.json()["detail"]

def test_calcular_metricas_avanzadas():
    from BACKEND import miner_api
    df = pd.DataFrame([
        {
            "id_caso": "L1", "actividad": "Recepción en Puerta", "timestamp": "2026-10-01 08:00:00",
            "empleado": "Luis Gomez", "turno": "Mañana", "categoria_material": "Cueros",
            "sku_descripcion": "Cuero Napa", "unidad_medida": "Decímetros", "cantidad": 100,
            "proveedor": "Curtiduría A", "estado_calidad": "Aprobado", "costo_lote_soles": 5000.0,
            "prioridad_produccion": "Normal"
        },
        {
            "id_caso": "L1", "actividad": "Ubicación en Estante", "timestamp": "2026-10-01 12:00:00",
            "empleado": "Carlos Ruiz", "turno": "Mañana", "categoria_material": "Cueros",
            "sku_descripcion": "Cuero Napa", "unidad_medida": "Decímetros", "cantidad": 100,
            "proveedor": "Curtiduría A", "estado_calidad": "Aprobado", "costo_lote_soles": 5000.0,
            "prioridad_produccion": "Normal"
        },
        {
            "id_caso": "L2", "actividad": "Recepción en Puerta", "timestamp": "2026-10-01 09:00:00",
            "empleado": "Juan Perez", "turno": "Tarde", "categoria_material": "Suelas",
            "sku_descripcion": "Taco 9cm", "unidad_medida": "Pares", "cantidad": 50,
            "proveedor": "Suelas B", "estado_calidad": "Rechazado", "costo_lote_soles": 1000.0,
            "prioridad_produccion": "Urgente"
        }
    ])
    res = miner_api.calcular_metricas_avanzadas(df, meta_horas=48.0)
    assert res["calidad"]["total_lotes"] == 2
    assert res["calidad"]["aprobados_primera"] == 1
    assert res["calidad"]["tasa_aprobacion_primera"] == 50.0
    assert res["economia"]["inversion_total"] == 6000.0
    assert res["economia"]["perdidas_calidad"] == 1000.0
    assert res["inventarios"]["exactitud_inventarios_pct"] == 50.0
    assert len(res["clasificacion_materiales"]["materiales"]) == 2
    assert res["sistema_vs_manual"]["total_lotes_evaluados"] == 2
    assert len(res["sistema_vs_manual"]["comparativa"]) == 5

def test_upload_csv_and_xlsx():
    import io
    df = pd.DataFrame([
        {"ID_Caso": "C1", "Actividad": "Recepción", "Timestamp": "2026-11-01 08:00:00"}
    ])

    csv_buf = io.BytesIO()
    df.to_csv(csv_buf, index=False)
    csv_buf.seek(0)

    xlsx_buf = io.BytesIO()
    df.to_excel(xlsx_buf, index=False, engine="openpyxl")
    xlsx_buf.seek(0)

    with patch("BACKEND.database_api.guardar_nuevo_analisis", return_value=("EXEC_TEST_1", "Análisis test")) as mock_save:
        r_csv = client.post("/api/analysis/upload", files={"file": ("prueba.csv", csv_buf, "text/csv")})
        assert r_csv.status_code == 200
        assert r_csv.json()["id_ejecucion"] == "EXEC_TEST_1"

        r_xlsx = client.post(
            "/api/analysis/upload",
            files={"file": ("prueba.xlsx", xlsx_buf, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")}
        )
        assert r_xlsx.status_code == 200
        assert r_xlsx.json()["id_ejecucion"] == "EXEC_TEST_1"
        assert mock_save.call_count == 2



