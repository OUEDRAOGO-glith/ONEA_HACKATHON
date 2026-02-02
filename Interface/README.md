# ONEA Energy Optimization System - Web Interface

## 📋 Overview
Professional web dashboard for the ONEA (Office National de l'Eau et de l'Assainissement) Energy Optimization System. This interface provides real-time monitoring and optimization of water pump operations based on SONABEL electricity tariffs.

## 🎯 Features

### Real-Time Monitoring
- **Current Electricity Tariff**: Live SONABEL pricing (Peak/Off-Peak/Standard)
- **Pump Status**: Real-time status of all 3 pumps
- **Water Production**: Current production metrics
- **Cost Tracking**: Estimated savings and total costs

### Optimization Dashboard
- **24-Hour Schedule**: Visual pump activation planning
- **Tariff Timeline**: Electricity price variations throughout the day
- **Water Demand Forecast**: Predicted water consumption patterns
- **Cost Analysis**: Baseline vs optimized cost comparison

### Smart Recommendations
- AI-powered suggestions for pump operations
- Maintenance alerts based on utilization
- Energy-saving opportunities
- Performance optimization tips

## 🚀 Getting Started

### Prerequisites
- Python 3.x running the backend APIs:
  - Energy API (port 5000)
  - Pump Optimization API (port 5001)
- Modern web browser (Chrome, Firefox, Edge, Safari)

### Running the Interface

1. **Start the Backend APIs** (if not already running):
   ```bash
   cd C:\Users\HP USER\Desktop\ONEA_HACKATHON
   python scr/core/Appi
   ```

2. **Open the Interface**:
   - Simply open `index.html` in your web browser
   - Or use a local server:
     ```bash
     # Using Python
     cd Interface
     python -m http.server 8000
     # Then visit http://localhost:8000
     ```

## 📁 File Structure

```
Interface/
├── index.html          # Main HTML structure
├── css/
│   └── style.css      # Complete styling with dark theme
├── js/
│   ├── api.js         # API communication layer
│   ├── charts.js      # Chart.js visualizations
│   └── app.js         # Main application logic
└── README.md          # This file
```

## 🎨 Design Features

### Modern Dark Theme
- Glassmorphism effects
- Smooth gradients and animations
- Professional color scheme (Blue for water, Green for energy)
- Responsive layout for all screen sizes

### Interactive Charts
- **Schedule Chart**: Bar chart showing pump activation timeline
- **Tariff Chart**: Line chart with dual Y-axis for prices and demand
- **Utilization Chart**: Doughnut chart for pump usage distribution

### User Experience
- Auto-refresh every 30 seconds
- Loading states and error handling
- Real-time clock display
- API connection status indicator
- One-click data export to JSON

## 🔌 API Endpoints Used

### Energy API (Port 5000)
- `GET /api/tariffs/current` - Current electricity tariff
- `GET /api/optimization/schedule` - 24-hour optimization plan
- `GET /api/sensor/pump/{id}` - Individual pump data
- `GET /api/health` - API health check

### Pump Optimization API (Port 5001)
- `GET /api/simulation/quick` - Quick optimization with defaults
- `POST /api/simulation/optimize` - Custom optimization parameters
- `GET /api/simulation/health` - API health check

## 🎯 Key Metrics Displayed

1. **Current Tariff**: Real-time SONABEL electricity price
2. **Estimated Savings**: Potential cost reduction in FCFA
3. **Active Pumps**: Number of currently running pumps
4. **Water Production**: Total water produced in m³
5. **Total Cost**: Optimized operational cost
6. **Baseline Cost**: Cost without optimization
7. **Savings Percentage**: Efficiency improvement

## 🛠️ Customization

### Changing Colors
Edit `css/style.css` and modify the CSS variables:
```css
:root {
    --color-primary: #0066cc;      /* Main blue */
    --color-secondary: #2e7d32;    /* Main green */
    /* ... other colors ... */
}
```

### Adjusting Auto-Refresh
Edit `js/app.js`:
```javascript
// Change 30000 (30 seconds) to your preferred interval
AppState.autoRefreshInterval = setInterval(refreshData, 30000);
```

### Adding New Charts
1. Add canvas element in `index.html`
2. Create chart initialization in `js/charts.js`
3. Call update function from `js/app.js`

## 📊 Data Flow

```
User Interface
     ↓
  app.js (Main Logic)
     ↓
  api.js (API Layer)
     ↓
Backend APIs (Flask)
     ↓
Optimization Engine
```

## 🐛 Troubleshooting

### APIs Not Connecting
- Ensure both backend servers are running
- Check console for CORS errors
- Verify ports 5000 and 5001 are not blocked

### Charts Not Displaying
- Check browser console for errors
- Ensure Chart.js CDN is accessible
- Verify data format from API responses

### Slow Performance
- Reduce auto-refresh interval
- Check network connection
- Clear browser cache

## 📝 Browser Compatibility

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Edge 90+
- ✅ Safari 14+

## 🎓 Technologies Used

- **HTML5**: Semantic structure
- **CSS3**: Modern styling with variables and animations
- **JavaScript ES6+**: Modern async/await patterns
- **Chart.js 4.4**: Beautiful data visualizations
- **Google Fonts (Inter)**: Professional typography

## 📄 License

Created for ONEA Hackathon 2026

## 👥 Support

For issues or questions, contact the development team.

---

**ONEA** - Office National de l'Eau et de l'Assainissement du Burkina Faso
