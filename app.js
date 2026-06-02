// State management
let state = {
    transactions: [],
    filteredTransactions: [],
    filters: {
        region: 'all',
        category: 'all'
    },
    table: {
        search: '',
        sortBy: 'date',
        sortDir: 'desc',
        currentPage: 1,
        pageSize: 8
    },
    theme: 'dark'
};

// Available filter options and styling colors
const REGION_COLORS = {
    'North America': '#8B5CF6', // Purple
    'Europe': '#3B82F6',        // Blue
    'Asia-Pacific': '#EC4899',  // Pink
    'Latin America': '#10B981'  // Emerald
};

const CATEGORY_COLORS = {
    'Electronics': '#8B5CF6',
    'Apparel': '#3B82F6',
    'Home & Kitchen': '#EC4899',
    'Office Supplies': '#F59E0B', // Amber
    'Books': '#10B981'
};

// Initial Page Load
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    generateMockData();
    setupEventListeners();
    updateDashboard();
});

// Theme Management
function initTheme() {
    const savedTheme = localStorage.getItem('meeraj-dashboard-theme') || 'dark';
    state.theme = savedTheme;
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    const themeBtn = document.getElementById('theme-toggle');
    const themeLabel = document.querySelector('.theme-label');
    if (themeLabel) {
        themeLabel.textContent = savedTheme === 'dark' ? 'Dark Mode' : 'Light Mode';
    }
}

function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', state.theme);
    localStorage.setItem('meeraj-dashboard-theme', state.theme);
    
    const themeLabel = document.querySelector('.theme-label');
    if (themeLabel) {
        themeLabel.textContent = state.theme === 'dark' ? 'Dark Mode' : 'Light Mode';
    }
    
    // Re-render charts to adjust gridline/font colors if necessary
    renderCharts();
}

// Mock Data Generator
function generateMockData() {
    const customers = [
        'Sarah Connor', 'Alex Mercer', 'Diana Prince', 'Bruce Wayne', 'Elena Fisher',
        'Marcus Fenix', 'Lara Croft', 'Ethan Hunt', 'Clint Barton', 'Wanda Maximoff',
        'Tony Stark', 'Steve Rogers', 'Natasha Romanoff', 'Peter Parker', 'Arthur Dent',
        'Ford Prefect', 'Tricia McMillan', 'Zaphod Beeblebrox', 'Luke Skywalker', 'Leia Organa',
        'Han Solo', 'Obi-Wan Kenobi', 'Clark Kent', 'Lois Lane', 'Hal Jordan'
    ];
    
    const categories = ['Electronics', 'Apparel', 'Home & Kitchen', 'Office Supplies', 'Books'];
    const regions = ['North America', 'Europe', 'Asia-Pacific', 'Latin America'];
    const statuses = ['completed', 'processing', 'cancelled'];
    
    const data = [];
    const now = new Date();
    
    // Generate transactions for the last 12 months
    // Let's generate ~300 records
    const recordCount = 300;
    
    for (let i = 0; i < recordCount; i++) {
        // Random date in the last 12 months
        const daysAgo = Math.floor(Math.random() * 365);
        const transactionDate = new Date(now.getTime() - (daysAgo * 24 * 60 * 60 * 1000));
        
        const category = categories[Math.floor(Math.random() * categories.length)];
        const region = regions[Math.floor(Math.random() * regions.length)];
        
        // Dynamic amount ranges depending on category for realism
        let amount = 0;
        switch (category) {
            case 'Electronics':
                amount = parseFloat((Math.random() * 1200 + 100).toFixed(2));
                break;
            case 'Apparel':
                amount = parseFloat((Math.random() * 150 + 15).toFixed(2));
                break;
            case 'Home & Kitchen':
                amount = parseFloat((Math.random() * 450 + 30).toFixed(2));
                break;
            case 'Office Supplies':
                amount = parseFloat((Math.random() * 90 + 5).toFixed(2));
                break;
            case 'Books':
                amount = parseFloat((Math.random() * 60 + 8).toFixed(2));
                break;
        }
        
        // Status distribution: 82% completed, 13% processing, 5% cancelled
        const statusRand = Math.random();
        let status = 'completed';
        if (statusRand > 0.82 && statusRand <= 0.95) {
            status = 'processing';
        } else if (statusRand > 0.95) {
            status = 'cancelled';
        }
        
        // Create deterministic order ID
        const orderId = `ORD-${1000 + i}`;
        const customer = customers[Math.floor(Math.random() * customers.length)];
        
        data.push({
            id: orderId,
            customer,
            date: transactionDate,
            category,
            region,
            amount,
            status
        });
    }
    
    // Sort transactions by date descending initially
    data.sort((a, b) => b.date - a.date);
    
    state.transactions = data;
    state.filteredTransactions = [...data];
}

// Event Listeners Setup
function setupEventListeners() {
    // Navigation Views Switchers
    const navDashboard = document.getElementById('nav-dashboard');
    const navAnalytics = document.getElementById('nav-analytics');
    const navTransactions = document.getElementById('nav-transactions');

    if (navDashboard) {
        navDashboard.addEventListener('click', (e) => {
            e.preventDefault();
            switchView('dashboard');
        });
    }
    if (navAnalytics) {
        navAnalytics.addEventListener('click', (e) => {
            e.preventDefault();
            switchView('analytics');
        });
    }
    if (navTransactions) {
        navTransactions.addEventListener('click', (e) => {
            e.preventDefault();
            switchView('transactions');
        });
    }

    // Filters
    const regionSelect = document.getElementById('filter-region');
    const categorySelect = document.getElementById('filter-category');
    const resetBtn = document.getElementById('reset-filters');
    
    regionSelect.addEventListener('change', (e) => {
        state.filters.region = e.target.value;
        updateDashboard();
    });
    
    categorySelect.addEventListener('change', (e) => {
        state.filters.category = e.target.value;
        updateDashboard();
    });
    
    resetBtn.addEventListener('click', () => {
        regionSelect.value = 'all';
        categorySelect.value = 'all';
        state.filters.region = 'all';
        state.filters.category = 'all';
        updateDashboard();
    });
    
    // Theme Toggle
    document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
    
    // Search
    const searchInput = document.getElementById('table-search');
    searchInput.addEventListener('input', (e) => {
        state.table.search = e.target.value.toLowerCase().trim();
        state.table.currentPage = 1; // Reset to page 1
        updateTable();
    });
    
    // Sorting headers
    const sortableHeaders = document.querySelectorAll('.data-table th.sortable');
    sortableHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const field = header.getAttribute('data-sort');
            if (state.table.sortBy === field) {
                // Toggle direction
                state.table.sortDir = state.table.sortDir === 'asc' ? 'desc' : 'asc';
            } else {
                state.table.sortBy = field;
                state.table.sortDir = 'desc'; // Default new sorts to desc
            }
            
            // Update UI sorting indicator
            sortableHeaders.forEach(h => {
                h.removeAttribute('data-sort-dir');
            });
            header.setAttribute('data-sort-dir', state.table.sortDir);
            
            updateTable();
        });
    });
    
    // Handle window resizing to keep SVG charts crisp and responsive
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            renderCharts();
        }, 150);
    });
}

// Main Dashboard Updating Coordinator
function updateDashboard() {
    applyFilters();
    calculateKPIs();
    renderCharts();
    updateTable();
    calculateAnalyticsInsights();
}

// Tab switcher control
function switchView(viewId) {
    // 1. Toggle active sections
    document.querySelectorAll('.view-section').forEach(section => {
        section.classList.remove('active');
    });
    const targetSection = document.getElementById(`view-${viewId}`);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // 2. Toggle active navbar links
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    const targetNav = document.getElementById(`nav-${viewId}`);
    if (targetNav) {
        targetNav.classList.add('active');
    }
    
    // 3. Redraw SVG charts (essential so they compute the sizes of newly visible DOM container widths)
    setTimeout(() => {
        renderCharts();
    }, 50);
}

// Calculate Analytics tab insights metrics
function calculateAnalyticsInsights() {
    const validTransactions = state.filteredTransactions.filter(t => t.status !== 'cancelled');
    const allTransactions = state.filteredTransactions;
    
    const peakMonthEl = document.getElementById('insight-peak-month');
    const monthlyAvgEl = document.getElementById('insight-monthly-avg');
    const completionEl = document.getElementById('insight-completion-rate');
    const cancellationEl = document.getElementById('insight-cancellation-rate');
    
    if (!peakMonthEl || !monthlyAvgEl || !completionEl || !cancellationEl) return;
    
    if (allTransactions.length === 0) {
        peakMonthEl.textContent = 'N/A';
        monthlyAvgEl.textContent = 'N/A';
        completionEl.textContent = 'N/A';
        cancellationEl.textContent = 'N/A';
        return;
    }
    
    // 1. Peak Month & Monthly Avg
    const monthlyRev = {};
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    
    validTransactions.forEach(t => {
        const year = t.date.getFullYear();
        const month = t.date.getMonth();
        const key = `${year}-${String(month + 1).padStart(2, '0')}`;
        if (!monthlyRev[key]) {
            monthlyRev[key] = { label: `${monthNames[month]} ${year}`, amount: 0 };
        }
        monthlyRev[key].amount += t.amount;
    });
    
    let peakMonthLabel = 'N/A';
    let peakMonthAmount = 0;
    let totalRevenue = 0;
    const monthsKeys = Object.keys(monthlyRev);
    
    monthsKeys.forEach(key => {
        const item = monthlyRev[key];
        totalRevenue += item.amount;
        if (item.amount > peakMonthAmount) {
            peakMonthAmount = item.amount;
            peakMonthLabel = item.label;
        }
    });
    
    const monthlyAverage = monthsKeys.length > 0 ? (totalRevenue / monthsKeys.length) : 0;
    
    peakMonthEl.textContent = peakMonthAmount > 0 
        ? `${peakMonthLabel} ($${formatCompactNumber(peakMonthAmount)})` 
        : 'N/A';
    monthlyAvgEl.textContent = `$${formatNumber(monthlyAverage.toFixed(2))}`;
    
    // 2. Completion Health Rate
    const completedCount = allTransactions.filter(t => t.status === 'completed').length;
    const completionRate = allTransactions.length > 0 ? (completedCount / allTransactions.length) * 100 : 0;
    completionEl.textContent = `${completionRate.toFixed(1)}%`;
    
    // 3. Return / Cancellation rate
    const cancelledCount = allTransactions.filter(t => t.status === 'cancelled').length;
    const cancellationRate = allTransactions.length > 0 ? (cancelledCount / allTransactions.length) * 100 : 0;
    cancellationEl.textContent = `${cancellationRate.toFixed(1)}%`;
}


// Apply Selected Region/Category Filters
function applyFilters() {
    state.filteredTransactions = state.transactions.filter(item => {
        const matchRegion = state.filters.region === 'all' || item.region === state.filters.region;
        const matchCategory = state.filters.category === 'all' || item.category === state.filters.category;
        return matchRegion && matchCategory;
    });
    
    // Reset pagination to first page upon filtering
    state.table.currentPage = 1;
}

// KPI Calculation Metrics & Trends
function calculateKPIs() {
    // 1. Current Stats (Completed & Processing transactions)
    const validTransactions = state.filteredTransactions.filter(t => t.status !== 'cancelled');
    
    const totalRevenue = validTransactions.reduce((sum, t) => sum + t.amount, 0);
    const totalOrders = validTransactions.length;
    const aov = totalOrders > 0 ? (totalRevenue / totalOrders) : 0;
    
    // Set UI values
    animateValue('val-revenue', totalRevenue, true);
    animateValue('val-orders', totalOrders, false);
    animateValue('val-aov', aov, true);
    
    // MoM Trend calculations
    // We compare transactions from the last 30 days vs the preceding 30 days
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
    const sixtyDaysAgo = new Date(now.getTime() - (60 * 24 * 60 * 60 * 1000));
    
    const recentTx = validTransactions.filter(t => t.date >= thirtyDaysAgo);
    const priorTx = validTransactions.filter(t => t.date >= sixtyDaysAgo && t.date < thirtyDaysAgo);
    
    // Revenue MoM
    const recentRev = recentTx.reduce((sum, t) => sum + t.amount, 0);
    const priorRev = priorTx.reduce((sum, t) => sum + t.amount, 0);
    const revTrend = priorRev > 0 ? ((recentRev - priorRev) / priorRev) * 100 : 0;
    updateTrendBadge('trend-revenue', revTrend);
    
    // Orders MoM
    const recentOrd = recentTx.length;
    const priorOrd = priorTx.length;
    const ordTrend = priorOrd > 0 ? ((recentOrd - priorOrd) / priorOrd) * 100 : 0;
    updateTrendBadge('trend-orders', ordTrend);
    
    // AOV MoM
    const recentAov = recentOrd > 0 ? (recentRev / recentOrd) : 0;
    const priorAov = priorOrd > 0 ? (priorRev / priorOrd) : 0;
    const aovTrend = priorAov > 0 ? ((recentAov - priorAov) / priorAov) * 100 : 0;
    updateTrendBadge('trend-aov', aovTrend);
    
    // 2. Sales growth target percentage (fictional milestone tracker relative to overall volume)
    // Targets: Overall: $200,000. Scales based on filters.
    let baseTarget = 180000;
    if (state.filters.region !== 'all') baseTarget /= 4; // Region specific adjustment
    if (state.filters.category !== 'all') baseTarget /= 5; // Category specific adjustment
    
    const targetProgress = Math.min(Math.round((totalRevenue / baseTarget) * 100), 100);
    const targetValEl = document.getElementById('val-conversion');
    targetValEl.textContent = `${targetProgress}%`;
    
    const targetProgressFill = document.getElementById('progress-conversion');
    targetProgressFill.style.width = `${targetProgress}%`;
    
    const trendConversion = document.getElementById('trend-conversion');
    const trendConversionNum = trendConversion.querySelector('.trend-num');
    
    if (targetProgress >= 90) {
        trendConversionNum.textContent = 'Target Met';
        trendConversion.className = 'trend-badge positive';
    } else if (targetProgress >= 60) {
        trendConversionNum.textContent = 'On Track';
        trendConversion.className = 'trend-badge positive';
    } else {
        trendConversionNum.textContent = 'Behind';
        trendConversion.className = 'trend-badge negative';
    }
    
    const periodLabel = trendConversion.nextElementSibling;
    periodLabel.textContent = `Target: $${formatNumber(Math.round(baseTarget))}`;
    
    // 3. Render Sparklines
    renderSparklines(validTransactions);
}

// Sparklines Renderer helper
function renderSparklines(transactions) {
    // Sparkline for Revenue: group by date (last 10 active days or last 10 periods)
    // To make it easy and beautiful, we sort the last 15 valid transactions by date and map their amounts
    const sparkData = [...transactions]
        .sort((a,b) => a.date - b.date)
        .slice(-15)
        .map(t => t.amount);
        
    // Sparkline for Orders: running cumulative count
    const sparkOrders = [];
    let count = 0;
    [...transactions]
        .sort((a,b) => a.date - b.date)
        .slice(-15)
        .forEach(t => {
            count += 1;
            sparkOrders.push(count);
        });
        
    // Sparkline for AOV: simple moving averages
    const sparkAov = [...transactions]
        .sort((a,b) => a.date - b.date)
        .slice(-15)
        .map((t, idx, arr) => {
            const subset = arr.slice(Math.max(0, idx - 4), idx + 1);
            const sum = subset.reduce((s, x) => s + x.amount, 0);
            return sum / subset.length;
        });

    drawSparkline('sparkline-revenue', sparkData, 'var(--primary)');
    drawSparkline('sparkline-orders', sparkOrders, 'var(--secondary)');
    drawSparkline('sparkline-aov', sparkAov, 'var(--accent)');
}

function drawSparkline(containerId, dataPoints, color) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';
    
    if (dataPoints.length === 0) return;
    
    const width = container.clientWidth || 240;
    const height = 40;
    const padding = 2;
    
    const minVal = Math.min(...dataPoints);
    const maxVal = Math.max(...dataPoints);
    const valRange = maxVal - minVal || 1;
    
    const points = dataPoints.map((val, idx) => {
        const x = (idx / (dataPoints.length - 1)) * (width - padding * 2) + padding;
        const y = height - ((val - minVal) / valRange) * (height - padding * 2) - padding;
        return { x, y };
    });
    
    const pathD = points.reduce((d, p, idx) => {
        return idx === 0 ? `M ${p.x} ${p.y}` : `${d} L ${p.x} ${p.y}`;
    }, '');
    
    const areaD = `${pathD} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`;
    
    // Unique ID for gradient
    const gradId = `sparkline-grad-${containerId}`;
    
    const svgHTML = `
        <svg class="sparkline-svg" width="100%" height="100%">
            <defs>
                <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="${color}" stop-opacity="0.3" />
                    <stop offset="100%" stop-color="${color}" stop-opacity="0.0" />
                </linearGradient>
            </defs>
            <path class="sparkline-gradient" d="${areaD}" fill="url(#${gradId})" />
            <path class="sparkline-path" d="${pathD}" stroke="${color}" />
        </svg>
    `;
    
    container.innerHTML = svgHTML;
}

// Count Animation for KPI cards
function animateValue(id, targetValue, isCurrency) {
    const element = document.getElementById(id);
    if (!element) return;
    
    const duration = 800; // ms
    const startTime = performance.now();
    const startValue = 0;
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing out quadratic
        const easeProgress = progress * (2 - progress);
        
        const currentValue = startValue + easeProgress * (targetValue - startValue);
        
        if (isCurrency) {
            element.textContent = `$${formatNumber(currentValue.toFixed(2))}`;
        } else {
            element.textContent = formatNumber(Math.round(currentValue));
        }
        
        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            if (isCurrency) {
                element.textContent = `$${formatNumber(targetValue.toFixed(2))}`;
            } else {
                element.textContent = formatNumber(Math.round(targetValue));
            }
        }
    }
    
    requestAnimationFrame(update);
}

// Trend badge indicator updater
function updateTrendBadge(id, percentage) {
    const badge = document.getElementById(id);
    if (!badge) return;
    
    const numEl = badge.querySelector('.trend-num');
    const prefix = percentage >= 0 ? '+' : '';
    numEl.textContent = `${prefix}${percentage.toFixed(1)}%`;
    
    if (percentage >= 0) {
        badge.className = 'trend-badge positive';
        badge.querySelector('svg').style.transform = 'rotate(0deg)';
    } else {
        badge.className = 'trend-badge negative';
        badge.querySelector('svg').style.transform = 'rotate(180deg)';
    }
}

// Formatting Number Utility
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// SVG Charts Renderer
function renderCharts() {
    renderTrendChart();
    renderRegionChart();
    renderCategoryChart();
}

// Trend area chart (Revenue Trend over Months)
function renderTrendChart() {
    const container = document.getElementById('trend-chart-container');
    if (!container) return;
    container.innerHTML = '';
    
    // Group transactions by month
    const validTransactions = state.filteredTransactions.filter(t => t.status !== 'cancelled');
    
    // Initialize standard last 8 months mapping to guarantee data labels
    const monthsData = {};
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    // Sort transactions by date ascending for monthly grouping
    const sortedTx = [...validTransactions].sort((a,b) => a.date - b.date);
    
    // We group by "Year-Month"
    sortedTx.forEach(tx => {
        const year = tx.date.getFullYear();
        const month = tx.date.getMonth();
        const key = `${year}-${String(month + 1).padStart(2, '0')}`;
        const label = `${monthNames[month]} ${String(year).slice(-2)}`;
        
        if (!monthsData[key]) {
            monthsData[key] = { label, revenue: 0, count: 0 };
        }
        monthsData[key].revenue += tx.amount;
        monthsData[key].count += 1;
    });
    
    // Fallback: If no records, show dummy line
    let dataPoints = Object.keys(monthsData).sort().map(key => ({
        label: monthsData[key].label,
        value: monthsData[key].revenue
    }));
    
    if (dataPoints.length === 0) {
        dataPoints = [
            { label: 'Jan', value: 0 }, { label: 'Feb', value: 0 }, { label: 'Mar', value: 0 }
        ];
    }
    
    // Limit to latest 8 periods for layout clean lines
    if (dataPoints.length > 8) {
        dataPoints = dataPoints.slice(-8);
    }
    
    const width = container.clientWidth || 600;
    const height = container.clientHeight || 280;
    const paddingLeft = 55;
    const paddingRight = 20;
    const paddingTop = 20;
    const paddingBottom = 40;
    
    const chartWidth = width - paddingLeft - paddingRight;
    const chartHeight = height - paddingTop - paddingBottom;
    
    const maxVal = Math.max(...dataPoints.map(d => d.value)) * 1.15 || 1000;
    const minVal = 0;
    const valRange = maxVal - minVal;
    
    // Create Grid lines
    let gridHTML = '';
    const gridTicks = 5;
    for (let i = 0; i <= gridTicks; i++) {
        const ratio = i / gridTicks;
        const y = chartHeight * (1 - ratio) + paddingTop;
        const val = minVal + ratio * valRange;
        
        // Horizontal Gridlines
        gridHTML += `<line class="chart-grid-line" x1="${paddingLeft}" y1="${y}" x2="${width - paddingRight}" y2="${y}" />`;
        // Y-Axis Labels
        gridHTML += `<text class="chart-axis-text" x="${paddingLeft - 10}" y="${y + 3}" text-anchor="end">$${formatCompactNumber(val)}</text>`;
    }
    
    // Draw data points coordinates
    const points = dataPoints.map((d, idx) => {
        const x = (idx / (dataPoints.length - 1)) * chartWidth + paddingLeft;
        const y = chartHeight - ((d.value - minVal) / valRange) * chartHeight + paddingTop;
        return { x, y, label: d.label, val: d.value };
    });
    
    // Create Area & Line SVG paths
    const linePathD = points.reduce((d, p, idx) => {
        return idx === 0 ? `M ${p.x} ${p.y}` : `${d} L ${p.x} ${p.y}`;
    }, '');
    
    const areaPathD = `${linePathD} L ${points[points.length - 1].x} ${height - paddingBottom} L ${points[0].x} ${height - paddingBottom} Z`;
    
    // Color schemes for charts based on theme
    const strokeColor = 'var(--primary)';
    
    // Draw dots and interactive circles
    let dotsHTML = '';
    let textLabelsHTML = '';
    
    points.forEach((p, idx) => {
        // Draw X-axis label
        textLabelsHTML += `
            <text class="chart-axis-text" x="${p.x}" y="${height - paddingBottom + 20}" text-anchor="middle">${p.label}</text>
        `;
        
        // Draw Dot
        dotsHTML += `
            <circle class="chart-dot" cx="${p.x}" cy="${p.y}" r="5" fill="${strokeColor}" stroke="${state.theme === 'dark' ? '#0B0F19' : '#fff'}" 
                data-label="${p.label}" data-val="${p.val}" />
        `;
    });
    
    // Render the SVG into container
    container.innerHTML = `
        <svg class="chart-svg" width="100%" height="100%">
            <defs>
                <linearGradient id="trend-area-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.3" />
                    <stop offset="100%" stop-color="var(--primary)" stop-opacity="0.0" />
                </linearGradient>
            </defs>
            ${gridHTML}
            <!-- Axis lines -->
            <line class="chart-axis-line" x1="${paddingLeft}" y1="${height - paddingBottom}" x2="${width - paddingRight}" y2="${height - paddingBottom}" />
            <line class="chart-axis-line" x1="${paddingLeft}" y1="${paddingTop}" x2="${paddingLeft}" y2="${height - paddingBottom}" />
            
            <path class="chart-area" d="${areaPathD}" fill="url(#trend-area-grad)" />
            <path class="chart-line" d="${linePathD}" stroke="var(--primary)" />
            ${dotsHTML}
            ${textLabelsHTML}
        </svg>
    `;
    
    // Set Tooltip triggers on Dots
    const dots = container.querySelectorAll('.chart-dot');
    const tooltip = document.getElementById('chart-tooltip');
    
    dots.forEach(dot => {
        dot.addEventListener('mouseenter', (e) => {
            const label = dot.getAttribute('data-label');
            const val = parseFloat(dot.getAttribute('data-val'));
            
            tooltip.innerHTML = `
                <div class="tooltip-title">${label}</div>
                <div class="tooltip-value">$${formatNumber(val.toFixed(2))}</div>
            `;
            tooltip.style.opacity = 1;
        });
        
        dot.addEventListener('mousemove', (e) => {
            tooltip.style.left = `${e.clientX + 15}px`;
            tooltip.style.top = `${e.clientY - 25}px`;
        });
        
        dot.addEventListener('mouseleave', () => {
            tooltip.style.opacity = 0;
        });
    });
}

// Helper to format values compactly e.g. 100K, 1.5M
function formatCompactNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    }
    if (num >= 1000) {
        return (num / 1000).toFixed(0).replace(/\.0$/, '') + 'K';
    }
    return num.toFixed(0);
}

// Region breakdown custom SVG Donut Chart
function renderRegionChart() {
    const container = document.getElementById('region-chart-container');
    if (!container) return;
    container.innerHTML = '';
    
    const validTransactions = state.filteredTransactions.filter(t => t.status !== 'cancelled');
    
    // Compute regional aggregations
    const regionsData = {};
    let totalRevenue = 0;
    
    validTransactions.forEach(t => {
        regionsData[t.region] = (regionsData[t.region] || 0) + t.amount;
        totalRevenue += t.amount;
    });
    
    const regionNames = Object.keys(REGION_COLORS);
    const chartData = regionNames.map(name => ({
        name,
        value: regionsData[name] || 0,
        color: REGION_COLORS[name]
    })).sort((a,b) => b.value - a.value); // Sort descending
    
    const width = container.clientWidth || 240;
    const height = 180;
    const cx = width / 2;
    const cy = height / 2;
    const radius = 60;
    
    // Draw SVG
    let segmentsHTML = '';
    let accumulatedAngle = -90; // Start at top 12 o'clock
    
    if (totalRevenue === 0) {
        // Draw empty indicator state
        container.innerHTML = `
            <div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--text-muted);font-size:0.9rem;">
                No Data Available
            </div>`;
        return;
    }
    
    chartData.forEach((slice, idx) => {
        const percentage = slice.value / totalRevenue;
        const angle = percentage * 360;
        
        // Calculate donut stroke offset
        const circumference = 2 * Math.PI * radius;
        const strokeDasharray = `${circumference}`;
        const strokeDashoffset = circumference - (percentage * circumference);
        
        const rotationAngle = accumulatedAngle;
        accumulatedAngle += angle;
        
        segmentsHTML += `
            <circle class="donut-segment" cx="${cx}" cy="${cy}" r="${radius}" 
                stroke="${slice.color}" stroke-dasharray="${strokeDasharray}" stroke-dashoffset="${strokeDashoffset}"
                transform="rotate(${rotationAngle} ${cx} ${cy})"
                data-name="${slice.name}" data-percentage="${(percentage * 100).toFixed(1)}" data-value="${slice.value}">
            </circle>
        `;
    });
    
    // Inside Donut Text elements
    const labelHTML = `
        <circle class="donut-center-bg" cx="${cx}" cy="${cy}" r="${radius - 12}"></circle>
        <text class="donut-label-title" x="${cx}" y="${cy - 8}" text-anchor="middle">Total Rev</text>
        <text class="donut-label-value" id="donut-center-text" x="${cx}" y="${cy + 14}" text-anchor="middle">$${formatCompactNumber(totalRevenue)}</text>
    `;
    
    // Create Legend markup
    let legendHTML = '<div class="chart-legends-container">';
    chartData.forEach(slice => {
        const pct = totalRevenue > 0 ? ((slice.value / totalRevenue) * 100).toFixed(1) : '0';
        legendHTML += `
            <div class="legend-item" data-name="${slice.name}" data-val="${slice.value}">
                <div class="legend-info">
                    <span class="legend-circle" style="background-color: ${slice.color}"></span>
                    <span class="legend-label">${slice.name}</span>
                </div>
                <span class="legend-val">${pct}%</span>
            </div>
        `;
    });
    legendHTML += '</div>';
    
    container.innerHTML = `
        <div style="display: flex; flex-direction: column; height: 100%;">
            <div style="height: 180px; position: relative;">
                <svg width="100%" height="100%" viewBox="0 0 ${width} ${height}">
                    ${segmentsHTML}
                    ${labelHTML}
                </svg>
            </div>
            ${legendHTML}
        </div>
    `;
    
    // Interactivity: hover segments to change center label text
    const segments = container.querySelectorAll('.donut-segment');
    const centerText = container.getElementById('donut-center-text');
    const centerTitle = container.querySelector('.donut-label-title');
    const legendItems = container.querySelectorAll('.legend-item');
    
    segments.forEach(seg => {
        const name = seg.getAttribute('data-name');
        const percentage = seg.getAttribute('data-percentage');
        const val = parseFloat(seg.getAttribute('data-value'));
        
        seg.addEventListener('mouseenter', () => {
            centerTitle.textContent = name;
            centerText.textContent = `$${formatCompactNumber(val)}`;
            centerText.style.fontSize = '17px';
            
            // Highlight legend item
            legendItems.forEach(li => {
                if (li.getAttribute('data-name') === name) {
                    li.style.transform = 'translateX(4px)';
                    li.style.transition = 'transform 0.15s ease';
                } else {
                    li.style.opacity = 0.4;
                }
            });
        });
        
        seg.addEventListener('mouseleave', () => {
            centerTitle.textContent = 'Total Rev';
            centerText.textContent = `$${formatCompactNumber(totalRevenue)}`;
            centerText.style.fontSize = '18px';
            
            // Reset legend
            legendItems.forEach(li => {
                li.style.transform = 'none';
                li.style.opacity = 1;
            });
        });
    });
}

// Category Performance bar components
function renderCategoryChart() {
    const container = document.getElementById('category-chart-container');
    if (!container) return;
    container.innerHTML = '';
    
    const validTransactions = state.filteredTransactions.filter(t => t.status !== 'cancelled');
    
    // Calculate totals
    const catTotals = {};
    let totalRevenue = 0;
    
    validTransactions.forEach(t => {
        catTotals[t.category] = (catTotals[t.category] || 0) + t.amount;
        totalRevenue += t.amount;
    });
    
    const categories = Object.keys(CATEGORY_COLORS);
    const chartData = categories.map(name => ({
        name,
        value: catTotals[name] || 0,
        color: CATEGORY_COLORS[name]
    })).sort((a,b) => b.value - a.value);
    
    if (totalRevenue === 0) {
        container.innerHTML = `
            <div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--text-muted);font-size:0.9rem;">
                No Data Available
            </div>`;
        return;
    }
    
    const maxVal = Math.max(...chartData.map(d => d.value)) || 1;
    
    let barsHTML = '<div class="bar-chart-container">';
    chartData.forEach(item => {
        const pctOfMax = (item.value / maxVal) * 100;
        const pctOfTotal = totalRevenue > 0 ? ((item.value / totalRevenue) * 100).toFixed(1) : '0';
        
        barsHTML += `
            <div class="bar-row" title="Revenue: $${formatNumber(item.value.toFixed(2))} (${pctOfTotal}%)">
                <div class="bar-row-info">
                    <span class="bar-row-label">${item.name}</span>
                    <span class="bar-row-value">$${formatCompactNumber(item.value)} <span style="font-size: 0.75rem; color: var(--text-muted); font-weight: normal; margin-left: 4px;">(${pctOfTotal}%)</span></span>
                </div>
                <div class="bar-track">
                    <div class="bar-fill" style="width: 0%; background: linear-gradient(90deg, ${item.color}cc 0%, ${item.color} 100%);" data-width="${pctOfMax}%"></div>
                </div>
            </div>
        `;
    });
    barsHTML += '</div>';
    
    container.innerHTML = barsHTML;
    
    // Trigger animated entry width for progress bars
    setTimeout(() => {
        const fills = container.querySelectorAll('.bar-fill');
        fills.forEach(fill => {
            fill.style.width = fill.getAttribute('data-width');
        });
    }, 100);
}

// Data Transactions Table Controller
function updateTable() {
    const tableBody = document.getElementById('table-body');
    if (!tableBody) return;
    
    // 1. First apply search query filtering
    let records = [...state.filteredTransactions];
    
    if (state.table.search) {
        const query = state.table.search;
        records = records.filter(item => {
            return item.id.toLowerCase().includes(query) || 
                   item.customer.toLowerCase().includes(query) ||
                   item.category.toLowerCase().includes(query) ||
                   item.region.toLowerCase().includes(query) ||
                   item.status.toLowerCase().includes(query) ||
                   String(item.amount).includes(query);
        });
    }
    
    // 2. Sorting records
    const field = state.table.sortBy;
    const direction = state.table.sortDir === 'asc' ? 1 : -1;
    
    records.sort((a, b) => {
        let valA = a[field];
        let valB = b[field];
        
        if (field === 'date') {
            return (valA - valB) * direction;
        }
        if (field === 'amount') {
            return (valA - valB) * direction;
        }
        
        // String comparisons
        valA = String(valA).toLowerCase();
        valB = String(valB).toLowerCase();
        
        if (valA < valB) return -1 * direction;
        if (valA > valB) return 1 * direction;
        return 0;
    });
    
    // 3. Paginate
    const totalRecords = records.length;
    const totalPages = Math.ceil(totalRecords / state.table.pageSize) || 1;
    
    // Bound page constraints
    if (state.table.currentPage > totalPages) {
        state.table.currentPage = totalPages;
    }
    
    const startIndex = (state.table.currentPage - 1) * state.table.pageSize;
    const endIndex = Math.min(startIndex + state.table.pageSize, totalRecords);
    const paginatedRecords = records.slice(startIndex, endIndex);
    
    // 4. Render Rows
    tableBody.innerHTML = '';
    
    if (paginatedRecords.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 3rem; color: var(--text-muted);">
                    No transactions found matching criteria.
                </td>
            </tr>
        `;
        document.getElementById('table-pagination-info').textContent = 'Showing 0-0 of 0 entries';
        document.getElementById('table-pagination-controls').innerHTML = '';
        return;
    }
    
    paginatedRecords.forEach(item => {
        const dateStr = item.date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.id}</td>
            <td>${item.customer}</td>
            <td>${dateStr}</td>
            <td>${item.category}</td>
            <td>${item.region}</td>
            <td class="text-right">$${formatNumber(item.amount.toFixed(2))}</td>
            <td><span class="status-badge ${item.status}">${item.status}</span></td>
        `;
        tableBody.appendChild(row);
    });
    
    // 5. Update pagination metadata text
    document.getElementById('table-pagination-info').textContent = 
        `Showing ${startIndex + 1}-${endIndex} of ${totalRecords} entries`;
        
    // 6. Pagination Controls Elements
    renderPaginationControls(totalPages);
}

// Pagination UI markup
function renderPaginationControls(totalPages) {
    const container = document.getElementById('table-pagination-controls');
    if (!container) return;
    container.innerHTML = '';
    
    const curr = state.table.currentPage;
    
    // Prev Button
    const prevBtn = document.createElement('button');
    prevBtn.className = 'pagination-btn';
    prevBtn.disabled = curr === 1;
    prevBtn.innerHTML = `
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
        </svg>
    `;
    prevBtn.addEventListener('click', () => {
        state.table.currentPage = curr - 1;
        updateTable();
    });
    container.appendChild(prevBtn);
    
    // Page Numbers (sliding window if too many, but for simplicity show up to 5 surrounding pages)
    const startPage = Math.max(1, curr - 2);
    const endPage = Math.min(totalPages, startPage + 4);
    
    for (let i = startPage; i <= endPage; i++) {
        const btn = document.createElement('button');
        btn.className = `pagination-btn ${i === curr ? 'active' : ''}`;
        btn.textContent = i;
        btn.addEventListener('click', () => {
            state.table.currentPage = i;
            updateTable();
        });
        container.appendChild(btn);
    }
    
    // Next Button
    const nextBtn = document.createElement('button');
    nextBtn.className = 'pagination-btn';
    nextBtn.disabled = curr === totalPages;
    nextBtn.innerHTML = `
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="9 18 15 12 9 6"></polyline>
        </svg>
    `;
    nextBtn.addEventListener('click', () => {
        state.table.currentPage = curr + 1;
        updateTable();
    });
    container.appendChild(nextBtn);
}
