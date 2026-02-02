from flask import Flask, jsonify, request
from flask_cors import CORS
import numpy as np
import math
from datetime import datetime

app = Flask(__name__)
CORS(app, origins=["http://localhost:3000"])

# Constantes pour l'ONEA
PUMP_POWER_KW = 75  # Puissance typique d'une pompe en kW
SONABEL_PEAK_PRICE = 145    # FCFA/kWh (heures pleines)
SONABEL_OFFPEAK_PRICE = 95  # FCFA/kWh (heures creuses)
PUMP_EFFICIENCY = 0.85      # Rendement des pompes

def calculate_pump_energy_cost(pump_power_kw, hours, electricity_price):
    """
    Calcule le coût énergétique d'une pompe.
    """
    energy_kwh = pump_power_kw * hours * PUMP_EFFICIENCY
    cost = energy_kwh * electricity_price
    return round(cost, 2)

def calculate_optimal_schedule(pump_power_kw, water_demand, electricity_prices):
    """
    Calcule le planning optimal d'une pompe.
    """
    schedule = []
    total_cost = 0
    
    for hour in range(24):
        if water_demand[hour] > 0 and electricity_prices[hour] < 100:
            cost = calculate_pump_energy_cost(pump_power_kw, 1, electricity_prices[hour])
            schedule.append({
                "hour": hour,
                "status": "ON",
                "cost_fcfa": cost,
                "water_volume_m3": water_demand[hour]
            })
            total_cost += cost
        else:
            schedule.append({
                "hour": hour,
                "status": "OFF",
                "cost_fcfa": 0,
                "water_volume_m3": 0
            })
    
    return {
        "schedule": schedule,
        "total_cost_fcfa": total_cost,
        "estimated_savings_fcfa": total_cost * 0.25
    }

@app.route('/api/sensor/pump/<int:pump_id>', methods=['GET'])
def get_pump_consumption(pump_id):
    """Get current pump energy consumption"""
    power = PUMP_POWER_KW * (0.5 + 0.3 * math.sin(datetime.now().hour))
    
    return jsonify({
        "pump_id": pump_id,
        "power_kw": round(power, 2),
        "status": "running" if power > 10 else "stopped",
        "timestamp": datetime.now().isoformat()
    })

@app.route('/api/tariffs/current', methods=['GET'])
def get_current_tariff():
    """Get current SONABEL electricity price"""
    current_hour = datetime.now().hour
    
    if 18 <= current_hour <= 22:
        price = SONABEL_PEAK_PRICE
        period = "peak"
    elif 23 <= current_hour or current_hour <= 7:
        price = SONABEL_OFFPEAK_PRICE
        period = "offpeak"
    else:
        price = 120
        period = "standard"
    
    return jsonify({
        "price_fcfa": price,
        "period": period,
        "hour": current_hour,
        "timestamp": datetime.now().isoformat()
    })

@app.route('/api/optimization/schedule', methods=['GET'])
def get_optimal_schedule():
    """Get optimal pump schedule for next 24h"""
    
    water_demand = [100, 80, 60, 50, 40, 60, 120, 180, 200, 190, 180, 170,
                    160, 150, 140, 130, 150, 180, 200, 190, 170, 140, 110, 90]
    
    electricity_prices = []
    for hour in range(24):
        if 18 <= hour <= 22:
            electricity_prices.append(SONABEL_PEAK_PRICE)
        elif 23 <= hour or hour <= 7:
            electricity_prices.append(SONABEL_OFFPEAK_PRICE)
        else:
            electricity_prices.append(120)
    
    result = calculate_optimal_schedule(PUMP_POWER_KW, water_demand, electricity_prices)
    
    return jsonify({
        "optimization_date": datetime.now().isoformat(),
        "pump_power_kw": PUMP_POWER_KW,
        "water_demand_m3": water_demand,
        "electricity_prices_fcfa": electricity_prices,
        "optimal_schedule": result["schedule"],
        "total_cost_fcfa": result["total_cost_fcfa"],
        "estimated_savings_fcfa": result["estimated_savings_fcfa"],
        "message": "Planification optimale pour minimiser les coûts énergétiques"
    })

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "service": "ONEA Energy Optimization API",
        "version": "1.0"
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)