-- Inicialización de la base de datos PromoAI
-- Este script se ejecuta automáticamente cuando se crea el contenedor de PostgreSQL

-- Crear extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Crear tablas principales del sistema web
CREATE TABLE IF NOT EXISTS customers (
    id VARCHAR(255) PRIMARY KEY,
    sexo VARCHAR(1) NOT NULL CHECK (sexo IN ('M', 'F')),
    edad INTEGER NOT NULL CHECK (edad >= 18 AND edad <= 100),
    recencia INTEGER NOT NULL CHECK (recencia > 0),
    frecuencia_transacciones INTEGER NOT NULL CHECK (frecuencia_transacciones > 0),
    valor_monetario_total DECIMAL(15,2) NOT NULL CHECK (valor_monetario_total >= 0),
    monto_promedio_transaccion DECIMAL(15,2) NOT NULL CHECK (monto_promedio_transaccion >= 0),
    categorias_unicas INTEGER NOT NULL CHECK (categorias_unicas > 0),
    antiguedad_cliente INTEGER NOT NULL CHECK (antiguedad_cliente > 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS predictions (
    id SERIAL PRIMARY KEY,
    customer_id VARCHAR(255) REFERENCES customers(id),
    predicted_spending DECIMAL(15,2) NOT NULL,
    confidence_score DECIMAL(5,4) NOT NULL CHECK (confidence_score >= 0 AND confidence_score <= 1),
    model_version VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS campaigns (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    target_segment VARCHAR(100) NOT NULL,
    min_predicted_spending DECIMAL(15,2),
    max_predicted_spending DECIMAL(15,2),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Crear índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_customers_sexo ON customers(sexo);
CREATE INDEX IF NOT EXISTS idx_customers_edad ON customers(edad);
CREATE INDEX IF NOT EXISTS idx_customers_valor_monetario ON customers(valor_monetario_total);
CREATE INDEX IF NOT EXISTS idx_customers_recencia ON customers(recencia);
CREATE INDEX IF NOT EXISTS idx_customers_created_at ON customers(created_at);

CREATE INDEX IF NOT EXISTS idx_predictions_customer_id ON predictions(customer_id);
CREATE INDEX IF NOT EXISTS idx_predictions_created_at ON predictions(created_at);
CREATE INDEX IF NOT EXISTS idx_predictions_predicted_spending ON predictions(predicted_spending);

CREATE INDEX IF NOT EXISTS idx_campaigns_target_segment ON campaigns(target_segment);
CREATE INDEX IF NOT EXISTS idx_campaigns_is_active ON campaigns(is_active);
CREATE INDEX IF NOT EXISTS idx_campaigns_created_at ON campaigns(created_at);

-- Crear función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Crear triggers para actualizar updated_at
CREATE TRIGGER update_customers_updated_at 
    BEFORE UPDATE ON customers 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_campaigns_updated_at 
    BEFORE UPDATE ON campaigns 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Insertar datos de ejemplo para campañas
INSERT INTO campaigns (name, description, target_segment, min_predicted_spending, is_active) 
VALUES 
    ('Programa VIP Elite', 'Beneficios exclusivos para clientes de alto valor', 'Alto Valor', 500000, true),
    ('Cashback Plus', 'Programa de recompensas para clientes de valor medio', 'Valor Medio', 100000, true),
    ('Activación Nuevos Clientes', 'Campaña de onboarding para clientes nuevos', 'Nuevo/Inactivo', null, false)
ON CONFLICT DO NOTHING;

-- Crear vistas útiles para análisis
CREATE OR REPLACE VIEW customer_segments AS
SELECT 
    id,
    sexo,
    edad,
    recencia,
    frecuencia_transacciones,
    valor_monetario_total,
    monto_promedio_transaccion,
    categorias_unicas,
    antiguedad_cliente,
    CASE 
        WHEN valor_monetario_total >= 500000 THEN 'Alto Valor'
        WHEN valor_monetario_total >= 100000 THEN 'Valor Medio'
        WHEN valor_monetario_total >= 50000 THEN 'Valor Bajo'
        ELSE 'Nuevo/Inactivo'
    END as segment,
    created_at
FROM customers;

CREATE OR REPLACE VIEW segment_summary AS
SELECT 
    segment,
    COUNT(*) as customer_count,
    AVG(valor_monetario_total) as avg_spending,
    AVG(frecuencia_transacciones) as avg_frequency,
    AVG(recencia) as avg_recency,
    AVG(edad) as avg_age
FROM customer_segments
GROUP BY segment
ORDER BY 
    CASE segment
        WHEN 'Alto Valor' THEN 1
        WHEN 'Valor Medio' THEN 2
        WHEN 'Valor Bajo' THEN 3
        WHEN 'Nuevo/Inactivo' THEN 4
    END;

-- Comentarios en las tablas
COMMENT ON TABLE customers IS 'Tabla principal de clientes con características RFM y demográficas';
COMMENT ON TABLE predictions IS 'Historial de predicciones de gasto realizadas por el modelo ML';
COMMENT ON TABLE campaigns IS 'Campañas de marketing dirigidas a segmentos específicos';

COMMENT ON COLUMN customers.recencia IS 'Días desde la última transacción';
COMMENT ON COLUMN customers.frecuencia_transacciones IS 'Número total de transacciones';
COMMENT ON COLUMN customers.valor_monetario_total IS 'Valor total gastado por el cliente';
COMMENT ON COLUMN customers.monto_promedio_transaccion IS 'Gasto promedio por transacción';
COMMENT ON COLUMN customers.categorias_unicas IS 'Número de categorías diferentes de gasto';
COMMENT ON COLUMN customers.antiguedad_cliente IS 'Días como cliente del banco';

-- Conceder permisos
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO promoai_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO promoai_user;
