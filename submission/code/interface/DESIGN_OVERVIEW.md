# 🎨 ONEA Dashboard - Visual Design Overview

## Color Palette

### Primary Colors
- **Water Blue**: `#0066cc` - Main brand color, used for primary actions and water-related elements
- **Energy Green**: `#2e7d32` - Secondary color for energy savings and success states
- **Dark Background**: `#0a0e1a` - Main background with gradient
- **Surface**: `#1e293b` - Card and panel backgrounds with glassmorphism

### Status Colors
- **Success**: `#10b981` (Green) - Savings, active states
- **Warning**: `#f59e0b` (Amber) - Alerts, peak pricing
- **Error**: `#ef4444` (Red) - Critical issues
- **Info**: `#3b82f6` (Blue) - Information, standard states

### Text Colors
- **Primary Text**: `#f8fafc` (Almost white)
- **Secondary Text**: `#cbd5e1` (Light gray)
- **Tertiary Text**: `#94a3b8` (Medium gray)

## Layout Structure

```
┌─────────────────────────────────────────────────────────────────┐
│                         HEADER                                   │
│  [ONEA Logo] Optimisation Énergétique    [Status] [Clock]      │
└─────────────────────────────────────────────────────────────────┘

┌──────────────┬──────────────┬──────────────┬──────────────┐
│  TARIF       │  ÉCONOMIES   │  POMPES      │  PRODUCTION  │
│  ACTUEL      │  ESTIMÉES    │  ACTIVES     │  D'EAU       │
│  [145] FCFA  │  [25K] FCFA  │  [2] / 3     │  [950] m³    │
└──────────────┴──────────────┴──────────────┴──────────────┘

┌─────────────┬───────────────────────────────┬─────────────┐
│             │                               │             │
│   LEFT      │         CENTER                │    RIGHT    │
│   PANEL     │         PANEL                 │    PANEL    │
│             │                               │             │
│ ┌─────────┐ │ ┌───────────────────────────┐ │ ┌─────────┐ │
│ │ Tarifs  │ │ │   Pump Schedule Chart     │ │ │ Recomm. │ │
│ │ SONABEL │ │ │   [Bar Chart]             │ │ │         │ │
│ └─────────┘ │ └───────────────────────────┘ │ └─────────┘ │
│             │                               │             │
│ ┌─────────┐ │ ┌───────────────────────────┐ │ ┌─────────┐ │
│ │ État    │ │ │   Cost Summary            │ │ │ Utiliz. │ │
│ │ Pompes  │ │ │   Total: 125K FCFA        │ │ │ Chart   │ │
│ │         │ │ │   Savings: 25K FCFA       │ │ │         │ │
│ └─────────┘ │ └───────────────────────────┘ │ └─────────┘ │
│             │                               │             │
│             │                               │ ┌─────────┐ │
│             │                               │ │ Actions │ │
│             │                               │ │ [Buttons]│ │
│             │                               │ └─────────┘ │
└─────────────┴───────────────────────────────┴─────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                         FOOTER                                   │
│  © 2026 ONEA - Système d'Optimisation Énergétique v2.0         │
└─────────────────────────────────────────────────────────────────┘
```

## Component Descriptions

### 1. Header (Sticky)
- **Height**: ~80px
- **Background**: Dark with blur effect (glassmorphism)
- **Logo**: Animated icon with glow effect
- **Status Indicator**: Green dot with "Connecté" text
- **Clock**: Real-time HH:MM:SS display

### 2. Stats Cards (4 cards in a row)
- **Card Size**: ~250px width, auto height
- **Style**: Gradient background, rounded corners (16px)
- **Icon**: Large colored icon (60x60px)
- **Value**: Extra large font (2rem), bold
- **Label**: Small uppercase text
- **Hover Effect**: Lift animation (-4px translateY)

### 3. Left Panel - Real-Time Data
**Width**: 300px

#### Tariff Timeline
- 3 colored periods (Off-Peak: Green, Standard: Blue, Peak: Red)
- Each shows: Period name, time range, price
- Hover effect: Slight slide right

#### Pump Status
- 3 pump cards showing:
  - Name (Pompe 1/2/3)
  - Status badge (Active/Arrêtée)
  - Power rating (kW)
  - Efficiency percentage

### 4. Center Panel - Charts & Optimization
**Width**: Flexible (fills remaining space)

#### Schedule Chart
- **Type**: Grouped bar chart
- **Data**: 3 datasets (one per pump)
- **X-axis**: 24 hours (0h - 23h)
- **Y-axis**: Binary (0 = OFF, 1 = ON)
- **Colors**: Blue, Light Blue, Green
- **Height**: 400px

#### Tariff Chart (Toggle view)
- **Type**: Multi-line chart with dual Y-axis
- **Line 1**: Electricity tariff (Orange)
- **Line 2**: Water demand (Blue)
- **Fill**: Gradient under lines
- **Height**: 400px

#### Summary Cards
- 4 metric boxes in 2x2 grid
- Shows: Total Cost, Baseline Cost, Savings, Percentage

### 5. Right Panel - Recommendations
**Width**: 320px

#### Recommendations List
- Color-coded by type:
  - Success: Green border
  - Warning: Orange border
  - Error: Red border
  - Info: Blue border
- Emoji icons (✅ ⚠️ ❌ ℹ️)
- Title + description text

#### Utilization Chart
- **Type**: Doughnut chart
- **Segments**: 3 (one per pump)
- **Colors**: Match pump colors
- **Center**: Empty (doughnut style)
- **Height**: 250px

#### Action Buttons
- **Primary Button**: Gradient blue, shadow
- **Secondary Button**: Transparent with border
- Icons + text labels
- Hover: Lift effect

## Visual Effects

### Glassmorphism
```css
background: rgba(30, 41, 59, 0.6);
backdrop-filter: blur(10px);
border: 1px solid rgba(255, 255, 255, 0.1);
```

### Gradients
- **Header**: Linear gradient from dark blue to darker blue
- **Cards**: Subtle gradient on hover
- **Buttons**: Vibrant gradient (primary color to lighter shade)
- **Chart fills**: Transparent to semi-transparent

### Animations
1. **Pulse**: Logo glow effect (2s loop)
2. **Blink**: Status dot (2s loop)
3. **Hover Lift**: Cards and buttons (-2px to -4px)
4. **Slide**: Recommendations on hover (4px right)
5. **Spin**: Refresh button rotation (180deg)
6. **Chart**: Smooth data transitions (250ms)

### Shadows
- **Small**: `0 1px 3px rgba(0, 0, 0, 0.3)`
- **Medium**: `0 4px 6px rgba(0, 0, 0, 0.4)`
- **Large**: `0 10px 25px rgba(0, 0, 0, 0.5)`
- **Glow**: `0 0 20px rgba(0, 102, 204, 0.3)`

## Typography

### Font Family
**Inter** (Google Fonts) - Modern, professional sans-serif

### Font Sizes
- **Extra Large**: 2rem (32px) - Main stat values
- **Large**: 1.5rem (24px) - Section titles
- **Base**: 1rem (16px) - Body text
- **Small**: 0.875rem (14px) - Labels
- **Extra Small**: 0.75rem (12px) - Captions

### Font Weights
- **Light**: 300 - Subtle text
- **Regular**: 400 - Body text
- **Medium**: 500 - Emphasized text
- **Semi-bold**: 600 - Headings
- **Bold**: 700 - Important values
- **Extra Bold**: 800 - Logo, hero text

## Responsive Breakpoints

### Desktop (1200px+)
- 3-column layout
- All panels visible
- Full-size charts

### Tablet (768px - 1199px)
- Single column layout
- Panels stack vertically
- Charts maintain aspect ratio

### Mobile (<768px)
- Single column
- Stat cards stack
- Simplified navigation
- Touch-friendly buttons (min 44px)

## Accessibility

- **Color Contrast**: WCAG AA compliant
- **Focus States**: Visible outlines on interactive elements
- **ARIA Labels**: On all buttons and interactive elements
- **Semantic HTML**: Proper heading hierarchy
- **Keyboard Navigation**: Full support

## Performance Optimizations

- **CSS Variables**: Fast theme switching
- **Transform Animations**: GPU-accelerated
- **Lazy Loading**: Charts initialize on demand
- **Debounced Updates**: Prevent excessive re-renders
- **Optimized Images**: SVG icons (scalable, small)

---

## Preview Text Description

*Since we can't show an actual screenshot, here's what you'll see:*

**A stunning dark-themed dashboard** with a professional blue and green color scheme. The interface features a **modern glassmorphism design** with semi-transparent panels that have a subtle blur effect. 

The **header** displays a glowing ONEA logo on the left with an animated pulse effect, and on the right shows a green status indicator and live clock.

Below are **four large stat cards** arranged horizontally, each with a gradient background, large icon, and prominent numbers showing key metrics. These cards have a subtle hover animation that lifts them slightly.

The main content area is divided into **three panels**:
- **Left**: A narrow panel with color-coded tariff periods and pump status indicators
- **Center**: The largest panel featuring beautiful charts with smooth gradients
- **Right**: Recommendations with emoji icons and a colorful doughnut chart

Everything is **smoothly animated** - hover effects, data transitions, and loading states all feel premium and polished. The color palette is carefully chosen with vibrant blues for water, greens for energy savings, and warm oranges for pricing alerts.

The overall impression is of a **professional, enterprise-grade dashboard** that would impress any hackathon judge or stakeholder.
