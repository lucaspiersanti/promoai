# Directorio de Datos CSV

Este directorio contiene los archivos CSV necesarios para el funcionamiento de PromoAI.

## ⚠️ Importante

Los archivos CSV **NO se suben a Git** por razones de:
- Tamaño (archivos muy grandes)
- Privacidad de datos
- Políticas de seguridad

## 🔄 Generación Automática

El sistema genera automáticamente datos sintéticos cuando no encuentra los CSVs:

1. **En Docker**: Se generan automáticamente al iniciar
2. **En desarrollo local**: Ejecuta `python generate_sample_data.py` desde la raíz

## 📁 Archivos Esperados

- `movimientos_completos_ipc.csv` - Archivo principal del sistema
- `movimientos_completos.csv` - Datos sin ajuste IPC  
- `movimientos_presentados.csv` - Subconjunto para demos
- `proxima_categoria_compra.csv` - Predicciones de categoría

## 🚀 Para Desarrolladores

Si clonas este repositorio:
1. Los CSVs se generarán automáticamente
2. No necesitas datos reales para desarrollar
3. Los datos sintéticos mantienen la estructura y lógica de negocio
