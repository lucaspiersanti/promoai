@echo off
echo ========================================
echo    PromoAI - Sistema de Prediccion
echo    de Gasto de Clientes Bancarios
echo ========================================
echo.

echo Verificando Docker...
docker --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Docker no esta instalado o no esta en el PATH
    echo Por favor instale Docker Desktop desde: https://www.docker.com/products/docker-desktop
    pause
    exit /b 1
)

echo Verificando Docker Compose...
docker-compose --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Docker Compose no esta disponible
    echo Por favor asegurese de tener Docker Desktop instalado
    pause
    exit /b 1
)

echo.
echo Construyendo e iniciando servicios...
echo Esto puede tomar varios minutos la primera vez...
echo.

docker-compose up --build -d

if errorlevel 1 (
    echo.
    echo ERROR: Fallo al iniciar los servicios
    echo Verifique los logs con: docker-compose logs
    pause
    exit /b 1
)

echo.
echo ========================================
echo    Servicios iniciados exitosamente!
echo ========================================
echo.
echo Frontend (Dashboard): http://localhost:3000
echo Backend API:          http://localhost:8000
echo ML Service:           http://localhost:8001
echo Base de Datos:        localhost:5432
echo.
echo Para cargar datos iniciales, visite:
echo http://localhost:8000/docs
echo Y ejecute el endpoint POST /api/data/load-csv/
echo.
echo Para detener los servicios: docker-compose down
echo Para ver logs: docker-compose logs -f [servicio]
echo.
pause
