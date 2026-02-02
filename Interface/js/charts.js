/**
 * ONEA Energy Optimization System - Charts Module
 * Handles all Chart.js visualizations
 */

// Chart instances
let scheduleChart = null;
let tariffChart = null;
let utilizationChart = null;

// Chart color scheme
const CHART_COLORS = {
    primary: '#0066cc',
    primaryLight: '#3385d6',
    secondary: '#2e7d32',
    secondaryLight: '#4caf50',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    info: '#3b82f6',
    text: '#f8fafc',
    textSecondary: '#cbd5e1',
    grid: 'rgba(255, 255, 255, 0.1)',
    background: 'rgba(30, 41, 59, 0.6)'
};

// Common chart options
const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {
            labels: {
                color: CHART_COLORS.text,
                font: {
                    family: 'Inter',
                    size: 12,
                    weight: '600'
                },
                padding: 15
            }
        },
        tooltip: {
            backgroundColor: 'rgba(30, 41, 59, 0.95)',
            titleColor: CHART_COLORS.text,
            bodyColor: CHART_COLORS.textSecondary,
            borderColor: 'rgba(255, 255, 255, 0.1)',
            borderWidth: 1,
            padding: 12,
            displayColors: true,
            titleFont: {
                size: 14,
                weight: '700'
            },
            bodyFont: {
                size: 13
            }
        }
    },
    scales: {
        x: {
            grid: {
                color: CHART_COLORS.grid,
                drawBorder: false
            },
            ticks: {
                color: CHART_COLORS.textSecondary,
                font: {
                    size: 11,
                    weight: '500'
                }
            }
        },
        y: {
            grid: {
                color: CHART_COLORS.grid,
                drawBorder: false
            },
            ticks: {
                color: CHART_COLORS.textSecondary,
                font: {
                    size: 11,
                    weight: '500'
                }
            }
        }
    }
};

/**
 * Initialize the pump schedule chart
 */
function initScheduleChart() {
    const ctx = document.getElementById('scheduleChart');
    if (!ctx) return;

    if (scheduleChart) {
        scheduleChart.destroy();
    }

    scheduleChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Array.from({ length: 24 }, (_, i) => `${i}h`),
            datasets: [
                {
                    label: 'Pompe 1 (75kW)',
                    data: Array(24).fill(0),
                    backgroundColor: CHART_COLORS.primary,
                    borderRadius: 6,
                    borderSkipped: false
                },
                {
                    label: 'Pompe 2 (55kW)',
                    data: Array(24).fill(0),
                    backgroundColor: CHART_COLORS.info,
                    borderRadius: 6,
                    borderSkipped: false
                },
                {
                    label: 'Pompe 3 (90kW)',
                    data: Array(24).fill(0),
                    backgroundColor: CHART_COLORS.secondary,
                    borderRadius: 6,
                    borderSkipped: false
                }
            ]
        },
        options: {
            ...commonOptions,
            plugins: {
                ...commonOptions.plugins,
                title: {
                    display: true,
                    text: 'Planning d\'Activation des Pompes',
                    color: CHART_COLORS.text,
                    font: {
                        size: 16,
                        weight: '700'
                    },
                    padding: 20
                },
                tooltip: {
                    ...commonOptions.plugins.tooltip,
                    callbacks: {
                        label: function (context) {
                            const label = context.dataset.label || '';
                            const value = context.parsed.y;
                            return value > 0 ? `${label}: ACTIVE` : `${label}: ARRÊTÉE`;
                        }
                    }
                }
            },
            scales: {
                ...commonOptions.scales,
                x: {
                    ...commonOptions.scales.x,
                    stacked: false,
                    title: {
                        display: true,
                        text: 'Heure de la journée',
                        color: CHART_COLORS.textSecondary,
                        font: {
                            size: 12,
                            weight: '600'
                        }
                    }
                },
                y: {
                    ...commonOptions.scales.y,
                    stacked: false,
                    title: {
                        display: true,
                        text: 'État (0=Arrêt, 1=Marche)',
                        color: CHART_COLORS.textSecondary,
                        font: {
                            size: 12,
                            weight: '600'
                        }
                    },
                    max: 1.2
                }
            }
        }
    });
}

/**
 * Initialize the electricity tariff chart
 */
function initTariffChart() {
    const ctx = document.getElementById('tariffChart');
    if (!ctx) return;

    if (tariffChart) {
        tariffChart.destroy();
    }

    tariffChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: Array.from({ length: 24 }, (_, i) => `${i}h`),
            datasets: [
                {
                    label: 'Tarif SONABEL (FCFA/kWh)',
                    data: Array(24).fill(120),
                    borderColor: CHART_COLORS.warning,
                    backgroundColor: function (context) {
                        const chart = context.chart;
                        const { ctx, chartArea } = chart;
                        if (!chartArea) return;

                        const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
                        gradient.addColorStop(0, 'rgba(245, 158, 11, 0)');
                        gradient.addColorStop(1, 'rgba(245, 158, 11, 0.3)');
                        return gradient;
                    },
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    pointBackgroundColor: CHART_COLORS.warning,
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2
                },
                {
                    label: 'Demande en Eau (m³)',
                    data: Array(24).fill(100),
                    borderColor: CHART_COLORS.info,
                    backgroundColor: function (context) {
                        const chart = context.chart;
                        const { ctx, chartArea } = chart;
                        if (!chartArea) return;

                        const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
                        gradient.addColorStop(0, 'rgba(59, 130, 246, 0)');
                        gradient.addColorStop(1, 'rgba(59, 130, 246, 0.3)');
                        return gradient;
                    },
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    pointBackgroundColor: CHART_COLORS.info,
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            ...commonOptions,
            plugins: {
                ...commonOptions.plugins,
                title: {
                    display: true,
                    text: 'Tarifs Électriques et Demande en Eau (24h)',
                    color: CHART_COLORS.text,
                    font: {
                        size: 16,
                        weight: '700'
                    },
                    padding: 20
                }
            },
            scales: {
                x: {
                    ...commonOptions.scales.x,
                    title: {
                        display: true,
                        text: 'Heure de la journée',
                        color: CHART_COLORS.textSecondary,
                        font: {
                            size: 12,
                            weight: '600'
                        }
                    }
                },
                y: {
                    ...commonOptions.scales.y,
                    type: 'linear',
                    position: 'left',
                    title: {
                        display: true,
                        text: 'Tarif (FCFA/kWh)',
                        color: CHART_COLORS.textSecondary,
                        font: {
                            size: 12,
                            weight: '600'
                        }
                    }
                },
                y1: {
                    ...commonOptions.scales.y,
                    type: 'linear',
                    position: 'right',
                    title: {
                        display: true,
                        text: 'Demande (m³)',
                        color: CHART_COLORS.textSecondary,
                        font: {
                            size: 12,
                            weight: '600'
                        }
                    },
                    grid: {
                        drawOnChartArea: false
                    }
                }
            }
        }
    });
}

/**
 * Initialize the pump utilization chart
 */
function initUtilizationChart() {
    const ctx = document.getElementById('utilizationChart');
    if (!ctx) return;

    if (utilizationChart) {
        utilizationChart.destroy();
    }

    utilizationChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Pompe 1', 'Pompe 2', 'Pompe 3'],
            datasets: [{
                data: [0, 0, 0],
                backgroundColor: [
                    CHART_COLORS.primary,
                    CHART_COLORS.info,
                    CHART_COLORS.secondary
                ],
                borderColor: CHART_COLORS.background,
                borderWidth: 3,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: CHART_COLORS.text,
                        font: {
                            family: 'Inter',
                            size: 11,
                            weight: '600'
                        },
                        padding: 12
                    }
                },
                tooltip: {
                    ...commonOptions.plugins.tooltip,
                    callbacks: {
                        label: function (context) {
                            const label = context.label || '';
                            const value = context.parsed;
                            return `${label}: ${value.toFixed(1)}%`;
                        }
                    }
                }
            }
        }
    });
}

/**
 * Update schedule chart with optimization data
 * @param {Array} results - Hourly optimization results
 */
function updateScheduleChart(results) {
    if (!scheduleChart || !results) return;

    const pump1Data = results.map(r => r.pump_1 || 0);
    const pump2Data = results.map(r => r.pump_2 || 0);
    const pump3Data = results.map(r => r.pump_3 || 0);

    scheduleChart.data.datasets[0].data = pump1Data;
    scheduleChart.data.datasets[1].data = pump2Data;
    scheduleChart.data.datasets[2].data = pump3Data;

    scheduleChart.update('active');
}

/**
 * Update tariff chart with pricing and demand data
 * @param {Array} tariffs - Hourly electricity tariffs
 * @param {Array} demand - Hourly water demand
 */
function updateTariffChart(tariffs, demand) {
    if (!tariffChart || !tariffs || !demand) return;

    tariffChart.data.datasets[0].data = tariffs;
    tariffChart.data.datasets[1].data = demand;

    tariffChart.update('active');
}

/**
 * Update utilization chart with pump usage percentages
 * @param {Object} utilization - Pump utilization data
 */
function updateUtilizationChart(utilization) {
    if (!utilizationChart || !utilization) return;

    utilizationChart.data.datasets[0].data = [
        utilization.pump_1 || 0,
        utilization.pump_2 || 0,
        utilization.pump_3 || 0
    ];

    utilizationChart.update('active');
}

/**
 * Initialize all charts
 */
function initAllCharts() {
    initScheduleChart();
    initTariffChart();
    initUtilizationChart();
}

/**
 * Destroy all charts (cleanup)
 */
function destroyAllCharts() {
    if (scheduleChart) scheduleChart.destroy();
    if (tariffChart) tariffChart.destroy();
    if (utilizationChart) utilizationChart.destroy();
}

// Export chart functions
window.ONEA_Charts = {
    initAllCharts,
    initScheduleChart,
    initTariffChart,
    initUtilizationChart,
    updateScheduleChart,
    updateTariffChart,
    updateUtilizationChart,
    destroyAllCharts
};
