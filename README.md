# 🚀 PromoAI - Sistema de Predicción de Gasto de Clientes

## 📋 Descripción
Sistema web completo y empresarial para predicción de gasto futuro de clientes bancarios usando Machine Learning. Convierte modelos de ML en aplicaciones de negocio reales con dashboards interactivos, análisis de segmentación y gestión de campañas.

## 🏗️ Arquitectura
- **Backend**: FastAPI (Python) - API REST robusta
- **Frontend**: React + TypeScript + Material-UI - Dashboard moderno
- **Base de Datos**: PostgreSQL - Optimizada con índices
- **ML Service**: Microservicio dedicado para predicciones
- **Deployment**: Docker + Docker Compose - Orquestación completa

## 📁 Estructura del Proyecto
```
promoAi-2/
├── backend/                 # 🔧 API Backend (FastAPI)
│   ├── services/           # Lógica de negocio
│   ├── models.py           # Modelos de base de datos
│   ├── schemas.py          # Validación de datos
│   └── main.py             # Aplicación principal
├── frontend/               # 🎨 Dashboard Web (React)
│   ├── src/components/     # Componentes reutilizables
│   ├── src/pages/          # Páginas principales
│   └── src/services/       # Cliente API
├── ml-service/             # 🧠 Servicio de ML
│   ├── main.py             # Servidor de predicciones
│   └── schemas.py          # Modelos de datos ML
├── database/               # 🗄️ Scripts y configuración DB
│   └── init.sql            # Inicialización de BD
├── docker-compose.yml      # 🐳 Orquestación de servicios
├── csvs/                   # 📊 Datos procesados
├── modelos/                # 🤖 Modelos ML entrenados
└── TODO/                   # 📝 Desarrollo y notebooks
```

## ✨ Funcionalidades Principales

### 📊 Dashboard Ejecutivo
- **KPIs en tiempo real**: Total clientes, gasto promedio, clientes alto valor
- **Gráficos interactivos**: Distribución de gastos, segmentos, demografía
- **Métricas de negocio**: ROI de campañas, tendencias temporales

### 🎯 Predicción Individual
- **Formulario intuitivo** para características del cliente
- **Predicción instantánea** con nivel de confianza (R² = 0.97)
- **Segmentación automática**: Alto Valor, Medio, Bajo, Nuevo/Inactivo
- **Recomendaciones estratégicas** personalizadas por segmento

### 👥 Análisis de Segmentos
- **Segmentación RFM automática** (Recency, Frequency, Monetary)
- **Características detalladas** por cada segmento
- **Estrategias recomendadas** específicas para cada grupo
- **Métricas comparativas** entre segmentos

### 📈 Gestión de Campañas
- **Creación de campañas** dirigidas por segmento
- **Cálculo de ROI** y métricas de efectividad
- **Activación/pausado** de campañas en tiempo real
- **Seguimiento de performance** y resultados

### 🔍 Gestión de Clientes
- **Vista tabular paginada** con todos los clientes
- **Búsqueda y filtros** avanzados por características
- **Exportación de datos** para análisis externos

## 🚀 Instalación Rápida

### Opción 1: Docker Compose Manual
```bash
# Construir e iniciar todos los servicios
docker-compose up --build -d

# Verificar que todos los servicios estén corriendo
docker-compose ps

# Ver logs en tiempo real
docker-compose logs -f
```

### Opción 2: Desarrollo con Hot-Reload
```bash
# Para desarrollo con recarga automática
docker-compose -f docker-compose.dev.yml up --build
```

## 🌐 Acceso a Servicios

| Servicio | URL | Descripción |
|----------|-----|-------------|
| **🎨 Dashboard Web** | http://localhost:3000 | Interfaz principal del usuario |
| **🔧 API Backend** | http://localhost:8000 | API REST principal |
| **📚 Documentación API** | http://localhost:8000/docs | Swagger UI interactivo |
| **🧠 ML Service** | http://localhost:8001 | Microservicio de predicciones |
| **🗄️ Base de Datos** | localhost:5432 | PostgreSQL (usuario: promoai_user) |

## 📊 Cargar Datos Iniciales

### Método 1: Interfaz Web
1. Ir a http://localhost:8000/docs
2. Ejecutar endpoint `POST /api/data/load-csv/`
3. Verificar carga en el dashboard

### Método 2: cURL
```bash
curl -X POST "http://localhost:8000/api/data/load-csv/" \
     -H "accept: application/json"
```

## 📋 API Endpoints Principales

### Clientes
- `GET /api/customers/` - Lista paginada de clientes
- `GET /api/customers/{id}` - Cliente específico
- `POST /api/customers/` - Crear nuevo cliente

### Predicciones
- `POST /api/predict/` - Predicción individual
- `POST /api/predict/batch/` - Predicción por lotes

### Analytics
- `GET /api/dashboard/` - Datos del dashboard ejecutivo
- `GET /api/segments/` - Análisis de segmentación
- `GET /api/health/` - Estado del sistema