(function () {
  "use strict";

  const products = window.NEXT_GEN_PRODUCTS || [];
  let activeFilter = "all";
  let activeSort = "count-asc";
  let activeModalProductId = null;
  let lastFocusedTrigger = null;

  // DOM References
  const productGrid = document.getElementById("productGrid");
  const compareTableBody = document.getElementById("compareTableBody");
  const footerPackLinks = document.getElementById("footerPackLinks");
  const sortSelect = document.getElementById("sortSelect");
  const filterButtons = document.querySelectorAll(".filter-pill");
  const heroQuickPreviewBtn = document.getElementById("heroQuickPreviewBtn");

  // Modal Elements
  const modal = document.getElementById("productModal");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalImageStage = document.getElementById("modalImageStage");
  const modalImage = document.getElementById("modalImage");
  const modalZoomBtn = document.getElementById("modalZoomBtn");
  const modalPrevBtn = document.getElementById("modalPrevBtn");
  const modalNextBtn = document.getElementById("modalNextBtn");
  const modalSku = document.getElementById("modalSku");
  const modalTitle = document.getElementById("modalTitle");
  const modalSubtitle = document.getElementById("modalSubtitle");
  const modalPackSwitcher = document.getElementById("modalPackSwitcher");
  const modalDescription = document.getElementById("modalDescription");
  const modalSpecs = document.getElementById("modalSpecs");
  const modalIncludes = document.getElementById("modalIncludes");
  const modalIdealFor = document.getElementById("modalIdealFor");
  const modalPackQty = document.getElementById("modalPackQty");
  const qtyDecBtn = document.getElementById("qtyDecBtn");
  const qtyIncBtn = document.getElementById("qtyIncBtn");
  const modalTotalMedals = document.getElementById("modalTotalMedals");
  const modalCopyOrderBtn = document.getElementById("modalCopyOrderBtn");
  const modalShareLinkBtn = document.getElementById("modalShareLinkBtn");
  const modalFeedback = document.getElementById("modalFeedback");

  // Inquiry Form Elements
  const inquiryPack = document.getElementById("inquiryPack");
  const inquiryQty = document.getElementById("inquiryQty");
  const inquiryEvent = document.getElementById("inquiryEvent");
  const inquiryTotalMedals = document.getElementById("inquiryTotalMedals");
  const quickInquiryForm = document.getElementById("quickInquiryForm");
  const inquiryFeedback = document.getElementById("inquiryFeedback");

  function getFilteredSortedProducts() {
    const filtered =
      activeFilter === "all"
        ? [...products]
        : products.filter((item) => item.category === activeFilter);

    filtered.sort((a, b) =>
      activeSort === "count-desc" ? b.count - a.count : a.count - b.count
    );

    return filtered;
  }

  function renderProductCards() {
    const visibleProducts = getFilteredSortedProducts();
    productGrid.innerHTML = visibleProducts
      .map(
        (item) => `
      <article class="product-card" data-product-id="${item.id}">
        <button
          type="button"
          class="card-image-trigger"
          data-open-pack="${item.id}"
          aria-label="Open product popup for ${item.title}"
        >
          <img
            src="${item.image}"
            alt="${item.imageAlt}"
            class="card-image"
            loading="lazy"
          />
          <div class="card-badges">
            <span class="badge-count">PACK OF ${item.count}</span>
            <span class="badge-highlight ${item.badgeTone === "gold" ? "is-gold" : ""}">
              ${item.badge}
            </span>
          </div>
          <span class="card-zoom-hint">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            Click for Product Details
          </span>
        </button>

        <div class="card-body">
          <div class="card-meta-line">
            <span>SIZE: 2 INCH</span>
            <span>${item.sku}</span>
          </div>

          <button
            type="button"
            class="card-title-btn"
            data-open-pack="${item.id}"
          >
            ${item.shortTitle}
          </button>

          <p class="card-summary">${item.shortDescription}</p>

          <div class="card-chips">
            <span class="card-chip">Premium Quality</span>
            <span class="card-chip">Red Ribbon</span>
            <span class="card-chip">Lightweight</span>
          </div>

          <div class="card-footer">
            <div class="card-count-label">
              ${item.count} Gold Medals
              <small>Sealed Pack &bull; Ready to Award</small>
            </div>
            <button
              type="button"
              class="btn btn-primary btn-sm"
              data-open-pack="${item.id}"
            >
              View Details
            </button>
          </div>
        </div>
      </article>
    `
      )
      .join("");
  }

  function renderComparisonTable() {
    compareTableBody.innerHTML = products
      .map(
        (item) => `
      <tr>
        <td>
          <div class="table-pack-cell">
            <img src="${item.image}" alt="${item.shortTitle}" class="table-thumb" loading="lazy" />
            <div>
              <strong>${item.shortTitle}</strong><br />
              <small style="color: var(--text-muted);">${item.sku}</small>
            </div>
          </div>
        </td>
        <td><strong>${item.count} Medals</strong></td>
        <td>2 Inch</td>
        <td>${item.recommendedFor}</td>
        <td>Resealable Polybag</td>
        <td>
          <button type="button" class="btn btn-ghost btn-sm" data-open-pack="${item.id}">
            Open Details
          </button>
        </td>
      </tr>
    `
      )
      .join("");
  }

  function renderFooterPackLinks() {
    footerPackLinks.innerHTML = products
      .map(
        (item) => `
      <li>
        <button type="button" data-open-pack="${item.id}">
          ${item.shortTitle} (2&quot;)
        </button>
      </li>
    `
      )
      .join("");
  }

  function updateModalTotalMedals(product) {
    const qty = Math.max(1, parseInt(modalPackQty.value, 10) || 1);
    modalPackQty.value = qty;
    modalTotalMedals.textContent = `= ${qty * product.count} Total Medals`;
  }

  function populateModal(product) {
    activeModalProductId = product.id;

    // Reset zoom when switching products
    modalImageStage.classList.remove("is-zoomed");
    modalZoomBtn.setAttribute("aria-pressed", "false");
    modalFeedback.textContent = "";

    modalImage.src = product.image;
    modalImage.alt = product.imageAlt;
    modalSku.textContent = `SKU: ${product.sku}`;
    modalTitle.textContent = product.title;
    modalSubtitle.textContent = product.subtitle;
    modalDescription.textContent = product.fullDescription;

    modalSpecs.innerHTML = product.specs
      .map(
        (spec) => `
      <div class="spec-item">
        <dt>${spec.label}</dt>
        <dd>${spec.value}</dd>
      </div>
    `
      )
      .join("");

    modalIncludes.innerHTML = product.includes
      .map((line) => `<li>${line}</li>`)
      .join("");

    modalIdealFor.innerHTML = product.idealFor
      .map((line) => `<li>${line}</li>`)
      .join("");

    modalPackSwitcher.innerHTML = products
      .map(
        (p) => `
      <button
        type="button"
        class="pack-switch-btn ${p.id === product.id ? "is-active" : ""}"
        data-switch-pack="${p.id}"
      >
        Pack of ${p.count}
      </button>
    `
      )
      .join("");

    modalPackQty.value = 1;
    updateModalTotalMedals(product);

    // Update URL hash without jumping scroll
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, "", `#product-${product.id}`);
    }
  }

  function openProductModal(productId, triggerEl) {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    lastFocusedTrigger = triggerEl || document.activeElement;
    populateModal(product);

    modal.hidden = false;
    document.body.classList.add("modal-open");
    modalCloseBtn.focus();
  }

  function closeProductModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    modalImageStage.classList.remove("is-zoomed");
    activeModalProductId = null;

    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }

    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
      lastFocusedTrigger.focus();
    }
  }

  function stepModalProduct(direction) {
    if (!activeModalProductId) return;
    const currentIndex = products.findIndex((p) => p.id === activeModalProductId);
    if (currentIndex === -1) return;
    const nextIndex = (currentIndex + direction + products.length) % products.length;
    populateModal(products[nextIndex]);
  }

  async function copyTextToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(helper);
    return ok;
  }

  // Global click delegation for opening/switching product popups
  document.addEventListener("click", (event) => {
    const openBtn = event.target.closest("[data-open-pack]");
    if (openBtn) {
      openProductModal(openBtn.getAttribute("data-open-pack"), openBtn);
      return;
    }

    const switchBtn = event.target.closest("[data-switch-pack]");
    if (switchBtn) {
      const targetProduct = products.find(
        (p) => p.id === switchBtn.getAttribute("data-switch-pack")
      );
      if (targetProduct) populateModal(targetProduct);
    }
  });

  // Filter pills
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");
      activeFilter = btn.getAttribute("data-filter");
      renderProductCards();
    });
  });

  // Sort selector
  sortSelect.addEventListener("change", () => {
    activeSort = sortSelect.value;
    renderProductCards();
  });

  // Hero preview button
  if (heroQuickPreviewBtn) {
    heroQuickPreviewBtn.addEventListener("click", () => {
      openProductModal("pack-50", heroQuickPreviewBtn);
    });
  }

  // Modal controls
  modalCloseBtn.addEventListener("click", closeProductModal);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeProductModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (modal.hidden) return;
    if (event.key === "Escape") {
      closeProductModal();
    } else if (event.key === "ArrowLeft") {
      stepModalProduct(-1);
    } else if (event.key === "ArrowRight") {
      stepModalProduct(1);
    }
  });

  function toggleZoom() {
    const zoomed = modalImageStage.classList.toggle("is-zoomed");
    modalZoomBtn.setAttribute("aria-pressed", zoomed ? "true" : "false");
  }

  modalZoomBtn.addEventListener("click", toggleZoom);
  modalImage.addEventListener("click", toggleZoom);

  modalPrevBtn.addEventListener("click", () => stepModalProduct(-1));
  modalNextBtn.addEventListener("click", () => stepModalProduct(1));

  qtyDecBtn.addEventListener("click", () => {
    const product = products.find((p) => p.id === activeModalProductId);
    if (!product) return;
    modalPackQty.value = Math.max(1, (parseInt(modalPackQty.value, 10) || 1) - 1);
    updateModalTotalMedals(product);
  });

  qtyIncBtn.addEventListener("click", () => {
    const product = products.find((p) => p.id === activeModalProductId);
    if (!product) return;
    modalPackQty.value = Math.min(500, (parseInt(modalPackQty.value, 10) || 1) + 1);
    updateModalTotalMedals(product);
  });

  modalPackQty.addEventListener("input", () => {
    const product = products.find((p) => p.id === activeModalProductId);
    if (product) updateModalTotalMedals(product);
  });

  modalCopyOrderBtn.addEventListener("click", async () => {
    const product = products.find((p) => p.id === activeModalProductId);
    if (!product) return;
    const qty = Math.max(1, parseInt(modalPackQty.value, 10) || 1);
    const totalMedals = qty * product.count;
    const summary = [
      "NEXT GEN — Product Inquiry",
      `Product: ${product.title}`,
      `SKU: ${product.sku}`,
      `Size: 2 Inch | Ribbon: Red`,
      `Packs Requested: ${qty} (${totalMedals} Gold Medals total)`,
    ].join("\n");

    try {
      await copyTextToClipboard(summary);
      modalFeedback.textContent = `Copied inquiry for ${qty} × Pack of ${product.count} (${totalMedals} medals)!`;
    } catch {
      modalFeedback.textContent = "Unable to copy automatically—please select and copy manually.";
    }
  });

  modalShareLinkBtn.addEventListener("click", async () => {
    try {
      await copyTextToClipboard(window.location.href);
      modalFeedback.textContent = "Direct product link copied to clipboard!";
    } catch {
      modalFeedback.textContent = "Copy the URL from your browser address bar to share.";
    }
  });

  // Bulk Inquiry Builder
  function updateBulkInquiryTotal() {
    const packCount = parseInt(inquiryPack.value, 10) || 10;
    const qty = Math.max(1, parseInt(inquiryQty.value, 10) || 1);
    inquiryTotalMedals.textContent = `${packCount * qty} Gold Medals`;
  }

  inquiryPack.addEventListener("change", updateBulkInquiryTotal);
  inquiryQty.addEventListener("input", updateBulkInquiryTotal);

  quickInquiryForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const packCount = parseInt(inquiryPack.value, 10) || 10;
    const qty = Math.max(1, parseInt(inquiryQty.value, 10) || 1);
    const eventName = inquiryEvent.value.trim();
    const total = packCount * qty;

    const lines = [
      "NEXT GEN — Bulk Medal Order Inquiry",
      `Pack Selected: Pack of ${packCount} Gold Medals (2 Inch, Red Ribbon)`,
      `Quantity of Packs: ${qty}`,
      `Total Medals: ${total}`,
    ];
    if (eventName) lines.push(`Event / Organization: ${eventName}`);

    try {
      await copyTextToClipboard(lines.join("\n"));
      inquiryFeedback.textContent = `Order summary copied (${total} gold medals).`;
    } catch {
      inquiryFeedback.textContent = "Could not access clipboard in this browser.";
    }
  });

  // Initialize Page
  document.getElementById("currentYear").textContent = String(new Date().getFullYear());
  renderProductCards();
  renderComparisonTable();
  renderFooterPackLinks();
  updateBulkInquiryTotal();

  // Open modal if URL has #product-pack-XX
  if (window.location.hash && window.location.hash.startsWith("#product-")) {
    const requestedId = window.location.hash.replace("#product-", "");
    if (products.some((p) => p.id === requestedId)) {
      openProductModal(requestedId);
    }
  }
})();
