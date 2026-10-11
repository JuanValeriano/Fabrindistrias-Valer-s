import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

import pytest
from unittest.mock import patch, MagicMock
from fastapi.testclient import TestClient

import backend_erp.database_erp
backend_erp.database_erp.inicializar_y_sembrar_catalogos = MagicMock()
backend_erp.database_erp.engine = MagicMock()

from backend_erp.main_erp import app

client = TestClient(app)

def test_login_success():
    with patch("backend_erp.database_erp.verificar_login", return_value=(True, "admin", "Autenticación exitosa")) as mock_login:
        payload = {"usuario": "admin", "password": "correct_password", "token": "123456"}
        response = client.post("/api/erp/auth/login", json=payload)
        assert response.status_code == 200
        assert response.json() == {"success": True, "usuario": "admin", "rol": "admin"}
        mock_login.assert_called_once_with("admin", "correct_password", "123456")

def test_login_failure():
    with patch("backend_erp.database_erp.verificar_login", return_value=(False, None, "Usuario o contraseña incorrectos")) as mock_login:
        payload = {"usuario": "admin", "password": "wrong_password", "token": "123456"}
        response = client.post("/api/erp/auth/login", json=payload)
        assert response.status_code == 401
        assert response.json()["detail"] == "Usuario o contraseña incorrectos"

def test_login_failure_invalid_token():
    with patch("backend_erp.database_erp.verificar_login", return_value=(False, None, "Código de Google Authenticator inválido o expirado")) as mock_login:
        payload = {"usuario": "admin", "password": "correct_password", "token": "000000"}
        response = client.post("/api/erp/auth/login", json=payload)
        assert response.status_code == 401
        assert response.json()["detail"] == "Código de Google Authenticator inválido o expirado"

def test_2fa_setup():
    mock_setup = {
        "usuario": "admin",
        "secret": "JBSWY3DPEHPK3PXP",
        "qr_code": "data:image/png;base64,mockqr",
        "otpauth_url": "otpauth://totp/VALERS%20ERP:admin?secret=JBSWY3DPEHPK3PXP"
    }
    with patch("backend_erp.database_erp.generar_setup_2fa", return_value=mock_setup):
        response = client.post("/api/erp/auth/2fa/setup", json={"usuario": "admin"})
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert data["secret"] == "JBSWY3DPEHPK3PXP"
        assert "qr_code" in data

def test_2fa_verify():
    with patch("backend_erp.database_erp.verificar_token_2fa", return_value=True):
        response = client.post("/api/erp/auth/2fa/verify", json={"usuario": "admin", "token": "123456"})
        assert response.status_code == 200
        assert response.json()["valid"] is True

def test_get_catalogos():
    mock_cats = {
        "proveedores": [{"id_proveedor": 1, "nombre": "Prov 1"}],
        "materiales": [{"id_material": 1, "sku_descripcion": "Mat 1", "categoria": "Cat 1", "unidad_medida": "Uni"}],
        "empleados": [{"id_empleado": 1, "nombre": "Emp 1", "rol": "Rol 1", "turno": "Turno 1"}],
        "ubicaciones": [{"id_ubicacion": 1, "nombre": "Ubi 1"}],
        "actividades": [{"id_actividad": 1, "nombre": "Act 1"}]
    }
    with patch("backend_erp.database_erp.obtener_catalogos", return_value=mock_cats) as mock_get:
        response = client.get("/api/erp/catalogos")
        assert response.status_code == 200
        assert response.json() == mock_cats
        mock_get.assert_called_once()

def test_create_lote_success():
    with patch("backend_erp.database_erp.crear_lote", return_value=(True, "Lote creado con éxito")) as mock_create:
        payload = {
            "id_caso": "LOTE-100",
            "id_material": 1,
            "cantidad": 50,
            "id_proveedor": 2,
            "costo_lote_soles": 1500.0,
            "prioridad_produccion": "Alta"
        }
        response = client.post("/api/erp/lotes", json=payload)
        assert response.status_code == 200
        assert response.json() == {"success": True, "message": "Lote creado con éxito"}
        mock_create.assert_called_once_with(
            id_caso="LOTE-100",
            id_material=1,
            cantidad=50,
            id_proveedor=2,
            costo_lote_soles=1500.0,
            prioridad_produccion="Alta"
        )

def test_create_lote_validation_error():
    payload = {
        "id_caso": "LOTE-100",
        "id_material": 1,
        "cantidad": 50,
        "id_proveedor": 2,
        "costo_lote_soles": -5.0,
        "prioridad_produccion": "Alta"
    }
    response = client.post("/api/erp/lotes", json=payload)
    assert response.status_code == 400
    assert "detail" in response.json()

def test_create_lote_db_error():
    with patch("backend_erp.database_erp.crear_lote", return_value=(False, "Error: Lote ya existe")) as mock_create:
        payload = {
            "id_caso": "LOTE-100",
            "id_material": 1,
            "cantidad": 50,
            "id_proveedor": 2,
            "costo_lote_soles": 1500.0,
            "prioridad_produccion": "Alta"
        }
        response = client.post("/api/erp/lotes", json=payload)
        assert response.status_code == 400
        assert response.json()["detail"] == "Error: Lote ya existe"

def test_get_lotes():
    mock_list = [{"id_caso": "LOTE-1"}]
    with patch("backend_erp.database_erp.listar_lotes", return_value=mock_list) as mock_list_func:
        response = client.get("/api/erp/lotes")
        assert response.status_code == 200
        assert response.json() == mock_list
        mock_list_func.assert_called_once()

def test_get_trazabilidad():
    mock_traz = [{"actividad": "Recepción en Puerta", "empleado": "Luis Gomez"}]
    with patch("backend_erp.database_erp.obtener_trazabilidad", return_value=mock_traz) as mock_traz_func:
        response = client.get("/api/erp/lotes/LOTE-1/trazabilidad")
        assert response.status_code == 200
        assert response.json() == mock_traz
        mock_traz_func.assert_called_once_with("LOTE-1")

def test_create_evento_success():
    with patch("backend_erp.database_erp.registrar_evento", return_value=(True, "Evento registrado")) as mock_reg:
        payload = {
            "id_caso": "LOTE-1",
            "id_actividad": 1,
            "timestamp": "2026-03-23T10:00:00",
            "id_empleado": 3,
            "estado_calidad": "Aprobado",
            "id_ubicacion": 4
        }
        response = client.post("/api/erp/eventos", json=payload)
        assert response.status_code == 200
        assert response.json() == {"success": True, "message": "Evento registrado"}
        mock_reg.assert_called_once_with(
            id_caso="LOTE-1",
            id_actividad=1,
            timestamp_str="2026-03-23T10:00:00",
            id_empleado=3,
            estado_calidad="Aprobado",
            id_ubicacion=4
        )

def test_create_evento_sequence_error():
    with patch("backend_erp.database_erp.registrar_evento", return_value=(False, "Error de secuencia lógica")) as mock_reg:
        payload = {
            "id_caso": "LOTE-1",
            "id_actividad": 5,
            "timestamp": "2026-03-23T10:00:00",
            "id_empleado": 3,
            "estado_calidad": "Aprobado",
            "id_ubicacion": 4
        }
        response = client.post("/api/erp/eventos", json=payload)
        assert response.status_code == 400
        assert response.json()["detail"] == "Error de secuencia lógica"

def test_inject_simulation():
    with patch("backend_erp.database_erp.simular_inyectar_datos", return_value=(True, "Simulación inyectada")) as mock_sim:
        response = client.post("/api/erp/simulation/inject")
        assert response.status_code == 200
        assert response.json() == {"success": True, "message": "Simulación inyectada"}
        mock_sim.assert_called_once_with(cantidad_eventos_aprox=1000)

def test_get_proveedores():
    mock_provs = [
        {"id_proveedor": 1, "nombre": "Prov 1", "total_lotes": 5, "total_facturado": 5000.0, "total_unidades": 200, "categorias": ["Cueros"], "materiales": []}
    ]
    with patch("backend_erp.database_erp.obtener_proveedores_detallados", return_value=mock_provs):
        response = client.get("/api/erp/proveedores")
        assert response.status_code == 200
        assert response.json() == mock_provs

def test_create_proveedor_success():
    with patch("backend_erp.database_erp.crear_proveedor", return_value=(True, {"id_proveedor": 10, "nombre": "Nuevo Prov"})) as mock_create:
        response = client.post("/api/erp/proveedores", json={"nombre": "Nuevo Prov"})
        assert response.status_code == 200
        assert response.json()["success"] is True
        mock_create.assert_called_once_with(nombre="Nuevo Prov", contacto=None, telefono=None, direccion=None, productos=None)


def test_create_proveedor_with_products_success():
    payload = {
        "nombre": "Proveedor Textil SAC",
        "contacto": "Juan Perez",
        "telefono": "999888777",
        "direccion": "Av. Industria 123",
        "productos": [
            {
                "id_material": 2,
                "cantidad": 500,
                "precio": 2500.0,
                "fecha": "2026-10-10T12:00",
                "codigo_lote": "LOT-TXT-01",
                "prioridad": "Alta"
            }
        ]
    }
    with patch("backend_erp.database_erp.crear_proveedor", return_value=(True, {"id_proveedor": 11, "nombre": "Proveedor Textil SAC", "lotes_creados": ["LOT-TXT-01"]})) as mock_create:
        response = client.post("/api/erp/proveedores", json=payload)
        assert response.status_code == 200
        assert response.json()["success"] is True
        assert "1 lote(s)" in response.json()["message"]
        mock_create.assert_called_once()


def test_get_proveedor_detail():
    mock_detail = {
        "id_proveedor": 1,
        "nombre": "Prov 1",
        "total_lotes": 2,
        "materiales": [],
        "lotes": []
    }
    with patch("backend_erp.database_erp.obtener_proveedor_detalle", return_value=mock_detail):
        response = client.get("/api/erp/proveedores/1")
        assert response.status_code == 200
        assert response.json()["nombre"] == "Prov 1"

def test_get_materiales_proveedores():
    mock_mats_provs = [
        {"id_material": 1, "sku_descripcion": "Cuero", "categoria": "Cueros", "unidad_medida": "Dm", "proveedores": []}
    ]
    with patch("backend_erp.database_erp.obtener_materiales_con_proveedores", return_value=mock_mats_provs):
        response = client.get("/api/erp/materiales-proveedores")
        assert response.status_code == 200
        assert len(response.json()) == 1
