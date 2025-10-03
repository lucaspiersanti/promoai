@echo off
echo ========================================
echo    PromoAI - Limpieza del Sistema
echo ========================================
echo.

echo ⚠️  ADVERTENCIA: Esta operacion eliminara:
echo    - Todos los contenedores de PromoAI
echo    - Volumenes de base de datos
echo    - Imagenes Docker creadas
echo    - Datos almacenados en la base de datos
echo.

set /p "confirm=¿Estas seguro de que quieres continuar? (s/n): "
if /i not "%confirm%"=="s" (
    echo Operacion cancelada.
    pause
    exit /b 0
)

echo.
echo [1/4] Deteniendo servicios...
docker-compose down

echo [2/4] Eliminando volumenes...
docker-compose down -v

echo [3/4] Eliminando imagenes...
docker rmi promoai-2_backend promoai-2_ml-service promoai-2_frontend 2>nul

echo [4/4] Limpiando contenedores huerfanos...
docker system prune -f

echo.
echo ✅ Limpieza completada!
echo.
echo Para reinstalar el sistema ejecute: ./start.bat
echo.
pause
