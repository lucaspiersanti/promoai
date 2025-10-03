# 📊 Datos del Sistema PromoAI

## 📁 Archivos Incluidos en el Repositorio

### ✅ Archivos Pequeños (incluidos)
- **`movimientos_completos.csv`** (1.2 MB) - Datos procesados de movimientos
- **`movimientos_completos_ipc.csv`** (1.4 MB) - Datos con índices de precios

### 📦 Archivos Grandes (descargar por separado)

Los siguientes archivos son demasiado grandes para GitHub y deben descargarse desde **GitHub Releases**:

- **`movimientos_presentados.csv`** (64.7 MB) - Dataset principal para entrenamiento
- **`proxima_categoria_compra.csv`** (27.9 MB) - Datos de categorías de compra

## 🚀 Instalación de Datos Grandes

### Opción 1: Descargar desde GitHub Releases

1. Ve a la página de tu repositorio en GitHub
2. Haz clic en **"Releases"** en la barra lateral derecha
3. Descarga los archivos de la release más reciente
4. Coloca los archivos en la carpeta `csvs/`:
   ```
   csvs/
   ├── movimientos_presentados.csv      ← Descargar aquí
   ├── proxima_categoria_compra.csv     ← Descargar aquí
   ├── movimientos_completos.csv        ✅ Ya incluido
   └── movimientos_completos_ipc.csv    ✅ Ya incluido
   ```

### Opción 2: Generar Datos de Prueba

Si no tienes acceso a los archivos originales, puedes generar datos de prueba:

```bash
# Ejecutar el sistema sin los archivos grandes
docker-compose up --build -d

# El sistema creará datos de ejemplo automáticamente
# Ve a http://localhost:8000/docs y ejecuta POST /api/data/generate-sample/
```

## 🔧 Verificar Instalación

```bash
# Verificar que todos los archivos están presentes
ls -la csvs/

# Probar el sistema
python test_system.py

# Cargar datos en la aplicación
# Ve a http://localhost:8000/docs → POST /api/data/load-csv/
```

## ⚠️ Importante

- **Los archivos grandes son necesarios** para el funcionamiento completo del sistema
- **Sin estos archivos**, algunas funcionalidades pueden estar limitadas
- **El sistema puede funcionar** con datos de ejemplo para pruebas básicas

## 📞 ¿Problemas?

Si tienes problemas con los datos:

1. Verifica que los archivos estén en la carpeta correcta
2. Revisa los logs: `docker-compose logs -f`
3. Consulta el archivo `GITHUB_SETUP.md` para más detalles
