import httpx
import os
from typing import List
from datetime import datetime
from sqlalchemy.orm import Session

from schemas import PredictionRequest, PredictionResponse
from models import Customer, Prediction

class PredictionService:
    
    def __init__(self):
        self.ml_service_url = os.getenv("ML_SERVICE_URL", "http://ml-service:8001")
    
    async def predict_spending(self, request: PredictionRequest) -> PredictionResponse:
        """Realizar predicción de gasto para un cliente"""
        
        # Preparar datos para el servicio ML
        ml_request = {
            "recencia": request.recencia,
            "frecuencia_transacciones": request.frecuencia_transacciones,
            "monto_promedio_transaccion_ajustado": request.monto_promedio_transaccion,
            "categorias_unicas": request.categorias_unicas,
            "antiguedad_cliente": request.antiguedad_cliente,
            "edad": request.edad,
            "sexo": request.sexo
        }
        
        # Llamar al servicio ML
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.ml_service_url}/predict",
                json=ml_request,
                timeout=30.0
            )
            response.raise_for_status()
            ml_result = response.json()
        
        # Determinar segmento basado en predicción
        predicted_spending = ml_result["predicted_spending"]
        segment = self._determine_segment(predicted_spending)
        
        # Crear respuesta
        prediction_response = PredictionResponse(
            customer_id=request.customer_id,
            predicted_spending=predicted_spending,
            confidence_score=ml_result.get("confidence", 0.95),
            segment=segment,
            model_version=ml_result.get("model_version", "1.0"),
            created_at=datetime.now()
        )
        
        return prediction_response
    
    async def predict_batch(self, db: Session, customer_ids: List[str]) -> List[dict]:
        """Predicción en lote para múltiples clientes"""
        predictions = []
        
        for customer_id in customer_ids:
            # Obtener datos del cliente
            customer = db.query(Customer).filter(Customer.id == customer_id).first()
            
            if customer:
                # Crear request de predicción
                request = PredictionRequest(
                    customer_id=customer.id,
                    sexo=customer.sexo,
                    edad=customer.edad,
                    recencia=customer.recencia,
                    frecuencia_transacciones=customer.frecuencia_transacciones,
                    monto_promedio_transaccion=customer.monto_promedio_transaccion,
                    categorias_unicas=customer.categorias_unicas,
                    antiguedad_cliente=customer.antiguedad_cliente
                )
                
                # Realizar predicción
                try:
                    prediction = await self.predict_spending(request)
                    predictions.append({
                        "customer_id": customer_id,
                        "predicted_spending": prediction.predicted_spending,
                        "segment": prediction.segment,
                        "success": True
                    })
                except Exception as e:
                    predictions.append({
                        "customer_id": customer_id,
                        "error": str(e),
                        "success": False
                    })
            else:
                predictions.append({
                    "customer_id": customer_id,
                    "error": "Cliente no encontrado",
                    "success": False
                })
        
        return predictions
    
    def _determine_segment(self, predicted_spending: float) -> str:
        """Determinar segmento basado en gasto predicho"""
        if predicted_spending >= 500000:  # 500k+
            return "Alto Valor"
        elif predicted_spending >= 100000:  # 100k-500k
            return "Valor Medio"
        elif predicted_spending >= 50000:   # 50k-100k
            return "Valor Bajo"
        else:  # <50k
            return "Nuevo/Inactivo"
    
    def save_prediction(self, db: Session, prediction_data: dict) -> Prediction:
        """Guardar predicción en base de datos"""
        db_prediction = Prediction(**prediction_data)
        db.add(db_prediction)
        db.commit()
        db.refresh(db_prediction)
        return db_prediction
    
    def get_customer_predictions(self, db: Session, customer_id: str, limit: int = 10) -> List[Prediction]:
        """Obtener historial de predicciones de un cliente"""
        return db.query(Prediction).filter(
            Prediction.customer_id == customer_id
        ).order_by(Prediction.created_at.desc()).limit(limit).all()
