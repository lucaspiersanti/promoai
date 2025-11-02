# Directorio de Modelos ML

Este directorio contiene los modelos de Machine Learning entrenados para PromoAI.

## ⚠️ Importante

Los archivos de modelos **NO se suben a Git** por:
- Tamaño excesivo (>100MB)
- Limitaciones de GitHub
- Mejor práctica: usar MLflow o similar en producción

## 🤖 Modelos Esperados

- `modelo_gasto_cliente.joblib` - Modelo principal de predicción de gasto
- `modelo_gasto_cliente_validado.joblib` - Modelo validado para producción

## 🔄 Regeneración

Los modelos se entrenan automáticamente:
1. Ejecutando los notebooks en `TODO/notebooks_development/`
2. El sistema puede funcionar sin modelos (usa valores por defecto)
3. En producción, usar un sistema de versionado de modelos

## 📊 Información Técnica

- **Tipo**: Random Forest Regressor
- **Target**: Gasto futuro (30 días)
- **Features**: RFM + datos demográficos
- **Formato**: Joblib (scikit-learn)
