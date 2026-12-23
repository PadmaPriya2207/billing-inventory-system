
<?php
// PHP POST validation (no database is used)
$phpErrors = [];
$phpSuccess = '';

$submittedProduct = [
    'name' => '',
    'category' => '',
    'price' => '',
    'quantity' => '',
    'description' => ''
];

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['product_form_submit'])) {

    $submittedProduct['name'] = trim($_POST['prodName'] ?? '');
    $submittedProduct['category'] = trim($_POST['prodCategory'] ?? '');
    $submittedProduct['price'] = trim($_POST['prodPrice'] ?? '');
    $submittedProduct['quantity'] = trim($_POST['prodQty'] ?? '');
    $submittedProduct['description'] = trim($_POST['prodDesc'] ?? '');

    if ($submittedProduct['name'] === '') {
        $phpErrors[] = 'Product name is required.';
    }

    if ($submittedProduct['category'] === '') {
        $phpErrors[] = 'Please select a category.';
    }

    if (
        $submittedProduct['price'] === '' ||
        !is_numeric($submittedProduct['price']) ||
        (float)$submittedProduct['price'] < 0
    ) {
        $phpErrors[] = 'Enter a valid price.';
    }

    if (
        $submittedProduct['quantity'] === '' ||
        filter_var($submittedProduct['quantity'], FILTER_VALIDATE_INT) === false ||
        (int)$submittedProduct['quantity'] < 0
    ) {
        $phpErrors[] = 'Enter a valid whole-number quantity.';
    }

    // AJAX response for JavaScript
    if (isset($_POST['ajax']) && $_POST['ajax'] === '1') {
        header('Content-Type: application/json; charset=utf-8');

        echo json_encode([
            'success' => empty($phpErrors),
            'errors' => $phpErrors,
            'message' => empty($phpErrors)
                ? 'PHP validation successful.'
                : 'Please correct the product details.'
        ]);

        exit;
    }

    if (empty($phpErrors)) {
        $phpSuccess = 'Product details passed PHP validation. No database is used.';
    }
}

$pageTitle = 'Products - LedgerPro Billing & Inventory';
$pageName = 'products';
$pageDescription = 'Product management page';

include 'header.php';
?>

<div class="app-layout">

    <?php include 'navbar.php'; ?>

    <div class="app-main">

        <!-- Top Navigation -->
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

                    <a href="dashboard.php"
                       class="text-decoration-none"
                       style="color:var(--text-muted);">

                        LedgerPro

                    </a>

                    <span aria-hidden="true">/</span>

                    <strong>Products</strong>

                </div>

            </div>

            <div class="d-flex align-items-center gap-3 flex-shrink-0">

                <a href="billing.php"
                   class="btn btn-primary btn-sm d-none d-sm-inline-flex align-items-center gap-1">

                    <i class="bi bi-plus-lg"></i>
                    <span>New Bill</span>

                </a>

                <div class="topbar-profile">

                    <img
                        src="images/admin-avatar.png.png"
                        alt="Administrator profile"
                        class="topbar-avatar"
                    />

                    <div class="d-none d-md-block">

                        <div class="topbar-user-name" data-user-name>
                            Arjun Nair
                        </div>

                        <div class="topbar-user-role">
                            Administrator
                        </div>

                    </div>

                </div>

            </div>

        </header>

        <main class="app-content">

            <!-- Page Heading -->
            <div class="page-header">

                <div>

                    <h1 class="page-title">
                        Product Management
                    </h1>

                    <p class="page-subtitle">
                        Add, edit, search, and maintain stock levels across your catalog.
                    </p>

                </div>

                <div class="d-flex align-items-center gap-2">

                    <span
                        class="small"
                        style="color:var(--text-muted);"
                        id="productCountLabel">

                        Showing 0 products

                    </span>

                </div>

            </div>

            <!-- PHP Validation Messages -->
            <?php if (!empty($phpErrors)): ?>

                <div class="alert alert-danger" role="alert">

                    <strong>Please check the form:</strong>

                    <ul class="mb-0">

                        <?php foreach ($phpErrors as $error): ?>

                            <li>
                                <?= htmlspecialchars($error, ENT_QUOTES, 'UTF-8') ?>
                            </li>

                        <?php endforeach; ?>

                    </ul>

                </div>

            <?php elseif ($phpSuccess !== ''): ?>

                <div class="alert alert-success" role="alert">

                    <?= htmlspecialchars($phpSuccess, ENT_QUOTES, 'UTF-8') ?>

                </div>

            <?php endif; ?>


            <!-- Add / Edit Product Form -->
            <section class="surface-card mb-4"
                     aria-labelledby="productFormTitle">

                <div class="surface-card-header">

                    <div>

                        <h2 class="surface-card-title" id="productFormTitle">
                            Add New Product
                        </h2>

                        <p class="surface-card-subtitle">
                            PHP validates the submitted fields; demo product data remains in browser localStorage.
                        </p>

                    </div>

                    <button
                        type="button"
                        id="cancelEditBtn"
                        class="btn btn-outline-secondary btn-sm d-none">

                        Cancel Edit

                    </button>

                </div>

                <div class="surface-card-body">

                    <form
                        id="productForm"
                        method="POST"
                        action="products.php"
                        novalidate>

                        <input type="hidden" id="editProductId" value="" />

                        <input
                            type="hidden"
                            name="product_form_submit"
                            value="1"
                        />

                        <input
                            type="hidden"
                            name="ajax"
                            value="1"
                        />

                        <div class="row g-3">

                            <!-- Product Name -->
                            <div class="col-12 col-md-6 col-xl-4">

                                <label for="prodName" class="form-label">
                                    Product Name <span class="text-danger">*</span>
                                </label>

                                <input
                                    type="text"
                                    name="prodName"
                                    id="prodName"
                                    class="form-control"
                                    placeholder="e.g., Wireless Ergonomic Mouse"
                                    required
                                    value="<?= htmlspecialchars($submittedProduct['name'], ENT_QUOTES, 'UTF-8') ?>"
                                />

                            </div>

                            <!-- Category -->
                            <div class="col-12 col-md-6 col-xl-3">

                                <label for="prodCategory" class="form-label">
                                    Category <span class="text-danger">*</span>
                                </label>

                                <select
                                    name="prodCategory"
                                    id="prodCategory"
                                    class="form-select"
                                    required>

                                    <option value="">Select category</option>

                                    <?php foreach (['Electronics', 'Accessories', 'Furniture', 'Stationery', 'Other'] as $category): ?>

                                        <option
                                            value="<?= htmlspecialchars($category, ENT_QUOTES, 'UTF-8') ?>"
                                            <?= $submittedProduct['category'] === $category ? 'selected' : '' ?>>

                                            <?= htmlspecialchars($category, ENT_QUOTES, 'UTF-8') ?>

                                        </option>

                                    <?php endforeach; ?>

                                </select>

                            </div>

                            <!-- Price -->
                            <div class="col-6 col-md-6 col-xl-2">

                                <label for="prodPrice" class="form-label">
                                    Price (&#8377;) <span class="text-danger">*</span>
                                </label>

                                <input
                                    type="number"
                                    name="prodPrice"
                                    id="prodPrice"
                                    class="form-control num"
                                    placeholder="0.00"
                                    min="0"
                                    step="0.01"
                                    required
                                    value="<?= htmlspecialchars($submittedProduct['price'], ENT_QUOTES, 'UTF-8') ?>"
                                />

                            </div>

                            <!-- Quantity -->
                            <div class="col-6 col-md-6 col-xl-3">

                                <label for="prodQty" class="form-label">
                                    Available Quantity <span class="text-danger">*</span>
                                </label>

                                <input
                                    type="number"
                                    name="prodQty"
                                    id="prodQty"
                                    class="form-control num"
                                    placeholder="0"
                                    min="0"
                                    step="1"
                                    required
                                    value="<?= htmlspecialchars($submittedProduct['quantity'], ENT_QUOTES, 'UTF-8') ?>"
                                />

                            </div>

                            <!-- Description -->
                            <div class="col-12 col-lg-7">

                                <label for="prodDesc" class="form-label">
                                    Product Description
                                </label>

                                <textarea
                                    name="prodDesc"
                                    id="prodDesc"
                                    class="form-control"
                                    rows="2"
                                    placeholder="Short specifications, brand, or warranty notes…"><?= htmlspecialchars($submittedProduct['description'], ENT_QUOTES, 'UTF-8') ?></textarea>

                            </div>

                            <!-- Image -->
                            <div class="col-12 col-lg-5">

                                <label for="prodImage" class="form-label">
                                    Product Image Preview
                                </label>

                                <div class="upload-preview-box">

                                    <div id="imagePreviewWrap">

                                        <span class="upload-preview-empty">
                                            <i class="bi bi-image"></i>
                                        </span>

                                    </div>

                                    <div class="flex-grow-1 min-w-0">

                                        <input
                                            type="file"
                                            id="prodImage"
                                            class="form-control form-control-sm"
                                            accept="image/*"
                                        />

                                        <div class="d-flex align-items-center justify-content-between mt-1">

                                            <span style="font-size:0.74rem; color:var(--text-muted);">
                                                JPG, PNG or WebP (max 1.5 MB)
                                            </span>

                                            <button
                                                type="button"
                                                id="clearImageBtn"
                                                class="btn btn-link btn-sm p-0 text-danger text-decoration-none d-none"
                                                style="font-size:0.75rem;">

                                                Remove

                                            </button>

                                        </div>

                                    </div>

                                </div>

                            </div>

                        </div>

                        <!-- Buttons -->
                        <div
                            class="d-flex flex-wrap gap-2 mt-4 pt-3"
                            style="border-top:1px solid var(--border);">

                            <button
                                type="submit"
                                id="saveProductBtn"
                                class="btn btn-primary">

                                <i class="bi bi-check2 me-1"></i>
                                Save Product

                            </button>

                            <button
                                type="button"
                                id="resetProductBtn"
                                class="btn btn-outline-secondary">

                                <i class="bi bi-arrow-counterclockwise me-1"></i>
                                Reset

                            </button>

                        </div>

                    </form>

                </div>

            </section>


            <!-- Product List Table -->
            <section class="surface-card" aria-label="Product catalog list">

                <div class="surface-card-header">

                    <div class="d-flex flex-wrap align-items-center gap-2 w-100">

                        <div class="input-group" style="max-width:320px;">

                            <span class="input-group-text">
                                <i class="bi bi-search"></i>
                            </span>

                            <input
                                type="search"
                                id="productSearch"
                                class="form-control"
                                placeholder="Search by name, ID or category…"
                                aria-label="Search products"
                            />

                        </div>

                        <select
                            id="categoryFilter"
                            class="form-select"
                            style="width:auto; min-width:165px;"
                            aria-label="Filter by category">
                        </select>

                        <select
                            id="stockFilter"
                            class="form-select"
                            style="width:auto; min-width:145px;"
                            aria-label="Filter by stock status">

                            <option value="all">All Stock Status</option>
                            <option value="in">In Stock</option>
                            <option value="low">Low Stock</option>
                            <option value="out">Out of Stock</option>

                        </select>

                    </div>

                </div>

                <div class="table-responsive">

                    <table class="table data-table">

                        <thead>

                            <tr>
                                <th>Product</th>
                                <th>Category</th>
                                <th class="num">Price</th>
                                <th class="num">Qty</th>
                                <th>Status</th>
                                <th class="text-end">Actions</th>
                            </tr>

                        </thead>

                        <tbody id="productsTableBody"></tbody>

                    </table>

                </div>

            </section>


            <!-- Footer -->
            <footer class="app-footer">

                <span>
                    LedgerPro Billing &amp; Inventory Management System
                </span>

                <span>
                    Static Frontend Prototype &middot; Temporary localStorage Data
                </span>

            </footer>

        </main>

    </div>

</div>


<!-- Delete Confirmation Modal -->
<div
    class="modal fade"
    id="deleteProductModal"
    tabindex="-1"
    aria-labelledby="deleteProductModalLabel"
    aria-hidden="true">

    <div class="modal-dialog modal-dialog-centered">

        <div class="modal-content">

            <div class="modal-header">

                <h5 class="modal-title" id="deleteProductModalLabel">
                    Delete product?
                </h5>

                <button
                    type="button"
                    class="btn-close"
                    data-bs-dismiss="modal"
                    aria-label="Close">
                </button>

            </div>

            <div class="modal-body text-secondary">

                Are you sure you want to remove

                <strong id="deleteProductName" class="text-dark">
                    this product
                </strong>

                from inventory? This action updates the demo localStorage catalog.

            </div>

            <div class="modal-footer">

                <button
                    type="button"
                    class="btn btn-outline-secondary"
                    data-bs-dismiss="modal">

                    Cancel

                </button>

                <button
                    type="button"
                    class="btn btn-danger"
                    id="confirmDeleteProductBtn">

                    Delete Product

                </button>

            </div>

        </div>

    </div>

</div>


<!-- Reset Demo Data Confirmation Modal -->
<div
    class="modal fade"
    id="resetDemoModal"
    tabindex="-1"
    aria-labelledby="resetDemoModalLabel"
    aria-hidden="true">

    <div class="modal-dialog modal-dialog-centered">

        <div class="modal-content">

            <div class="modal-header">

                <h5 class="modal-title" id="resetDemoModalLabel">
                    Reset demonstration data?
                </h5>

                <button
                    type="button"
                    class="btn-close"
                    data-bs-dismiss="modal"
                    aria-label="Close">
                </button>

            </div>

            <div class="modal-body text-secondary">

                This restores the original sample products and bill history in your browser's localStorage. Any new edits you made will be replaced.

            </div>

            <div class="modal-footer">

                <button
                    type="button"
                    class="btn btn-outline-secondary"
                    data-bs-dismiss="modal">

                    Cancel

                </button>

                <button
                    type="button"
                    class="btn btn-navy"
                    id="confirmResetDemoBtn">

                    Restore Sample Data

                </button>

            </div>

        </div>

    </div>

</div>


<?php include 'footer.php'; ?>
