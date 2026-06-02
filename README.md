# Sales Analytics - Sales Performance Dashboard

A premium, interactive, single-page Sales Performance Dashboard designed and developed by **Meeraj**. Built with high-fidelity glassmorphic aesthetics, fluid transitions, and responsive grid layouts, this dashboard tracks revenue, orders, average order values (AOV), and breakdowns by product category and sales region.

## 🚀 Live Demo Mockup Preview

![Meeraj Analytics Dashboard Preview](https://github.com/meerajkrishna/sales-dashboard/raw/main/mockup.png)
*(Note: Replace with your repository name and save your mockup image as `mockup.png` in the repository root).*

## ✨ Features

- **Metric KPI Cards**: Track real-time Total Revenue, Orders count, Average Order Value (AOV), and Sales Growth goals with interactive animated counter tickers.
- **Dynamic Trend Sparks**: Mini graphical sparkline trends inside metrics widgets for instantaneous period visualization.
- **Custom Interactive SVG Charts**:
  - **Revenue Trends**: Beautiful area-gradient line chart with interactive, hoverable monthly revenue data point nodes and custom styled html tooltips.
  - **Region Breakdown**: High-precision SVG donut chart slice sectors featuring hover-triggered center labels and legend focus triggers.
  - **Category Breakdown**: Custom-styled linear performance bar progress meters with animated entries.
- **Reactive Filters**: Instantly slice and dice dataset calculations by Region (All, North America, Europe, Asia-Pacific, Latin America) and Product Category (All, Electronics, Apparel, Home & Kitchen, Office & School, Books).
- **Recent Transactions Ledger**: Fully searchable, sortable columns, and paginated logs listing transaction dates, customers, regions, category sectors, amounts, and completion statuses.
- **Persistent Theme Preferences**: Toggles between Dark Mode (default glassmorphic palette) and Light Mode. Saves active configuration to browser `localStorage`.
- **Zero Dependencies**: Lightweight 100% vanilla HTML5, CSS3, and ES6+ JavaScript. Fits in minimal build footprint, loads instantaneously, and runs in sandboxed offline modes.

## 🛠️ Technology Stack

- **Markup**: Semantic HTML5 structures.
- **Styling**: Vanilla CSS3 using custom CSS HSL color token custom variables, grid systems, and transition behaviors.
- **Scripting**: Pure Vanilla JS (ES6+) for modular event systems, SVG calculations, pagination engines, and dataset filter matrices.

## 📂 Project Structure

```bash
sales-dashboard/
├── index.html     # Semantic structure & skeleton
├── styles.css     # Theme variables, responsive sheets, glass effects, animations
├── app.js         # Core mock data engine, filtering calculations, SVG render logic
└── README.md      # Documentation & Github guides
```

---

## 💻 Local Setup Instructions

Since this is a lightweight, zero-dependency static web application, you do not need npm compilation.

### Run Directly in Browser
Simply double-click or drag and drop the `index.html` file into any web browser.

### Run via a Local Development Server (Recommended)
Running it via a server allows better performance and mimics production routing:

**Option A: Python (Built-in)**
```bash
# Python 3
python3 -m http.server 8000
```
Then open `http://localhost:8000` in your browser.

**Option B: VS Code Live Server**
1. Open the project in VS Code.
2. Install the extension **Live Server**.
3. Click "Go Live" at the bottom right corner.

---