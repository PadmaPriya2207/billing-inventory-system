
<?php
$pageTitle = 'Billing & Invoice — LedgerPro Billing & Inventory';
$pageName = 'billing';
$pageDescription = 'Generate customer bills with automatic subtotal, GST tax, discount, grand total calculation, and print-ready invoice preview.';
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
          <strong>Billing</strong>
        </div>
      </div>

      <div class="d-flex align-items-center gap-3 flex-shrink-0">
        <a href="bills.php" class="btn btn-outline-secondary btn-sm d-none d-sm-inline-flex align-items-center gap-1">
          <i class="bi bi-clock-history"></i>
          <span>Bill History</span>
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
          <h1 class="page-title">Customer Billing</h1>
          <p class="page-subtitle">Add products to compute subtotal, tax, and discount automatically, then generate or print the invoice.</p>
        </div>

        <div class="d-flex flex-wrap gap-2">
          <button type="button" id="clearBillBtn" class="btn btn-outline-secondary">
            <i class="bi bi-arrow-counterclockwise me-1"></i>Clear Draft
          </button>

          <button type="button" id="printBillBtn" class="btn btn-navy">
            <i class="bi bi-printer me-1"></i>Print Bill
          </button>

          <button type="button" id="generateBillBtn" class="btn btn-primary">
            <i class="bi bi-check2-circle me-1"></i>Generate Bill
          </button>
        </div>
      </div>

      <div class="row g-4">

        <!-- Left Column: Bill Builder -->
        <div class="col-12 col-xl-7">

          <!-- Bill & Customer Details -->
          <section class="surface-card mb-4">
            <div class="surface-card-header">
              <h2 class="surface-card-title">Invoice &amp; Customer Details</h2>
            </div>

            <div class="surface-card-body">
              <div class="row g-3">

                <div class="col-6 col-md-4">
                  <label for="billNumber" class="form-label">Bill Number</label>
                  <input type="text" id="billNumber" class="form-control font-mono-num" readonly style="background-color:var(--surface-subtle);" />
                </div>

                <div class="col-6 col-md-4">
                  <label for="billDate" class="form-label">Bill Date</label>
                  <input type="date" id="billDate" class="form-control tabular" />
                </div>

                <div class="col-12 col-md-4">
                  <label for="billPaymentStatus" class="form-label">Payment Status</label>
                  <select id="billPaymentStatus" class="form-select">
                    <option value="Paid" selected>Paid</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>

                <div class="col-12 col-md-7">
                  <label for="customerName" class="form-label">Customer Name <span class="text-danger">*</span></label>
                  <input type="text" id="customerName" class="form-control" placeholder="e.g., Ramesh Kumar" required />
                </div>

                <div class="col-12 col-md-5">
                  <label for="customerPhone" class="form-label">Customer Phone</label>
                  <input type="tel" id="customerPhone" class="form-control num" placeholder="e.g., 9840123456" />
                </div>

              </div>
            </div>
          </section>

          <!-- Product Picker -->
          <section class="surface-card mb-4">
            <div class="surface-card-header">
              <h2 class="surface-card-title">Add Products to Bill</h2>
            </div>

            <div class="surface-card-body">
              <div class="row g-3 align-items-end">

                <div class="col-12 col-md-6">
                  <label for="billProductSelect" class="form-label">Select Product</label>
                  <select id="billProductSelect" class="form-select"></select>
                </div>

                <div class="col-6 col-md-2">
                  <label for="billProductPrice" class="form-label">Price (&#8377;)</label>
                  <input type="text" id="billProductPrice" class="form-control num" readonly placeholder="0" style="background-color:var(--surface-subtle);" />
                </div>

                <div class="col-6 col-md-2">
                  <label for="billProductQty" class="form-label">Quantity</label>
                  <input type="number" id="billProductQty" class="form-control num" min="1" value="1" />
                </div>

                <div class="col-12 col-md-2 d-grid">
                  <button type="button" id="addToBillBtn" class="btn btn-navy">
                    <i class="bi bi-plus-lg"></i> Add
                  </button>
                </div>

              </div>

              <div class="mt-2 small" id="billStockHint" style="color:var(--text-muted);">
                Select a product to view available stock.
              </div>
            </div>
          </section>

          <!-- Bill Items Table & Calculations -->
          <section class="surface-card">
            <div class="surface-card-header">
              <h2 class="surface-card-title">Bill Items</h2>
            </div>

            <div class="table-responsive">
              <table class="table data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th class="num">Unit Price</th>
                    <th class="text-center">Quantity</th>
                    <th class="num">Subtotal</th>
                    <th class="text-end" style="width:52px;"></th>
                  </tr>
                </thead>
                <tbody id="billItemsBody"></tbody>
              </table>
            </div>

            <div class="surface-card-body" style="border-top:1px solid var(--border); background-color:var(--surface-subtle); border-radius:0 0 var(--radius-lg) var(--radius-lg);">
              <div class="row g-3 align-items-start">

                <div class="col-12 col-md-6">
                  <div class="row g-2">

                    <div class="col-6">
                      <label for="billTaxRate" class="form-label">Tax (GST %)</label>
                      <select id="billTaxRate" class="form-select">
                        <option value="0">0%</option>
                        <option value="5">5%</option>
                        <option value="12">12%</option>
                        <option value="18" selected>18%</option>
                        <option value="28">28%</option>
                      </select>
                    </div>

                    <div class="col-6">
                      <label for="billPaymentMethod" class="form-label">Payment Method</label>
                      <select id="billPaymentMethod" class="form-select">
                        <option value="Cash">Cash</option>
                        <option value="UPI" selected>UPI</option>
                        <option value="Card">Card</option>
                      </select>
                    </div>

                    <div class="col-5">
                      <label for="billDiscountType" class="form-label">Discount Type</label>
                      <select id="billDiscountType" class="form-select">
                        <option value="flat" selected>Flat (&#8377;)</option>
                        <option value="percent">Percent (%)</option>
                      </select>
                    </div>

                    <div class="col-7">
                      <label for="billDiscountValue" class="form-label">Discount Value</label>
                      <input type="number" id="billDiscountValue" class="form-control num" min="0" step="0.01" value="0" />
                    </div>

                  </div>
                </div>

                <div class="col-12 col-md-6">
                  <div class="summary-line">
                    <span>Subtotal</span>
                    <span class="num fw-medium" id="billSubtotal">&#8377;0.00</span>
                  </div>

                  <div class="summary-line">
                    <span>Tax (GST)</span>
                    <span class="num fw-medium" id="billTaxAmount">&#8377;0.00</span>
                  </div>

                  <div class="summary-line">
                    <span>Discount</span>
                    <span class="num fw-medium" id="billDiscountAmount">&minus; &#8377;0.00</span>
                  </div>

                  <div class="summary-line is-total">
                    <span>Grand Total</span>
                    <span class="num" id="billGrandTotal">&#8377;0.00</span>
                  </div>
                </div>

              </div>
            </div>
          </section>

        </div>

        <!-- Right Column: Live Invoice Preview -->
        <div class="col-12 col-xl-5">
          <div class="position-sticky" style="top:84px;">
            <div class="d-flex align-items-center justify-content-between mb-2 px-1">
              <span class="small fw-semibold" style="color:var(--text-secondary);">Live Invoice Preview</span>
              <span class="small" style="color:var(--text-muted);">Ready for A4 / Letter print</span>
            </div>

            <div id="liveInvoicePreview"></div>
          </div>
        </div>

      </div>

      <footer class="app-footer">
        <span>LedgerPro Billing &amp; Inventory Management System</span>
        <span>Static Frontend Prototype &middot; Temporary localStorage Data</span>
      </footer>
    </main>
  </div>
</div>

<!-- Dedicated Print Container -->
<div id="printMount"></div>

<!-- Bill Saved Confirmation Modal -->
<div class="modal fade" id="billSavedModal" tabindex="-1" aria-labelledby="billSavedModalLabel" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered">
    <div class="modal-content">

      <div class="modal-header">
        <h5 class="modal-title" id="billSavedModalLabel">Bill generated successfully</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>

      <div class="modal-body">
        <p class="text-secondary mb-2">
          Invoice <strong class="font-mono-num text-dark" id="savedModalBillNo">INV-2026-1009</strong> has been saved to Bill History and product stock quantities have been updated.
        </p>

        <div class="p-3 rounded-2" style="background-color:var(--surface-subtle); border:1px solid var(--border);">
          <span class="small d-block" style="color:var(--text-muted);">Grand Total</span>
          <strong class="fs-4 font-mono-num" id="savedModalBillTotal">&#8377;0.00</strong>
        </div>
      </div>

      <div class="modal-footer">
        <a href="bills.php" class="btn btn-outline-secondary">View Bill History</a>

        <button type="button" class="btn btn-primary" id="savedModalPrintBtn">
          <i class="bi bi-printer me-1"></i>Print Invoice
        </button>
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
