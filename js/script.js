
/**
 * LedgerPro — Billing & Inventory Management System
 * Shared Frontend JavaScript (ES6+, Vanilla JS)
 *
 * IMPORTANT:
 * Uses browser localStorage strictly as temporary frontend demonstration data
 * for this static prototype. It is NOT a replacement for a real backend/MySQL
 * database (which will be integrated later with PHP & MySQL via XAMPP).
 */

(function () {
  "use strict";

  const STORAGE_KEYS = {
    products: "lp_products_v1",
    bills: "lp_bills_v1",
    session: "lp_session_v1",
    rememberEmail: "lp_remember_email_v1",
    nextBillSeq: "lp_next_bill_seq_v1",
  };

  const CATEGORIES = [
    "Electronics",
    "POS Hardware",
    "Accessories",
    "Office Gear",
    "Stationery",
    "Networking",
  ];

  const CATEGORY_ICONS = {
    Electronics: "bi-cpu",
    "POS Hardware": "bi-printer",
    Accessories: "bi-usb-plug",
    "Office Gear": "bi-laptop",
    Stationery: "bi-file-earmark-text",
    Networking: "bi-ethernet",
  };

  const LOW_STOCK_THRESHOLD = 8;

  /* ------------------------------------------------------------------------
     Utility Helpers
     ------------------------------------------------------------------------ */

  function escapeHTML(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatCurrency(amount) {
    const val = Number(amount) || 0;
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(val);
  }

  function formatCompactCurrency(amount) {
    const val = Number(amount) || 0;
    if (val >= 100000) return "₹" + (val / 100000).toFixed(1) + "L";
    if (val >= 1000) return "₹" + (val / 1000).toFixed(1) + "k";
    return "₹" + Math.round(val);
  }

  function getTodayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function getOffsetISO(daysAgo) {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function formatDateDisplay(iso) {
    if (!iso) return "—";
    const parts = iso.split("-");
    if (parts.length !== 3) return iso;

    const d = new Date(
      Number(parts[0]),
      Number(parts[1]) - 1,
      Number(parts[2])
    );

    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function safeReadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function safeWriteJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      showToast(
        "Storage limit reached. Try removing large uploaded images.",
        "warning"
      );
      return false;
    }
  }

  /* ------------------------------------------------------------------------
     Seed Demonstration Data (Loaded Once on First Visit)
     ------------------------------------------------------------------------ */

  function createSeedProducts() {
    return [
      {
        id: 101,
        name: "Wireless Ergonomic Mouse",
        category: "Electronics",
        price: 1450,
        quantity: 28,
        description: "Dual-mode Bluetooth & 2.4GHz ergonomic mouse with silent switches.",
        image: "images/product-mouse.jpg",
        createdAt: getOffsetISO(24),
      },
      {
        id: 102,
        name: "Compact Mechanical Keyboard",
        category: "Electronics",
        price: 4299,
        quantity: 14,
        description: "75% hot-swappable wireless mechanical keyboard with tactile switches.",
        image: "images/product-keyboard.jpg",
        createdAt: getOffsetISO(21),
      },
      {
        id: 103,
        name: "Thermal Receipt Printer 80mm",
        category: "POS Hardware",
        price: 6850,
        quantity: 6,
        description: "High-speed USB + LAN desktop receipt printer with auto-cutter.",
        image: "images/product-printer.jpg",
        createdAt: getOffsetISO(19),
      },
      {
        id: 104,
        name: "USB-C 7-in-1 Multiport Hub",
        category: "Accessories",
        price: 2190,
        quantity: 32,
        description: "Anodized aluminum hub with HDMI 4K, 3x USB 3.0, SD & 100W PD.",
        image: "images/product-hub.jpg",
        createdAt: getOffsetISO(16),
      },
      {
        id: 105,
        name: "Handheld USB Barcode Scanner",
        category: "POS Hardware",
        price: 3450,
        quantity: 4,
        description: "Plug-and-play 1D/2D QR laser barcode scanner for checkout counters.",
        image: "",
        createdAt: getOffsetISO(14),
      },
      {
        id: 106,
        name: "Thermal Billing Paper Roll (Pack of 10)",
        category: "Stationery",
        price: 680,
        quantity: 45,
        description: "BPA-free 80mm x 50m thermal billing rolls for POS printers.",
        image: "",
        createdAt: getOffsetISO(12),
      },
      {
        id: 107,
        name: "Wireless Presenter Clicker",
        category: "Accessories",
        price: 1150,
        quantity: 19,
        description: "2.4GHz slide presenter with laser pointer and 30m working range.",
        image: "",
        createdAt: getOffsetISO(9),
      },
      {
        id: 108,
        name: "Adjustable Aluminum Laptop Stand",
        category: "Office Gear",
        price: 1899,
        quantity: 5,
        description: "Foldable ergonomic desk riser supporting 11\" to 17\" laptops.",
        image: "",
        createdAt: getOffsetISO(7),
      },
      {
        id: 109,
        name: "Cat6 Ethernet Patch Cable 5m",
        category: "Networking",
        price: 420,
        quantity: 60,
        description: "Shielded gigabit RJ45 LAN patch cord with molded strain relief.",
        image: "",
        createdAt: getOffsetISO(5),
      },
      {
        id: 110,
        name: "Heavy-Duty RJ11 Cash Drawer",
        category: "POS Hardware",
        price: 5200,
        quantity: 0,
        description: "5-bill / 8-coin steel retail cash register drawer with key lock.",
        image: "",
        createdAt: getOffsetISO(3),
      },
    ];
  }

  function createSeedBills() {
    return [
      {
        billNo: "INV-2026-1008",
        customerName: "Priya Subramanian",
        customerPhone: "9840123456",
        date: getOffsetISO(0),
        items: [
          { productId: 101, name: "Wireless Ergonomic Mouse", price: 1450, qty: 2, subtotal: 2900 },
          { productId: 104, name: "USB-C 7-in-1 Multiport Hub", price: 2190, qty: 1, subtotal: 2190 },
        ],
        subtotal: 5090,
        taxRate: 18,
        taxAmount: 916.2,
        discountType: "flat",
        discountValue: 90,
        discountAmount: 90,
        grandTotal: 5916.2,
        paymentMethod: "UPI",
        paymentStatus: "Paid",
      },
      {
        billNo: "INV-2026-1007",
        customerName: "Karthik Retail Mart",
        customerPhone: "9789456120",
        date: getOffsetISO(1),
        items: [
          { productId: 103, name: "Thermal Receipt Printer 80mm", price: 6850, qty: 1, subtotal: 6850 },
          { productId: 106, name: "Thermal Billing Paper Roll (Pack of 10)", price: 680, qty: 3, subtotal: 2040 },
        ],
        subtotal: 8890,
        taxRate: 18,
        taxAmount: 1600.2,
        discountType: "flat",
        discountValue: 250,
        discountAmount: 250,
        grandTotal: 10240.2,
        paymentMethod: "Card",
        paymentStatus: "Paid",
      },
      {
        billNo: "INV-2026-1006",
        customerName: "Meenakshi Traders",
        customerPhone: "9443112290",
        date: getOffsetISO(1),
        items: [
          { productId: 102, name: "Compact Mechanical Keyboard", price: 4299, qty: 2, subtotal: 8598 },
          { productId: 109, name: "Cat6 Ethernet Patch Cable 5m", price: 420, qty: 4, subtotal: 1680 },
        ],
        subtotal: 10278,
        taxRate: 18,
        taxAmount: 1850.04,
        discountType: "percent",
        discountValue: 5,
        discountAmount: 513.9,
        grandTotal: 11614.14,
        paymentMethod: "Cash",
        paymentStatus: "Pending",
      },
      {
        billNo: "INV-2026-1005",
        customerName: "Rohan Deshmukh",
        customerPhone: "9820554411",
        date: getOffsetISO(2),
        items: [
          { productId: 108, name: "Adjustable Aluminum Laptop Stand", price: 1899, qty: 1, subtotal: 1899 },
          { productId: 101, name: "Wireless Ergonomic Mouse", price: 1450, qty: 1, subtotal: 1450 },
        ],
        subtotal: 3349,
        taxRate: 12,
        taxAmount: 401.88,
        discountType: "flat",
        discountValue: 0,
        discountAmount: 0,
        grandTotal: 3750.88,
        paymentMethod: "UPI",
        paymentStatus: "Paid",
      },
      {
        billNo: "INV-2026-1004",
        customerName: "Apex Stationery House",
        customerPhone: "9003214567",
        date: getOffsetISO(3),
        items: [
          { productId: 105, name: "Handheld USB Barcode Scanner", price: 3450, qty: 2, subtotal: 6900 },
          { productId: 106, name: "Thermal Billing Paper Roll (Pack of 10)", price: 680, qty: 5, subtotal: 3400 },
        ],
        subtotal: 10300,
        taxRate: 18,
        taxAmount: 1854,
        discountType: "flat",
        discountValue: 300,
        discountAmount: 300,
        grandTotal: 11854,
        paymentMethod: "Card",
        paymentStatus: "Paid",
      },
      {
        billNo: "INV-2026-1003",
        customerName: "Deepa Krishnan",
        customerPhone: "9600876543",
        date: getOffsetISO(4),
        items: [
          { productId: 107, name: "Wireless Presenter Clicker", price: 1150, qty: 2, subtotal: 2300 },
        ],
        subtotal: 2300,
        taxRate: 12,
        taxAmount: 276,
        discountType: "flat",
        discountValue: 0,
        discountAmount: 0,
        grandTotal: 2576,
        paymentMethod: "Cash",
        paymentStatus: "Paid",
      },
      {
        billNo: "INV-2026-1002",
        customerName: "Sri Balaji Enterprises",
        customerPhone: "9894001122",
        date: getOffsetISO(5),
        items: [
          { productId: 104, name: "USB-C 7-in-1 Multiport Hub", price: 2190, qty: 3, subtotal: 6570 },
          { productId: 109, name: "Cat6 Ethernet Patch Cable 5m", price: 420, qty: 6, subtotal: 2520 },
        ],
        subtotal: 9090,
        taxRate: 18,
        taxAmount: 1636.2,
        discountType: "flat",
        discountValue: 200,
        discountAmount: 200,
        grandTotal: 10526.2,
        paymentMethod: "UPI",
        paymentStatus: "Pending",
      },
      {
        billNo: "INV-2026-1001",
        customerName: "Ananya Verma",
        customerPhone: "9790334455",
        date: getOffsetISO(6),
        items: [
          { productId: 102, name: "Compact Mechanical Keyboard", price: 4299, qty: 1, subtotal: 4299 },
          { productId: 108, name: "Adjustable Aluminum Laptop Stand", price: 1899, qty: 1, subtotal: 1899 },
        ],
        subtotal: 6198,
        taxRate: 18,
        taxAmount: 1115.64,
        discountType: "flat",
        discountValue: 150,
        discountAmount: 150,
        grandTotal: 7163.64,
        paymentMethod: "Card",
        paymentStatus: "Paid",
      },
    ];
  }

  function ensureStoreInitialized() {
    if (!localStorage.getItem(STORAGE_KEYS.products)) {
      safeWriteJSON(STORAGE_KEYS.products, createSeedProducts());
    }

    if (!localStorage.getItem(STORAGE_KEYS.bills)) {
      safeWriteJSON(STORAGE_KEYS.bills, createSeedBills());
    }

    if (!localStorage.getItem(STORAGE_KEYS.nextBillSeq)) {
      localStorage.setItem(STORAGE_KEYS.nextBillSeq, "1009");
    }
  }

  function getProducts() {
    return safeReadJSON(STORAGE_KEYS.products, []);
  }

  function saveProducts(list) {
    return safeWriteJSON(STORAGE_KEYS.products, list);
  }

  function getBills() {
    return safeReadJSON(STORAGE_KEYS.bills, []);
  }

  function saveBills(list) {
    return safeWriteJSON(STORAGE_KEYS.bills, list);
  }

  function getNextBillNumber() {
    const seq = parseInt(
      localStorage.getItem(STORAGE_KEYS.nextBillSeq) || "1009",
      10
    );
    const year = new Date().getFullYear();
    return `INV-${year}-${seq}`;
  }

  function incrementBillSeq() {
    const seq = parseInt(
      localStorage.getItem(STORAGE_KEYS.nextBillSeq) || "1009",
      10
    );
    localStorage.setItem(STORAGE_KEYS.nextBillSeq, String(seq + 1));
  }

  function resetDemoData() {
    safeWriteJSON(STORAGE_KEYS.products, createSeedProducts());
    safeWriteJSON(STORAGE_KEYS.bills, createSeedBills());
    localStorage.setItem(STORAGE_KEYS.nextBillSeq, "1009");

    showToast("Sample inventory and bill data restored.", "success");
    setTimeout(() => window.location.reload(), 450);
  }

  /* ------------------------------------------------------------------------
     Shared UI Helpers (Toasts, Status Labels, Thumbnails, Invoice HTML)
     ------------------------------------------------------------------------ */

  function showToast(message, variant = "default") {
    let container = document.getElementById("appToastContainer");

    if (!container) {
      container = document.createElement("div");
      container.id = "appToastContainer";
      container.className =
        "toast-container position-fixed bottom-0 end-0 p-3";
      document.body.appendChild(container);
    }

    const iconMap = {
      success: "bi-check-circle",
      warning: "bi-exclamation-triangle",
      danger: "bi-x-circle",
      default: "bi-info-circle",
    };

    const toastEl = document.createElement("div");
    toastEl.className = `toast align-items-center app-toast ${
      variant !== "default" ? "is-" + variant : ""
    } border-0`;

    toastEl.setAttribute("role", "status");
    toastEl.setAttribute("aria-live", "polite");

    toastEl.innerHTML = `
      <div class="d-flex">
        <div class="toast-body d-flex align-items-center gap-2">
          <i class="bi ${iconMap[variant] || iconMap.default}"></i>
          <span>${escapeHTML(message)}</span>
        </div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto"
                data-bs-dismiss="toast" aria-label="Close"></button>
      </div>
    `;

    container.appendChild(toastEl);

    if (window.bootstrap && window.bootstrap.Toast) {
      const instance = new window.bootstrap.Toast(toastEl, {
        delay: 3200,
      });

      toastEl.addEventListener("hidden.bs.toast", () => toastEl.remove());
      instance.show();
    } else {
      toastEl.classList.add("show");
      setTimeout(() => toastEl.remove(), 3200);
    }
  }

  function getStockBadgeHTML(qty) {
    const n = Number(qty) || 0;

    if (n <= 0) {
      return '<span class="state-label state-danger">Out of Stock</span>';
    }

    if (n <= LOW_STOCK_THRESHOLD) {
      return '<span class="state-label state-warning">Low Stock</span>';
    }

    return '<span class="state-label state-success">In Stock</span>';
  }

  function getPaymentStatusHTML(status) {
    if (status === "Paid") {
      return '<span class="state-label state-success">Paid</span>';
    }

    return '<span class="state-label state-warning">Pending</span>';
  }

  function getProductThumbHTML(product) {
    const icon = CATEGORY_ICONS[product.category] || "bi-box-seam";

    if (product.image) {
      return `
        <img src="${escapeHTML(product.image)}"
             alt="${escapeHTML(product.name)}"
             class="product-thumb"
             onerror="this.style.display='none'; this.nextElementSibling.style.display='inline-flex';">
        <span class="product-thumb-fallback" style="display:none;" aria-hidden="true">
          <i class="bi ${icon}"></i>
        </span>
      `;
    }

    return `
      <span class="product-thumb-fallback" aria-hidden="true">
        <i class="bi ${icon}"></i>
      </span>
    `;
  }

  function buildInvoiceHTML(bill) {
    const rows =
      bill.items && bill.items.length
        ? bill.items
            .map(
              (item, idx) => `
          <tr>
            <td>${idx + 1}</td>
            <td>${escapeHTML(item.name)}</td>
            <td class="num">${formatCurrency(item.price)}</td>
            <td class="num">${item.qty}</td>
            <td class="num">${formatCurrency(item.subtotal)}</td>
          </tr>
        `
            )
            .join("")
        : `
          <tr>
            <td colspan="5" style="text-align:center; padding: 1.5rem; color: #64748b;">
              No items added to this invoice yet.
            </td>
          </tr>
        `;

    const discountLabel =
      bill.discountType === "percent" && bill.discountValue > 0
        ? `Discount (${bill.discountValue}%)`
        : "Discount";

    return `
      <div class="invoice-sheet">
        <div class="invoice-header">
          <div>
            <div class="d-flex align-items-center gap-2 mb-1">
              <img src="images/logo.svg" alt="LedgerPro" width="32" height="32">
              <span style="font-size:1.15rem; font-weight:700; color:#0b1f3a;">LedgerPro Retail</span>
            </div>
            <div style="font-size:0.8rem; color:#475569; line-height:1.45;">
              42 Anna Salai, Teynampet, Chennai – 600018<br>
              Phone: +91 44 2815 4400 &middot; billing@ledgerpro.in
            </div>
          </div>
          <div class="text-sm-end">
            <h2 class="invoice-title">TAX INVOICE</h2>
            <div class="font-mono-num" style="font-size:0.85rem; color:#0f172a; margin-top:0.2rem;">
              ${escapeHTML(bill.billNo || "INV-DRAFT")}
            </div>
            <div style="font-size:0.8rem; color:#64748b; margin-top:0.15rem;">
              Date: ${formatDateDisplay(bill.date || getTodayISO())}
            </div>
          </div>
        </div>

        <div class="invoice-meta-grid">
          <div>
            <div class="invoice-meta-label">Billed To</div>
            <div style="font-weight:600; color:#0f172a;">${escapeHTML(bill.customerName || "Walk-in Customer")}</div>
            <div style="color:#475569;">${escapeHTML(bill.customerPhone || "Phone not provided")}</div>
          </div>
          <div>
            <div class="invoice-meta-label">Payment Method</div>
            <div style="font-weight:600; color:#0f172a;">${escapeHTML(bill.paymentMethod || "Cash")}</div>
          </div>
          <div>
            <div class="invoice-meta-label">Payment Status</div>
            <div>${getPaymentStatusHTML(bill.paymentStatus || "Paid")}</div>
          </div>
        </div>

        <div class="table-responsive">
          <table class="invoice-table">
            <thead>
              <tr>
                <th style="width:42px;">#</th>
                <th>Product</th>
                <th class="num" style="width:110px;">Rate</th>
                <th class="num" style="width:65px;">Qty</th>
                <th class="num" style="width:120px;">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>
        </div>

        <div class="invoice-totals">
          <div class="summary-line">
            <span>Subtotal</span>
            <span class="num">${formatCurrency(bill.subtotal)}</span>
          </div>
          <div class="summary-line">
            <span>Tax (GST ${Number(bill.taxRate || 0)}%)</span>
            <span class="num">${formatCurrency(bill.taxAmount)}</span>
          </div>
          <div class="summary-line">
            <span>${discountLabel}</span>
            <span class="num">− ${formatCurrency(bill.discountAmount)}</span>
          </div>
          <div class="summary-line is-total">
            <span>Grand Total</span>
            <span class="num">${formatCurrency(bill.grandTotal)}</span>
          </div>
        </div>

        <div class="invoice-footer">
          <span>Thank you for your business.</span>
          <span>Computer-generated demo invoice &middot; LedgerPro</span>
        </div>
      </div>
    `;
  }

  function printInvoiceObject(bill) {
    let mount = document.getElementById("printMount");

    if (!mount) {
      mount = document.createElement("div");
      mount.id = "printMount";
      document.body.appendChild(mount);
    }

    mount.innerHTML = buildInvoiceHTML(bill);
    document.body.classList.add("printing-invoice");

    const cleanup = () => {
      document.body.classList.remove("printing-invoice");
      window.removeEventListener("afterprint", cleanup);
    };

    window.addEventListener("afterprint", cleanup);
    window.print();
    setTimeout(cleanup, 1200);
  }

  /* ------------------------------------------------------------------------
     Shared Admin Shell Setup
     ------------------------------------------------------------------------ */

  function initAdminShell() {
    const session = safeReadJSON(STORAGE_KEYS.session, {
      name: "Arjun Nair",
      email: "admin@ledgerpro.in",
      role: "Store Administrator",
    });

    document.querySelectorAll("[data-user-name]").forEach((el) => {
      el.textContent = session.name || "Arjun Nair";
    });

    document.querySelectorAll("[data-user-email]").forEach((el) => {
      el.textContent = session.email || "admin@ledgerpro.in";
    });

    document.querySelectorAll("[data-current-date]").forEach((el) => {
      el.textContent = formatDateDisplay(getTodayISO());
    });

    document.querySelectorAll("[data-action='logout']").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        localStorage.removeItem(STORAGE_KEYS.session);
        window.location.href = "index.php";
      });
    });

    document.querySelectorAll("[data-action='reset-demo']").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();

        const modalEl = document.getElementById("resetDemoModal");

        if (modalEl && window.bootstrap) {
          window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
        } else {
          resetDemoData();
        }
      });
    });

    const confirmResetBtn = document.getElementById("confirmResetDemoBtn");

    if (confirmResetBtn) {
      confirmResetBtn.addEventListener("click", resetDemoData);
    }
  }

  /* ------------------------------------------------------------------------
     PAGE 1: Admin Login (index.php)
     ------------------------------------------------------------------------ */

  function initLoginPage() {
    const form = document.getElementById("loginForm");
    const emailInput = document.getElementById("loginEmail");
    const passwordInput = document.getElementById("loginPassword");
    const rememberCheck = document.getElementById("rememberMe");
    const togglePwdBtn = document.getElementById("togglePasswordBtn");
    const fillDemoBtn = document.getElementById("fillDemoBtn");
    const errorBox = document.getElementById("loginError");

    const savedEmail = localStorage.getItem(STORAGE_KEYS.rememberEmail);

    if (savedEmail && emailInput) {
      emailInput.value = savedEmail;
      if (rememberCheck) rememberCheck.checked = true;
    }

    if (togglePwdBtn && passwordInput) {
      togglePwdBtn.addEventListener("click", () => {
        const isPwd = passwordInput.type === "password";

        passwordInput.type = isPwd ? "text" : "password";

        togglePwdBtn.innerHTML = isPwd
          ? '<i class="bi bi-eye-slash"></i>'
          : '<i class="bi bi-eye"></i>';

        togglePwdBtn.setAttribute(
          "aria-label",
          isPwd ? "Hide password" : "Show password"
        );
      });
    }

    if (fillDemoBtn && emailInput && passwordInput) {
      fillDemoBtn.addEventListener("click", () => {
        emailInput.value = "admin@ledgerpro.in";
        passwordInput.value = "Admin@2026";

        if (errorBox) errorBox.classList.add("d-none");

        showToast("Demo credentials filled in.", "default");
      });
    }

    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();

        const email = (emailInput?.value || "").trim();
        const password = (passwordInput?.value || "").trim();

        if (!email || !email.includes("@")) {
          if (errorBox) {
            errorBox.textContent = "Please enter a valid email address.";
            errorBox.classList.remove("d-none");
          }

          emailInput?.focus();
          return;
        }

        if (password.length < 4) {
          if (errorBox) {
            errorBox.textContent =
              "Please enter your password (minimum 4 characters for demo).";
            errorBox.classList.remove("d-none");
          }

          passwordInput?.focus();
          return;
        }

        if (errorBox) errorBox.classList.add("d-none");

        if (rememberCheck?.checked) {
          localStorage.setItem(STORAGE_KEYS.rememberEmail, email);
        } else {
          localStorage.removeItem(STORAGE_KEYS.rememberEmail);
        }

        const displayName =
          email.toLowerCase() === "admin@ledgerpro.in"
            ? "Arjun Nair"
            : email
                .split("@")[0]
                .replace(/[._-]/g, " ")
                .replace(/\b\w/g, (c) => c.toUpperCase());

        safeWriteJSON(STORAGE_KEYS.session, {
          name: displayName,
          email,
          role: "Store Administrator",
          loggedInAt: new Date().toISOString(),
        });

        window.location.href = "dashboard.php";
      });
    }
  }

  /* ------------------------------------------------------------------------
     PAGE 2: Dashboard (dashboard.php)
     ------------------------------------------------------------------------ */

  function initDashboardPage() {
    const products = getProducts();
    const bills = getBills();

    const totalSales = bills.reduce(
      (sum, b) => sum + Number(b.grandTotal || 0),
      0
    );

    const totalBills = bills.length;
    const totalProducts = products.length;

    const totalUnits = products.reduce(
      (sum, p) => sum + Number(p.quantity || 0),
      0
    );

    const lowStockProducts = products.filter(
      (p) => Number(p.quantity) <= LOW_STOCK_THRESHOLD
    );

    const paidBills = bills.filter(
      (b) => b.paymentStatus === "Paid"
    ).length;

    const kpiProducts = document.getElementById("kpiTotalProducts");
    const kpiUnits = document.getElementById("kpiTotalUnits");
    const kpiSales = document.getElementById("kpiTotalSales");
    const kpiBills = document.getElementById("kpiTotalBills");
    const kpiPaid = document.getElementById("kpiPaidBills");
    const kpiLowStock = document.getElementById("kpiLowStock");

    if (kpiProducts) kpiProducts.textContent = String(totalProducts);
    if (kpiUnits) kpiUnits.textContent = `${totalUnits} total units in stock`;
    if (kpiSales) kpiSales.textContent = formatCurrency(totalSales);
    if (kpiBills) kpiBills.textContent = String(totalBills);
    if (kpiPaid) {
      kpiPaid.textContent = `${paidBills} paid · ${totalBills - paidBills} pending`;
    }
    if (kpiLowStock) {
      kpiLowStock.textContent = String(lowStockProducts.length);
    }

    // Recent Sales Table (top 5)
    const recentSalesBody = document.getElementById("recentSalesBody");

    if (recentSalesBody) {
      const recent = bills.slice(0, 5);

      if (!recent.length) {
        recentSalesBody.innerHTML = `
          <tr>
            <td colspan="5">
              <div class="empty-state">
                <i class="bi bi-receipt"></i>
                <strong>No sales recorded yet</strong>
                <p>Generate your first bill to see live sales activity here.</p>
                <a href="billing.php" class="btn btn-primary btn-sm">Create First Bill</a>
              </div>
            </td>
          </tr>
        `;
      } else {
        recentSalesBody.innerHTML = recent
          .map(
            (b) => `
          <tr>
            <td>
              <a href="bills.php?view=${encodeURIComponent(b.billNo)}"
                 class="text-decoration-none fw-semibold font-mono-num"
                 style="color:var(--navy-900);">
                ${escapeHTML(b.billNo)}
              </a>
            </td>
            <td>
              <span class="data-table-title">${escapeHTML(b.customerName)}</span>
              <span class="data-table-sub">
                ${formatDateDisplay(b.date)} &middot; ${b.items.length}
                item${b.items.length === 1 ? "" : "s"}
              </span>
            </td>
            <td>${escapeHTML(b.paymentMethod)}</td>
            <td>${getPaymentStatusHTML(b.paymentStatus)}</td>
            <td class="num fw-semibold">${formatCurrency(b.grandTotal)}</td>
          </tr>
        `
          )
          .join("");
      }
    }

    // Recent Transactions List (top 5)
    const txList = document.getElementById("recentTransactionsList");

    if (txList) {
      const recent = bills.slice(0, 5);

      if (!recent.length) {
        txList.innerHTML =
          '<div class="empty-state"><p>No transactions yet.</p></div>';
      } else {
        const iconMap = {
          Cash: "bi-cash-stack",
          UPI: "bi-phone",
          Card: "bi-credit-card",
        };

        txList.innerHTML = recent
          .map(
            (b) => `
          <div class="tx-item">
            <div class="d-flex align-items-center gap-3 min-w-0">
              <span class="kpi-icon-wrap" aria-hidden="true">
                <i class="bi ${iconMap[b.paymentMethod] || "bi-receipt"}"></i>
              </span>
              <div class="min-w-0">
                <div class="fw-semibold text-truncate"
                     style="font-size:0.875rem; color:var(--text-primary);">
                  ${escapeHTML(b.customerName)}
                </div>
                <div style="font-size:0.78rem; color:var(--text-muted);">
                  ${escapeHTML(b.paymentMethod)} &middot; ${formatDateDisplay(b.date)}
                </div>
              </div>
            </div>
            <div class="text-end flex-shrink-0">
              <div class="font-mono-num fw-semibold"
                   style="font-size:0.875rem; color:var(--text-primary);">
                ${formatCurrency(b.grandTotal)}
              </div>
              <div>${getPaymentStatusHTML(b.paymentStatus)}</div>
            </div>
          </div>
        `
          )
          .join("");
      }
    }

    // Low Stock Alert List
    const lowStockList = document.getElementById("lowStockList");

    if (lowStockList) {
      if (!lowStockProducts.length) {
        lowStockList.innerHTML = `
          <div class="p-4 text-center"
               style="color:var(--text-muted); font-size:0.875rem;">
            <i class="bi bi-check-circle text-success me-1"></i>
            All products are adequately stocked.
          </div>
        `;
      } else {
        lowStockList.innerHTML = lowStockProducts
          .sort((a, b) => a.quantity - b.quantity)
          .slice(0, 5)
          .map(
            (p) => `
          <div class="tx-item">
            <div class="min-w-0">
              <div class="fw-semibold text-truncate"
                   style="font-size:0.875rem; color:var(--text-primary);">
                ${escapeHTML(p.name)}
              </div>
              <div style="font-size:0.78rem; color:var(--text-muted);">
                ${escapeHTML(p.category)} &middot; ${formatCurrency(p.price)}
              </div>
            </div>
            <div class="text-end flex-shrink-0">
              <div class="font-mono-num fw-semibold"
                   style="font-size:0.84rem; color:var(--text-primary);">
                ${p.quantity} left
              </div>
              ${getStockBadgeHTML(p.quantity)}
            </div>
          </div>
        `
          )
          .join("");
      }
    }

    // Sales Overview CSS Bar Chart (7 Days / 6 Months toggle)
    const chartContainer = document.getElementById("salesChartStage");
    const chartLabels = document.getElementById("salesChartLabels");
    const chartTotalEl = document.getElementById("chartPeriodTotal");
    const toggleBtns = document.querySelectorAll("[data-chart-range]");

    function renderChart(range) {
      if (!chartContainer || !chartLabels) return;

      let series = [];

      if (range === "7d") {
        for (let i = 6; i >= 0; i--) {
          const iso = getOffsetISO(i);
          const dt = new Date();

          dt.setDate(dt.getDate() - i);

          const dayLabel = dt.toLocaleDateString("en-IN", {
            weekday: "short",
          });

          const total = bills
            .filter((b) => b.date === iso)
            .reduce((s, b) => s + Number(b.grandTotal || 0), 0);

          series.push({
            label: dayLabel,
            value: total,
            meta: formatDateDisplay(iso),
          });
        }
      } else {
        const monthNames = [];
        const now = new Date();

        for (let i = 5; i >= 0; i--) {
          const d = new Date(
            now.getFullYear(),
            now.getMonth() - i,
            1
          );

          monthNames.push({
            label: d.toLocaleDateString("en-IN", { month: "short" }),
            year: d.getFullYear(),
            month: d.getMonth(),
          });
        }

        const historicalEstimates = [
          48200,
          61500,
          54900,
          72400,
          68100,
        ];

        series = monthNames.map((m, idx) => {
          if (idx === monthNames.length - 1) {
            return {
              label: m.label,
              value: totalSales,
              meta: `${m.label} ${m.year} (current bills)`,
            };
          }

          return {
            label: m.label,
            value: historicalEstimates[idx] || 42000,
            meta: `${m.label} ${m.year} (sample)`,
          };
        });
      }

      const maxVal = Math.max(
        ...series.map((s) => s.value),
        1000
      );

      const sumVal = series.reduce(
        (s, item) => s + item.value,
        0
      );

      if (chartTotalEl) {
        chartTotalEl.textContent = `${formatCurrency(sumVal)} total`;
      }

      chartContainer.innerHTML = series
        .map((pt) => {
          const pct =
            pt.value > 0
              ? Math.max(8, Math.round((pt.value / maxVal) * 86))
              : 3;

          const isPeak = pt.value === maxVal && pt.value > 0;

          return `
            <div class="chart-col ${isPeak ? "is-peak" : ""}"
                 title="${escapeHTML(pt.meta)}: ${formatCurrency(pt.value)}">
              <span class="chart-bar-value">
                ${pt.value > 0 ? formatCompactCurrency(pt.value) : "₹0"}
              </span>
              <div class="chart-bar"
                   style="height:${pct}%;"
                   tabindex="0"
                   aria-label="${escapeHTML(pt.meta)} ${formatCurrency(pt.value)}">
              </div>
            </div>
          `;
        })
        .join("");

      chartLabels.innerHTML = series
        .map(
          (pt) =>
            `<div class="chart-label-item">${escapeHTML(pt.label)}</div>`
        )
        .join("");
    }

    toggleBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        toggleBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderChart(btn.dataset.chartRange);
      });
    });

    renderChart("7d");
  }

  /* ------------------------------------------------------------------------
     PAGE 3: Product Management (products.php)
     ------------------------------------------------------------------------ */

  function initProductsPage() {
    const form = document.getElementById("productForm");
    const formTitle = document.getElementById("productFormTitle");
    const idField = document.getElementById("editProductId");
    const nameInput = document.getElementById("prodName");
    const categoryInput = document.getElementById("prodCategory");
    const priceInput = document.getElementById("prodPrice");
    const qtyInput = document.getElementById("prodQty");
    const descInput = document.getElementById("prodDesc");
    const imageInput = document.getElementById("prodImage");
    const previewContainer = document.getElementById("imagePreviewWrap");
    const clearImageBtn = document.getElementById("clearImageBtn");
    const saveBtn = document.getElementById("saveProductBtn");
    const resetBtn = document.getElementById("resetProductBtn");
    const cancelEditBtn = document.getElementById("cancelEditBtn");

    const searchInput = document.getElementById("productSearch");
    const categoryFilter = document.getElementById("categoryFilter");
    const stockFilter = document.getElementById("stockFilter");
    const tableBody = document.getElementById("productsTableBody");
    const countLabel = document.getElementById("productCountLabel");

    const deleteModalEl = document.getElementById("deleteProductModal");
    const deleteProductNameEl = document.getElementById("deleteProductName");
    const confirmDeleteBtn = document.getElementById("confirmDeleteProductBtn");

    let currentImageData = "";
    let pendingDeleteId = null;

    // Populate category selects
    if (categoryInput) {
      categoryInput.innerHTML =
        '<option value="">Select category</option>' +
        CATEGORIES.map(
          (c) =>
            `<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`
        ).join("");
    }

    if (categoryFilter) {
      categoryFilter.innerHTML =
        '<option value="all">All Categories</option>' +
        CATEGORIES.map(
          (c) =>
            `<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`
        ).join("");
    }

    function renderImagePreview(src) {
      if (!previewContainer) return;

      if (src) {
        previewContainer.innerHTML =
          `<img src="${escapeHTML(src)}" alt="Preview" class="upload-preview-img">`;

        clearImageBtn?.classList.remove("d-none");
      } else {
        previewContainer.innerHTML =
          `<span class="upload-preview-empty"><i class="bi bi-image"></i></span>`;

        clearImageBtn?.classList.add("d-none");
      }
    }

    function resetFormMode() {
      form?.reset();

      if (idField) idField.value = "";

      currentImageData = "";
      renderImagePreview("");

      if (formTitle) {
        formTitle.textContent = "Add New Product";
      }

      if (saveBtn) {
        saveBtn.innerHTML =
          '<i class="bi bi-check2 me-1"></i>Save Product';
      }

      cancelEditBtn?.classList.add("d-none");
    }

    imageInput?.addEventListener("change", () => {
      const file = imageInput.files?.[0];

      if (!file) return;

      if (!file.type.startsWith("image/")) {
        showToast(
          "Please select a valid image file (JPG, PNG, WebP).",
          "warning"
        );

        imageInput.value = "";
        return;
      }

      if (file.size > 1.5 * 1024 * 1024) {
        showToast(
          "Image must be smaller than 1.5 MB for local demo storage.",
          "warning"
        );

        imageInput.value = "";
        return;
      }

      const reader = new FileReader();

      reader.onload = (ev) => {
        currentImageData = String(ev.target?.result || "");
        renderImagePreview(currentImageData);
      };

      reader.readAsDataURL(file);
    });

    clearImageBtn?.addEventListener("click", () => {
      currentImageData = "";

      if (imageInput) imageInput.value = "";

      renderImagePreview("");
    });

    resetBtn?.addEventListener("click", () => {
      resetFormMode();
      showToast("Form cleared.", "default");
    });

    cancelEditBtn?.addEventListener("click", () => {
      resetFormMode();
    });

    // Submit Product Form
    form?.addEventListener("submit", async (e) => {
      e.preventDefault();

      const name = (nameInput?.value || "").trim();
      const category = (categoryInput?.value || "").trim();
      const price = parseFloat(priceInput?.value || "");
      const quantity = parseInt(qtyInput?.value || "", 10);
      const description = (descInput?.value || "").trim();

      // Frontend validation
      if (
        !name ||
        !category ||
        Number.isNaN(price) ||
        price < 0 ||
        Number.isNaN(quantity) ||
        quantity < 0
      ) {
        showToast(
          "Please complete all required product fields with valid values.",
          "warning"
        );
        return;
      }

      // Send product details to PHP for server-side validation
      try {
        const formData = new FormData(form);

        formData.set("product_form_submit", "1");
        formData.set("ajax", "1");

        const response = await fetch("products.php", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          throw new Error("Server error");
        }

        const result = await response.json();

        if (!result.success) {
          showToast(
            result.errors?.join(" ") ||
              "Please check the product details.",
            "warning"
          );
          return;
        }
      } catch (error) {
        console.error("PHP validation error:", error);

        showToast(
          "PHP validation failed. Check Apache in XAMPP.",
          "danger"
        );
        return;
      }

      // Save product in the existing localStorage demo
      const products = getProducts();

      const editingId = idField?.value
        ? parseInt(idField.value, 10)
        : null;

      if (editingId) {
        const idx = products.findIndex(
          (p) => p.id === editingId
        );

        if (idx !== -1) {
          products[idx] = {
            ...products[idx],
            name,
            category,
            price,
            quantity,
            description,
            image: currentImageData,
          };

          if (saveProducts(products)) {
            showToast(`Updated "${name}".`, "success");
          }
        }
      } else {
        const nextId = products.length
          ? Math.max(...products.map((p) => p.id)) + 1
          : 101;

        products.unshift({
          id: nextId,
          name,
          category,
          price,
          quantity,
          description,
          image: currentImageData,
          createdAt: getTodayISO(),
        });

        if (saveProducts(products)) {
          showToast(`Added "${name}" to inventory.`, "success");
        }
      }

      resetFormMode();
      renderProductsTable();
    });

    function renderProductsTable() {
      if (!tableBody) return;

      const products = getProducts();
      const query = (searchInput?.value || "").trim().toLowerCase();
      const cat = categoryFilter?.value || "all";
      const stock = stockFilter?.value || "all";

      const filtered = products.filter((p) => {
        const matchesQuery =
          !query ||
          p.name.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query) ||
          String(p.id).includes(query) ||
          (p.description || "").toLowerCase().includes(query);

        const matchesCat =
          cat === "all" || p.category === cat;

        const matchesStock =
          stock === "all" ||
          (stock === "in" && p.quantity > LOW_STOCK_THRESHOLD) ||
          (stock === "low" &&
            p.quantity > 0 &&
            p.quantity <= LOW_STOCK_THRESHOLD) ||
          (stock === "out" && p.quantity <= 0);

        return matchesQuery && matchesCat && matchesStock;
      });

      if (countLabel) {
        countLabel.textContent =
          `Showing ${filtered.length} of ${products.length} products`;
      }

      if (!filtered.length) {
        tableBody.innerHTML = `
          <tr>
            <td colspan="6">
              <div class="empty-state">
                <i class="bi bi-box-seam"></i>
                <strong>No matching products found</strong>
                <p>Try adjusting your search query or filters, or add a new product.</p>
                <button type="button"
                        class="btn btn-outline-secondary btn-sm"
                        id="clearProductFiltersBtn">
                  Clear Filters
                </button>
              </div>
            </td>
          </tr>
        `;

        document
          .getElementById("clearProductFiltersBtn")
          ?.addEventListener("click", () => {
            if (searchInput) searchInput.value = "";
            if (categoryFilter) categoryFilter.value = "all";
            if (stockFilter) stockFilter.value = "all";

            renderProductsTable();
          });

        return;
      }

      tableBody.innerHTML = filtered
        .map(
          (p) => `
        <tr>
          <td>
            <div class="d-flex align-items-center gap-3">
              ${getProductThumbHTML(p)}
              <div class="min-w-0">
                <span class="data-table-title">${escapeHTML(p.name)}</span>
                <span class="data-table-sub">
                  ID #${p.id}${
                    p.description
                      ? " &middot; " +
                        escapeHTML(p.description.slice(0, 52)) +
                        (p.description.length > 52 ? "…" : "")
                      : ""
                  }
                </span>
              </div>
            </div>
          </td>
          <td>${escapeHTML(p.category)}</td>
          <td class="num fw-semibold">${formatCurrency(p.price)}</td>
          <td class="num">${p.quantity}</td>
          <td>${getStockBadgeHTML(p.quantity)}</td>
          <td class="text-end" style="white-space:nowrap;">
            <button type="button"
                    class="btn btn-outline-secondary btn-sm me-1"
                    data-edit-id="${p.id}"
                    aria-label="Edit ${escapeHTML(p.name)}">
              <i class="bi bi-pencil me-1"></i>Edit
            </button>
            <button type="button"
                    class="btn btn-outline-danger btn-sm"
                    data-delete-id="${p.id}"
                    aria-label="Delete ${escapeHTML(p.name)}">
              <i class="bi bi-trash"></i>
            </button>
          </td>
        </tr>
      `
        )
        .join("");

      tableBody.querySelectorAll("[data-edit-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = parseInt(btn.dataset.editId, 10);

          const item = getProducts().find(
            (x) => x.id === id
          );

          if (!item) return;

          if (idField) idField.value = String(item.id);
          if (nameInput) nameInput.value = item.name;
          if (categoryInput) categoryInput.value = item.category;
          if (priceInput) priceInput.value = String(item.price);
          if (qtyInput) qtyInput.value = String(item.quantity);
          if (descInput) descInput.value = item.description || "";

          currentImageData = item.image || "";
          renderImagePreview(currentImageData);

          if (formTitle) {
            formTitle.textContent = `Edit Product #${item.id}`;
          }

          if (saveBtn) {
            saveBtn.innerHTML =
              '<i class="bi bi-check2 me-1"></i>Update Product';
          }

          cancelEditBtn?.classList.remove("d-none");

          form?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });

          nameInput?.focus();
        });
      });

      tableBody.querySelectorAll("[data-delete-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = parseInt(btn.dataset.deleteId, 10);

          const item = getProducts().find(
            (x) => x.id === id
          );

          if (!item) return;

          pendingDeleteId = id;

          if (deleteProductNameEl) {
            deleteProductNameEl.textContent = item.name;
          }

          if (deleteModalEl && window.bootstrap) {
            window.bootstrap.Modal
              .getOrCreateInstance(deleteModalEl)
              .show();
          }
        });
      });
    }

    confirmDeleteBtn?.addEventListener("click", () => {
      if (pendingDeleteId === null) return;

      const products = getProducts();

      const target = products.find(
        (p) => p.id === pendingDeleteId
      );

      const next = products.filter(
        (p) => p.id !== pendingDeleteId
      );

      saveProducts(next);
      pendingDeleteId = null;

      if (deleteModalEl && window.bootstrap) {
        window.bootstrap.Modal
          .getInstance(deleteModalEl)
          ?.hide();
      }

      renderProductsTable();

      if (target) {
        showToast(`Deleted "${target.name}".`, "success");
      }
    });

    searchInput?.addEventListener("input", renderProductsTable);
    categoryFilter?.addEventListener("change", renderProductsTable);
    stockFilter?.addEventListener("change", renderProductsTable);

    renderImagePreview("");
    renderProductsTable();
  }

  /* ------------------------------------------------------------------------
     PAGE 4: Billing & Invoice (billing.php)
     ------------------------------------------------------------------------ */

  function initBillingPage() {
    const billNoEl = document.getElementById("billNumber");
    const billDateEl = document.getElementById("billDate");
    const custNameEl = document.getElementById("customerName");
    const custPhoneEl = document.getElementById("customerPhone");

    const prodSelect = document.getElementById("billProductSelect");
    const prodPriceEl = document.getElementById("billProductPrice");
    const prodQtyEl = document.getElementById("billProductQty");
    const stockHintEl = document.getElementById("billStockHint");
    const addToBillBtn = document.getElementById("addToBillBtn");

    const itemsBody = document.getElementById("billItemsBody");
    const taxRateEl = document.getElementById("billTaxRate");
    const discountTypeEl = document.getElementById("billDiscountType");
    const discountValueEl = document.getElementById("billDiscountValue");
    const paymentMethodEl = document.getElementById("billPaymentMethod");
    const paymentStatusEl = document.getElementById("billPaymentStatus");

    const subtotalEl = document.getElementById("billSubtotal");
    const taxAmountEl = document.getElementById("billTaxAmount");
    const discountAmountEl = document.getElementById("billDiscountAmount");
    const grandTotalEl = document.getElementById("billGrandTotal");

    const generateBillBtn = document.getElementById("generateBillBtn");
    const printBillBtn = document.getElementById("printBillBtn");
    const clearBillBtn = document.getElementById("clearBillBtn");
    const previewContainer = document.getElementById("liveInvoicePreview");

    let billItems = [];
    let currentBillNo = getNextBillNumber();
    let lastSavedBill = null;

    if (billNoEl) billNoEl.value = currentBillNo;
    if (billDateEl) billDateEl.value = getTodayISO();

    function populateProductDropdown() {
      if (!prodSelect) return;

      const products = getProducts();

      prodSelect.innerHTML =
        '<option value="">Select a product…</option>' +
        products
          .map((p) => {
            const disabled = p.quantity <= 0 ? "disabled" : "";

            const label =
              p.quantity <= 0
                ? `${p.name} — Out of stock`
                : `${p.name} (${formatCurrency(p.price)} · ${p.quantity} in stock)`;

            return `<option value="${p.id}" ${disabled}>${escapeHTML(label)}</option>`;
          })
          .join("");
    }

    function updateSelectedProductInfo() {
      const id = parseInt(prodSelect?.value || "", 10);

      const product = getProducts().find(
        (p) => p.id === id
      );

      if (!product) {
        if (prodPriceEl) prodPriceEl.value = "";

        if (stockHintEl) {
          stockHintEl.textContent =
            "Select a product to view available stock.";
        }

        return;
      }

      if (prodPriceEl) {
        prodPriceEl.value = String(product.price);
      }

      if (stockHintEl) {
        const alreadyInBill =
          billItems.find((i) => i.productId === product.id)?.qty || 0;

        const remaining = Math.max(
          0,
          product.quantity - alreadyInBill
        );

        stockHintEl.textContent =
          `${remaining} unit${remaining === 1 ? "" : "s"} available to add (${product.category}).`;
      }
    }

    function computeTotals() {
      const subtotal = billItems.reduce(
        (sum, item) => sum + item.price * item.qty,
        0
      );

      const taxRate = Math.max(
        0,
        parseFloat(taxRateEl?.value || "0") || 0
      );

      const taxAmount = (subtotal * taxRate) / 100;

      const discountType = discountTypeEl?.value || "flat";

      const rawDiscount = Math.max(
        0,
        parseFloat(discountValueEl?.value || "0") || 0
      );

      const discountAmount =
        discountType === "percent"
          ? Math.min(
              subtotal + taxAmount,
              (subtotal * Math.min(rawDiscount, 100)) / 100
            )
          : Math.min(subtotal + taxAmount, rawDiscount);

      const grandTotal = Math.max(
        0,
        subtotal + taxAmount - discountAmount
      );

      return {
        billNo: currentBillNo,
        customerName:
          (custNameEl?.value || "").trim() || "Walk-in Customer",
        customerPhone: (custPhoneEl?.value || "").trim(),
        date: billDateEl?.value || getTodayISO(),
        items: billItems.map((i) => ({
          ...i,
          subtotal: i.price * i.qty,
        })),
        subtotal,
        taxRate,
        taxAmount,
        discountType,
        discountValue: rawDiscount,
        discountAmount,
        grandTotal,
        paymentMethod: paymentMethodEl?.value || "Cash",
        paymentStatus: paymentStatusEl?.value || "Paid",
      };
    }

    function renderBillState() {
      const totals = computeTotals();

      if (subtotalEl) {
        subtotalEl.textContent = formatCurrency(totals.subtotal);
      }

      if (taxAmountEl) {
        taxAmountEl.textContent = formatCurrency(totals.taxAmount);
      }

      if (discountAmountEl) {
        discountAmountEl.textContent =
          `− ${formatCurrency(totals.discountAmount)}`;
      }

      if (grandTotalEl) {
        grandTotalEl.textContent = formatCurrency(totals.grandTotal);
      }

      if (itemsBody) {
        if (!billItems.length) {
          itemsBody.innerHTML = `
            <tr>
              <td colspan="5">
                <div class="empty-state py-4">
                  <i class="bi bi-cart3"></i>
                  <strong>No items in this bill</strong>
                  <p class="mb-0">Choose a product above and click Add to Bill.</p>
                </div>
              </td>
            </tr>
          `;
        } else {
          itemsBody.innerHTML = billItems
            .map(
              (item) => `
            <tr>
              <td>
                <span class="data-table-title">${escapeHTML(item.name)}</span>
                <span class="data-table-sub">Stock available: ${item.maxStock}</span>
              </td>
              <td class="num">${formatCurrency(item.price)}</td>
              <td class="text-center">
                <div class="qty-stepper">
                  <button type="button"
                          data-qty-dec="${item.productId}"
                          aria-label="Decrease quantity">&minus;</button>
                  <input type="number"
                         min="1"
                         max="${item.maxStock}"
                         value="${item.qty}"
                         data-qty-input="${item.productId}"
                         aria-label="Quantity for ${escapeHTML(item.name)}">
                  <button type="button"
                          data-qty-inc="${item.productId}"
                          aria-label="Increase quantity">+</button>
                </div>
              </td>
              <td class="num fw-semibold">
                ${formatCurrency(item.price * item.qty)}
              </td>
              <td class="text-end">
                <button type="button"
                        class="btn btn-outline-danger btn-icon btn-sm"
                        data-remove-item="${item.productId}"
                        aria-label="Remove ${escapeHTML(item.name)}">
                  <i class="bi bi-x-lg"></i>
                </button>
              </td>
            </tr>
          `
            )
            .join("");

          itemsBody.querySelectorAll("[data-qty-dec]").forEach((btn) => {
            btn.addEventListener("click", () => {
              updateItemQty(
                parseInt(btn.dataset.qtyDec, 10),
                -1,
                true
              );
            });
          });

          itemsBody.querySelectorAll("[data-qty-inc]").forEach((btn) => {
            btn.addEventListener("click", () => {
              updateItemQty(
                parseInt(btn.dataset.qtyInc, 10),
                1,
                true
              );
            });
          });

          itemsBody.querySelectorAll("[data-qty-input]").forEach((inp) => {
            inp.addEventListener("change", () => {
              const val = parseInt(inp.value, 10);

              updateItemQty(
                parseInt(inp.dataset.qtyInput, 10),
                Number.isNaN(val) ? 1 : val,
                false
              );
            });
          });

          itemsBody.querySelectorAll("[data-remove-item]").forEach((btn) => {
            btn.addEventListener("click", () => {
              const id = parseInt(btn.dataset.removeItem, 10);

              billItems = billItems.filter(
                (i) => i.productId !== id
              );

              updateSelectedProductInfo();
              renderBillState();
            });
          });
        }
      }

      if (previewContainer) {
        previewContainer.innerHTML = buildInvoiceHTML(totals);
      }
    }

    function updateItemQty(productId, value, isDelta) {
      const item = billItems.find(
        (i) => i.productId === productId
      );

      if (!item) return;

      const next = isDelta
        ? item.qty + value
        : value;

      if (next < 1) {
        item.qty = 1;
      } else if (next > item.maxStock) {
        item.qty = item.maxStock;

        showToast(
          `Only ${item.maxStock} unit(s) of "${item.name}" are in stock.`,
          "warning"
        );
      } else {
        item.qty = next;
      }

      updateSelectedProductInfo();
      renderBillState();
    }

    addToBillBtn?.addEventListener("click", () => {
      const id = parseInt(prodSelect?.value || "", 10);
      const qtyToAdd = parseInt(prodQtyEl?.value || "1", 10);

      const product = getProducts().find(
        (p) => p.id === id
      );

      if (!product) {
        showToast("Please select a product first.", "warning");
        prodSelect?.focus();
        return;
      }

      if (Number.isNaN(qtyToAdd) || qtyToAdd < 1) {
        showToast("Quantity must be at least 1.", "warning");
        prodQtyEl?.focus();
        return;
      }

      const existing = billItems.find(
        (i) => i.productId === product.id
      );

      const newTotalQty =
        (existing ? existing.qty : 0) + qtyToAdd;

      if (newTotalQty > product.quantity) {
        showToast(
          `Only ${product.quantity} unit(s) available in stock.`,
          "warning"
        );
        return;
      }

      if (existing) {
        existing.qty = newTotalQty;
      } else {
        billItems.push({
          productId: product.id,
          name: product.name,
          price: Number(product.price),
          qty: qtyToAdd,
          maxStock: Number(product.quantity),
        });
      }

      if (prodQtyEl) prodQtyEl.value = "1";

      updateSelectedProductInfo();
      renderBillState();

      showToast(
        `Added ${qtyToAdd} × ${product.name}`,
        "default"
      );
    });

    // Generate Bill
    generateBillBtn?.addEventListener("click", () => {
      const customerName = (custNameEl?.value || "").trim();

      if (!customerName) {
        showToast(
          "Please enter the customer name before generating the bill.",
          "warning"
        );

        custNameEl?.focus();
        return;
      }

      const customerPhone = (custPhoneEl?.value || "").trim();

      if (!/^[6-9][0-9]{9}$/.test(customerPhone)) {
        showToast(
          "Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.",
          "warning"
        );

        custPhoneEl?.focus();
        return;
      }

      if (!billItems.length) {
        showToast(
          "Please add at least one product to the bill.",
          "warning"
        );

        prodSelect?.focus();
        return;
      }

      const billObj = computeTotals();
      const bills = getBills();

      bills.unshift(billObj);
      saveBills(bills);

      // Deduct billed quantities from inventory
      const products = getProducts();

      billObj.items.forEach((line) => {
        const prod = products.find(
          (p) => p.id === line.productId
        );

        if (prod) {
          prod.quantity = Math.max(
            0,
            Number(prod.quantity) - Number(line.qty)
          );
        }
      });

      saveProducts(products);

      lastSavedBill = billObj;
      incrementBillSeq();

      showToast(
        `Bill ${billObj.billNo} saved & stock updated.`,
        "success"
      );

      // Show confirmation modal with Print option
      const successModalEl = document.getElementById("billSavedModal");

      if (successModalEl && window.bootstrap) {
        const modalBillNo = document.getElementById("savedModalBillNo");
        const modalBillTotal = document.getElementById("savedModalBillTotal");
        const modalPrintBtn = document.getElementById("savedModalPrintBtn");

        if (modalBillNo) {
          modalBillNo.textContent = billObj.billNo;
        }

        if (modalBillTotal) {
          modalBillTotal.textContent = formatCurrency(billObj.grandTotal);
        }

        if (modalPrintBtn) {
          modalPrintBtn.onclick = () => printInvoiceObject(billObj);
        }

        window.bootstrap.Modal
          .getOrCreateInstance(successModalEl)
          .show();
      }

      // Reset draft for next bill
      billItems = [];
      currentBillNo = getNextBillNumber();

      if (billNoEl) billNoEl.value = currentBillNo;
      if (custNameEl) custNameEl.value = "";
      if (custPhoneEl) custPhoneEl.value = "";
      if (discountValueEl) discountValueEl.value = "0";
      if (prodSelect) prodSelect.value = "";

      populateProductDropdown();
      updateSelectedProductInfo();
      renderBillState();
    });

    printBillBtn?.addEventListener("click", () => {
      if (!billItems.length && lastSavedBill) {
        printInvoiceObject(lastSavedBill);
        return;
      }

      if (!billItems.length) {
        showToast(
          "Add at least one item to print the bill preview.",
          "warning"
        );
        return;
      }

      printInvoiceObject(computeTotals());
    });

    clearBillBtn?.addEventListener("click", () => {
      billItems = [];

      if (custNameEl) custNameEl.value = "";
      if (custPhoneEl) custPhoneEl.value = "";
      if (discountValueEl) discountValueEl.value = "0";
      if (taxRateEl) taxRateEl.value = "18";
      if (prodSelect) prodSelect.value = "";

      updateSelectedProductInfo();
      renderBillState();

      showToast("Bill draft cleared.", "default");
    });

    prodSelect?.addEventListener(
      "change",
      updateSelectedProductInfo
    );

    [
      custNameEl,
      custPhoneEl,
      billDateEl,
      taxRateEl,
      discountTypeEl,
      discountValueEl,
      paymentMethodEl,
      paymentStatusEl,
    ].forEach((el) => {
      el?.addEventListener("input", renderBillState);
      el?.addEventListener("change", renderBillState);
    });

    populateProductDropdown();
    updateSelectedProductInfo();
    renderBillState();
  }

  /* ------------------------------------------------------------------------
     PAGE 5: Bill History (bills.php)
     ------------------------------------------------------------------------ */

  function initBillsPage() {
    const searchInput = document.getElementById("billSearch");
    const dateFromInput = document.getElementById("billDateFrom");
    const dateToInput = document.getElementById("billDateTo");
    const methodFilter = document.getElementById("billMethodFilter");
    const statusFilter = document.getElementById("billStatusFilter");
    const clearBtn = document.getElementById("clearBillFiltersBtn");

    const tableBody = document.getElementById("billsTableBody");
    const countLabel = document.getElementById("billsCountLabel");
    const sumRevenueEl = document.getElementById("billsSumRevenue");
    const sumPaidEl = document.getElementById("billsSumPaid");
    const sumPendingEl = document.getElementById("billsSumPending");

    const viewModalEl = document.getElementById("viewBillModal");
    const viewModalBody = document.getElementById("viewBillModalBody");
    const modalPrintBtn = document.getElementById("modalPrintBillBtn");
    const modalToggleStatusBtn = document.getElementById("modalToggleStatusBtn");

    let activeModalBillNo = null;

    function openBillModal(billNo) {
      const bill = getBills().find(
        (b) => b.billNo === billNo
      );

      if (!bill || !viewModalBody || !viewModalEl) return;

      activeModalBillNo = bill.billNo;
      viewModalBody.innerHTML = buildInvoiceHTML(bill);

      if (modalToggleStatusBtn) {
        if (bill.paymentStatus === "Paid") {
          modalToggleStatusBtn.innerHTML =
            '<i class="bi bi-clock me-1"></i>Mark as Pending';
        } else {
          modalToggleStatusBtn.innerHTML =
            '<i class="bi bi-check2-circle me-1"></i>Mark as Paid';
        }
      }

      if (window.bootstrap) {
        window.bootstrap.Modal
          .getOrCreateInstance(viewModalEl)
          .show();
      }
    }

    modalPrintBtn?.addEventListener("click", () => {
      if (!activeModalBillNo) return;

      const bill = getBills().find(
        (b) => b.billNo === activeModalBillNo
      );

      if (bill) {
        printInvoiceObject(bill);
      }
    });

    modalToggleStatusBtn?.addEventListener("click", () => {
      if (!activeModalBillNo) return;

      const bills = getBills();

      const target = bills.find(
        (b) => b.billNo === activeModalBillNo
      );

      if (!target) return;

      target.paymentStatus =
        target.paymentStatus === "Paid" ? "Pending" : "Paid";

      saveBills(bills);

      openBillModal(target.billNo);
      renderBillsTable();

      showToast(
        `${target.billNo} marked as ${target.paymentStatus}.`,
        "success"
      );
    });

    function renderBillsTable() {
      if (!tableBody) return;

      const bills = getBills();

      const query = (searchInput?.value || "").trim().toLowerCase();
      const dateFrom = dateFromInput?.value || "";
      const dateTo = dateToInput?.value || "";
      const method = methodFilter?.value || "all";
      const status = statusFilter?.value || "all";

      const filtered = bills.filter((b) => {
        const matchesQuery =
          !query ||
          b.billNo.toLowerCase().includes(query) ||
          b.customerName.toLowerCase().includes(query) ||
          (b.customerPhone || "").toLowerCase().includes(query);

        const matchesFrom = !dateFrom || b.date >= dateFrom;
        const matchesTo = !dateTo || b.date <= dateTo;
        const matchesMethod =
          method === "all" || b.paymentMethod === method;
        const matchesStatus =
          status === "all" || b.paymentStatus === status;

        return (
          matchesQuery &&
          matchesFrom &&
          matchesTo &&
          matchesMethod &&
          matchesStatus
        );
      });

      const revenue = filtered.reduce(
        (s, b) => s + Number(b.grandTotal || 0),
        0
      );

      const paidCount = filtered.filter(
        (b) => b.paymentStatus === "Paid"
      ).length;

      const pendingCount = filtered.length - paidCount;

      if (countLabel) {
        countLabel.textContent =
          `Showing ${filtered.length} of ${bills.length} bills`;
      }

      if (sumRevenueEl) {
        sumRevenueEl.textContent = formatCurrency(revenue);
      }

      if (sumPaidEl) {
        sumPaidEl.textContent = String(paidCount);
      }

      if (sumPendingEl) {
        sumPendingEl.textContent = String(pendingCount);
      }

      if (!filtered.length) {
        tableBody.innerHTML = `
          <tr>
            <td colspan="7">
              <div class="empty-state">
                <i class="bi bi-journal-text"></i>
                <strong>No bills match your filters</strong>
                <p>Try clearing the date range or search query.</p>
                <a href="billing.php" class="btn btn-primary btn-sm">
                  Generate New Bill
                </a>
              </div>
            </td>
          </tr>
        `;

        return;
      }

      tableBody.innerHTML = filtered
        .map(
          (b) => `
        <tr>
          <td>
            <span class="font-mono-num fw-semibold"
                  style="color:var(--navy-900);">
              ${escapeHTML(b.billNo)}
            </span>
          </td>
          <td>
            <span class="data-table-title">${escapeHTML(b.customerName)}</span>
            <span class="data-table-sub">
              ${escapeHTML(b.customerPhone || "—")} &middot; ${b.items.length}
              item${b.items.length === 1 ? "" : "s"}
            </span>
          </td>
          <td class="tabular">${formatDateDisplay(b.date)}</td>
          <td class="num fw-semibold">${formatCurrency(b.grandTotal)}</td>
          <td>${escapeHTML(b.paymentMethod)}</td>
          <td>${getPaymentStatusHTML(b.paymentStatus)}</td>
          <td class="text-end" style="white-space:nowrap;">
            <button type="button"
                    class="btn btn-outline-secondary btn-sm me-1"
                    data-view-bill="${escapeHTML(b.billNo)}">
              <i class="bi bi-eye me-1"></i>View Bill
            </button>
            <button type="button"
                    class="btn btn-navy btn-sm"
                    data-print-bill="${escapeHTML(b.billNo)}">
              <i class="bi bi-printer me-1"></i>Print
            </button>
          </td>
        </tr>
      `
        )
        .join("");

      tableBody.querySelectorAll("[data-view-bill]").forEach((btn) => {
        btn.addEventListener("click", () => {
          openBillModal(btn.dataset.viewBill);
        });
      });

      tableBody.querySelectorAll("[data-print-bill]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const bill = getBills().find(
            (x) => x.billNo === btn.dataset.printBill
          );

          if (bill) {
            printInvoiceObject(bill);
          }
        });
      });
    }

    clearBtn?.addEventListener("click", () => {
      if (searchInput) searchInput.value = "";
      if (dateFromInput) dateFromInput.value = "";
      if (dateToInput) dateToInput.value = "";
      if (methodFilter) methodFilter.value = "all";
      if (statusFilter) statusFilter.value = "all";

      renderBillsTable();
    });

    [
      searchInput,
      dateFromInput,
      dateToInput,
      methodFilter,
      statusFilter,
    ].forEach((el) => {
      el?.addEventListener("input", renderBillsTable);
      el?.addEventListener("change", renderBillsTable);
    });

    renderBillsTable();

    // Auto-open bill modal if navigated with ?view=INV-...
    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get("view");

    if (viewParam) {
      openBillModal(viewParam);
    }
  }

  /* ------------------------------------------------------------------------
     Bootstrap Entrypoint
     ------------------------------------------------------------------------ */

  document.addEventListener("DOMContentLoaded", () => {
    ensureStoreInitialized();

    const page = document.body.dataset.page;

    if (page === "login") {
      initLoginPage();
      return;
    }

    initAdminShell();

    if (page === "dashboard") initDashboardPage();
    if (page === "products") initProductsPage();
    if (page === "billing") initBillingPage();
    if (page === "bills") initBillsPage();
  });

  window.LedgerPro = {
    getProducts,
    getBills,
    formatCurrency,
    resetDemoData,
  };
})();
