"""
Test automatique complet pour le système ONEA
Teste les APIs et génère un rapport HTML
"""
import requests
import time
import json
from datetime import datetime
from pathlib import Path

# Configuration
ENERGY_API = "http://localhost:5000/api"
PUMP_API = "http://localhost:5001/api"
REPORT_FILE = "test_report.html"

# Résultats des tests
test_results = []

def test_endpoint(name, url, method="GET", data=None):
    """Teste un endpoint API"""
    try:
        start_time = time.time()
        if method == "GET":
            response = requests.get(url, timeout=5)
        else:
            response = requests.post(url, json=data, timeout=5)
        
        duration = (time.time() - start_time) * 1000  # en ms
        
        success = response.status_code == 200
        result = {
            "name": name,
            "url": url,
            "method": method,
            "status": response.status_code,
            "duration": f"{duration:.2f}ms",
            "success": success,
            "data": response.json() if success else None,
            "error": None if success else response.text
        }
        test_results.append(result)
        return result
    except Exception as e:
        result = {
            "name": name,
            "url": url,
            "method": method,
            "status": "ERROR",
            "duration": "N/A",
            "success": False,
            "data": None,
            "error": str(e)
        }
        test_results.append(result)
        return result

def generate_html_report():
    """Génère un rapport HTML des tests"""
    total = len(test_results)
    passed = sum(1 for r in test_results if r["success"])
    failed = total - passed
    
    html = f"""
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Rapport de Tests - ONEA System</title>
    <style>
        * {{ margin: 0; padding: 0; box-sizing: border-box; }}
        body {{
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #0a0e1a 0%, #111827 100%);
            color: #f8fafc;
            padding: 2rem;
        }}
        .container {{
            max-width: 1200px;
            margin: 0 auto;
        }}
        h1 {{
            font-size: 2.5rem;
            margin-bottom: 1rem;
            background: linear-gradient(135deg, #0066cc, #2e7d32);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }}
        .summary {{
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 1rem;
            margin: 2rem 0;
        }}
        .summary-card {{
            background: rgba(30, 41, 59, 0.6);
            backdrop-filter: blur(10px);
            border-radius: 12px;
            padding: 1.5rem;
            border: 1px solid rgba(255, 255, 255, 0.1);
        }}
        .summary-card h3 {{
            font-size: 0.875rem;
            color: #94a3b8;
            text-transform: uppercase;
            margin-bottom: 0.5rem;
        }}
        .summary-card .value {{
            font-size: 2rem;
            font-weight: 700;
        }}
        .summary-card.total .value {{ color: #3b82f6; }}
        .summary-card.passed .value {{ color: #10b981; }}
        .summary-card.failed .value {{ color: #ef4444; }}
        .test-results {{
            margin-top: 2rem;
        }}
        .test-item {{
            background: rgba(30, 41, 59, 0.6);
            backdrop-filter: blur(10px);
            border-radius: 12px;
            padding: 1.5rem;
            margin-bottom: 1rem;
            border-left: 4px solid;
        }}
        .test-item.success {{ border-color: #10b981; }}
        .test-item.failed {{ border-color: #ef4444; }}
        .test-header {{
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 1rem;
        }}
        .test-name {{
            font-size: 1.125rem;
            font-weight: 600;
        }}
        .test-status {{
            padding: 0.25rem 0.75rem;
            border-radius: 6px;
            font-size: 0.875rem;
            font-weight: 600;
        }}
        .test-status.success {{
            background: rgba(16, 185, 129, 0.2);
            color: #10b981;
        }}
        .test-status.failed {{
            background: rgba(239, 68, 68, 0.2);
            color: #ef4444;
        }}
        .test-details {{
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 1rem;
            font-size: 0.875rem;
            color: #cbd5e1;
        }}
        .test-data {{
            margin-top: 1rem;
            background: rgba(0, 0, 0, 0.3);
            padding: 1rem;
            border-radius: 8px;
            font-family: 'Courier New', monospace;
            font-size: 0.75rem;
            overflow-x: auto;
        }}
        .timestamp {{
            text-align: center;
            margin-top: 2rem;
            color: #94a3b8;
            font-size: 0.875rem;
        }}
    </style>
</head>
<body>
    <div class="container">
        <h1>🧪 Rapport de Tests - Système ONEA</h1>
        <p style="color: #cbd5e1; margin-bottom: 2rem;">
            Tests automatiques des APIs d'optimisation énergétique
        </p>
        
        <div class="summary">
            <div class="summary-card total">
                <h3>Total Tests</h3>
                <div class="value">{total}</div>
            </div>
            <div class="summary-card passed">
                <h3>Réussis</h3>
                <div class="value">{passed}</div>
            </div>
            <div class="summary-card failed">
                <h3>Échoués</h3>
                <div class="value">{failed}</div>
            </div>
        </div>
        
        <div class="test-results">
            <h2 style="margin-bottom: 1rem;">Résultats Détaillés</h2>
"""
    
    for result in test_results:
        status_class = "success" if result["success"] else "failed"
        status_text = "✅ RÉUSSI" if result["success"] else "❌ ÉCHOUÉ"
        
        html += f"""
            <div class="test-item {status_class}">
                <div class="test-header">
                    <div class="test-name">{result["name"]}</div>
                    <div class="test-status {status_class}">{status_text}</div>
                </div>
                <div class="test-details">
                    <div><strong>URL:</strong> {result["url"]}</div>
                    <div><strong>Méthode:</strong> {result["method"]}</div>
                    <div><strong>Durée:</strong> {result["duration"]}</div>
                </div>
"""
        
        if result["success"] and result["data"]:
            html += f"""
                <div class="test-data">
                    <strong>Réponse:</strong><br>
                    {json.dumps(result["data"], indent=2, ensure_ascii=False)[:500]}...
                </div>
"""
        elif result["error"]:
            html += f"""
                <div class="test-data" style="color: #ef4444;">
                    <strong>Erreur:</strong><br>
                    {result["error"]}
                </div>
"""
        
        html += "            </div>\n"
    
    html += f"""
        </div>
        
        <div class="timestamp">
            Rapport généré le {datetime.now().strftime("%d/%m/%Y à %H:%M:%S")}
        </div>
    </div>
</body>
</html>
"""
    
    with open(REPORT_FILE, "w", encoding="utf-8") as f:
        f.write(html)
    
    print(f"\n✅ Rapport HTML généré: {REPORT_FILE}")

def main():
    print("=" * 60)
    print("🧪 TESTS AUTOMATIQUES - SYSTÈME ONEA")
    print("=" * 60)
    print()
    
    # Tests Energy API (Port 5000)
    print("📡 Test de l'Energy API (Port 5000)...")
    test_endpoint("Health Check - Energy API", f"{ENERGY_API}/health")
    test_endpoint("Tarif Actuel SONABEL", f"{ENERGY_API}/tariffs/current")
    test_endpoint("Planning Optimisation 24h", f"{ENERGY_API}/optimization/schedule")
    test_endpoint("Consommation Pompe 1", f"{ENERGY_API}/sensor/pump/1")
    test_endpoint("Consommation Pompe 2", f"{ENERGY_API}/sensor/pump/2")
    test_endpoint("Consommation Pompe 3", f"{ENERGY_API}/sensor/pump/3")
    
    print()
    
    # Tests Pump Optimization API (Port 5001)
    print("📡 Test de l'API Optimisation Pompes (Port 5001)...")
    test_endpoint("Health Check - Pump API", f"{PUMP_API}/simulation/health")
    test_endpoint("Optimisation Rapide", f"{PUMP_API}/simulation/quick")
    test_endpoint(
        "Optimisation Personnalisée",
        f"{PUMP_API}/simulation/optimize",
        method="POST",
        data={"simulationTime": 24, "waterDemand": 1000}
    )
    
    print()
    print("=" * 60)
    print("📊 RÉSUMÉ DES TESTS")
    print("=" * 60)
    
    total = len(test_results)
    passed = sum(1 for r in test_results if r["success"])
    failed = total - passed
    
    print(f"Total: {total} tests")
    print(f"✅ Réussis: {passed}")
    print(f"❌ Échoués: {failed}")
    print(f"📈 Taux de réussite: {(passed/total*100):.1f}%")
    print()
    
    # Générer le rapport HTML
    generate_html_report()
    
    print("=" * 60)
    print("✅ Tests terminés!")
    print("=" * 60)
    
    return passed == total

if __name__ == "__main__":
    success = main()
    exit(0 if success else 1)
