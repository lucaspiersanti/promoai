# 🤖 Modelos de Machine Learning

## 📦 Archivos de Modelos (descargar por separado)

Los modelos entrenados son demasiado grandes para GitHub y deben descargarse desde **GitHub Releases**:

- **`modelo_gasto_cliente.joblib`** (~229 MB) - Modelo principal de predicción
- **`modelo_gasto_cliente_validado.joblib`** - Modelo validado (si existe)

## 🚀 Instalación de Modelos

### Opción 1: Descargar desde GitHub Releases

1. Ve a la página de tu repositorio en GitHub
2. Haz clic en **"Releases"** en la barra lateral derecha  
3. Descarga los archivos de la release más reciente
4. Coloca los archivos en la carpeta `modelos/`:
   ```
   modelos/
   ├── modelo_gasto_cliente.joblib              ← Descargar aquí
   ├── modelo_gasto_cliente_validado.joblib     ← Descargar aquí (si existe)
   └── README.md                                ✅ Ya incluido
   ```

### Opción 2: Re-entrenar el Modelo

Si no tienes acceso a los modelos pre-entrenados:

```bash
# Navegar a la carpeta de notebooks
cd TODO/

# Ejecutar el notebook de entrenamiento
jupyter notebook entrenar_modelo.ipynb

# O usar los scripts de Python disponibles
python train_model.py
```

## 🔧 Verificar Instalación

```bash
# Verificar que el modelo está presente
ls -la modelos/

# Probar el servicio de ML
curl -X GET "http://localhost:8001/health"

# Hacer una predicción de prueba
curl -X POST "http://localhost:8000/api/predict/" \
  -H "Content-Type: application/json" \
  -d '{"sexo": "M", "edad": 35, "recencia": 15, "frecuencia_transacciones": 10, "monto_promedio_transaccion": 1500, "categorias_unicas": 5, "antiguedad_cliente": 730}'
```

## ⚠️ Importante

- **El modelo es esencial** para el funcionamiento del sistema
- **Sin el modelo**, el servicio de ML no funcionará
- **El sistema puede iniciarse** pero las predicciones fallarán

## 📊 Información del Modelo

- **Algoritmo**: Random Forest / Gradient Boosting
- **Precisión**: R² ≈ 0.97
- **Características**: 7 variables de entrada
- **Salida**: Predicción de gasto futuro del cliente

## 📞 ¿Problemas?

Si tienes problemas con los modelos:

1. Verifica que el archivo esté en la carpeta correcta
2. Revisa los logs del ML service: `docker-compose logs ml-service`
3. Consulta el archivo `GITHUB_SETUP.md` para más detalles
