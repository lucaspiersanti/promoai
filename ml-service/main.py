from fastapi import FastAPI, HTTPException
import joblib
import pandas as pd
import numpy as np
from typing import List
import os
from datetime import datetime

from schemas import PredictionRequest, PredictionResponse, BatchPredictionRequest

app = FastAPI(
    title="PromoAI ML Service",
    description="Servicio de Machine Learning para predicción de gasto de clientes",
    version="1.0.0"
)

# Variables globales para el modelo
model = None
model_version = "1.0"
model_loaded_at = None

def load_model():
    """Cargar el modelo de ML"""
    global model, model_loaded_at
    
    model_path = "/app/models/modelo_gasto_cliente.joblib"
    
    if not os.path.exists(model_path):
        raise FileNotFoundError(f"Modelo no encontrado en: {model_path}")
    
    try:
        model = joblib.load(model_path)
        model_loaded_at = datetime.now()
        print(f"Modelo cargado exitosamente desde: {model_path}")
    except Exception as e:
        raise Exception(f"Error al cargar el modelo: {str(e)}")

# Cargar modelo al iniciar
try:
    load_model()
except Exception as e:
    print(f"Advertencia: No se pudo cargar el modelo al inicio: {e}")

@app.get("/")
async def root():
    return {
        "message": "PromoAI ML Service",
        "model_loaded": model is not None,
        "model_version": model_version,
        "loaded_at": model_loaded_at.isoformat() if model_loaded_at else None
    }

@app.get("/health")
async def health_check():
    """Verificar estado del servicio"""
    return {
        "status": "healthy",
        "model_loaded": model is not None,
        "model_version": model_version,
        "timestamp": datetime.now().isoformat()
    }

@app.post("/predict", response_model=PredictionResponse)
async def predict_spending(request: PredictionRequest):
    """Predecir gasto futuro de un cliente"""
    
    if model is None:
        raise HTTPException(status_code=503, detail="Modelo no cargado")
    
    try:
        # Preparar datos de entrada
        input_data = prepare_input_data(request)
        
        # Realizar predicción (el modelo predice log, necesitamos convertir)
        log_prediction = model.predict(input_data)[0]
        predicted_spending = np.expm1(log_prediction)  # Convertir de log a valor real
        
        # Calcular score de confianza (basado en la varianza del modelo)
        # Para Random Forest, podemos usar la desviación estándar de los árboles
        try:
            # Obtener predicciones de todos los árboles
            tree_predictions = [tree.predict(input_data)[0] for tree in model.estimators_]
            confidence = 1.0 - (np.std(tree_predictions) / np.mean(tree_predictions))
            confidence = max(0.5, min(0.99, confidence))  # Limitar entre 0.5 y 0.99
        except:
            confidence = 0.95  # Valor por defecto
        
        return PredictionResponse(
            predicted_spending=float(predicted_spending),
            confidence=float(confidence),
            model_version=model_version,
            features_used=list(input_data.columns),
            prediction_timestamp=datetime.now()
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error en predicción: {str(e)}")

@app.post("/predict/batch")
async def predict_batch(request: BatchPredictionRequest):
    """Predicción en lote para múltiples clientes"""
    
    if model is None:
        raise HTTPException(status_code=503, detail="Modelo no cargado")
    
    try:
        predictions = []
        
        for customer_data in request.customers:
            try:
                # Preparar datos
                input_data = prepare_input_data(customer_data)
                
                # Predicción
                log_prediction = model.predict(input_data)[0]
                predicted_spending = np.expm1(log_prediction)
                
                # Confianza
                try:
                    tree_predictions = [tree.predict(input_data)[0] for tree in model.estimators_]
                    confidence = 1.0 - (np.std(tree_predictions) / np.mean(tree_predictions))
                    confidence = max(0.5, min(0.99, confidence))
                except:
                    confidence = 0.95
                
                predictions.append({
                    "customer_id": getattr(customer_data, 'customer_id', None),
                    "predicted_spending": float(predicted_spending),
                    "confidence": float(confidence),
                    "success": True
                })
                
            except Exception as e:
                predictions.append({
                    "customer_id": getattr(customer_data, 'customer_id', None),
                    "error": str(e),
                    "success": False
                })
        
        return {
            "predictions": predictions,
            "total_processed": len(request.customers),
            "successful": sum(1 for p in predictions if p.get("success", False)),
            "model_version": model_version,
            "timestamp": datetime.now().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error en predicción por lotes: {str(e)}")

@app.post("/model/reload")
async def reload_model():
    """Recargar el modelo desde disco"""
    try:
        load_model()
        return {
            "message": "Modelo recargado exitosamente",
            "model_version": model_version,
            "loaded_at": model_loaded_at.isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al recargar modelo: {str(e)}")

@app.get("/model/info")
async def get_model_info():
    """Obtener información del modelo"""
    if model is None:
        raise HTTPException(status_code=503, detail="Modelo no cargado")
    
    try:
        # Información básica del modelo
        model_info = {
            "model_type": type(model).__name__,
            "model_version": model_version,
            "loaded_at": model_loaded_at.isoformat() if model_loaded_at else None,
            "n_estimators": getattr(model, 'n_estimators', None),
            "max_depth": getattr(model, 'max_depth', None),
            "n_features_in": getattr(model, 'n_features_in_', None),
            "feature_names": getattr(model, 'feature_names_in_', []).tolist() if hasattr(model, 'feature_names_in_') else []
        }
        
        # Importancia de características si está disponible
        if hasattr(model, 'feature_importances_'):
            feature_names = model_info.get("feature_names", [])
            if feature_names:
                feature_importance = dict(zip(feature_names, model.feature_importances_.tolist()))
                model_info["feature_importance"] = feature_importance
        
        return model_info
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al obtener información del modelo: {str(e)}")

def prepare_input_data(request: PredictionRequest) -> pd.DataFrame:
    """Preparar datos de entrada para el modelo"""
    
    # Crear DataFrame con las características esperadas por el modelo
    data = {
        'recencia': [request.recencia],
        'frecuencia_transacciones': [request.frecuencia_transacciones],
        'monto_promedio_transaccion_ajustado': [request.monto_promedio_transaccion_ajustado],
        'categorias_unicas': [request.categorias_unicas],
        'antiguedad_cliente': [request.antiguedad_cliente],
        'edad': [request.edad],
        'sexo_M': [1 if request.sexo.upper() == 'M' else 0]  # Codificación dummy
    }
    
    df = pd.DataFrame(data)
    
    # Verificar que todas las columnas necesarias estén presentes
    expected_columns = [
        'recencia', 'frecuencia_transacciones', 'monto_promedio_transaccion_ajustado',
        'categorias_unicas', 'antiguedad_cliente', 'edad', 'sexo_M'
    ]
    
    for col in expected_columns:
        if col not in df.columns:
            raise ValueError(f"Columna faltante: {col}")
    
    # Reordenar columnas en el orden esperado
    df = df[expected_columns]
    
    return df

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
