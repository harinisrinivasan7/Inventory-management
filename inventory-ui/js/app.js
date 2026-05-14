document.addEventListener('DOMContentLoaded', function() {
    // Global variables
    let products = JSON.parse(localStorage.getItem('products')) || getSampleProducts();
    let currentModalProduct = null;
    const page = getCurrentPage();
    
    // Initialize based on page
    switch(page) {
        case 'dashboard': initDashboard(); break;
        case 'products': initProductsPage(); break;
        case 'add': initAddPage(); break;
        case 'alerts': initAlertsPage(); break;
    }
    
    // Save products to localStorage
    function saveProducts() {
        localStorage.setItem('products', JSON.stringify(products));
    }
    
    // Get sample products for first load
    function getSampleProducts() {
        const samples = [
            { id: 1, name: 'Wireless Mouse', quantity: 8, price: 24.99, category: 'Electronics' },
            { id: 2, name: 'Office Chair', quantity: 15, price: 149.99, category: 'Furniture' },
            { id: 3, name: 'Desk Lamp', quantity: 5, price: 34.50, category: 'Office Supplies' },
            { id: 4, name: 'Hammer', quantity: 22, price: 18.75, category: 'Hardware' },
            { id: 5, name: 'Notebook', quantity: 45, price: 4.99, category: 'Office Supplies' }
        ];
        localStorage.setItem('products', JSON.stringify(samples));
        return samples;
    }
    
    // Determine current page
    function getCurrentPage() {
        const path = window.location.pathname.split('/').pop();
        if (path.includes('products.html')) return 'products';
        if (path.includes('add.html')) return 'add';
        if (path.includes('alerts.html')) return 'alerts';
        return 'dashboard';
    }
    
    // Initialize Dashboard
    function initDashboard() {
        updateDashboardStats();
        updateRecentActivity();
    }
    
    // Initialize Products Page
    function initProductsPage() {
        renderProductsTable();
        setupSearch();
        setupModals();
        
        // Event delegation for action buttons
        document.getElementById('productsTableBody').addEventListener('click', (e) => {
            if (e.target.closest('.edit-btn')) {
                const id = parseInt(e.target.closest('.edit-btn').dataset.id);
                openEditModal(id);
            } else if (e.target.closest('.delete-btn')) {
                const id = parseInt(e.target.closest('.delete-btn').dataset.id);
                openDeleteModal(id);
            }
        });
    }
    
    // Initialize Add Product Page
    function initAddPage() {
        document.getElementById('addProductForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const newProduct = {
                id: products.length ? Math.max(...products.map(p => p.id)) + 1 : 1,
                name: document.getElementById('productName').value.trim(),
                quantity: parseInt(document.getElementById('productQuantity').value),
                price: parseFloat(document.getElementById('productPrice').value),
                category: document.getElementById('productCategory').value,
                description: document.getElementById('productDescription').value.trim()
            };
            
            products.push(newProduct);
            saveProducts();
            window.location.href = 'products.html';
        });
    }
    
    // Initialize Alerts Page
    function initAlertsPage() {
        updateAlerts();
        setupModals();
        
        // Event delegation for edit buttons in alerts
        document.getElementById('alertsContainer').addEventListener('click', (e) => {
            if (e.target.closest('.edit-stock-btn')) {
                const id = parseInt(e.target.closest('.edit-stock-btn').dataset.id);
                openEditModal(id);
            }
        });
    }
    
    // Update dashboard statistics
    function updateDashboardStats() {
        document.getElementById('totalProducts').textContent = products.length;
        const lowStock = products.filter(p => p.quantity < 10).length;
        document.getElementById('lowStockCount').textContent = lowStock;
        const totalValue = products.reduce((sum, p) => sum + (p.quantity * p.price), 0);
        document.getElementById('totalValue').textContent = '$' + totalValue.toFixed(2);
        document.getElementById('activeAlerts').textContent = lowStock;
    }
    
    // Update recent activity table
    function updateRecentActivity() {
        const tbody = document.getElementById('recentActivity');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        const recent = [...products].sort((a, b) => b.id - a.id).slice(0, 5);
        
        if (recent.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center">No recent activity</td></tr>';
            return;
        }
        
        recent.forEach(p => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${p.name}</td>
                <td>${p.category}</td>
                <td><span class="badge bg-info">Added</span></td>
                <td>${p.quantity}</td>
                <td>${new Date().toLocaleDateString()}</td>
            `;
            tbody.appendChild(row);
        });
    }
    
    // Render products table with search
    function renderProductsTable(query = '') {
        const tbody = document.getElementById('productsTableBody');
        if (!tbody) return;
        
        let filtered = products;
        if (query.trim()) {
            const term = query.toLowerCase();
            filtered = products.filter(p => 
                p.name.toLowerCase().includes(term) || 
                p.category.toLowerCase().includes(term) ||
                p.id.toString().includes(term)
            );
        }
        
        if (filtered.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="text-center py-5">
                        <div class="text-muted">
                            <i class="bi bi-inbox fs-1 mb-3 d-block"></i>
                            <h5>No products found</h5>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }
        
        filtered.sort((a, b) => b.id - a.id);
        tbody.innerHTML = filtered.map(p => {
            const isLow = p.quantity < 10;
            return `
                <tr>
                    <td>${p.id}</td>
                    <td><strong>${p.name}</strong></td>
                    <td>${p.category}</td>
                    <td>$${p.price.toFixed(2)}</td>
                    <td class="${isLow ? 'quantity-low fw-bold' : ''}">${p.quantity}</td>
                    <td>
                        ${isLow ? 
                            '<span class="badge bg-danger">Low Stock</span>' : 
                            '<span class="badge bg-success">In Stock</span>'
                        }
                    </td>
                    <td>
                        <button class="btn btn-sm btn-primary action-btn edit-btn" data-id="${p.id}">
                            <i class="bi bi-pencil-square"></i> Edit
                        </button>
                        <button class="btn btn-sm btn-danger action-btn delete-btn" data-id="${p.id}">
                            <i class="bi bi-trash"></i> Delete
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }
    
    // Setup search functionality
    function setupSearch() {
        const searchInput = document.getElementById('searchProducts');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                renderProductsTable(e.target.value);
            });
        }
    }
    
    // Update alerts section
    function updateAlerts() {
        const container = document.getElementById('alertsContainer');
        if (!container) return;
        
        const lowStock = products.filter(p => p.quantity < 10).sort((a, b) => a.quantity - b.quantity);
        
        if (lowStock.length === 0) {
            container.innerHTML = `
                <div class="no-alerts">
                    <i class="bi bi-check-circle text-success"></i>
                    <h4>No Low Stock Alerts</h4>
                    <p>All products are sufficiently stocked.</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = `
            <div class="alert alert-warning">
                <i class="bi bi-exclamation-triangle-fill me-2"></i>
                <strong>${lowStock.length} items</strong> below minimum stock threshold (10 units).
            </div>
            ${lowStock.map(p => `
                <div class="alert-item">
                    <div class="alert-details">
                        <h5>${p.name}</h5>
                        <p>Category: ${p.category} | Price: $${p.price.toFixed(2)}</p>
                        <button class="btn btn-sm btn-outline-primary mt-2 edit-stock-btn" data-id="${p.id}">
                            <i class="bi bi-pencil-square me-1"></i> Update Stock
                        </button>
                    </div>
                    <div class="alert-quantity">
                        ${p.quantity}
                        <div class="small text-muted mt-1">units</div>
                    </div>
                </div>
            `).join('')}
        `;
    }
    
    // Setup modals
    function setupModals() {
        // Edit modal save button
        const saveBtn = document.getElementById('saveQuantityBtn');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                const newQty = parseInt(document.getElementById('editQuantity').value);
                if (isNaN(newQty) || newQty < 0) return alert('Invalid quantity');
                
                const index = products.findIndex(p => p.id === currentModalProduct);
                if (index !== -1) {
                    products[index].quantity = newQty;
                    saveProducts();
                    bootstrap.Modal.getInstance(document.getElementById('editQuantityModal')).hide();
                    
                    // Refresh current page content
                    if (page === 'products') renderProductsTable();
                    else if (page === 'alerts') updateAlerts();
                    else if (page === 'dashboard') updateDashboardStats();
                }
            });
        }
        
        // Delete confirmation button
        const deleteBtn = document.getElementById('confirmDeleteBtn');
        if (deleteBtn) {
            deleteBtn.addEventListener('click', () => {
                products = products.filter(p => p.id !== currentModalProduct);
                saveProducts();
                bootstrap.Modal.getInstance(document.getElementById('deleteConfirmModal')).hide();
                renderProductsTable();
                updateDashboardStats();
                updateAlerts();
            });
        }
    }
    
    // Open edit modal
    function openEditModal(productId) {
        const product = products.find(p => p.id === productId);
        if (!product) return;
        
        currentModalProduct = productId;
        document.getElementById('editProductId').value = productId;
        document.getElementById('editQuantity').value = product.quantity;
        document.getElementById('currentQuantityInfo').textContent = `Current quantity: ${product.quantity}`;
        
        const modal = new bootstrap.Modal(document.getElementById('editQuantityModal'));
        modal.show();
    }
    
    // Open delete modal
    function openDeleteModal(productId) {
        const product = products.find(p => p.id === productId);
        if (!product) return;
        
        currentModalProduct = productId;
        document.getElementById('deleteProductName').textContent = product.name;
        
        const modal = new bootstrap.Modal(document.getElementById('deleteConfirmModal'));
        modal.show();
    }

    // =============== CHARTS PAGE FUNCTIONALITY ===============
// Only runs on charts.html page
if (window.location.pathname.includes('charts.html')) {
    let barChart = null;
    let pieChart = null;

    // Load products from localStorage
    function loadProducts() {
        const data = localStorage.getItem('products');
        return data ? JSON.parse(data) : [];
    }

    // Render both charts with current data
    function renderCharts() {
        const products = loadProducts();
        
        // ===== BAR CHART: Stock per Product =====
        const productNames = products.map(p => p.name);
        const quantities = products.map(p => p.quantity);
        
        const barCtx = document.getElementById('barChart').getContext('2d');
        if (barChart) {
            // Update existing chart
            barChart.data.labels = productNames;
            barChart.data.datasets[0].data = quantities;
            barChart.update();
        } else {
            // Create new chart
            barChart = new Chart(barCtx, {
                type: 'bar',
                data: {
                    labels: productNames,
                    datasets: [{
                        label: 'Quantity in Stock',
                        data: quantities,
                        backgroundColor: 'rgba(52, 152, 219, 0.7)',
                        borderColor: 'rgba(52, 152, 219, 1)',
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        title: {
                            display: false
                        },
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            title: {
                                display: true,
                                text: 'Quantity'
                            },
                            grid: {
                                color: 'rgba(0, 0, 0, 0.05)'
                            }
                        },
                        x: {
                            title: {
                                display: true,
                                text: 'Products'
                            },
                            ticks: {
                                maxRotation: 45,
                                minRotation: 45
                            }
                        }
                    }
                }
            });
        }
        
        // ===== PIE CHART: Stock by Category =====
        // Group quantities by category
        const categoryMap = {};
        products.forEach(product => {
            categoryMap[product.category] = (categoryMap[product.category] || 0) + product.quantity;
        });
        
        const categories = Object.keys(categoryMap);
        const categoryQuantities = Object.values(categoryMap);
        
        // Generate vibrant colors for categories
        const backgroundColors = [
            'rgba(231, 76, 60, 0.8)',    // Red
            'rgba(46, 204, 113, 0.8)',   // Green
            'rgba(241, 196, 15, 0.8)',   // Yellow
            'rgba(155, 89, 182, 0.8)',   // Purple
            'rgba(52, 152, 219, 0.8)',   // Blue
            'rgba(26, 188, 156, 0.8)',   // Teal
            'rgba(243, 156, 18, 0.8)',   // Orange
            'rgba(142, 68, 173, 0.8)'    // Violet
        ];
        
        const pieCtx = document.getElementById('pieChart').getContext('2d');
        if (pieChart) {
            // Update existing chart
            pieChart.data.labels = categories;
            pieChart.data.datasets[0].data = categoryQuantities;
            pieChart.data.datasets[0].backgroundColor = backgroundColors.slice(0, categories.length);
            pieChart.update();
        } else {
            // Create new chart
            pieChart = new Chart(pieCtx, {
                type: 'pie',
                data: {
                    labels: categories,
                    datasets: [{
                        data: categoryQuantities,
                        backgroundColor: backgroundColors.slice(0, categories.length),
                        borderColor: 'white',
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        title: {
                            display: false
                        },
                        legend: {
                            position: 'right'
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                    const percentage = Math.round((context.parsed * 100) / total);
                                    return `${context.label}: ${context.parsed} units (${percentage}%)`;
                                }
                            }
                        }
                    }
                }
            });
        }
    }
    
    // Initialize charts when page loads
    document.addEventListener('DOMContentLoaded', () => {
        renderCharts();
        
        // Auto-update when localStorage changes (from other tabs/windows)
        window.addEventListener('storage', (event) => {
            if (event.key === 'products') {
                console.log('Inventory updated elsewhere - refreshing charts');
                renderCharts();
            }
        });
        
        // Fallback: Refresh every 30 seconds (handles same-tab changes if needed)
        setInterval(renderCharts, 30000);
    });
}
// =============== STATISTICS PAGE: ONLY RUNS ON stats.html ===============
if (document.body.id === 'stats-page') {
    let barChart = null;
    let pieChart = null;
    const noDataEl = document.getElementById('noDataMessage');
    const barCtx = document.getElementById('barChart');
    const pieCtx = document.getElementById('pieChart');

    // Load products from localStorage
    function loadProducts() {
        try {
            const data = localStorage.getItem('products');
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error('Error loading products:', e);
            return [];
        }
    }

    // Render charts with current data
    function renderCharts() {
        const products = loadProducts();
        const hasData = products && products.length > 0;
        
        // Show/hide no data message
        if (!hasData) {
            if (noDataEl) noDataEl.style.display = 'block';
            if (barCtx) barCtx.closest('.card').style.display = 'none';
            if (pieCtx) pieCtx.closest('.card').style.display = 'none';
            return;
        }
        
        if (noDataEl) noDataEl.style.display = 'none';
        if (barCtx) barCtx.closest('.card').style.display = 'block';
        if (pieCtx) pieCtx.closest('.card').style.display = 'block';

        // ===== BAR CHART: Stock per Product =====
        const productNames = products.map(p => p.name);
        const quantities = products.map(p => p.quantity);
        
        if (barCtx) {
            const barCanvas = barCtx.getContext('2d');
            if (barChart) {
                barChart.data.labels = productNames;
                barChart.data.datasets[0].data = quantities;
                barChart.update();
            } else {
                barChart = new Chart(barCanvas, {
                    type: 'bar',
                    data: {
                        labels: productNames,
                        datasets: [{
                            label: 'Quantity in Stock',
                            data: quantities,
                            backgroundColor: 'rgba(52, 152, 219, 0.7)',
                            borderColor: 'rgba(52, 152, 219, 1)',
                            borderWidth: 1
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: { display: false }
                        },
                        scales: {
                            y: {
                                beginAtZero: true,
                                title: { display: true, text: 'Quantity' },
                                grid: { color: 'rgba(0, 0, 0, 0.05)' }
                            },
                            x: {
                                title: { display: true, text: 'Products' },
                                ticks: { maxRotation: 45, minRotation: 45 }
                            }
                        }
                    }
                });
            }
        }

        // ===== PIE CHART: Stock by Category =====
        const categoryMap = {};
        products.forEach(p => {
            categoryMap[p.category] = (categoryMap[p.category] || 0) + p.quantity;
        });
        
        const categories = Object.keys(categoryMap);
        const categoryQuantities = Object.values(categoryMap);
        
        const colors = [
            'rgba(231, 76, 60, 0.8)',    // Red
            'rgba(46, 204, 113, 0.8)',   // Green
            'rgba(241, 196, 15, 0.8)',   // Yellow
            'rgba(155, 89, 182, 0.8)',   // Purple
            'rgba(52, 152, 219, 0.8)',   // Blue
            'rgba(26, 188, 156, 0.8)',   // Teal
            'rgba(243, 156, 18, 0.8)',   // Orange
            'rgba(142, 68, 173, 0.8)'    // Violet
        ];
        
        if (pieCtx) {
            const pieCanvas = pieCtx.getContext('2d');
            if (pieChart) {
                pieChart.data.labels = categories;
                pieChart.data.datasets[0].data = categoryQuantities;
                pieChart.data.datasets[0].backgroundColor = colors.slice(0, categories.length);
                pieChart.update();
            } else {
                pieChart = new Chart(pieCanvas, {
                    type: 'pie',
                    data: {
                        labels: categories,
                        datasets: [{
                            data: categoryQuantities,
                            backgroundColor: colors.slice(0, categories.length),
                            borderColor: 'white',
                            borderWidth: 2
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: { position: 'right' },
                            tooltip: {
                                callbacks: {
                                    label: (ctx) => {
                                        const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                                        const pct = Math.round((ctx.parsed * 100) / total);
                                        return `${ctx.label}: ${ctx.parsed} units (${pct}%)`;
                                    }
                                }
                            }
                        }
                    }
                });
            }
        }
    }

    // Initialize on page load
    document.addEventListener('DOMContentLoaded', () => {
        // Initial render
        renderCharts();
        
        // Update when localStorage changes (other tabs/windows)
        window.addEventListener('storage', (e) => {
            if (e.key === 'products') {
                console.log('✓ Inventory updated - refreshing statistics');
                renderCharts();
            }
        });
        
        // Poll for same-tab changes (simple fallback)
        setInterval(renderCharts, 5000);
        
        // Initial check message
        if (!loadProducts().length) {
            console.log('ℹ️ No products found. Add products to see statistics.');
        }
    });
}
// =============== END STATISTICS PAGE ===============
});