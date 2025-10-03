from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
import pandas as pd

from models import Customer, Prediction
from schemas import DashboardData, DashboardKPIs, SegmentData, SegmentAnalysis

class DashboardService:
    
    def get_dashboard_data(self, db: Session) -> DashboardData:
        """Obtener datos principales del dashboard"""
        
        # KPIs principales
        kpis = self._get_dashboard_kpis(db)
        
        # Análisis por segmentos
        segments = self._get_segment_data(db)
        
        # Distribución de gastos
        spending_distribution = self._get_spending_distribution(db)
        
        # Distribución por edad
        age_distribution = self._get_age_distribution(db)
        
        # Análisis de categorías
        category_analysis = self._get_category_analysis(db)
        
        return DashboardData(
            kpis=kpis,
            segments=segments,
            spending_distribution=spending_distribution,
            age_distribution=age_distribution,
            category_analysis=category_analysis
        )
    
    def _get_dashboard_kpis(self, db: Session) -> DashboardKPIs:
        """Calcular KPIs principales"""
        
        # Total de clientes
        total_customers = db.query(Customer).count()
        
        # Gasto promedio
        avg_spending = db.query(func.avg(Customer.valor_monetario_total)).scalar() or 0
        
        # Clientes de alto valor (>500k)
        high_value_customers = db.query(Customer).filter(
            Customer.valor_monetario_total >= 500000
        ).count()
        
        # Campañas activas (placeholder)
        active_campaigns = 0  # TODO: Implementar cuando tengamos campañas
        
        return DashboardKPIs(
            total_customers=total_customers,
            average_predicted_spending=round(avg_spending, 2),
            high_value_customers=high_value_customers,
            active_campaigns=active_campaigns
        )
    
    def _get_segment_data(self, db: Session) -> List[SegmentData]:
        """Obtener datos de segmentación"""
        segments = []
        
        # Definir rangos de segmentos
        segment_ranges = [
            ("Alto Valor", 500000, None),
            ("Valor Medio", 100000, 499999),
            ("Valor Bajo", 50000, 99999),
            ("Nuevo/Inactivo", 0, 49999)
        ]
        
        for segment_name, min_val, max_val in segment_ranges:
            query = db.query(Customer)
            
            if min_val is not None:
                query = query.filter(Customer.valor_monetario_total >= min_val)
            if max_val is not None:
                query = query.filter(Customer.valor_monetario_total <= max_val)
            
            customers_in_segment = query.all()
            
            if customers_in_segment:
                avg_spending = sum(c.valor_monetario_total for c in customers_in_segment) / len(customers_in_segment)
                avg_frequency = sum(c.frecuencia_transacciones for c in customers_in_segment) / len(customers_in_segment)
                avg_recency = sum(c.recencia for c in customers_in_segment) / len(customers_in_segment)
                
                segments.append(SegmentData(
                    segment_name=segment_name,
                    customer_count=len(customers_in_segment),
                    avg_spending=round(avg_spending, 2),
                    avg_frequency=round(avg_frequency, 1),
                    avg_recency=round(avg_recency, 1)
                ))
        
        return segments
    
    def _get_spending_distribution(self, db: Session) -> List[dict]:
        """Obtener distribución de gastos por rangos"""
        
        ranges = [
            ("0-50k", 0, 50000),
            ("50k-100k", 50000, 100000),
            ("100k-250k", 100000, 250000),
            ("250k-500k", 250000, 500000),
            ("500k+", 500000, float('inf'))
        ]
        
        distribution = []
        for range_name, min_val, max_val in ranges:
            query = db.query(Customer).filter(Customer.valor_monetario_total >= min_val)
            
            if max_val != float('inf'):
                query = query.filter(Customer.valor_monetario_total < max_val)
            
            count = query.count()
            distribution.append({
                "range": range_name,
                "count": count
            })
        
        return distribution
    
    def _get_age_distribution(self, db: Session) -> List[dict]:
        """Obtener distribución por edad"""
        
        age_ranges = [
            ("18-25", 18, 25),
            ("26-35", 26, 35),
            ("36-45", 36, 45),
            ("46-55", 46, 55),
            ("56-65", 56, 65),
            ("65+", 66, 100)
        ]
        
        distribution = []
        for range_name, min_age, max_age in age_ranges:
            count = db.query(Customer).filter(
                Customer.edad >= min_age,
                Customer.edad <= max_age
            ).count()
            
            distribution.append({
                "age_range": range_name,
                "count": count
            })
        
        return distribution
    
    def _get_category_analysis(self, db: Session) -> List[dict]:
        """Análisis de categorías únicas por segmento"""
        
        # Agrupar por número de categorías
        category_groups = db.query(
            Customer.categorias_unicas,
            func.count(Customer.id).label('customer_count'),
            func.avg(Customer.valor_monetario_total).label('avg_spending')
        ).group_by(Customer.categorias_unicas).all()
        
        analysis = []
        for cat_count, customer_count, avg_spending in category_groups:
            analysis.append({
                "categories_count": cat_count,
                "customer_count": customer_count,
                "avg_spending": round(avg_spending, 2)
            })
        
        return sorted(analysis, key=lambda x: x['categories_count'])
    
    def get_segment_analysis(self, db: Session) -> List[SegmentAnalysis]:
        """Análisis detallado por segmentos con recomendaciones"""
        
        segments_data = self._get_segment_data(db)
        analysis = []
        
        for segment in segments_data:
            # Características del segmento
            characteristics = {
                "avg_spending": segment.avg_spending,
                "avg_frequency": segment.avg_frequency,
                "avg_recency": segment.avg_recency,
                "customer_count": segment.customer_count
            }
            
            # Recomendaciones basadas en el segmento
            recommendations = self._get_segment_recommendations(segment.segment_name, characteristics)
            
            analysis.append(SegmentAnalysis(
                segment_name=segment.segment_name,
                customer_count=segment.customer_count,
                characteristics=characteristics,
                recommendations=recommendations
            ))
        
        return analysis
    
    def _get_segment_recommendations(self, segment_name: str, characteristics: dict) -> List[str]:
        """Generar recomendaciones por segmento"""
        
        recommendations = []
        
        if segment_name == "Alto Valor":
            recommendations = [
                "Programa VIP con beneficios exclusivos",
                "Asesoramiento financiero personalizado",
                "Productos premium y servicios concierge",
                "Eventos exclusivos y networking"
            ]
        elif segment_name == "Valor Medio":
            recommendations = [
                "Programas de cashback y recompensas",
                "Ofertas de upgrade a productos premium",
                "Cross-selling de productos complementarios",
                "Campañas de fidelización"
            ]
        elif segment_name == "Valor Bajo":
            recommendations = [
                "Educación financiera y consejos de ahorro",
                "Productos básicos con tarifas competitivas",
                "Incentivos para aumentar frecuencia de uso",
                "Programas de referidos"
            ]
        else:  # Nuevo/Inactivo
            recommendations = [
                "Campañas de activación y onboarding",
                "Ofertas de bienvenida atractivas",
                "Productos básicos sin costos iniciales",
                "Seguimiento proactivo y soporte"
            ]
        
        return recommendations
