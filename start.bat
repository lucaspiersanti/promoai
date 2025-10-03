@echo off
setlocal enabledelayedexpansion

echo ========================================
echo    PromoAI - Sistema de Prediccion
echo    de Gasto de Clientes Bancarios
echo    MODO DESARROLLO (Hot-Reload)
echo ========================================
echo.

:: Verificar Docker
echo [1/6] Verificando Docker...
docker --version >nul 2>&1
if errorlevel 1 (
    echo ❌ ERROR: Docker no esta instalado
    echo    Instale Docker Desktop desde: https://www.docker.com/products/docker-desktop
    pause
    exit /b 1
)
echo ✅ Docker encontrado

:: Verificar Docker Compose
echo [2/6] Verificando Docker Compose...
docker-compose --version >nul 2>&1
if errorlevel 1 (
    echo ❌ ERROR: Docker Compose no disponible
    pause
    exit /b 1
)
echo ✅ Docker Compose encontrado

:: Verificar archivos necesarios
echo [3/6] Verificando archivos del sistema...
if not exist "csvs\movimientos_completos_ipc.csv" (
    echo ⚠️  ADVERTENCIA: No se encontro movimientos_completos_ipc.csv
    echo    El sistema funcionara pero necesitara datos para las predicciones
)

if not exist "modelos\modelo_gasto_cliente.joblib" (
    echo ⚠️  ADVERTENCIA: No se encontro modelo_gasto_cliente.joblib
    echo    Las predicciones no funcionaran sin el modelo entrenado
)

:: Limpiar contenedores anteriores si existen
echo [4/6] Limpiando contenedores anteriores...
docker-compose down >nul 2>&1
docker-compose -f docker-compose.dev.yml down >nul 2>&1

:: Construir e iniciar servicios en modo desarrollo
echo [5/6] Construyendo e iniciando servicios (Modo Desarrollo)...
echo    🔥 Hot-reload activado para todos los servicios
echo    📦 Instalando dependencias del frontend...
echo    ⏱️  Esto puede tomar varios minutos la primera vez...
echo.

:: Usar configuración de desarrollo con hot-reload
docker-compose -f docker-compose.dev.yml up --build -d

if errorlevel 1 (
    echo ❌ ERROR: Fallo al iniciar los servicios
    echo    Ejecute 'docker-compose logs' para ver detalles
    pause
    exit /b 1
)

:: Esperar que los servicios se inicien
echo [6/6] Esperando que los servicios se inicien...
echo    ⏳ Instalando dependencias y compilando frontend...
echo    📡 Iniciando servicios backend y ML...
timeout /t 15 /nobreak >nul

:: Verificar instalación de dependencias del frontend
echo.
echo 📦 Verificando instalación de dependencias del frontend...
docker-compose -f docker-compose.dev.yml exec -T frontend npm list --depth=0 >nul 2>&1
if errorlevel 1 (
    echo ⚠️  Instalando dependencias del frontend...
    docker-compose -f docker-compose.dev.yml exec -T frontend npm install
) else (
    echo ✅ Dependencias del frontend OK
)

:: Probar conectividad
echo.
echo 🧪 Probando conectividad de servicios...

:: Probar backend
curl -s http://localhost:8000 >nul 2>&1
if errorlevel 1 (
    echo ⚠️  Backend aun no responde, puede necesitar mas tiempo
) else (
    echo ✅ Backend OK
)

:: Probar ML service
curl -s http://localhost:8001 >nul 2>&1
if errorlevel 1 (
    echo ⚠️  ML Service aun no responde, puede necesitar mas tiempo
) else (
    echo ✅ ML Service OK
)

:: Probar frontend
curl -s http://localhost:3000 >nul 2>&1
if errorlevel 1 (
    echo ⚠️  Frontend aun compilando, puede necesitar mas tiempo
    echo    💡 Ejecuta 'docker-compose logs -f frontend' para ver progreso
) else (
    echo ✅ Frontend OK
)

echo.
echo ========================================
echo    🎉 Sistema PromoAI Iniciado!
echo    🔥 MODO DESARROLLO ACTIVO
echo ========================================
echo.
echo 🌐 Servicios disponibles:
echo    Dashboard:     http://localhost:3000
echo    API Backend:   http://localhost:8000
echo    API Docs:      http://localhost:8000/docs
echo    ML Service:    http://localhost:8001
echo.
echo 🔥 Hot-Reload activo en:
echo    ✅ Frontend (React) - Cambios automaticos
echo    ✅ Backend (FastAPI) - Cambios automaticos  
echo    ✅ ML Service - Cambios automaticos
echo.
echo 📊 Para cargar datos iniciales:
echo    1. Ir a http://localhost:8000/docs
echo    2. Ejecutar POST /api/data/load-csv/
echo.
echo 🔧 Comandos utiles:
echo    Ver logs:         docker-compose -f docker-compose.dev.yml logs -f [servicio]
echo    Ver logs frontend: docker-compose -f docker-compose.dev.yml logs -f frontend
echo    Ver logs backend:  docker-compose -f docker-compose.dev.yml logs -f backend
echo    Detener:          docker-compose -f docker-compose.dev.yml down
echo    Reiniciar:        docker-compose -f docker-compose.dev.yml restart [servicio]
echo.
echo 💡 Tip: Los cambios en el codigo se reflejan automaticamente
echo     No necesitas rebuild a menos que cambies dependencias
echo.

:: Preguntar si abrir el navegador
set /p "open_browser=¿Abrir el dashboard en el navegador? (s/n): "
if /i "!open_browser!"=="s" (
    start http://localhost:3000
    start http://localhost:8000/docs
)

echo.
echo Presione cualquier tecla para salir...
pause >nul
