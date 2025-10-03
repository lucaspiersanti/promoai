# 🚀 Guía de Despliegue - PromoAI

## Requisitos Previos

### Software Necesario
- **Docker Desktop** (versión 4.0+)
- **Git** (para clonar el repositorio)
- **8GB RAM mínimo** recomendado
- **Puertos disponibles**: 3000, 8000, 8001, 5432

### Verificar Instalación
```bash
docker --version
docker-compose --version
```

## 🏗️ Instalación Rápida

### Opción 1: Script Automático (Windows)
```bash
# Ejecutar el script de instalación
./install.bat
```

### Opción 2: Manual
```bash
# 1. Construir e iniciar servicios
docker-compose up --build -d

# 2. Verificar que todos los servicios estén corriendo
docker-compose ps

# 3. Ver logs si hay problemas
docker-compose logs -f
```

## 📊 Cargar Datos Iniciales

### Método 1: API Endpoint
1. Ir a http://localhost:8000/docs
2. Ejecutar `POST /api/data/load-csv/`
3. Verificar que se cargaron los datos

### Método 2: Comando directo
```bash
curl -X POST "http://localhost:8000/api/data/load-csv/" -H "accept: application/json"
```

## 🌐 Acceso a los Servicios

| Servicio | URL | Descripción |
|----------|-----|-------------|
| **Dashboard Web** | http://localhost:3000 | Interfaz principal del usuario |
| **API Backend** | http://localhost:8000 | API REST y documentación |
| **ML Service** | http://localhost:8001 | Servicio de Machine Learning |
| **Base de Datos** | localhost:5432 | PostgreSQL (usuario: promoai_user) |

## 🔧 Configuración Avanzada

### Variables de Entorno
Crear archivo `.env` en la raíz:
```env
# Base de datos
DATABASE_URL=postgresql://promoai_user:promoai_pass@postgres:5432/promoai

# URLs de servicios
ML_SERVICE_URL=http://ml-service:8001
REACT_APP_API_URL=http://localhost:8000

# Configuración de producción
NODE_ENV=production
DEBUG=false
```

### Escalabilidad
Para manejar más carga, modificar `docker-compose.yml`:
```yaml
backend:
  deploy:
    replicas: 3
  
ml-service:
  deploy:
    replicas: 2
```

## 🐛 Solución de Problemas

### Problema: Servicios no inician
```bash
# Ver logs detallados
docker-compose logs backend
docker-compose logs ml-service
docker-compose logs frontend

# Reiniciar servicios
docker-compose restart
```

### Problema: Modelo ML no carga
```bash
# Verificar que el archivo del modelo existe
docker-compose exec ml-service ls -la /app/models/

# Copiar modelo si es necesario
docker cp ./modelos/modelo_gasto_cliente.joblib promoai_ml:/app/models/
```

### Problema: Base de datos no conecta
```bash
# Verificar estado de PostgreSQL
docker-compose exec postgres pg_isready

# Conectar manualmente para debug
docker-compose exec postgres psql -U promoai_user -d promoai
```

### Problema: Frontend no carga
```bash
# Verificar logs del frontend
docker-compose logs frontend

# Reconstruir si es necesario
docker-compose up --build frontend
```

## 📈 Monitoreo y Mantenimiento

### Comandos Útiles
```bash
# Ver estado de todos los servicios
docker-compose ps

# Ver uso de recursos
docker stats

# Backup de base de datos
docker-compose exec postgres pg_dump -U promoai_user promoai > backup.sql

# Restaurar backup
docker-compose exec -T postgres psql -U promoai_user promoai < backup.sql

# Limpiar volúmenes (CUIDADO: borra datos)
docker-compose down -v
```

### Logs y Debugging
```bash
# Logs en tiempo real
docker-compose logs -f

# Logs de un servicio específico
docker-compose logs -f backend

# Entrar a un contenedor para debug
docker-compose exec backend bash
```

## 🔒 Seguridad en Producción

### Cambios Recomendados
1. **Cambiar contraseñas por defecto**
2. **Usar HTTPS** con certificados SSL
3. **Configurar firewall** para limitar acceso
4. **Implementar autenticación** JWT
5. **Usar secrets** de Docker para credenciales

### Ejemplo de configuración segura:
```yaml
# docker-compose.prod.yml
services:
  postgres:
    environment:
      POSTGRES_PASSWORD_FILE: /run/secrets/db_password
    secrets:
      - db_password

secrets:
  db_password:
    file: ./secrets/db_password.txt
```

## 📋 Checklist de Despliegue

- [ ] Docker Desktop instalado y corriendo
- [ ] Puertos 3000, 8000, 8001, 5432 disponibles
- [ ] Archivos CSV en directorio `./csvs/`
- [ ] Modelo ML en directorio `./modelos/`
- [ ] Servicios iniciados con `docker-compose up -d`
- [ ] Datos cargados via API endpoint
- [ ] Dashboard accesible en http://localhost:3000
- [ ] API documentación en http://localhost:8000/docs

## 🆘 Soporte

Si encuentras problemas:

1. **Revisar logs**: `docker-compose logs -f`
2. **Verificar recursos**: `docker stats`
3. **Reiniciar servicios**: `docker-compose restart`
4. **Reconstruir**: `docker-compose up --build`

Para problemas específicos, revisar la documentación de cada componente en sus respectivos directorios.
