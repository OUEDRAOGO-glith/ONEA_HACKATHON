import sys
import os
import json
import numpy as np
import random
import joblib
from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime

# Add the parent directory to sys.path
parent_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.append(parent_dir)

app = Flask(__name__)
CORS(app)

# Configuration ONEA
PUMP_CONFIGS = {
    "pump_1": {"power_kw": 75, "efficiency": 0.85, "min_runtime": 2},
    "pump_2": {"power_kw": 55, "efficiency": 0.88, "min_runtime": 1},
    "pump_3": {"power_kw": 90, "efficiency": 0.82, "min_runtime": 3}
}

SONABEL_TARIFFS = {
    "peak": {"hours": [18, 19, 20, 21, 22], "price": 145},  # 18h-22h
    "offpeak": {"hours": [23, 0, 1, 2, 3, 4, 5, 6, 7], "price": 95},  # 23h-7h
    "standard": {"hours": [8, 9, 10, 11, 12, 13, 14, 15, 16, 17], "price": 120}  # 8h-17h
}

class PumpOptimizationEnv:
    """Environnement pour l'optimisation des pompes"""
    def __init__(self, num_pumps=3):
        self.num_pumps = num_pumps
        self.reset()
    
    def reset(self):
        """Réinitialise l'environnement"""
        # État: [tarif_actuel, demande_restante, état_pompe1, état_pompe2, état_pompe3]
        self.state = np.array([0.0, 0.0, 0.0, 0.0, 0.0])
        self.current_hour = 0
        self.total_cost = 0.0
        self.water_delivered = 0.0
        return self.state.copy()
    
    def step(self, action):
        """
        Exécute une action (configuration des pompes)
        action: liste de 3 éléments [0/1, 0/1, 0/1] pour chaque pompe
        """
        # Calculer la consommation énergétique
        energy_consumption = 0
        water_produced = 0
        
        for i in range(self.num_pumps):
            if action[i] == 1:  # Pompe activée
                pump_key = f"pump_{i+1}"
                energy_consumption += PUMP_CONFIGS[pump_key]["power_kw"]
                # Production d'eau proportionnelle à la puissance
                water_produced += PUMP_CONFIGS[pump_key]["power_kw"] * 10  # m³/kWh
        
        # Coût énergétique
        current_tariff = self.state[0]
        hour_cost = energy_consumption * current_tariff
        
        # Mettre à jour l'état
        self.total_cost += hour_cost
        self.water_delivered += water_produced
        self.state[1] = max(0, self.state[1] - water_produced)  # Réduire la demande
        
        # Passer à l'heure suivante
        self.current_hour += 1
        if self.current_hour < 24:
            # Mettre à jour le tarif pour la prochaine heure
            self.state[0] = self._get_tariff_for_hour(self.current_hour)
            # Nouvelle demande (aléatoire mais réaliste)
            self.state[1] += random.uniform(50, 200)
        else:
            self.state[0] = 0  # Fin de simulation
        
        # Récompense: négative du coût, positive de la production d'eau
        reward = -hour_cost + (water_produced * 0.1)
        
        done = (self.current_hour >= 24)
        
        return self.state.copy(), reward, done, {
            "hour": self.current_hour - 1,
            "energy_kwh": energy_consumption,
            "water_m3": water_produced,
            "cost_fcfa": hour_cost
        }
    
    def _get_tariff_for_hour(self, hour):
        """Retourne le tarif SONABEL pour une heure donnée"""
        hour = hour % 24
        for period, data in SONABEL_TARIFFS.items():
            if hour in data["hours"]:
                return data["price"]
        return 120  # Tarif par défaut

# Initialiser l'environnement
env = PumpOptimizationEnv()

# Si vous avez un modèle pré-entraîné, vous pouvez le charger
# try:
#     model_path = os.path.join(parent_dir, "models", "pump_agent.pkl")
#     agent = joblib.load(model_path)
# except:
#     agent = None

@app.route('/api/simulation/optimize', methods=['POST'])
def optimize_pump_schedule():
    """Optimise le planning des pompes pour 24h"""
    try:
        data = request.json
        simulation_time = int(data.get('simulationTime', 24))
        water_demand = float(data.get('waterDemand', 1000))  # m³/jour
        
        # Générer les tarifs pour 24h
        tariffs = []
        for hour in range(simulation_time):
            tariffs.append(env._get_tariff_for_hour(hour))
        
        # Générer la demande horaire (plus réaliste)
        hourly_demand = []
        base_demand = water_demand / 24
        for hour in range(simulation_time):
            # Variation journalière: faible la nuit, pic en journée
            if 6 <= hour <= 8:  # Matin
                multiplier = 1.2
            elif 12 <= hour <= 14:  # Midi
                multiplier = 1.5
            elif 18 <= hour <= 21:  # Soir
                multiplier = 1.8
            elif 0 <= hour <= 5:  # Nuit - CORRIGÉ ICI
                multiplier = 0.5
            else:
                multiplier = 1.0
            
            hourly_demand.append(base_demand * multiplier * random.uniform(0.9, 1.1))
        
        # Résultats de simulation
        simulation_results = []
        
        # Réinitialiser l'environnement
        state = env.reset()
        state[0] = tariffs[0]
        state[1] = hourly_demand[0]
        
        total_cost = 0
        total_water = 0
        pump_activations = {f"pump_{i+1}": [] for i in range(env.num_pumps)}
        
        # Stratégie d'optimisation simple (à améliorer avec RL)
        for hour in range(simulation_time):
            # Déterminer quelles pompes activer basé sur le tarif et la demande
            action = [0, 0, 0]
            
            # Si demande élevée, activer plus de pompes
            demand_ratio = hourly_demand[hour] / (base_demand * 2)
            
            # Si tarif bas, on peut activer plus de pompes
            tariff_ratio = 1.0 - (tariffs[hour] / 145)  # Normalisé par rapport au tarif max
            
            # Décision basée sur demande et tarif
            activation_threshold = demand_ratio * (1 + tariff_ratio)
            
            if activation_threshold > 0.5:
                action[0] = 1  # Pompe 1
            if activation_threshold > 0.8:
                action[1] = 1  # Pompe 2
            if activation_threshold > 1.2:
                action[2] = 1  # Pompe 3
            
            # S'assurer qu'au moins une pompe est active si demande > 0
            if hourly_demand[hour] > 0 and sum(action) == 0:
                action[0] = 1
            
            # Exécuter l'action
            next_state, reward, done, info = env.step(action)
            
            # Enregistrer les résultats
            result = {
                'hour': hour,
                'tariff_fcfa': tariffs[hour],
                'water_demand_m3': round(hourly_demand[hour], 2),
                'pump_1': action[0],
                'pump_2': action[1],
                'pump_3': action[2],
                'energy_kwh': round(info['energy_kwh'], 2),
                'water_produced_m3': round(info['water_m3'], 2),
                'hourly_cost_fcfa': round(info['cost_fcfa'], 2),
                'cumulative_cost_fcfa': round(env.total_cost, 2)
            }
            simulation_results.append(result)
            
            # Mettre à jour les totaux
            total_cost += info['cost_fcfa']
            total_water += info['water_m3']
            
            # Enregistrer les activations
            for i, activated in enumerate(action):
                pump_activations[f"pump_{i+1}"].append(activated)
            
            # Mettre à jour l'état pour l'heure suivante
            if hour < simulation_time - 1:
                state = next_state.copy()
                state[0] = tariffs[hour + 1]
                state[1] = hourly_demand[hour + 1]
        
        # Calculer les statistiques
        avg_tariff = round(sum(tariffs) / len(tariffs), 2)
        total_demand = round(sum(hourly_demand), 2)
        
        # Calculer les économies potentielles (comparé à fonctionnement constant)
        baseline_cost = 0
        for hour in range(simulation_time):
            # Coût si toutes les pompes tournaient constamment
            baseline_power = sum(pump["power_kw"] for pump in PUMP_CONFIGS.values())
            baseline_cost += baseline_power * tariffs[hour]
        
        savings = baseline_cost - total_cost
        savings_percentage = round((savings / baseline_cost) * 100, 2) if baseline_cost > 0 else 0
        
        # Résumé
        summary = {
            'total_cost_fcfa': round(total_cost, 2),
            'total_water_m3': round(total_water, 2),
            'average_tariff_fcfa': avg_tariff,
            'total_demand_m3': total_demand,
            'baseline_cost_fcfa': round(baseline_cost, 2),
            'estimated_savings_fcfa': round(savings, 2),
            'savings_percentage': savings_percentage,
            'pump_utilization': {
                'pump_1': round(sum(pump_activations['pump_1']) / simulation_time * 100, 1),
                'pump_2': round(sum(pump_activations['pump_2']) / simulation_time * 100, 1),
                'pump_3': round(sum(pump_activations['pump_3']) / simulation_time * 100, 1)
            }
        }
        
        return jsonify({
            'success': True,
            'simulation_date': datetime.now().isoformat(),
            'parameters': {
                'simulation_time': simulation_time,
                'daily_water_demand': water_demand,
                'pump_configurations': PUMP_CONFIGS,
                'tariff_structure': SONABEL_TARIFFS
            },
            'hourly_data': {
                'tariffs': tariffs,
                'demand': hourly_demand
            },
            'results': simulation_results,
            'summary': summary,
            'recommendations': generate_recommendations(summary)
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

def generate_recommendations(summary):
    """Génère des recommandations basées sur les résultats de simulation"""
    recs = []
    
    # Recommandation sur les économies
    if summary['savings_percentage'] > 20:
        recs.append({
            'type': 'success',
            'message': f'Excellente optimisation! Économies de {summary["savings_percentage"]}% possibles.',
            'action': 'Maintenir la stratégie actuelle'
        })
    elif summary['savings_percentage'] > 10:
        recs.append({
            'type': 'warning',
            'message': f'Économies modérées de {summary["savings_percentage"]}%. Amélioration possible.',
            'action': 'Ajuster les seuils d\'activation des pompes'
        })
    else:
        recs.append({
            'type': 'error',
            'message': 'Faibles économies. Revoyez la stratégie d\'optimisation.',
            'action': 'Consulter un expert en optimisation énergétique'
        })
    
    # Recommandation sur l'utilisation des pompes
    for pump, utilization in summary['pump_utilization'].items():
        if utilization > 80:
            recs.append({
                'type': 'warning',
                'message': f'{pump} utilisée à {utilization}% - risque de surutilisation.',
                'action': 'Prévoir une maintenance préventive'
            })
        elif utilization < 20:
            recs.append({
                'type': 'info',
                'message': f'{pump} sous-utilisée ({utilization}%).',
                'action': 'Envisager de l\'utiliser pour l\'équilibrage de charge'
            })
    
    # Recommandation générale
    recs.append({
        'type': 'info',
        'message': 'Pensez à mettre en place un système de monitoring en temps réel.',
        'action': 'Intégrer des capteurs IoT sur les pompes'
    })
    
    return recs

@app.route('/api/simulation/quick', methods=['GET'])
def quick_optimization():
    """Optimisation rapide avec paramètres par défaut"""
    try:
        # Paramètres par défaut
        water_demand = 1000  # m³/jour
        simulation_time = 24
        
        # Simuler une requête POST
        class MockRequest:
            json = {
                'simulationTime': simulation_time,
                'waterDemand': water_demand
            }
        
        request_mock = MockRequest()
        original_request = request
        request = request_mock
        
        result = optimize_pump_schedule()
        
        # Restaurer la requête originale
        request = original_request
        
        # Convertir le résultat (c'est déjà un Response Flask)
        return result
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/simulation/health', methods=['GET'])
def health_check():
    """Vérification de l'état de l'API"""
    return jsonify({
        'status': 'healthy',
        'service': 'ONEA Pump Optimization API',
        'version': '2.0',
        'timestamp': datetime.now().isoformat()
    })

if __name__ == '__main__':
    app.run(debug=True, port=5001)