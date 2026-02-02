/**
 * ONEA Energy Optimization System - API Module
 * Handles all API communications with backend services
 */

// API Configuration
const API_CONFIG = {
    ENERGY_API_BASE: 'http://localhost:5000/api',
    PUMP_API_BASE: 'http://localhost:5001/api',
    TIMEOUT: 10000, // 10 seconds
    RETRY_ATTEMPTS: 3,
    RETRY_DELAY: 1000 // 1 second
};

/**
 * Generic fetch wrapper with error handling and retry logic
 */
async function fetchWithRetry(url, options = {}, retries = API_CONFIG.RETRY_ATTEMPTS) {
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT);
        
        const response = await fetch(url, {
            ...options,
            signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        return await response.json();
    } catch (error) {
        if (retries > 0 && error.name !== 'AbortError') {
            console.warn(`Retrying request to ${url}. Attempts remaining: ${retries - 1}`);
            await new Promise(resolve => setTimeout(resolve, API_CONFIG.RETRY_DELAY));
            return fetchWithRetry(url, options, retries - 1);
        }
        throw error;
    }
}

/**
 * Energy API - Get current SONABEL electricity tariff
 * @returns {Promise<Object>} Current tariff data
 */
async function fetchCurrentTariff() {
    try {
        const data = await fetchWithRetry(`${API_CONFIG.ENERGY_API_BASE}/tariffs/current`);
        return {
            success: true,
            data: {
                price: data.price_fcfa,
                period: data.period,
                hour: data.hour,
                timestamp: data.timestamp
            }
        };
    } catch (error) {
        console.error('Error fetching current tariff:', error);
        return {
            success: false,
            error: error.message,
            data: null
        };
    }
}

/**
 * Energy API - Get optimal pump schedule for next 24 hours
 * @returns {Promise<Object>} Optimization schedule data
 */
async function fetchOptimizationSchedule() {
    try {
        const data = await fetchWithRetry(`${API_CONFIG.ENERGY_API_BASE}/optimization/schedule`);
        return {
            success: true,
            data: {
                optimizationDate: data.optimization_date,
                pumpPowerKw: data.pump_power_kw,
                waterDemand: data.water_demand_m3,
                electricityPrices: data.electricity_prices_fcfa,
                optimalSchedule: data.optimal_schedule,
                totalCost: data.total_cost_fcfa,
                estimatedSavings: data.estimated_savings_fcfa,
                message: data.message
            }
        };
    } catch (error) {
        console.error('Error fetching optimization schedule:', error);
        return {
            success: false,
            error: error.message,
            data: null
        };
    }
}

/**
 * Energy API - Get pump consumption data
 * @param {number} pumpId - ID of the pump (1, 2, or 3)
 * @returns {Promise<Object>} Pump consumption data
 */
async function fetchPumpConsumption(pumpId) {
    try {
        const data = await fetchWithRetry(`${API_CONFIG.ENERGY_API_BASE}/sensor/pump/${pumpId}`);
        return {
            success: true,
            data: {
                pumpId: data.pump_id,
                powerKw: data.power_kw,
                status: data.status,
                timestamp: data.timestamp
            }
        };
    } catch (error) {
        console.error(`Error fetching pump ${pumpId} consumption:`, error);
        return {
            success: false,
            error: error.message,
            data: null
        };
    }
}

/**
 * Pump Optimization API - Run full optimization simulation
 * @param {Object} params - Simulation parameters
 * @param {number} params.simulationTime - Hours to simulate (default: 24)
 * @param {number} params.waterDemand - Daily water demand in m³ (default: 1000)
 * @returns {Promise<Object>} Simulation results
 */
async function runPumpOptimization(params = {}) {
    try {
        const defaultParams = {
            simulationTime: 24,
            waterDemand: 1000
        };
        
        const requestBody = { ...defaultParams, ...params };
        
        const data = await fetchWithRetry(
            `${API_CONFIG.PUMP_API_BASE}/simulation/optimize`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody)
            }
        );
        
        return {
            success: data.success,
            data: data.success ? {
                simulationDate: data.simulation_date,
                parameters: data.parameters,
                hourlyData: data.hourly_data,
                results: data.results,
                summary: data.summary,
                recommendations: data.recommendations
            } : null,
            error: data.success ? null : data.error
        };
    } catch (error) {
        console.error('Error running pump optimization:', error);
        return {
            success: false,
            error: error.message,
            data: null
        };
    }
}

/**
 * Pump Optimization API - Quick optimization with default parameters
 * @returns {Promise<Object>} Quick optimization results
 */
async function fetchQuickOptimization() {
    try {
        const data = await fetchWithRetry(`${API_CONFIG.PUMP_API_BASE}/simulation/quick`);
        
        return {
            success: data.success,
            data: data.success ? {
                simulationDate: data.simulation_date,
                parameters: data.parameters,
                hourlyData: data.hourly_data,
                results: data.results,
                summary: data.summary,
                recommendations: data.recommendations
            } : null,
            error: data.success ? null : data.error
        };
    } catch (error) {
        console.error('Error fetching quick optimization:', error);
        return {
            success: false,
            error: error.message,
            data: null
        };
    }
}

/**
 * Health check for Energy API
 * @returns {Promise<Object>} Health status
 */
async function checkEnergyAPIHealth() {
    try {
        const data = await fetchWithRetry(`${API_CONFIG.ENERGY_API_BASE}/health`);
        return {
            success: true,
            data: {
                status: data.status,
                service: data.service,
                version: data.version
            }
        };
    } catch (error) {
        console.error('Energy API health check failed:', error);
        return {
            success: false,
            error: error.message,
            data: null
        };
    }
}

/**
 * Health check for Pump Optimization API
 * @returns {Promise<Object>} Health status
 */
async function checkPumpAPIHealth() {
    try {
        const data = await fetchWithRetry(`${API_CONFIG.PUMP_API_BASE}/simulation/health`);
        return {
            success: true,
            data: {
                status: data.status,
                service: data.service,
                version: data.version,
                timestamp: data.timestamp
            }
        };
    } catch (error) {
        console.error('Pump API health check failed:', error);
        return {
            success: false,
            error: error.message,
            data: null
        };
    }
}

/**
 * Check health of all APIs
 * @returns {Promise<Object>} Combined health status
 */
async function checkAllAPIsHealth() {
    const [energyHealth, pumpHealth] = await Promise.all([
        checkEnergyAPIHealth(),
        checkPumpAPIHealth()
    ]);
    
    return {
        energyAPI: energyHealth,
        pumpAPI: pumpHealth,
        allHealthy: energyHealth.success && pumpHealth.success
    };
}

/**
 * Get water demand forecast (simulated for now)
 * @returns {Promise<Object>} Water demand data
 */
async function fetchWaterDemand() {
    // This is a simulated function - in production, this would call a real API
    return new Promise((resolve) => {
        setTimeout(() => {
            const hourlyDemand = [];
            for (let hour = 0; hour < 24; hour++) {
                let multiplier = 1.0;
                if (hour >= 6 && hour <= 8) multiplier = 1.2;
                else if (hour >= 12 && hour <= 14) multiplier = 1.5;
                else if (hour >= 18 && hour <= 21) multiplier = 1.8;
                else if (hour >= 0 && hour <= 5) multiplier = 0.5;
                
                hourlyDemand.push({
                    hour,
                    demand: Math.round(40 * multiplier * (0.9 + Math.random() * 0.2))
                });
            }
            
            resolve({
                success: true,
                data: {
                    hourlyDemand,
                    totalDemand: hourlyDemand.reduce((sum, h) => sum + h.demand, 0),
                    peakHour: hourlyDemand.reduce((max, h) => h.demand > max.demand ? h : max).hour
                }
            });
        }, 500);
    });
}

// Export all API functions
window.ONEA_API = {
    fetchCurrentTariff,
    fetchOptimizationSchedule,
    fetchPumpConsumption,
    runPumpOptimization,
    fetchQuickOptimization,
    checkEnergyAPIHealth,
    checkPumpAPIHealth,
    checkAllAPIsHealth,
    fetchWaterDemand
};
