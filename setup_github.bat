@echo off
echo ========================================
echo    PromoAI - GitHub Setup Script
echo ========================================
echo.

echo [1/4] Verificando estado del repositorio...
git status
echo.

echo [2/4] Configurando Git LFS para archivos grandes...
git lfs install
git lfs track "*.joblib"
git lfs track "*.csv"
git lfs track "*.pkl"
git add .gitattributes
echo.

echo [3/4] Preparando commit...
git add .
git commit -m "Initial commit: PromoAI Sistema de Prediccion de Gasto de Clientes"
echo.

echo [4/4] Instrucciones para conectar con GitHub:
echo.
echo 1. Ve a https://github.com y crea un nuevo repositorio llamado 'promoai'
echo 2. NO agregues README, .gitignore o licencia (ya los tienes)
echo 3. Copia tu nombre de usuario de GitHub
echo.
set /p github_user="Ingresa tu nombre de usuario de GitHub: "
echo.

echo Configurando remote origin...
git remote add origin https://github.com/%github_user%/promoai.git
echo.

echo Haciendo push inicial...
git push -u origin main
echo.

if %errorlevel% equ 0 (
    echo ========================================
    echo     ✅ ¡EXITO! Repositorio subido
    echo ========================================
    echo.
    echo Tu repositorio está disponible en:
    echo https://github.com/%github_user%/promoai
    echo.
    echo Para clonar en otra computadora:
    echo git clone https://github.com/%github_user%/promoai.git
    echo.
) else (
    echo ========================================
    echo     ❌ Error al subir repositorio
    echo ========================================
    echo.
    echo Posibles soluciones:
    echo 1. Verificar que creaste el repositorio en GitHub
    echo 2. Verificar tu nombre de usuario
    echo 3. Revisar el archivo GITHUB_SETUP.md para más opciones
    echo.
)

echo Presiona cualquier tecla para continuar...
pause >nul
