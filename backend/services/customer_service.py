from sqlalchemy.orm import Session
from typing import List, Optional
import pandas as pd
import os

from models import Customer
from schemas import CustomerCreate, CustomerResponse

class CustomerService:
    
    def get_customers(self, db: Session, skip: int = 0, limit: int = 100) -> List[Customer]:
        """Obtener lista de clientes con paginación"""
        return db.query(Customer).offset(skip).limit(limit).all()
    
    def get_customer(self, db: Session, customer_id: str) -> Optional[Customer]:
        """Obtener cliente por ID"""
        return db.query(Customer).filter(Customer.id == customer_id).first()
    
    def create_customer(self, db: Session, customer: CustomerCreate) -> Customer:
        """Crear nuevo cliente"""
        db_customer = Customer(**customer.dict())
        db.add(db_customer)
        db.commit()
        db.refresh(db_customer)
        return db_customer
    
    def update_customer(self, db: Session, customer_id: str, customer_data: dict) -> Optional[Customer]:
        """Actualizar datos de cliente"""
        db_customer = self.get_customer(db, customer_id)
        if db_customer:
            for key, value in customer_data.items():
                setattr(db_customer, key, value)
            db.commit()
            db.refresh(db_customer)
        return db_customer
    
    def delete_customer(self, db: Session, customer_id: str) -> bool:
        """Eliminar cliente"""
        db_customer = self.get_customer(db, customer_id)
        if db_customer:
            db.delete(db_customer)
            db.commit()
            return True
        return False
    
    def load_data_from_csv(self, db: Session) -> dict:
        """Cargar datos desde CSV a la base de datos"""
        try:
            # Ruta al archivo CSV
            csv_path = "/app/data/movimientos_completos_ipc.csv"
            
            if not os.path.exists(csv_path):
                raise FileNotFoundError(f"Archivo CSV no encontrado: {csv_path}")
            
            # Leer CSV
            df = pd.read_csv(csv_path)
            
            # Limpiar datos
            df = df.dropna()
            
            # Aplicar filtros para cumplir con las restricciones de la base de datos
            initial_count = len(df)
            print(f"DEBUG: Iniciando filtrado. Registros iniciales: {initial_count}")
            
            # Verificar registros problemáticos antes del filtro
            problematic_ages = df[df['edad'] < 18]['edad'].tolist()
            print(f"DEBUG: Edades menores a 18 encontradas: {len(problematic_ages)} registros")
            
            # Filtrar por edad (debe estar entre 18 y 100)
            df = df[(df['edad'] >= 18) & (df['edad'] <= 100)]
            print(f"DEBUG: Después del filtro de edad: {len(df)} registros")
            
            # Filtrar por recencia (debe ser > 0)
            df = df[df['recencia'] > 0]
            
            # Filtrar por frecuencia_transacciones (debe ser > 0)
            df = df[df['frecuencia_transacciones'] > 0]
            
            # Filtrar por valor_monetario_total (debe ser >= 0)
            df = df[df['valor_monetario_total_ajustado'] >= 0]
            
            # Filtrar por monto_promedio_transaccion (debe ser >= 0)
            df = df[df['monto_promedio_transaccion_ajustado'] >= 0]
            
            # Filtrar por categorias_unicas (debe ser > 0)
            df = df[df['categorias_unicas'] > 0]
            
            # Filtrar por antiguedad_cliente (debe ser > 0)
            df = df[df['antiguedad_cliente'] > 0]
            
            # Validar sexo (debe ser 'M' o 'F')
            df = df[df['sexo'].isin(['M', 'F'])]
            
            filtered_count = len(df)
            excluded_count = initial_count - filtered_count
            
            # Verificación final
            min_age = df['edad'].min() if len(df) > 0 else None
            max_age = df['edad'].max() if len(df) > 0 else None
            print(f"DEBUG: Filtrado completado. Registros finales: {filtered_count}, excluidos: {excluded_count}")
            print(f"DEBUG: Edad mínima final: {min_age}, máxima: {max_age}")
            
            # Verificar si el registro problemático sigue presente
            if len(df) > 0:
                problematic_record = df[df['id_cliente_anonimo'] == '01ce8ea44994dadb3e0c171d04b1d650']
                print(f"DEBUG: Registro problemático presente después del filtro: {len(problematic_record) > 0}")
            
            # Eliminar duplicados por ID (mantener el primer registro de cada ID)
            df = df.drop_duplicates(subset=['id_cliente_anonimo'], keep='first')
            duplicates_removed = filtered_count - len(df)
            print(f"DEBUG: Duplicados eliminados: {duplicates_removed}")
            
            # Mapear columnas
            customers_data = []
            for _, row in df.iterrows():
                customer_data = {
                    'id': row['id_cliente_anonimo'],
                    'sexo': row['sexo'],
                    'edad': int(row['edad']),
                    'recencia': int(row['recencia']),
                    'frecuencia_transacciones': int(row['frecuencia_transacciones']),
                    'valor_monetario_total': float(row['valor_monetario_total_ajustado']),
                    'monto_promedio_transaccion': float(row['monto_promedio_transaccion_ajustado']),
                    'categorias_unicas': int(row['categorias_unicas']),
                    'antiguedad_cliente': int(row['antiguedad_cliente'])
                }
                customers_data.append(customer_data)
            
            # Limpiar tabla existente para evitar conflictos con datos previos
            deleted_count = db.query(Customer).count()
            db.query(Customer).delete()
            db.commit()  # Commit la eliminación por separado
            print(f"DEBUG: Registros eliminados de la tabla: {deleted_count}")
            
            # Insertar en base de datos (usando bulk insert para eficiencia)
            print(f"DEBUG: Insertando {len(customers_data)} registros en la base de datos")
            db.bulk_insert_mappings(Customer, customers_data)
            db.commit()
            
            return {
                "records_loaded": len(customers_data),
                "records_excluded": excluded_count,
                "duplicates_removed": duplicates_removed,
                "total_records_processed": initial_count,
                "file_path": csv_path,
                "exclusion_reason": "Records excluded due to database constraint violations (age < 18 or > 100, invalid values, etc.)",
                "duplicate_reason": f"Removed {duplicates_removed} duplicate customer IDs from the dataset"
            }
            
        except Exception as e:
            db.rollback()
            raise e
    
    def get_customer_count(self, db: Session) -> int:
        """Obtener total de clientes"""
        return db.query(Customer).count()
    
    def get_customers_by_segment(self, db: Session, min_spending: float = None, max_spending: float = None) -> List[Customer]:
        """Obtener clientes por segmento de gasto"""
        query = db.query(Customer)
        
        if min_spending is not None:
            query = query.filter(Customer.valor_monetario_total >= min_spending)
        
        if max_spending is not None:
            query = query.filter(Customer.valor_monetario_total <= max_spending)
        
        return query.all()
    
    def search_customers(self, db: Session, search_term: str) -> List[Customer]:
        """Buscar clientes por ID"""
        return db.query(Customer).filter(
            Customer.id.contains(search_term)
        ).limit(50).all()
