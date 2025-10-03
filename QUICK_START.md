# 🚀 Inicio Rápido - PromoAI

## ⚡ Instalación en 3 Pasos

### 1️⃣ Prerequisitos
- **Docker Desktop** instalado y corriendo
- **8GB RAM** disponible
- **Puertos libres**: 3000, 8000, 8001, 5432

### 2️⃣ Iniciar Sistema
```bash
# Opción A: Script automático (Windows)
./start.bat

# Opción B: Manual
docker-compose up --build -d
```

### 3️⃣ Cargar Datos
1. Ir a http://localhost:8000/docs
2. Ejecutar `POST /api/data/load-csv/`
3. ¡Listo! 🎉

## 🌐 Acceder al Sistema

| 🎯 Servicio | 🔗 URL | 📝 Descripción |
|-------------|--------|----------------|
| **Dashboard** | http://localhost:3000 | 📊 Interfaz principal |
| **API Docs** | http://localhost:8000/docs | 📚 Documentación interactiva |
| **Backend** | http://localhost:8000 | 🔧 API REST |
| **ML Service** | http://localhost:8001 | 🧠 Predicciones |

## 🧪 Probar el Sistema

### Predicción Rápida
```bash
curl -X POST "http://localhost:8000/api/predict/" \
  -H "Content-Type: application/json" \
  -d '{
    "sexo": "M",
    "edad": 35,
    "recencia": 15,
    "frecuencia_transacciones": 10,
    "monto_promedio_transaccion": 1500,
    "categorias_unicas": 5,
    "antiguedad_cliente": 730
  }'
```

### Suite de Pruebas
```bash
python test_system.py
```

## 🔧 Comandos Útiles

```bash
# Ver estado
docker-compose ps

# Ver logs
docker-compose logs -f

# Reiniciar
docker-compose restart

# Detener
docker-compose down

# Limpiar todo
./cleanup.bat
```

## ❓ Problemas Comunes

### ❌ Puerto ocupado
```bash
# Cambiar puertos en docker-compose.yml
ports:
  - "3001:3000"  # Frontend
  - "8001:8000"  # Backend
```

### ❌ Modelo no carga
- Verificar que existe `modelos/modelo_gasto_cliente.joblib`
- Revisar logs: `docker-compose logs ml-service`

### ❌ No hay datos
- Ejecutar `POST /api/data/load-csv/` en http://localhost:8000/docs
- Verificar que existe `csvs/movimientos_completos_ipc.csv`

## 📞 ¿Necesitas Ayuda?

1. 📋 Revisar logs: `docker-compose logs -f`
2. 🧪 Ejecutar pruebas: `python test_system.py`
3. 📖 Ver documentación completa: `README.md`
4. 🚀 Guía de despliegue: `DEPLOYMENT_GUIDE.md`

---
**¡En menos de 5 minutos tendrás un sistema completo de predicción de clientes funcionando!** 🎉
