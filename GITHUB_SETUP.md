# 🚀 Guía para Subir PromoAI a GitHub

## 📋 Pasos para Subir el Proyecto

### 1️⃣ Crear Repositorio en GitHub

1. Ve a [GitHub.com](https://github.com) y inicia sesión
2. Haz clic en el botón **"New"** (verde) o **"+"** → **"New repository"**
3. Configura el repositorio:
   - **Repository name**: `promoai`
   - **Description**: `Sistema de Predicción de Gasto de Clientes con Machine Learning`
   - **Visibility**: Public (o Private si prefieres)
   - ❌ **NO** marques "Add a README file" (ya tienes uno)
   - ❌ **NO** agregues .gitignore (ya tienes uno)
   - ❌ **NO** agregues licencia por ahora
4. Haz clic en **"Create repository"**

### 2️⃣ Conectar tu Repositorio Local

Ejecuta estos comandos en tu terminal (desde la carpeta del proyecto):

```bash
# Agregar el remote de GitHub (reemplaza TU_USUARIO con tu nombre de usuario)
git remote add origin https://github.com/TU_USUARIO/promoai.git

# Verificar que se agregó correctamente
git remote -v

# Hacer el primer push
git push -u origin main
```

### 3️⃣ Si hay Problemas con Archivos Grandes

Si GitHub rechaza el push por archivos grandes, ejecuta:

```bash
# Opción A: Usar Git LFS (recomendado)
git lfs install
git lfs track "*.joblib"
git lfs track "*.csv"
git add .gitattributes
git commit -m "Configure Git LFS for large files"
git push -u origin main
```

```bash
# Opción B: Excluir archivos grandes temporalmente
echo "modelos/*.joblib" >> .gitignore
echo "csvs/*.csv" >> .gitignore
git add .gitignore
git commit -m "Exclude large files temporarily"
git push -u origin main
```

### 4️⃣ Subir Archivos Grandes por Separado

Si usaste la Opción B, sube los archivos grandes usando GitHub Releases:

1. Ve a tu repositorio en GitHub
2. Haz clic en **"Releases"** → **"Create a new release"**
3. Tag: `v1.0.0`, Title: `Archivos del Modelo y Datos`
4. Arrastra los archivos:
   - `modelos/modelo_gasto_cliente.joblib`
   - `csvs/movimientos_completos_ipc.csv`
5. Publica el release

## 🖥️ Instrucciones para Otra Computadora

### Prerequisitos
- **Docker Desktop** instalado y funcionando
- **Git** instalado
- **8GB RAM** disponible
- **Puertos libres**: 3000, 8000, 8001, 5432

### Instalación Rápida

```bash
# 1. Clonar el repositorio
git clone https://github.com/TU_USUARIO/promoai.git
cd promoai

# 2. Si usaste Git LFS, descargar archivos grandes
git lfs pull

# 3. Si usaste Releases, descargar archivos manualmente
# Ve a GitHub → Releases → Descarga los archivos
# Colócalos en las carpetas correctas:
# - modelo_gasto_cliente.joblib → modelos/
# - movimientos_completos_ipc.csv → csvs/

# 4. Iniciar el sistema
./start.bat
# O manualmente: docker-compose up --build -d

# 5. Cargar datos iniciales
# Ve a http://localhost:8000/docs
# Ejecuta POST /api/data/load-csv/

# 6. ¡Acceder al dashboard!
# http://localhost:3000
```

### Verificar Funcionamiento

```bash
# Ejecutar suite de pruebas
python test_system.py

# Ver logs
docker-compose logs -f

# Ver estado de servicios
docker-compose ps
```

## 🔧 Comandos Útiles

```bash
# Actualizar desde GitHub
git pull origin main

# Ver cambios locales
git status

# Hacer commit de cambios
git add .
git commit -m "Descripción de cambios"
git push origin main

# Detener sistema
docker-compose down

# Limpiar todo
./cleanup.bat
```

## 📞 Troubleshooting

### ❌ Error: "Port already in use"
```bash
# Cambiar puertos en docker-compose.yml
ports:
  - "3001:3000"  # Frontend
  - "8001:8000"  # Backend
```

### ❌ Error: "Model file not found"
- Verificar que `modelos/modelo_gasto_cliente.joblib` existe
- Si usaste Releases, descargarlo manualmente

### ❌ Error: "No data found"
- Verificar que `csvs/movimientos_completos_ipc.csv` existe
- Ejecutar `POST /api/data/load-csv/` en http://localhost:8000/docs

### ❌ Error de permisos en Docker
```bash
# Windows: Ejecutar PowerShell como administrador
# Linux/Mac: Agregar sudo antes de docker-compose
```

---

## 🎉 ¡Listo!

Tu sistema PromoAI estará funcionando en:
- **Dashboard**: http://localhost:3000
- **API Docs**: http://localhost:8000/docs
- **Backend**: http://localhost:8000
- **ML Service**: http://localhost:8001

**El sistema está listo para producción y puede manejar miles de clientes con predicciones en tiempo real.**
