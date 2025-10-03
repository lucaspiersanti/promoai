from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import pandas as pd
import httpx
from typing import List, Optional
import os

from database import get_db, engine
from models import Base, Customer
from schemas import (
    CustomerCreate, CustomerResponse, PredictionRequest, 
    PredictionResponse, DashboardData, SegmentAnalysis
)
from services.customer_service import CustomerService
from services.prediction_service import PredictionService
from services.dashboard_service import DashboardService

# Crear tablas
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="PromoAI API",
    description="API para predicción de gasto de clientes bancarios",
    version="1.0.0"
)

# Configurar CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Servicios
customer_service = CustomerService()
prediction_service = PredictionService()
dashboard_service = DashboardService()

@app.get("/")
async def root():
    return {"message": "PromoAI API - Sistema de Predicción de Gasto de Clientes"}

# ============================================================================
# ENDPOINTS DE CLIENTES
# ============================================================================

@app.get("/api/customers/", response_model=List[CustomerResponse])
async def get_customers(
    skip: int = 0, 
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Obtener lista de clientes con paginación"""
    customers = customer_service.get_customers(db, skip=skip, limit=limit)
    return customers

@app.get("/api/customers/{customer_id}", response_model=CustomerResponse)
async def get_customer(customer_id: str, db: Session = Depends(get_db)):
    """Obtener cliente específico por ID"""
    customer = customer_service.get_customer(db, customer_id)
    if not customer:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    return customer

@app.post("/api/customers/", response_model=CustomerResponse)
async def create_customer(customer: CustomerCreate, db: Session = Depends(get_db)):
    """Crear nuevo cliente"""
    return customer_service.create_customer(db, customer)

# ============================================================================
# ENDPOINTS DE PREDICCIÓN
# ============================================================================

@app.post("/api/predict/", response_model=PredictionResponse)
async def predict_customer_spending(request: PredictionRequest):
    """Predecir gasto futuro de un cliente"""
    try:
        prediction = await prediction_service.predict_spending(request)
        return prediction
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error en predicción: {str(e)}")

@app.post("/api/predict/batch/")
async def predict_batch_spending(customer_ids: List[str], db: Session = Depends(get_db)):
    """Predicción en lote para múltiples clientes"""
    try:
        predictions = await prediction_service.predict_batch(db, customer_ids)
        return {"predictions": predictions}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error en predicción por lotes: {str(e)}")

# ============================================================================
# ENDPOINTS DE DASHBOARD
# ============================================================================

@app.get("/api/dashboard/", response_model=DashboardData)
async def get_dashboard_data(db: Session = Depends(get_db)):
    """Obtener datos principales del dashboard"""
    try:
        dashboard_data = dashboard_service.get_dashboard_data(db)
        return dashboard_data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al obtener datos del dashboard: {str(e)}")

@app.get("/api/segments/", response_model=List[SegmentAnalysis])
async def get_segment_analysis(db: Session = Depends(get_db)):
    """Análisis de segmentación de clientes"""
    try:
        segments = dashboard_service.get_segment_analysis(db)
        return segments
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error en análisis de segmentos: {str(e)}")

# ============================================================================
# ENDPOINTS DE DATOS
# ============================================================================

@app.post("/api/data/load-csv/")
async def load_csv_data(db: Session = Depends(get_db)):
    """Cargar datos desde archivos CSV a la base de datos"""
    try:
        result = customer_service.load_data_from_csv(db)
        return {"message": "Datos cargados exitosamente", "details": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al cargar datos: {str(e)}")

@app.get("/api/data/debug/")
async def debug_database(db: Session = Depends(get_db)):
    """Endpoint para verificar el estado de la base de datos"""
    try:
        # Contar registros totales
        total_customers = db.query(Customer).count()
        
        # Verificar edades problemáticas
        customers_under_18 = db.query(Customer).filter(Customer.edad < 18).count()
        customers_over_100 = db.query(Customer).filter(Customer.edad > 100).count()
        
        # Obtener algunos registros de ejemplo
        sample_customers = db.query(Customer).limit(5).all()
        
        # Verificar el registro problemático específico
        problematic_customer = db.query(Customer).filter(Customer.id == '01ce8ea44994dadb3e0c171d04b1d650').first()
        
        return {
            "total_customers": total_customers,
            "customers_under_18": customers_under_18,
            "customers_over_100": customers_over_100,
            "sample_customers": [
                {
                    "id": c.id,
                    "edad": c.edad,
                    "sexo": c.sexo,
                    "recencia": c.recencia
                } for c in sample_customers
            ],
            "problematic_customer_exists": problematic_customer is not None,
            "problematic_customer_data": {
                "id": problematic_customer.id,
                "edad": problematic_customer.edad,
                "sexo": problematic_customer.sexo
            } if problematic_customer else None
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al verificar base de datos: {str(e)}")

@app.delete("/api/data/clear/")
async def clear_database(db: Session = Depends(get_db)):
    """Limpiar completamente la tabla de clientes"""
    try:
        deleted_count = db.query(Customer).count()
        db.query(Customer).delete()
        db.commit()
        return {
            "message": "Base de datos limpiada exitosamente",
            "deleted_records": deleted_count
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error al limpiar base de datos: {str(e)}")

@app.get("/api/debug-simple/")
async def debug_simple():
    """Endpoint simple de debug"""
    return {"message": "Debug endpoint funcionando", "timestamp": "2025-10-03"}

@app.get("/api/health/")
async def health_check():
    """Verificar estado de la API y servicios"""
    try:
        # Verificar conexión con ML service
        async with httpx.AsyncClient() as client:
            ml_response = await client.get("http://ml-service:8001/health")
            ml_status = ml_response.status_code == 200
    except:
        ml_status = False
    
    return {
        "api_status": "healthy",
        "ml_service_status": "healthy" if ml_status else "unhealthy",
        "database_status": "healthy"  # TODO: Implementar check de DB
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
