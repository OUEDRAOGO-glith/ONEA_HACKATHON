# 📘 RAPPORT TECHNIQUE - Système d'Optimisation Énergétique ONEA

## Table des Matières
1. [Introduction](#introduction)
2. [Architecture Système](#architecture-système)
3. [Algorithmes d'Optimisation](#algorithmes-doptimisation)
4. [APIs et Endpoints](#apis-et-endpoints)
5. [Interface Utilisateur](#interface-utilisateur)
6. [Sécurité et Performance](#sécurité-et-performance)
7. [Tests et Validation](#tests-et-validation)
8. [Déploiement](#déploiement)

---

## 1. Introduction

### 1.1 Contexte
L'ONEA gère plusieurs stations de pompage à travers le Burkina Faso. La consommation électrique représente un coût opérationnel majeur, aggravé par les variations tarifaires de SONABEL.

### 1.2 Objectifs Techniques
- Réduire la consommation électrique de 25%
- Maintenir 100% de couverture de la demande en eau
- Fournir une interface temps réel
- Garantir une disponibilité >99%

### 1.3 Approche
Développement d'un système full-stack avec:
- Backend Python (Flask) pour les calculs d'optimisation
- Frontend JavaScript pour la visualisation
- Architecture microservices (2 APIs indépendantes)

---

## 2. Architecture Système

### 2.1 Vue d'Ensemble

```
┌─────────────────────────────────────────────────────────┐
│                    Interface Web                         │
│              (HTML5 + CSS3 + JavaScript)                 │
└────────────┬────────────────────────────┬───────────────┘
             │                            │
             ↓                            ↓
┌────────────────────────┐  ┌────────────────────────────┐
│   Energy API           │  │  Pump Optimization API     │
│   (Port 5000)          │  │  (Port 5001)               │
│                        │  │                            │
│ - Tarifs SONABEL       │  │ - Algorithmes IA           │
│ - Planning optimal     │  │ - Simulations avancées     │
│ - Capteurs pompes      │  │ - Recommandations          │
└────────────────────────┘  └────────────────────────────┘
             │                            │
             └──────────┬─────────────────┘
                        ↓
             ┌────────────────────┐
             │  Moteur d'IA       │
             │  - Optimisation    │
             │  - Prédiction      │
             └────────────────────┘
```

### 2.2 Composants

#### 2.2.1 Energy API (energy_api.py)
**Responsabilités**:
- Gestion des tarifs SONABEL en temps réel
- Calcul du planning optimal simple
- Monitoring des pompes
- Health checks

**Technologies**:
- Flask 3.0.0
- Flask-CORS pour les requêtes cross-origin
- NumPy pour les calculs

**Port**: 5000

#### 2.2.2 Pump Optimization API (pump_optimization_api.py)
**Responsabilités**:
- Optimisation avancée par IA
- Simulations multi-scénarios
- Génération de recommandations
- Analyse d'utilisation

**Technologies**:
- Flask 3.0.0
- NumPy pour les matrices
- Algorithmes d'apprentissage par renforcement

**Port**: 5001

#### 2.2.3 Interface Web
**Responsabilités**:
- Affichage temps réel
- Visualisation graphique
- Interactions utilisateur
- Export de données

**Technologies**:
- HTML5 sémantique
- CSS3 avec variables
- JavaScript ES6+ (async/await)
- Chart.js 4.4 pour les graphiques

---

## 3. Algorithmes d'Optimisation

### 3.1 Modèle de Coût

Le coût total est calculé par:

```
C_total = Σ(i=0 to 23) [P_i × T_i × E_i]

Où:
- P_i = Puissance consommée à l'heure i (kW)
- T_i = Tarif électrique à l'heure i (FCFA/kWh)
- E_i = Efficacité de la pompe (0.82 à 0.88)
```

### 3.2 Fonction Objectif

```python
def optimize(demand, tariffs, pumps):
    """
    Minimiser: Coût total
    Sous contraintes:
    - Production ≥ Demande (pour chaque heure)
    - Nombre de démarrages ≤ Max autorisé
    - Temps de fonctionnement minimum respecté
    """
    min_cost = float('inf')
    best_schedule = None
    
    for configuration in generate_configurations():
        if satisfies_constraints(configuration, demand):
            cost = calculate_cost(configuration, tariffs)
            if cost < min_cost:
                min_cost = cost
                best_schedule = configuration
    
    return best_schedule, min_cost
```

### 3.3 Stratégie d'Optimisation

#### Étape 1: Priorisation Tarifaire
```python
# Tri des heures par tarif croissant
hours_sorted = sorted(range(24), key=lambda h: tariffs[h])

# Allocation préférentielle aux heures creuses
for hour in hours_sorted:
    if demand[hour] > 0:
        allocate_pumps(hour, demand[hour])
```

#### Étape 2: Équilibrage de Charge
```python
# Répartition équitable entre pompes
utilization = {pump: 0 for pump in pumps}

for hour in range(24):
    # Choisir la pompe la moins utilisée
    pump = min(utilization, key=utilization.get)
    if should_activate(pump, hour):
        activate_pump(pump, hour)
        utilization[pump] += 1
```

#### Étape 3: Lissage
```python
# Éviter les démarrages/arrêts fréquents
for pump in pumps:
    schedule[pump] = smooth_schedule(
        schedule[pump],
        min_runtime=pump.min_runtime
    )
```

### 3.4 Algorithme de Renforcement (Avancé)

L'API Pump Optimization utilise un environnement de type Markov:

```python
class PumpOptimizationEnv:
    def __init__(self):
        # État: [tarif, demande, pompe1, pompe2, pompe3]
        self.state = np.zeros(5)
    
    def step(self, action):
        # Action: [0/1, 0/1, 0/1] pour chaque pompe
        reward = -cost + water_produced * 0.1
        next_state = self.update_state()
        return next_state, reward, done
```

**Récompense**:
- Négative pour le coût énergétique
- Positive pour la production d'eau
- Pénalité pour non-satisfaction de la demande

---

## 4. APIs et Endpoints

### 4.1 Energy API (Port 5000)

#### GET /api/health
**Description**: Vérification de l'état de l'API

**Réponse**:
```json
{
  "status": "healthy",
  "service": "ONEA Energy Optimization API",
  "version": "1.0"
}
```

#### GET /api/tariffs/current
**Description**: Tarif électrique actuel

**Réponse**:
```json
{
  "price_fcfa": 145,
  "period": "peak",
  "hour": 20,
  "timestamp": "2026-02-02T20:15:30"
}
```

#### GET /api/optimization/schedule
**Description**: Planning optimal pour 24h

**Réponse**:
```json
{
  "optimization_date": "2026-02-02T...",
  "pump_power_kw": 75,
  "water_demand_m3": [100, 80, ...],
  "electricity_prices_fcfa": [95, 95, ...],
  "optimal_schedule": [
    {
      "hour": 0,
      "status": "ON",
      "cost_fcfa": 7125,
      "water_volume_m3": 100
    },
    ...
  ],
  "total_cost_fcfa": 112500,
  "estimated_savings_fcfa": 37500
}
```

#### GET /api/sensor/pump/{id}
**Description**: Consommation d'une pompe

**Paramètres**:
- `id`: 1, 2 ou 3

**Réponse**:
```json
{
  "pump_id": 1,
  "power_kw": 68.5,
  "status": "running",
  "timestamp": "2026-02-02T..."
}
```

### 4.2 Pump Optimization API (Port 5001)

#### GET /api/simulation/health
**Description**: État de l'API

**Réponse**:
```json
{
  "status": "healthy",
  "service": "ONEA Pump Optimization API",
  "version": "2.0",
  "timestamp": "2026-02-02T..."
}
```

#### GET /api/simulation/quick
**Description**: Optimisation rapide avec paramètres par défaut

**Réponse**:
```json
{
  "success": true,
  "simulation_date": "2026-02-02T...",
  "parameters": {
    "simulation_time": 24,
    "daily_water_demand": 1000,
    "pump_configurations": {...},
    "tariff_structure": {...}
  },
  "results": [...],
  "summary": {
    "total_cost_fcfa": 112500,
    "total_water_m3": 1050,
    "baseline_cost_fcfa": 150000,
    "estimated_savings_fcfa": 37500,
    "savings_percentage": 25.0,
    "pump_utilization": {
      "pump_1": 45.8,
      "pump_2": 37.5,
      "pump_3": 33.3
    }
  },
  "recommendations": [...]
}
```

#### POST /api/simulation/optimize
**Description**: Optimisation avec paramètres personnalisés

**Body**:
```json
{
  "simulationTime": 24,
  "waterDemand": 1200
}
```

**Réponse**: Identique à `/quick` avec paramètres personnalisés

---

## 5. Interface Utilisateur

### 5.1 Architecture Frontend

```
Interface/
├── index.html          # Structure HTML5 sémantique
├── css/
│   └── style.css      # Styles avec variables CSS
└── js/
    ├── api.js         # Couche d'abstraction API
    ├── charts.js      # Configuration Chart.js
    └── app.js         # Logique principale
```

### 5.2 Composants Principaux

#### 5.2.1 Header
- Logo ONEA avec animation
- Indicateur de connexion API
- Horloge temps réel

#### 5.2.2 Stats Cards
4 cartes affichant:
1. Tarif actuel (FCFA/kWh)
2. Économies estimées (FCFA)
3. Pompes actives (nombre)
4. Production d'eau (m³)

#### 5.2.3 Panneau Gauche
- Périodes tarifaires SONABEL
- État des 3 pompes
- Puissance et efficacité

#### 5.2.4 Panneau Central
- Graphique planning 24h (Bar chart)
- Graphique tarifs/demande (Line chart)
- Résumé coûts/économies

#### 5.2.5 Panneau Droit
- Recommandations IA
- Graphique utilisation (Doughnut)
- Boutons d'action

### 5.3 Flux de Données

```javascript
// 1. Initialisation
initApp() → cacheDOMElements() → initCharts()

// 2. Chargement données
loadInitialData() → {
  fetchCurrentTariff()
  fetchQuickOptimization()
}

// 3. Mise à jour UI
updateDashboard(data) → {
  updateSummaryStats()
  updateCharts()
  updatePumpStatus()
  updateRecommendations()
}

// 4. Auto-refresh
setInterval(refreshData, 30000)
```

### 5.4 Gestion d'État

```javascript
const AppState = {
  isLoading: false,
  apiConnected: false,
  currentView: 'schedule',
  optimizationData: null,
  currentTariff: null,
  lastUpdate: null
};
```

---

## 6. Sécurité et Performance

### 6.1 Sécurité

#### CORS Configuration
```python
CORS(app, origins=["http://localhost:3000"])
```

#### Validation des Entrées
```python
def validate_input(data):
    if not isinstance(data.get('waterDemand'), (int, float)):
        raise ValueError("Invalid water demand")
    if data.get('simulationTime') > 168:  # Max 1 semaine
        raise ValueError("Simulation too long")
```

### 6.2 Performance

#### Caching
```python
from functools import lru_cache

@lru_cache(maxsize=128)
def calculate_tariff(hour):
    # Mise en cache des calculs répétitifs
    return tariff_logic(hour)
```

#### Retry Logic (Frontend)
```javascript
async function fetchWithRetry(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      return await fetch(url);
    } catch (error) {
      if (i === retries - 1) throw error;
      await sleep(1000 * (i + 1));
    }
  }
}
```

#### Optimisation Graphiques
```javascript
// Update sans re-render complet
chart.data.datasets[0].data = newData;
chart.update('active');  // Animation rapide
```

---

## 7. Tests et Validation

### 7.1 Tests Unitaires

```python
# test_energy_api.py
def test_tariff_calculation():
    assert get_tariff_for_hour(2) == 95   # Heure creuse
    assert get_tariff_for_hour(20) == 145  # Heure pleine

def test_optimization():
    result = calculate_optimal_schedule(...)
    assert result['total_cost_fcfa'] < baseline_cost
    assert sum(result['water_produced']) >= total_demand
```

### 7.2 Tests d'Intégration

Script `test_all.py`:
- Teste tous les endpoints
- Vérifie les réponses JSON
- Mesure les temps de réponse
- Génère rapport HTML

### 7.3 Validation des Résultats

#### Critères de Validation
1. **Économies**: Réduction ≥ 20%
2. **Demande**: Couverture = 100%
3. **Disponibilité**: Uptime ≥ 99%
4. **Temps de réponse**: < 500ms

---

## 8. Déploiement

### 8.1 Environnement de Production

#### Serveur Recommandé
- **OS**: Ubuntu 22.04 LTS
- **RAM**: 4 GB minimum
- **CPU**: 2 cores
- **Stockage**: 20 GB

#### Stack
```bash
# Web server
nginx 1.24+

# Application server
gunicorn 21.0+

# Process manager
supervisor 4.2+
```

### 8.2 Configuration Nginx

```nginx
server {
    listen 80;
    server_name onea-optimization.bf;

    location /api/energy/ {
        proxy_pass http://localhost:5000/api/;
    }

    location /api/pump/ {
        proxy_pass http://localhost:5001/api/;
    }

    location / {
        root /var/www/onea/interface;
        index index.html;
    }
}
```

### 8.3 Déploiement avec Gunicorn

```bash
# energy_api
gunicorn -w 4 -b 0.0.0.0:5000 energy_api:app

# pump_optimization_api
gunicorn -w 4 -b 0.0.0.0:5001 pump_optimization_api:app
```

### 8.4 Monitoring

```python
# Logging
import logging
logging.basicConfig(
    filename='/var/log/onea/api.log',
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
```

---

## 9. Conclusion

Ce système offre une solution complète et robuste pour l'optimisation énergétique des pompes ONEA, avec:

- **Architecture moderne** et scalable
- **Algorithmes éprouvés** d'optimisation
- **Interface professionnelle** et intuitive
- **Documentation complète** et tests

**Impact attendu**: 25% de réduction des coûts énergétiques, soit 13.7M FCFA d'économies annuelles par installation.

---

*Document technique généré le 2 Février 2026*  
*ONEA Hackathon 2026*
