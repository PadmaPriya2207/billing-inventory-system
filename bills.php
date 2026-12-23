
<?php
$pageTitle = 'Bill History — LedgerPro Billing & Inventory';
$pageName = 'bills';
$pageDescription = 'Browse, search, filter by date or payment status, inspect, and print past customer invoices.';
include 'header.php';
?>

<div class="app-layout">

  <?php include 'navbar.php'; ?>

  <!-- Main Column -->
  <div class="app-main">

    <header class="app-topbar">
      <div class="d-flex align-items-center gap-3 min-w-0">
        <button
          class="btn btn-outline-secondary btn-icon d-lg-none"
          type="button"
          data-bs-toggle="offcanvas"
          data-bs-target="#appSidebar"
          aria-controls="appSidebar"
          aria-label="Open navigation menu"
        >
          <i class="bi bi-list fs-5"></i>
        </button>

        <div class="topbar-breadcrumb">
          <a href="dashboard.php" class="text-decoration-none" style="color:var(--text-muted);">LedgerPro</a>
          <span aria-hidden="true">/</span>
          <strong>Bill History</strong>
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

    <main class="app-content">

      <div class="page-header">
        <div>
          <h1 class="page-title">Bill History</h1>
          <p class="page-subtitle">Search invoices, filter by date or payment status, and print past receipts.</p>
        </div>

        <a href="billing.php" class="btn btn-primary">
          <i class="bi bi-plus-lg me-1"></i>New Bill
        </a>
      </div>

      <!-- Compact Filtered Summary Strip -->
      <section class="summary-strip mb-4" aria-label="Filtered bill totals">

        <div class="kpi-card">
          <span class="kpi-label mb-1">Filtered Revenue</span>
          <div class="kpi-value fs-4" id="billsSumRevenue">&#8377;0.00</div>
        </div>

        <div class="kpi-card">
          <span class="kpi-label mb-1">Paid Bills</span>
          <div class="kpi-value fs-4" id="billsSumPaid">0</div>
        </div>

        <div class="kpi-card">
          <span class="kpi-label mb-1">Pending Bills</span>
          <div class="kpi-value fs-4" id="billsSumPending">0</div>
        </div>

      </section>

      <!-- Filter Toolbar & Records Table -->
      <section class="surface-card">

        <div class="surface-card-header">

          <div class="row g-2 align-items-end w-100">

            <div class="col-12 col-md-4 col-xl-3">
              <label for="billSearch" class="form-label mb-1">Search</label>
              <div class="input-group input-group-sm">
                <span class="input-group-text">
                  <i class="bi bi-search"></i>
                </span>
                <input type="search" id="billSearch" class="form-control" placeholder="Bill no., customer or phone…" />
              </div>
            </div>

            <div class="col-6 col-md-3 col-xl-2">
              <label for="billDateFrom" class="form-label mb-1">From Date</label>
              <input type="date" id="billDateFrom" class="form-control form-control-sm tabular" />
            </div>

            <div class="col-6 col-md-3 col-xl-2">
              <label for="billDateTo" class="form-label mb-1">To Date</label>
              <input type="date" id="billDateTo" class="form-control form-control-sm tabular" />
            </div>

            <div class="col-6 col-md-2 col-xl-2">
              <label for="billMethodFilter" class="form-label mb-1">Payment</label>
              <select id="billMethodFilter" class="form-select form-select-sm">
                <option value="all">All Methods</option>
                <option value="Cash">Cash</option>
                <option value="UPI">UPI</option>
                <option value="Card">Card</option>
              </select>
            </div>

            <div class="col-6 col-md-2 col-xl-2">
              <label for="billStatusFilter" class="form-label mb-1">Status</label>
              <select id="billStatusFilter" class="form-select form-select-sm">
                <option value="all">All Status</option>
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
              </select>
            </div>

            <div class="col-12 col-xl-1 d-grid">
              <button type="button" id="clearBillFiltersBtn" class="btn btn-outline-secondary btn-sm">Clear</button>
            </div>

          </div>

          <div class="small mt-1" id="billsCountLabel" style="color:var(--text-muted);">
            Showing 0 bills
          </div>

        </div>

        <div class="table-responsive">
          <table class="table data-table">

            <thead>
              <tr>
                <th>Bill Number</th>
                <th>Customer</th>
                <th>Date</th>
                <th class="num">Total Amount</th>
                <th>Payment</th>
                <th>Status</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>

            <tbody id="billsTableBody"></tbody>

          </table>
        </div>

      </section>

      <footer class="app-footer">
        <span>LedgerPro Billing &amp; Inventory Management System</span>
        <span>Static Frontend Prototype &middot; Temporary localStorage Data</span>
      </footer>

    </main>
  </div>
</div>

<!-- Dedicated Print Container -->
<div id="printMount"></div>

<!-- View Bill Modal -->
<div class="modal fade" id="viewBillModal" tabindex="-1" aria-labelledby="viewBillModalLabel" aria-hidden="true">

  <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">

    <div class="modal-content">

      <div class="modal-header">
        <h5 class="modal-title" id="viewBillModalLabel">Invoice Details</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>

      <div class="modal-body" id="viewBillModalBody" style="background-color:var(--bg-canvas);"></div>

      <div class="modal-footer justify-content-between">

        <button type="button" class="btn btn-outline-secondary btn-sm" id="modalToggleStatusBtn">
          <i class="bi bi-check2-circle me-1"></i>Mark as Paid
        </button>

        <div class="d-flex gap-2">
          <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Close</button>

          <button type="button" class="btn btn-primary" id="modalPrintBillBtn">
            <i class="bi bi-printer me-1"></i>Print Bill
          </button>
        </div>

      </div>

    </div>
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
