from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import os

from backend_erp import database_erp

app = FastAPI(title="VALERS - ERP System API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    database_erp.inicializar_y_sembrar_catalogos()

class LoginRequest(BaseModel):
    usuario: str
    password: str
    token: Optional[str] = None

class Setup2FARequest(BaseModel):
    usuario: str
    password: Optional[str] = None

class Verify2FARequest(BaseModel):
    usuario: str
    token: str

class LoteCreateRequest(BaseModel):
    id_caso: str
    id_material: int
    cantidad: int
    id_proveedor: int
    costo_lote_soles: float
    prioridad_produccion: str

class EventoCreateRequest(BaseModel):
    id_caso: str
    id_actividad: int
    timestamp: str
    id_empleado: int
    estado_calidad: str
    id_ubicacion: Optional[int] = None


@app.post("/api/erp/auth/login")
def login(req: LoginRequest):
    exito, rol, mensaje = database_erp.verificar_login(req.usuario, req.password, req.token)
    if exito:
        return {"success": True, "usuario": req.usuario, "rol": rol}
    raise HTTPException(status_code=401, detail=mensaje)

@app.post("/api/erp/auth/2fa/setup")
def setup_2fa(req: Setup2FARequest):
    if req.password:
        with database_erp.engine.connect() as conn:
            user = conn.execute(database_erp.text("SELECT password_hash FROM usuarios WHERE usuario = :u"), {"u": req.usuario}).fetchone()
            if not user or not database_erp.bcrypt.checkpw(req.password.encode('utf-8'), user[0].encode('utf-8')):
                raise HTTPException(status_code=401, detail="Contraseña incorrecta para configurar 2FA.")
    setup_data = database_erp.generar_setup_2fa(req.usuario, issuer="VALERS ERP")
    if not setup_data:
        raise HTTPException(status_code=404, detail="Usuario no encontrado.")
    return {"success": True, **setup_data}

@app.post("/api/erp/auth/2fa/verify")
def verify_2fa_token(req: Verify2FARequest):
    valid = database_erp.verificar_token_2fa(req.usuario, req.token)
    return {"success": True, "valid": valid, "message": "Código válido" if valid else "Código inválido o expirado"}


class ProductoProveedorItem(BaseModel):
    id_material: int
    cantidad: float
    precio: float
    fecha: Optional[str] = None
    codigo_lote: Optional[str] = None
    prioridad: Optional[str] = "Normal"

class ProveedorCreateRequest(BaseModel):
    nombre: str
    contacto: Optional[str] = None
    telefono: Optional[str] = None
    direccion: Optional[str] = None
    productos: Optional[List[ProductoProveedorItem]] = None
    id_material: Optional[int] = None
    cantidad: Optional[float] = None
    precio: Optional[float] = None
    fecha: Optional[str] = None
    codigo_lote: Optional[str] = None
    prioridad: Optional[str] = "Normal"

@app.get("/api/erp/catalogos")
def get_catalogos():
    return database_erp.obtener_catalogos()

@app.get("/api/erp/proveedores")
def get_proveedores():
    return database_erp.obtener_proveedores_detallados()

@app.post("/api/erp/proveedores")
def create_proveedor(req: ProveedorCreateRequest):
    if not req.nombre or not req.nombre.strip():
        raise HTTPException(status_code=400, detail="El nombre del proveedor es obligatorio.")
    
    prods = []
    if req.productos:
        for p in req.productos:
            prods.append(p.model_dump() if hasattr(p, 'model_dump') else p.dict())

    elif req.id_material and req.cantidad and req.cantidad > 0:
        prods.append({
            "id_material": req.id_material,
            "cantidad": req.cantidad,
            "precio": req.precio or 0.0,
            "fecha": req.fecha,
            "codigo_lote": req.codigo_lote,
            "prioridad": req.prioridad or "Normal"
        })

    exito, data = database_erp.crear_proveedor(
        nombre=req.nombre,
        contacto=req.contacto,
        telefono=req.telefono,
        direccion=req.direccion,
        productos=prods if prods else None
    )
    if not exito:
        raise HTTPException(status_code=400, detail=data)
    
    msg = f"Proveedor '{req.nombre}' registrado con éxito."
    if isinstance(data, dict) and data.get("lotes_creados"):
        msg += f" Se registraron {len(data['lotes_creados'])} lote(s) inicial(es) de productos."
    return {"success": True, "proveedor": data, "message": msg}

@app.get("/api/erp/proveedores/{id_proveedor}")
def get_proveedor_detail(id_proveedor: int):
    data = database_erp.obtener_proveedor_detalle(id_proveedor)
    if not data:
        raise HTTPException(status_code=404, detail="Proveedor no encontrado.")
    return data

@app.get("/api/erp/materiales-proveedores")
def get_materiales_proveedores():
    return database_erp.obtener_materiales_con_proveedores()


@app.post("/api/erp/lotes")
def create_lote(req: LoteCreateRequest):
    if not req.id_caso or req.cantidad <= 0 or req.costo_lote_soles < 0:
        raise HTTPException(status_code=400, detail="Datos del lote inválidos.")
        
    exito, mensaje = database_erp.crear_lote(
        id_caso=req.id_caso.strip(),
        id_material=req.id_material,
        cantidad=req.cantidad,
        id_proveedor=req.id_proveedor,
        costo_lote_soles=req.costo_lote_soles,
        prioridad_produccion=req.prioridad_produccion
    )
    if not exito:
        raise HTTPException(status_code=400, detail=mensaje)
    return {"success": True, "message": mensaje}

@app.get("/api/erp/lotes")
def get_lotes():
    return database_erp.listar_lotes()

@app.get("/api/erp/lotes/{id_caso}/trazabilidad")
def get_trazabilidad(id_caso: str):
    return database_erp.obtener_trazabilidad(id_caso)


@app.post("/api/erp/eventos")
def create_evento(req: EventoCreateRequest):
    exito, mensaje = database_erp.registrar_evento(
        id_caso=req.id_caso,
        id_actividad=req.id_actividad,
        timestamp_str=req.timestamp,
        id_empleado=req.id_empleado,
        estado_calidad=req.estado_calidad,
        id_ubicacion=req.id_ubicacion
    )
    if not exito:
        raise HTTPException(status_code=400, detail=mensaje)
    return {"success": True, "message": mensaje}

@app.post("/api/erp/simulation/inject")
def inject_simulation_data():
    exito, mensaje = database_erp.simular_inyectar_datos(cantidad_eventos_aprox=1000)
    if not exito:
        raise HTTPException(status_code=400, detail=mensaje)
    return {"success": True, "message": mensaje}
