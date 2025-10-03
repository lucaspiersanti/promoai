#!/usr/bin/env python3
"""
Script de prueba para verificar que todos los servicios de PromoAI están funcionando correctamente.
"""

import requests
import time
import json
from typing import Dict, Any

def test_service(name: str, url: str, timeout: int = 10) -> bool:
    """Probar si un servicio está disponible"""
    try:
        response = requests.get(url, timeout=timeout)
        if response.status_code == 200:
            print(f"✅ {name}: OK")
            return True
        else:
            print(f"❌ {name}: Error {response.status_code}")
            return False
    except requests.exceptions.RequestException as e:
        print(f"❌ {name}: No disponible - {e}")
        return False

def test_ml_prediction() -> bool:
    """Probar predicción de ML"""
    try:
        url = "http://localhost:8001/predict"
        data = {
            "recencia": 10,
            "frecuencia_transacciones": 5,
            "monto_promedio_transaccion_ajustado": 1000.0,
            "categorias_unicas": 3,
            "antiguedad_cliente": 365,
            "edad": 30,
            "sexo": "M"
        }
        
        response = requests.post(url, json=data, timeout=10)
        if response.status_code == 200:
            result = response.json()
            print(f"✅ ML Prediction: OK - Predicción: ${result['predicted_spending']:.2f}")
            return True
        else:
            print(f"❌ ML Prediction: Error {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ ML Prediction: Error - {e}")
        return False

def test_backend_prediction() -> bool:
    """Probar predicción a través del backend"""
    try:
        url = "http://localhost:8000/api/predict/"
        data = {
            "sexo": "M",
            "edad": 30,
            "recencia": 10,
            "frecuencia_transacciones": 5,
            "monto_promedio_transaccion": 1000.0,
            "categorias_unicas": 3,
            "antiguedad_cliente": 365
        }
        
        response = requests.post(url, json=data, timeout=15)
        if response.status_code == 200:
            result = response.json()
            print(f"✅ Backend Prediction: OK - Predicción: ${result['predicted_spending']:.2f}, Segmento: {result['segment']}")
            return True
        else:
            print(f"❌ Backend Prediction: Error {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Backend Prediction: Error - {e}")
        return False

def main():
    print("🚀 Probando Sistema PromoAI")
    print("=" * 50)
    
    # Esperar un poco para que los servicios se inicien
    print("⏳ Esperando que los servicios se inicien...")
    time.sleep(5)
    
    services = [
        ("PostgreSQL", "http://localhost:5432"),  # Este fallará pero está bien
        ("Backend API", "http://localhost:8000"),
        ("ML Service", "http://localhost:8001"),
        ("Frontend", "http://localhost:3000"),
    ]
    
    print("\n📡 Probando conectividad de servicios:")
    results = []
    
    # Probar servicios básicos
    for name, url in services:
        if name == "PostgreSQL":
            # PostgreSQL no responde HTTP, solo marcar como OK si otros servicios funcionan
            print(f"⏭️  PostgreSQL: Saltando prueba HTTP (base de datos)")
            continue
        result = test_service(name, url)
        results.append((name, result))
    
    print("\n🧠 Probando funcionalidad de ML:")
    ml_result = test_ml_prediction()
    results.append(("ML Prediction", ml_result))
    
    print("\n🔗 Probando integración Backend-ML:")
    backend_result = test_backend_prediction()
    results.append(("Backend Integration", backend_result))
    
    print("\n📊 Resumen de Pruebas:")
    print("=" * 50)
    
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{name:20} {status}")
    
    print(f"\nResultado: {passed}/{total} pruebas pasaron")
    
    if passed == total:
        print("\n🎉 ¡Todos los servicios están funcionando correctamente!")
        print("\n🌐 Accede al dashboard en: http://localhost:3000")
        print("📚 Documentación de API: http://localhost:8000/docs")
    else:
        print("\n⚠️  Algunos servicios tienen problemas. Revisa los logs:")
        print("   docker-compose logs -f")
    
    return passed == total

if __name__ == "__main__":
    success = main()
    exit(0 if success else 1)
