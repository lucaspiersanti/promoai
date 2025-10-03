from sqlalchemy import Column, Integer, String, Float, Date, Boolean, DateTime
from sqlalchemy.sql import func
from database import Base

class Customer(Base):
    __tablename__ = "customers"
    
    id = Column(String, primary_key=True, index=True)
    sexo = Column(String(1))
    edad = Column(Integer)
    recencia = Column(Integer)
    frecuencia_transacciones = Column(Integer)
    valor_monetario_total = Column(Float)
    monto_promedio_transaccion = Column(Float)
    categorias_unicas = Column(Integer)
    antiguedad_cliente = Column(Integer)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class Prediction(Base):
    __tablename__ = "predictions"
    
    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(String, index=True)
    predicted_spending = Column(Float)
    confidence_score = Column(Float)
    model_version = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Campaign(Base):
    __tablename__ = "campaigns"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    description = Column(String)
    target_segment = Column(String)
    min_predicted_spending = Column(Float)
    max_predicted_spending = Column(Float)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
