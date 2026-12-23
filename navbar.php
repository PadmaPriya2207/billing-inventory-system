
<?php
$pageName = $pageName ?? 'dashboard';
?>

<aside class="app-sidebar offcanvas-lg offcanvas-start" tabindex="-1" id="appSidebar" aria-label="Main navigation">

    <div class="offcanvas-header d-lg-none">
        <a href="dashboard.php" class="brand-lockup brand-lockup-light">
            <span class="brand-name">LedgerPro</span>
        </a>
        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="offcanvas" data-bs-target="#appSidebar" aria-label="Close navigation"></button>
    </div>

    <div class="sidebar-brand-bar d-none d-lg-flex">
        <a href="dashboard.php" class="brand-lockup brand-lockup-light">
            <span class="brand-name">LedgerPro</span>
        </a>
    </div>

    <div class="sidebar-section-label">Workspace</div>

    <ul class="sidebar-nav">

        <li>
            <a href="dashboard.php"
               class="sidebar-link <?= $pageName === 'dashboard' ? 'active' : '' ?>"
               <?= $pageName === 'dashboard' ? 'aria-current="page"' : '' ?>>
                <i class="bi bi-grid-1x2"></i>
                <span>Dashboard</span>
            </a>
        </li>

        <li>
            <a href="products.php"
               class="sidebar-link <?= $pageName === 'products' ? 'active' : '' ?>"
               <?= $pageName === 'products' ? 'aria-current="page"' : '' ?>>
                <i class="bi bi-box-seam"></i>
                <span>Products</span>
            </a>
        </li>

        <li>
            <a href="billing.php"
               class="sidebar-link <?= $pageName === 'billing' ? 'active' : '' ?>"
               <?= $pageName === 'billing' ? 'aria-current="page"' : '' ?>>
                <i class="bi bi-receipt-cutoff"></i>
                <span>Billing</span>
            </a>
        </li>

        <li>
            <a href="bills.php"
               class="sidebar-link <?= $pageName === 'bills' ? 'active' : '' ?>"
               <?= $pageName === 'bills' ? 'aria-current="page"' : '' ?>>
                <i class="bi bi-clock-history"></i>
                <span>Bill History</span>
            </a>
        </li>

    </ul>

    <div class="sidebar-footer">

        <button type="button" class="sidebar-link sidebar-footer-btn" data-action="reset-demo">
            <i class="bi bi-arrow-counterclockwise"></i>
            <span>Reset Demo Data</span>
        </button>

        <a href="index.php" class="sidebar-link" data-action="logout">
            <i class="bi bi-box-arrow-left"></i>
            <span>Logout</span>
        </a>

        <div class="sidebar-meta">
            Demo data uses localStorage (planned for PHP &amp; MySQL).
        </div>

    </div>

</aside>
