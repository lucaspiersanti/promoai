from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class PredictionRequest(BaseModel):
    customer_id: Optional[str] = None
    recencia: int
    frecuencia_transacciones: int
    monto_promedio_transaccion_ajustado: float
    categorias_unicas: int
    antiguedad_cliente: int
    edad: int
    sexo: str  # 'M' o 'F'

class PredictionResponse(BaseModel):
    predicted_spending: float
    confidence: float
    model_version: str
    features_used: List[str]
    prediction_timestamp: datetime

class BatchPredictionRequest(BaseModel):
    customers: List[PredictionRequest]
