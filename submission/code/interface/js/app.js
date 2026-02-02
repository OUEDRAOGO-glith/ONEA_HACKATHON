/**
 * ONEA Energy Optimization System - Main Application
 * Coordinates all UI interactions and data updates
 */

// Application state
const AppState = {
    isLoading: false,
    apiConnected: false,
    currentView: 'schedule',
    optimizationData: null,
    currentTariff: null,
    lastUpdate: null,
    autoRefreshInterval: null
};

// DOM Elements
const DOM = {
    // Status elements
    apiStatus: null,
    currentTime: null,
    loadingOverlay: null,

    // Stat cards
    currentTariffValue: null,
    tariffPeriod: null,
    estimatedSavings: null,
    activePumps: null,
    waterProduction: null,

    // Buttons
    refreshBtn: null,
    runOptimizationBtn: null,
    exportDataBtn: null,
    toggleBtns: null,

    // Panels
    scheduleView: null,
    tariffView: null,
    pumpStatusList: null,
    recommendationsList: null,

    // Summary
    totalCost: null,
    baselineCost: null,
    savingsAmount: null,
    savingsPercent: null
};

/**
 * Initialize the application
 */
async function initApp() {
    console.log('🚀 Initializing ONEA Energy Optimization System...');

    // Cache DOM elements
    cacheDOMElements();

    // Initialize charts
    ONEA_Charts.initAllCharts();

    // Set up event listeners
    setupEventListeners();

    // Start clock
    updateClock();
    setInterval(updateClock, 1000);

    // Check API health
    await checkAPIConnection();

    // Load initial data
    await loadInitialData();

    // Set up auto-refresh (every 30 seconds)
    AppState.autoRefreshInterval = setInterval(refreshData, 30000);

    console.log('✅ Application initialized successfully');
}

/**
 * Cache all DOM elements
 */
function cacheDOMElements() {
    DOM.apiStatus = document.getElementById('apiStatus');
    DOM.currentTime = document.getElementById('currentTime');
    DOM.loadingOverlay = document.getElementById('loadingOverlay');

    DOM.currentTariffValue = document.getElementById('currentTariff');
    DOM.tariffPeriod = document.getElementById('tariffPeriod');
    DOM.estimatedSavings = document.getElementById('estimatedSavings');
    DOM.activePumps = document.getElementById('activePumps');
    DOM.waterProduction = document.getElementById('waterProduction');

    DOM.refreshBtn = document.getElementById('refreshBtn');
    DOM.runOptimizationBtn = document.getElementById('runOptimizationBtn');
    DOM.exportDataBtn = document.getElementById('exportDataBtn');
    DOM.toggleBtns = document.querySelectorAll('.toggle-btn');

    DOM.scheduleView = document.getElementById('scheduleView');
    DOM.tariffView = document.getElementById('tariffView');
    DOM.pumpStatusList = document.getElementById('pumpStatusList');
    DOM.recommendationsList = document.getElementById('recommendationsList');

    DOM.totalCost = document.getElementById('totalCost');
    DOM.baselineCost = document.getElementById('baselineCost');
    DOM.savingsAmount = document.getElementById('savingsAmount');
    DOM.savingsPercent = document.getElementById('savingsPercent');
}

/**
 * Set up all event listeners
 */
function setupEventListeners() {
    // Refresh button
    if (DOM.refreshBtn) {
        DOM.refreshBtn.addEventListener('click', refreshData);
    }

    // Run optimization button
    if (DOM.runOptimizationBtn) {
        DOM.runOptimizationBtn.addEventListener('click', runOptimization);
    }

    // Export data button
    if (DOM.exportDataBtn) {
        DOM.exportDataBtn.addEventListener('click', exportData);
    }

    // View toggle buttons
    DOM.toggleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const view = btn.dataset.view;
            switchView(view);
        });
    });
}

/**
 * Update the clock display
 */
function updateClock() {
    if (!DOM.currentTime) return;

    const now = new Date();
    const timeString = now.toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });

    DOM.currentTime.textContent = timeString;
}

/**
 * Check API connection status
 */
async function checkAPIConnection() {
    try {
        const health = await ONEA_API.checkAllAPIsHealth();

        if (health.allHealthy) {
            updateAPIStatus(true, 'Connecté');
            AppState.apiConnected = true;
        } else {
            updateAPIStatus(false, 'Déconnecté');
            AppState.apiConnected = false;
        }
    } catch (error) {
        console.error('API health check failed:', error);
        updateAPIStatus(false, 'Erreur');
        AppState.apiConnected = false;
    }
}

/**
 * Update API status indicator
 */
function updateAPIStatus(connected, message) {
    if (!DOM.apiStatus) return;

    const statusDot = DOM.apiStatus.querySelector('.status-dot');
    const statusText = DOM.apiStatus.querySelector('span');

    if (connected) {
        DOM.apiStatus.classList.add('connected');
        DOM.apiStatus.classList.remove('disconnected');
    } else {
        DOM.apiStatus.classList.add('disconnected');
        DOM.apiStatus.classList.remove('connected');
    }

    if (statusText) {
        statusText.textContent = message;
    }
}

/**
 * Show loading overlay
 */
function showLoading() {
    if (DOM.loadingOverlay) {
        DOM.loadingOverlay.classList.add('active');
    }
    AppState.isLoading = true;
}

/**
 * Hide loading overlay
 */
function hideLoading() {
    if (DOM.loadingOverlay) {
        DOM.loadingOverlay.classList.remove('active');
    }
    AppState.isLoading = false;
}

/**
 * Load initial data
 */
async function loadInitialData() {
    showLoading();

    try {
        // Fetch current tariff
        await updateCurrentTariff();

        // Fetch quick optimization
        await loadOptimizationData();

        AppState.lastUpdate = new Date();
    } catch (error) {
        console.error('Error loading initial data:', error);
        showNotification('Erreur lors du chargement des données', 'error');
    } finally {
        hideLoading();
    }
}

/**
 * Update current tariff display
 */
async function updateCurrentTariff() {
    try {
        const response = await ONEA_API.fetchCurrentTariff();

        if (response.success && response.data) {
            AppState.currentTariff = response.data;

            // Update UI
            if (DOM.currentTariffValue) {
                const valueSpan = DOM.currentTariffValue.querySelector('.value');
                if (valueSpan) {
                    valueSpan.textContent = response.data.price;
                }
            }

            if (DOM.tariffPeriod) {
                const periodLabels = {
                    'peak': 'Heures Pleines',
                    'offpeak': 'Heures Creuses',
                    'standard': 'Heures Normales'
                };
                DOM.tariffPeriod.textContent = periodLabels[response.data.period] || response.data.period;
            }
        }
    } catch (error) {
        console.error('Error updating current tariff:', error);
    }
}

/**
 * Load optimization data
 */
async function loadOptimizationData() {
    try {
        const response = await ONEA_API.fetchQuickOptimization();

        if (response.success && response.data) {
            AppState.optimizationData = response.data;
            updateDashboard(response.data);
        } else {
            console.error('Optimization failed:', response.error);
            showNotification('Erreur lors de l\'optimisation', 'error');
        }
    } catch (error) {
        console.error('Error loading optimization data:', error);
        showNotification('Erreur de connexion', 'error');
    }
}

/**
 * Update dashboard with optimization data
 */
function updateDashboard(data) {
    // Update summary stats
    updateSummaryStats(data.summary);

    // Update charts
    if (data.results) {
        ONEA_Charts.updateScheduleChart(data.results);
    }

    if (data.hourlyData) {
        ONEA_Charts.updateTariffChart(
            data.hourlyData.tariffs,
            data.hourlyData.demand
        );
    }

    if (data.summary && data.summary.pump_utilization) {
        ONEA_Charts.updateUtilizationChart(data.summary.pump_utilization);
    }

    // Update pump status
    updatePumpStatus(data.results);

    // Update recommendations
    if (data.recommendations) {
        updateRecommendations(data.recommendations);
    }
}

/**
 * Update summary statistics
 */
function updateSummaryStats(summary) {
    if (!summary) return;

    // Estimated savings
    if (DOM.estimatedSavings) {
        const valueSpan = DOM.estimatedSavings.querySelector('.value');
        if (valueSpan) {
            valueSpan.textContent = formatNumber(summary.estimated_savings_fcfa || 0);
        }
    }

    // Water production
    if (DOM.waterProduction) {
        const valueSpan = DOM.waterProduction.querySelector('.value');
        if (valueSpan) {
            valueSpan.textContent = formatNumber(summary.total_water_m3 || 0);
        }
    }

    // Active pumps (count from current hour)
    if (DOM.activePumps && AppState.optimizationData && AppState.optimizationData.results) {
        const currentHour = new Date().getHours();
        const currentResult = AppState.optimizationData.results[currentHour];
        if (currentResult) {
            const active = (currentResult.pump_1 || 0) + (currentResult.pump_2 || 0) + (currentResult.pump_3 || 0);
            const valueSpan = DOM.activePumps.querySelector('.value');
            if (valueSpan) {
                valueSpan.textContent = active;
            }
        }
    }

    // Optimization summary
    if (DOM.totalCost) {
        DOM.totalCost.textContent = `${formatNumber(summary.total_cost_fcfa || 0)} FCFA`;
    }

    if (DOM.baselineCost) {
        DOM.baselineCost.textContent = `${formatNumber(summary.baseline_cost_fcfa || 0)} FCFA`;
    }

    if (DOM.savingsAmount) {
        DOM.savingsAmount.textContent = `${formatNumber(summary.estimated_savings_fcfa || 0)} FCFA`;
    }

    if (DOM.savingsPercent) {
        DOM.savingsPercent.textContent = `${(summary.savings_percentage || 0).toFixed(1)}%`;
    }
}

/**
 * Update pump status display
 */
function updatePumpStatus(results) {
    if (!results || !DOM.pumpStatusList) return;

    const currentHour = new Date().getHours();
    const currentResult = results[currentHour];

    if (!currentResult) return;

    const pumpItems = DOM.pumpStatusList.querySelectorAll('.pump-item');
    const pumpStates = [
        currentResult.pump_1,
        currentResult.pump_2,
        currentResult.pump_3
    ];

    pumpItems.forEach((item, index) => {
        const badge = item.querySelector('.pump-badge');
        if (badge) {
            if (pumpStates[index] === 1) {
                badge.textContent = 'Active';
                badge.classList.remove('inactive');
                badge.classList.add('active');
            } else {
                badge.textContent = 'Arrêtée';
                badge.classList.remove('active');
                badge.classList.add('inactive');
            }
        }
    });
}

/**
 * Update recommendations display
 */
function updateRecommendations(recommendations) {
    if (!recommendations || !DOM.recommendationsList) return;

    DOM.recommendationsList.innerHTML = '';

    recommendations.forEach(rec => {
        const recItem = document.createElement('div');
        recItem.className = `recommendation-item ${rec.type}`;

        const iconMap = {
            'success': '✅',
            'warning': '⚠️',
            'error': '❌',
            'info': 'ℹ️'
        };

        recItem.innerHTML = `
            <div class="rec-icon">${iconMap[rec.type] || 'ℹ️'}</div>
            <div class="rec-content">
                <h4>${rec.message}</h4>
                <p>${rec.action}</p>
            </div>
        `;

        DOM.recommendationsList.appendChild(recItem);
    });
}

/**
 * Switch between chart views
 */
function switchView(view) {
    AppState.currentView = view;

    // Update toggle buttons
    DOM.toggleBtns.forEach(btn => {
        if (btn.dataset.view === view) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    // Show/hide views
    if (view === 'schedule') {
        DOM.scheduleView.classList.remove('hidden');
        DOM.tariffView.classList.add('hidden');
    } else if (view === 'tariff') {
        DOM.scheduleView.classList.add('hidden');
        DOM.tariffView.classList.remove('hidden');
    }
}

/**
 * Refresh all data
 */
async function refreshData() {
    if (AppState.isLoading) return;

    console.log('🔄 Refreshing data...');

    try {
        await checkAPIConnection();
        await updateCurrentTariff();
        await loadOptimizationData();

        showNotification('Données actualisées', 'success');
    } catch (error) {
        console.error('Error refreshing data:', error);
        showNotification('Erreur lors de l\'actualisation', 'error');
    }
}

/**
 * Run optimization with custom parameters
 */
async function runOptimization() {
    showLoading();

    try {
        const response = await ONEA_API.runPumpOptimization({
            simulationTime: 24,
            waterDemand: 1000
        });

        if (response.success && response.data) {
            AppState.optimizationData = response.data;
            updateDashboard(response.data);
            showNotification('Optimisation terminée avec succès', 'success');
        } else {
            showNotification('Erreur lors de l\'optimisation', 'error');
        }
    } catch (error) {
        console.error('Error running optimization:', error);
        showNotification('Erreur de connexion', 'error');
    } finally {
        hideLoading();
    }
}

/**
 * Export data to JSON
 */
function exportData() {
    if (!AppState.optimizationData) {
        showNotification('Aucune donnée à exporter', 'warning');
        return;
    }

    const dataStr = JSON.stringify(AppState.optimizationData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });

    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `onea_optimization_${new Date().toISOString().split('T')[0]}.json`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    showNotification('Données exportées avec succès', 'success');
}

/**
 * Show notification (simple implementation)
 */
function showNotification(message, type = 'info') {
    console.log(`[${type.toUpperCase()}] ${message}`);
    // In production, you would show a toast notification
}

/**
 * Format number with thousands separator
 */
function formatNumber(num) {
    return Math.round(num).toLocaleString('fr-FR');
}

/**
 * Cleanup on page unload
 */
window.addEventListener('beforeunload', () => {
    if (AppState.autoRefreshInterval) {
        clearInterval(AppState.autoRefreshInterval);
    }
    ONEA_Charts.destroyAllCharts();
});

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}
