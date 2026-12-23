
<?php
$pageTitle = 'Dashboard — LedgerPro Billing & Inventory';
$pageName = 'dashboard';
$pageDescription = 'Overview dashboard for sales, total products, generated bills, low stock alerts, and recent transactions.';
include 'header.php';
?>

<div class="app-layout">

    <?php include 'navbar.php'; ?>

    <!-- Main Column -->
    <div class="app-main">

        <!-- Top Navigation Bar -->
        <header class="app-topbar">
            <div class="d-flex align-items-center gap-3 min-w-0">
                <button
                    class="btn btn-outline-secondary btn-icon d-lg-none"
                    type="button"
                    data-bs-toggle="offcanvas"
                    data-bs-target="#appSidebar"
                    aria-controls="appSidebar"
                    aria-label="Open navigation menu">
                    <i class="bi bi-list fs-5"></i>
                </button>

                <div class="topbar-breadcrumb">
                    <span>LedgerPro</span>
                    <span aria-hidden="true">/</span>
                    <strong>Dashboard</strong>
                </div>
            </div>

            <div class="d-flex align-items-center gap-3 flex-shrink-0">
                <a href="billing.php" class="btn btn-primary btn-sm d-none d-sm-inline-flex align-items-center gap-1">
                    <i class="bi bi-plus-lg"></i>
                    <span>New Bill</span>
                </a>

                <div class="topbar-profile">
                    <img src="images/admin-avatar.png.png" alt="Administrator profile" class="topbar-avatar" />
                    <div class="d-none d-md-block">
                        <div class="topbar-user-name" data-user-name>Arjun Nair</div>
                        <div class="topbar-user-role">Administrator</div>
                    </div>
                </div>
            </div>
        </header>

        <!-- Page Content -->
        <main class="app-content">

            <div class="page-header">
                <div>
                    <h1 class="page-title">Welcome back, <span data-user-name>Arjun Nair</span></h1>
                    <p class="page-subtitle">
                        Daily store summary &middot; <span data-current-date>21 Dec 2026</span>
                    </p>
                </div>

                <div class="d-flex flex-wrap gap-2">
                    <a href="products.php" class="btn btn-outline-secondary">
                        <i class="bi bi-plus-square me-1"></i>Add Product
                    </a>

                    <a href="billing.php" class="btn btn-primary">
                        <i class="bi bi-receipt me-1"></i>Create Bill
                    </a>

                    <a href="bills.php" class="btn btn-navy">
                        <i class="bi bi-clock-history me-1"></i>Bill History
                    </a>
                </div>
            </div>

            <!-- KPI Summary Row -->
            <section class="row g-3 mb-4" aria-label="Key store metrics">

                <div class="col-12 col-sm-6 col-xl-3">
                    <div class="kpi-card">
                        <div class="kpi-head">
                            <span class="kpi-label">Total Products</span>
                            <span class="kpi-icon-wrap" aria-hidden="true"><i class="bi bi-box-seam"></i></span>
                        </div>
                        <div class="kpi-value" id="kpiTotalProducts">0</div>
                        <div class="kpi-meta" id="kpiTotalUnits">0 total units in stock</div>
                    </div>
                </div>

                <div class="col-12 col-sm-6 col-xl-3">
                    <div class="kpi-card">
                        <div class="kpi-head">
                            <span class="kpi-label">Total Sales</span>
                            <span class="kpi-icon-wrap is-accent" aria-hidden="true"><i class="bi bi-currency-rupee"></i></span>
                        </div>
                        <div class="kpi-value" id="kpiTotalSales">₹0.00</div>
                        <div class="kpi-meta">Cumulative billed revenue</div>
                    </div>
                </div>

                <div class="col-12 col-sm-6 col-xl-3">
                    <div class="kpi-card">
                        <div class="kpi-head">
                            <span class="kpi-label">Total Bills</span>
                            <span class="kpi-icon-wrap" aria-hidden="true"><i class="bi bi-file-earmark-text"></i></span>
                        </div>
                        <div class="kpi-value" id="kpiTotalBills">0</div>
                        <div class="kpi-meta" id="kpiPaidBills">0 paid &middot; 0 pending</div>
                    </div>
                </div>

                <div class="col-12 col-sm-6 col-xl-3">
                    <div class="kpi-card">
                        <div class="kpi-head">
                            <span class="kpi-label">Low Stock Products</span>
                            <span class="kpi-icon-wrap is-warning" aria-hidden="true"><i class="bi bi-exclamation-triangle"></i></span>
                        </div>
                        <div class="kpi-value" id="kpiLowStock">0</div>
                        <div class="kpi-meta">Items at or below 8 units</div>
                    </div>
                </div>

            </section>

            <!-- Sales Overview Chart + Low Stock Alerts -->
            <section class="row g-4 mb-4">

                <div class="col-12 col-xl-8">
                    <div class="surface-card h-100">
                        <div class="surface-card-header">
                            <div>
                                <h2 class="surface-card-title">Sales Overview</h2>
                                <p class="surface-card-subtitle font-mono-num" id="chartPeriodTotal">₹0.00 total</p>
                            </div>

                            <div class="segmented-control" role="group" aria-label="Sales chart timeframe">
                                <button type="button" class="segmented-btn active" data-chart-range="7d">7 Days</button>
                                <button type="button" class="segmented-btn" data-chart-range="6m">6 Months</button>
                            </div>
                        </div>

                        <div class="surface-card-body">
                            <div class="chart-wrapper">
                                <div class="chart-stage" id="salesChartStage" role="img" aria-label="Sales overview bar chart"></div>
                                <div class="chart-labels" id="salesChartLabels"></div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="col-12 col-xl-4">
                    <div class="surface-card h-100">
                        <div class="surface-card-header">
                            <div>
                                <h2 class="surface-card-title">Low Stock Alerts</h2>
                                <p class="surface-card-subtitle">Needs restocking soon</p>
                            </div>
                            <a href="products.php" class="btn btn-outline-secondary btn-sm">Manage</a>
                        </div>

                        <div id="lowStockList"></div>
                    </div>
                </div>

            </section>

            <!-- Recent Sales Table + Recent Transactions -->
            <section class="row g-4">

                <div class="col-12 col-xl-8">
                    <div class="surface-card h-100">
                        <div class="surface-card-header">
                            <div>
                                <h2 class="surface-card-title">Recent Sales</h2>
                                <p class="surface-card-subtitle">Latest invoices generated in your store</p>
                            </div>
                            <a href="bills.php" class="btn btn-outline-secondary btn-sm">View All Bills</a>
                        </div>

                        <div class="table-responsive">
                            <table class="table data-table">
                                <thead>
                                    <tr>
                                        <th>Bill No.</th>
                                        <th>Customer</th>
                                        <th>Method</th>
                                        <th>Status</th>
                                        <th class="num">Total</th>
                                    </tr>
                                </thead>
                                <tbody id="recentSalesBody"></tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div class="col-12 col-xl-4">
                    <div class="surface-card h-100">
                        <div class="surface-card-header">
                            <div>
                                <h2 class="surface-card-title">Recent Transactions</h2>
                                <p class="surface-card-subtitle">Latest payment activity</p>
                            </div>
                        </div>

                        <div id="recentTransactionsList"></div>
                    </div>
                </div>

            </section>

            <footer class="app-footer">
                <span>LedgerPro Billing &amp; Inventory Management System</span>
                <span>Static Frontend Prototype &middot; Temporary localStorage Data</span>
            </footer>

        </main>
    </div>
</div>

<!-- Reset Demo Data Confirmation Modal -->
<div class="modal fade" id="resetDemoModal" tabindex="-1" aria-labelledby="resetDemoModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">

            <div class="modal-header">
                <h5 class="modal-title" id="resetDemoModalLabel">Reset demonstration data?</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>

            <div class="modal-body text-secondary">
                This restores the original sample products and bill history in your browser's localStorage. Any new edits you made will be replaced.
            </div>

            <div class="modal-footer">
                <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Cancel</button>
                <button type="button" class="btn btn-navy" id="confirmResetDemoBtn">Restore Sample Data</button>
            </div>

        </div>
    </div>
</div>

<?php include 'footer.php'; ?>
