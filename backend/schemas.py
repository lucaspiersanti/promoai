from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

# ============================================================================
# SCHEMAS DE CLIENTE
# ============================================================================

class CustomerBase(BaseModel):
    sexo: str
    edad: int
    recencia: int
    frecuencia_transacciones: int
    valor_monetario_total: float
    monto_promedio_transaccion: float
    categorias_unicas: int
    antiguedad_cliente: int

class CustomerCreate(CustomerBase):
    id: str

class CustomerResponse(CustomerBase):
    id: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

# ============================================================================
# SCHEMAS DE PREDICCIÓN
# ============================================================================

class PredictionRequest(BaseModel):
    customer_id: Optional[str] = None
    sexo: str
    edad: int
    recencia: int
    frecuencia_transacciones: int
    monto_promedio_transaccion: float
    categorias_unicas: int
    antiguedad_cliente: int

class PredictionResponse(BaseModel):
    customer_id: Optional[str]
    predicted_spending: float
    confidence_score: float
    segment: str
    model_version: str
    created_at: datetime

# ============================================================================
# SCHEMAS DE DASHBOARD
# ============================================================================

class DashboardKPIs(BaseModel):
    total_customers: int
    average_predicted_spending: float
    high_value_customers: int
    active_campaigns: int

class SegmentData(BaseModel):
    segment_name: str
    customer_count: int
    avg_spending: float
    avg_frequency: float  # Promedio de frecuencia de transacciones
    avg_recency: float    # Promedio de recencia

class DashboardData(BaseModel):
    kpis: DashboardKPIs
    segments: List[SegmentData]
    spending_distribution: List[dict]
    age_distribution: List[dict]
    category_analysis: List[dict]

class SegmentAnalysis(BaseModel):
    segment_name: str
    customer_count: int
    characteristics: dict
    recommendations: List[str]

# ============================================================================
# SCHEMAS DE CAMPAÑA
# ============================================================================

class CampaignBase(BaseModel):
    name: str
    description: str
    target_segment: str
    min_predicted_spending: Optional[float] = None
    max_predicted_spending: Optional[float] = None

class CampaignCreate(CampaignBase):
    pass

class CampaignResponse(CampaignBase):
    id: int
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True
