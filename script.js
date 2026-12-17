// ======================================================
// Vitara Parts - Main Store JavaScript
// ======================================================

document.addEventListener("DOMContentLoaded", () => {
    // --------------------------------------------------
    // عناصر اصلی
    // --------------------------------------------------

    const productsGrid = document.getElementById("productsGrid");
    const productsLoading = document.getElementById("productsLoading");
    const noProducts = document.getElementById("noProducts");

    const searchInput = document.getElementById("searchInput");
    const searchButton = document.getElementById("searchButton");
    const productSearch = document.getElementById("productSearch");
    const categoryChips = document.querySelectorAll(".chip");
    const carModelFilter = document.getElementById("carModelFilter");
    const priceFilter = document.getElementById("priceFilter");
    const sortFilter = document.getElementById("sortFilter");

    const cartOverlay = document.getElementById("cartOverlay");
    const cartPanel = document.getElementById("cartPanel");
    const cartItems = document.getElementById("cartItems");
    const cartCount = document.getElementById("cartCount");
    const cartTotal = document.getElementById("cartTotal");

    const checkoutModal = document.getElementById("checkoutModal");
    const checkoutForm = document.getElementById("checkoutForm");

    const checkoutButton = document.getElementById("checkout");

    const closeCartButton = document.getElementById("closeCart");
    const continueShoppingButton = document.getElementById("continueShopping");

    const closeCheckoutButton = document.getElementById("closeCheckout");

    const trackingForm = document.getElementById("trackingForm");
    const trackingResult = document.getElementById("trackingResult");

    const duplicateMainNodes = document.querySelectorAll("main");

    if (duplicateMainNodes.length > 1) {
        duplicateMainNodes.forEach((node, index) => {
            if (index > 0) {
                node.remove();
            }
        });
    }

    // --------------------------------------------------
    // منوی کشویی (همبرگری)
    // --------------------------------------------------

    const menuToggle =
        document.getElementById("menuToggle");

    const sideMenu =
        document.getElementById("sideMenu");

    const menuOverlay =
        document.getElementById("menuOverlay");

    const sideMenuClose =
        document.getElementById("sideMenuClose");

    function openSideMenu() {
        if (sideMenu) sideMenu.classList.add("open");
        if (menuOverlay) menuOverlay.classList.add("open");
        document.body.style.overflow = "hidden";
    }

    function closeSideMenu() {
        if (sideMenu) sideMenu.classList.remove("open");
        if (menuOverlay) menuOverlay.classList.remove("open");
        document.body.style.overflow = "";
    }

    if (menuToggle) {
        menuToggle.addEventListener("click", openSideMenu);
    }

    if (sideMenuClose) {
        sideMenuClose.addEventListener("click", closeSideMenu);
    }

    if (menuOverlay) {
        menuOverlay.addEventListener("click", closeSideMenu);
    }

    if (sideMenu) {
        sideMenu
            .querySelectorAll(".nav-link")
            .forEach(link => {
                link.addEventListener("click", closeSideMenu);
            });
    }

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeSideMenu();
        }
    });

    const trackingButton =
    document.getElementById("trackingButton");

if (trackingButton) {
    trackingButton.addEventListener("click", () => {

        const trackingForm =
            document.getElementById("trackingForm");

        if (trackingForm) {
            trackingForm.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        } else {
            window.location.href = "tracking.html";
        }

    });
}

const heroShopButton =
    document.getElementById("heroShopButton");

if (heroShopButton) {
    heroShopButton.addEventListener("click", () => {

        const productsSection =
            document.getElementById("productsSection");

        if (productsSection) {
            productsSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        } else {
            window.location.href = "products.html";
        }

    });
}

const heroTrackingButton =
    document.getElementById("heroTrackingButton");

if (heroTrackingButton) {
    heroTrackingButton.addEventListener("click", () => {

        const trackingForm =
            document.getElementById("trackingForm");

        if (trackingForm) {
            trackingForm.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        } else {
            window.location.href = "tracking.html";
        }

    });
}

    // --------------------------------------------------
    // وضعیت
    // --------------------------------------------------

    let products = [];
    let selectedCategory = "همه";

    let cart = [];

    try {
        cart = JSON.parse(localStorage.getItem("vitaraCart")) || [];
    } catch (error) {
        cart = [];
    }

    // --------------------------------------------------
    // ابزارهای عمومی
    // --------------------------------------------------

    function formatPrice(price) {
        const number = Number(price) || 0;

        return new Intl.NumberFormat("fa-IR").format(number) + " تومان";
    }

    function escapeHTML(value) {
        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function saveCart() {
        localStorage.setItem("vitaraCart", JSON.stringify(cart));
    }

    function getProductById(id) {
        return products.find(product => Number(product.id) === Number(id));
    }

    function getCartCount() {
        return cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    }

    function getCartTotal() {
        return cart.reduce((sum, item) => {
            return sum + (Number(item.price) * Number(item.quantity || 0));
        }, 0);
    }

    function updateCartBadge() {
        if (cartCount) {
            cartCount.textContent = getCartCount();
        }
    }

    // --------------------------------------------------
    // دریافت محصولات
    // --------------------------------------------------

    async function loadProducts() {
        if (productsLoading) {
            productsLoading.style.display = "block";
        }

        if (noProducts) {
            noProducts.style.display = "none";
        }

        try {
            const response = await fetch("/api/products");

            if (!response.ok) {
                throw new Error("خطا در دریافت محصولات");
            }

            const data = await response.json();

            products = Array.isArray(data)
                ? data
                : Array.isArray(data.products)
                    ? data.products
                    : [];

            renderProducts();

        } catch (error) {
            console.error("Products error:", error);

            products = [];
            renderProducts();

        } finally {
            if (productsLoading) {
                productsLoading.style.display = "none";
            }
        }
    }

    // --------------------------------------------------
    // فیلتر و مرتب‌سازی
    // --------------------------------------------------

    function getFilteredProducts() {
        const searchText = searchInput
            ? searchInput.value.trim().toLowerCase()
            : "";

        const selectedCarModel = carModelFilter
            ? carModelFilter.value
            : "";

        const selectedPrice = priceFilter
            ? priceFilter.value
            : "";

        const selectedSort = sortFilter
            ? sortFilter.value
            : "default";

        let result = [...products];

        // دسته‌بندی
        if (selectedCategory && selectedCategory !== "همه") {
            result = result.filter(product => {
                return String(product.category || "") === selectedCategory;
            });
        }

        // جستجو
        if (searchText) {
            result = result.filter(product => {
                const name = String(product.name || "").toLowerCase();
                const partNumber = String(product.part_number || "").toLowerCase();
                const description = String(product.description || "").toLowerCase();
                const carModel = String(product.car_model || "").toLowerCase();
                const engine = String(product.engine || "").toLowerCase();
                const vin = String(product.vin || product.vin_number || "").toLowerCase();

                return (
                    name.includes(searchText) ||
                    partNumber.includes(searchText) ||
                    description.includes(searchText) ||
                    carModel.includes(searchText) ||
                    engine.includes(searchText) ||
                    vin.includes(searchText)
                );
            });
        }

        // مدل خودرو
        if (selectedCarModel) {
            result = result.filter(product => {
                return String(product.car_model || "") === selectedCarModel;
            });
        }

        // محدوده قیمت
        if (selectedPrice && selectedPrice !== "all") {
            result = result.filter(product => {
                const price = Number(product.price) || 0;

                switch (selectedPrice) {
                    case "under5":
                        return price < 5000000;

                    case "5to20":
                        return price >= 5000000 && price < 20000000;

                    case "20to50":
                        return price >= 20000000 && price < 50000000;

                    case "over50":
                        return price >= 50000000;

                    default:
                        return true;
                }
            });
        }

        // مرتب‌سازی
        if (selectedSort === "cheap") {
            result.sort((a, b) => {
                return Number(a.price || 0) - Number(b.price || 0);
            });
        }

        if (selectedSort === "expensive") {
            result.sort((a, b) => {
                return Number(b.price || 0) - Number(a.price || 0);
            });
        }

        if (selectedSort === "newest") {
            result.sort((a, b) => {
                return String(b.created_at || "").localeCompare(
                    String(a.created_at || "")
                );
            });
        }

        return result;
    }

    // --------------------------------------------------
    // نمایش محصولات
    // --------------------------------------------------

    function getQualityLabel(product) {
        const value = String(
            product.quality ||
            product.quality_label ||
            product.product_quality ||
            "اصلی"
        ).trim();

        return value || "اصلی";
    }

    function buildProductCard(product) {
        const card = document.createElement("article");

        card.className = "product-card";
        card.style.cursor = "pointer";

        const stock = Number(product.stock) || 0;
        const quality = getQualityLabel(product);

        let stockText = "موجود";
        let stockClass = "in-stock";

        if (stock <= 0) {
            stockText = "ناموجود";
            stockClass = "out-stock";
        } else if (stock <= 3) {
            stockText = `فقط ${stock} عدد`;
            stockClass = "low-stock";
        }

        const image = product.image
            ? escapeHTML(product.image)
            : "images/part.svg";

        const qualityClass = quality.includes("متفرقه")
            ? "quality-low"
            : quality.includes("باکیفیت")
                ? "quality-mid"
                : "quality-high";

        card.innerHTML = `
            <div class="product-image-wrap">
                <a href="product.html?id=${product.id}" class="product-card-link">
                    <img
                        class="product-image"
                        src="${image}"
                        alt="${escapeHTML(product.name)}"
                        onerror="this.onerror=null;this.src='images/part.svg';"
                    >
                </a>
                <span class="stock-badge ${stockClass}">
                    ${stockText}
                </span>
                <span class="quality-badge ${qualityClass}">
                    ${escapeHTML(quality)}
                </span>
            </div>

            <div class="product-content">

                <div class="product-category">
                    ${escapeHTML(product.category || "قطعه یدکی")}
                </div>

                <h3 class="product-title">
                    <a href="product.html?id=${product.id}" class="product-card-link">
                        ${escapeHTML(product.name)}
                    </a>
                </h3>

                ${
                    product.car_model
                        ? `
                        <div class="product-meta">
                            خودرو: ${escapeHTML(product.car_model)}
                        </div>
                        `
                        : ""
                }

                ${
                    product.engine
                        ? `
                        <div class="product-meta">
                            موتور: ${escapeHTML(product.engine)}
                        </div>
                        `
                        : ""
                }

                ${
                    product.part_number
                        ? `
                        <div class="product-meta">
                            کد فنی: ${escapeHTML(product.part_number)}
                        </div>
                        `
                        : ""
                }

                ${
                    product.vin_number || product.vin
                        ? `
                        <div class="product-meta">
                            VIN: ${escapeHTML(product.vin_number || product.vin)}
                        </div>
                        `
                        : ""
                }

                ${
                    product.description
                        ? `
                        <p class="product-description">
                            ${escapeHTML(product.description)}
                        </p>
                        `
                        : ""
                }

                <div class="product-bottom">

                    <div class="product-price">
                        ${formatPrice(product.price)}
                    </div>

                    <button
                        class="add-to-cart-btn"
                        data-id="${product.id}"
                        ${stock <= 0 ? "disabled" : ""}
                    >
                        ${
                            stock <= 0
                                ? "ناموجود"
                                : "افزودن به سبد"
                        }
                    </button>

                </div>
            </div>
        `;

        card.addEventListener("click", (event) => {
            if (event.target.closest(".add-to-cart-btn")) {
                return;
            }

            // جزئیات محصول در همان تب باز می‌شود.
            window.location.href = `product.html?id=${product.id}`;
        });

        return card;
    }

    function renderProducts() {
        if (!productsGrid) {
            return;
        }

        const filteredProducts = getFilteredProducts();

        productsGrid.innerHTML = "";

        if (filteredProducts.length === 0) {
            if (noProducts) {
                noProducts.style.display = "block";
            }

            return;
        }

        if (noProducts) {
            noProducts.style.display = "none";
        }

        filteredProducts.forEach(product => {
            productsGrid.appendChild(
                buildProductCard(product)
            );
        });
    }

    // --------------------------------------------------
    // افزودن به سبد خرید
    // --------------------------------------------------

    function addToCart(productId) {
        const product = getProductById(productId);

        if (!product) {
            return;
        }

        const stock = Number(product.stock) || 0;

        if (stock <= 0) {
            alert("این محصول در حال حاضر موجود نیست.");
            return;
        }

        const existingItem = cart.find(
            item => Number(item.id) === Number(productId)
        );

        if (existingItem) {
            if (Number(existingItem.quantity) >= stock) {
                alert("تعداد انتخاب‌شده بیشتر از موجودی محصول است.");
                return;
            }

            existingItem.quantity += 1;

        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: Number(product.price) || 0,
                image: product.image || "",
                part_number: product.part_number || "",
                car_model: product.car_model || "",
                quantity: 1
            });
        }

        saveCart();
        renderCart();
        updateCartBadge();

        openCart();
    }

    // --------------------------------------------------
    // حذف از سبد
    // --------------------------------------------------

    function removeFromCart(productId) {
        cart = cart.filter(
            item => Number(item.id) !== Number(productId)
        );

        saveCart();
        renderCart();
        updateCartBadge();
    }

    // --------------------------------------------------
    // تغییر تعداد
    // --------------------------------------------------

    function changeQuantity(productId, change) {
        const item = cart.find(
            cartItem => Number(cartItem.id) === Number(productId)
        );

        if (!item) {
            return;
        }

        const product = getProductById(productId);

        const maxStock = product
            ? Number(product.stock) || 0
            : Number.MAX_SAFE_INTEGER;

        item.quantity += change;

        if (item.quantity <= 0) {
            removeFromCart(productId);
            return;
        }

        if (item.quantity > maxStock) {
            item.quantity = maxStock;

            alert("تعداد انتخابی بیشتر از موجودی نیست.");
        }

        saveCart();
        renderCart();
        updateCartBadge();
    }

    // --------------------------------------------------
    // نمایش سبد
    // --------------------------------------------------

    function renderCart() {
        if (!cartItems) return;

        if (cart.length === 0) {
            cartItems.innerHTML = `
                <div class="empty-cart">
                    <div class="empty-cart-icon">🛒</div>
                    <h3>سبد خرید خالی است</h3>
                    <p>هنوز محصولی به سبد خرید اضافه نکرده‌اید.</p>
                </div>
            `;
            if (cartTotal) cartTotal.textContent = formatPrice(0);
            updateCartBadge();
            return;
        }

        cartItems.innerHTML = "";

        cart.forEach(item => {
            const row = document.createElement("article");
            row.className = "cart-item";

            const image = item.image ? escapeHTML(item.image) : "images/part.svg";
            const model = item.car_model
                ? `<span class="cart-item-model">${escapeHTML(item.car_model)}</span>`
                : "";
            const partNumber = item.part_number
                ? `<small class="cart-item-code">کد فنی: ${escapeHTML(item.part_number)}</small>`
                : "";
            const unitPrice = Number(item.price) || 0;
            const lineTotal = unitPrice * Number(item.quantity || 1);

            row.innerHTML = `
                <div class="cart-item-image">
                    <img src="${image}" alt="${escapeHTML(item.name)}"
                         onerror="this.onerror=null;this.src='images/part.svg';">
                </div>
                <div class="cart-item-info">
                    <div class="cart-item-title-row">
                        <h4 class="cart-item-name">${escapeHTML(item.name)}</h4>
                        <button type="button" class="remove-cart-item"
                                data-action="remove" data-id="${item.id}" aria-label="حذف ${escapeHTML(item.name)}">×</button>
                    </div>
                    ${model}
                    ${partNumber}
                    <div class="cart-item-unit-price">قیمت واحد: <strong>${formatPrice(unitPrice)}</strong></div>
                    <div class="cart-item-bottom">
                        <div class="quantity-control" aria-label="تغییر تعداد">
                            <button type="button" class="quantity-btn" data-action="minus" data-id="${item.id}" aria-label="کم کردن">−</button>
                            <span>${item.quantity}</span>
                            <button type="button" class="quantity-btn" data-action="plus" data-id="${item.id}" aria-label="زیاد کردن">+</button>
                        </div>
                        <div class="cart-item-subtotal">
                            <small>جمع این کالا</small>
                            <strong>${formatPrice(lineTotal)}</strong>
                        </div>
                    </div>
                </div>
            `;
            cartItems.appendChild(row);
        });

        if (cartTotal) cartTotal.textContent = formatPrice(getCartTotal());
        updateCartBadge();
    }

    // --------------------------------------------------
    // باز و بسته کردن سبد
    // --------------------------------------------------

    function openCart() {
        if (cartOverlay) {
            cartOverlay.classList.add("active");
        }

        if (cartPanel) {
            cartPanel.classList.add("active");
        }

        document.body.classList.add("modal-open", "cart-open");
    }

    function closeCart() {
        if (cartOverlay) {
            cartOverlay.classList.remove("active");
        }

        if (cartPanel) {
            cartPanel.classList.remove("active");
        }

        document.body.classList.remove("modal-open", "cart-open");
    }

    // --------------------------------------------------
    // باز کردن Checkout
    // --------------------------------------------------

    async function openCheckout() {
        if (cart.length === 0) {
            alert("سبد خرید شما خالی است.");
            return;
        }

        try {
            const response = await fetch("/api/customer/me", {
                credentials: "same-origin"
            });

            if (!response.ok) {
                const returnUrl = new URL(window.location.href);
                returnUrl.searchParams.set("checkout", "1");
                window.location.href = "customer-auth.html?next=" + encodeURIComponent(
                    returnUrl.pathname + returnUrl.search + returnUrl.hash
                );
                return;
            }

            const data = await response.json();
            if (checkoutForm && data.customer) {
                const nameInput = checkoutForm.querySelector('[name="customer_name"]');
                const phoneInput = checkoutForm.querySelector('[name="phone"]');
                if (nameInput) nameInput.value = data.customer.fullName || "";
                if (phoneInput) phoneInput.value = data.customer.phone || "";
            }

            closeCart();
            if (checkoutModal) checkoutModal.classList.add("active");
            document.body.classList.add("modal-open");
        } catch (error) {
            console.error("Customer check error:", error);
            alert("بررسی حساب کاربری انجام نشد. اتصال اینترنت یا سرور را بررسی کنید.");
        }
    }

    function closeCheckout() {
        if (checkoutModal) {
            checkoutModal.classList.remove("active");
        }

        document.body.classList.remove("modal-open");
    }

    // --------------------------------------------------
    // صفحه موفقیت سفارش
    // --------------------------------------------------

   function showOrderSuccess(orderId) {
    closeCheckout();
    closeCart();

    const oldSuccess =
        document.getElementById("orderSuccessPage");

    if (oldSuccess) {
        oldSuccess.remove();
    }

    const successPage =
        document.createElement("div");

    successPage.id = "orderSuccessPage";

    successPage.innerHTML = `
        <div class="success-overlay">

            <div class="success-modal">

                <button
                    type="button"
                    class="success-close"
                    id="closeOrderSuccess"
                >
                    ×
                </button>

                <div class="success-icon">
                    ✓
                </div>

                <h1>
                    سفارش شما ثبت شد
                </h1>

                <p class="success-main-text">
                    سفارش شما با موفقیت ثبت نهایی شد.
                </p>

                <div class="success-order-number">
                    <span>
                        کد سفارش
                    </span>

                    <strong>
                        ${escapeHTML(orderId)}
                    </strong>
                </div>

                <p class="success-note">
                    لطفاً کد سفارش خود را برای پیگیری سفارش نگه دارید.
                </p>

                <button
                    type="button"
                    class="primary full"
                    id="backToStore"
                >
                    بازگشت به فروشگاه
                </button>

            </div>

        </div>
    `;

    document.body.appendChild(successPage);

    document.body.classList.add("modal-open");

    const closeSuccess =
        () => {
            successPage.remove();
            document.body.classList.remove("modal-open");
            loadProducts();
        };

    const closeButton =
        document.getElementById(
            "closeOrderSuccess"
        );

    const backButton =
        document.getElementById(
            "backToStore"
        );

    if (closeButton) {
        closeButton.addEventListener(
            "click",
            closeSuccess
        );
    }

    if (backButton) {
        backButton.addEventListener(
            "click",
            closeSuccess
        );
    }
}

    // --------------------------------------------------
    // ثبت سفارش
    // --------------------------------------------------

    async function submitOrder(event) {
        event.preventDefault();

        if (cart.length === 0) {
            alert("سبد خرید شما خالی است.");
            return;
        }

        const form = event.currentTarget;

        const submitButton =
            form.querySelector('button[type="submit"]');

        const customerName =
            form.querySelector('[name="customer_name"]')?.value.trim() || "";

        const phone =
            form.querySelector('[name="phone"]')?.value.trim() || "";

        const address =
            form.querySelector('[name="address"]')?.value.trim() || "";

        const note =
            form.querySelector('[name="note"]')?.value.trim() || "";

        if (!customerName || !phone || !address) {
            alert("لطفاً نام، شماره تماس و آدرس را کامل وارد کنید.");
            return;
        }

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.dataset.originalText =
                submitButton.textContent;

            submitButton.textContent = "در حال ثبت سفارش...";
        }

        try {
            const response = await fetch("/api/orders", {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    customer_name: customerName,
                    phone,
                    address,
                    note,

                    items: cart.map(item => ({
                        id: item.id,
                        quantity: item.quantity
                    }))
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    data.error ||
                    "ثبت سفارش انجام نشد."
                );
            }

            const orderId =
                data.orderId ??
                data.order_id ??
                data.id;

            cart = [];

            saveCart();
            updateCartBadge();

            if (form) {
                form.reset();
            }

            showOrderSuccess(orderId);

        } catch (error) {
            console.error("Order error:", error);

            alert(
                error.message ||
                "در ثبت سفارش مشکلی پیش آمد."
            );

        } finally {
            if (submitButton) {
                submitButton.disabled = false;

                submitButton.textContent =
                    submitButton.dataset.originalText ||
                    "ثبت نهایی سفارش";
            }
        }
    }

    // --------------------------------------------------
    // پیگیری سفارش
    // --------------------------------------------------

    async function trackOrder(event) {
        event.preventDefault();

        if (!trackingForm || !trackingResult) {
            return;
        }

        const orderId =
            trackingForm.querySelector('[name="orderId"]')?.value.trim() || "";

        const phone =
            trackingForm.querySelector('[name="phone"]')?.value.trim() || "";

        if (!orderId || !phone) {
            alert("شماره سفارش و شماره تماس را وارد کنید.");
            return;
        }

        trackingResult.hidden = false;

        trackingResult.innerHTML = `
            <div class="tracking-loading">
                در حال بررسی سفارش...
            </div>
        `;

        try {
            const response = await fetch("/api/orders/track", {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    orderId,
                    phone
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "سفارش پیدا نشد."
                );
            }

            renderTrackingResult(data);

        } catch (error) {
            console.error("Tracking error:", error);

            trackingResult.innerHTML = `
                <div class="tracking-error">
                    ${escapeHTML(
                        error.message ||
                        "اطلاعات سفارش پیدا نشد."
                    )}
                </div>
            `;
        }
    }

    function renderTrackingResult(order) {
    const statusKey = order.status || "pending";

    const statusLabels = {
        pending: "در انتظار بررسی",
        confirmed: "تأیید شده",
        preparing: "در حال آماده‌سازی",
        shipped: "ارسال شده",
        delivered: "تحویل شده",
        cancelled: "لغو شده"
    };

    const statuses = [
        "pending",
        "confirmed",
        "preparing",
        "shipped",
        "delivered"
    ];

    const currentIndex = statuses.indexOf(statusKey);
    const isCancelled = statusKey === "cancelled";

    // تاریخچه وضعیت‌هایی که از بک‌اند آمده
    const statusHistory = Array.isArray(order.status_history)
        ? order.status_history
        : [];

    // پیدا کردن تاریخ هر وضعیت
    function getStatusDate(status) {
        const historyItem = statusHistory
            .slice()
            .reverse()
            .find(item => item.status === status);

        return historyItem?.created_at || "";
    }

    // تبدیل تاریخ دیتابیس به نمایش خواناتر
    function formatStatusDate(dateString) {
        if (!dateString) {
            return "";
        }

        const value = String(dateString).trim();

        // SQLite معمولاً این شکل را برمی‌گرداند:
        // 2026-09-17 08:45:16
        const match = value.match(
            /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/
        );

        if (match) {
            const [, year, month, day, hour, minute, second] = match;

            return `${year}/${month}/${day} - ${hour}:${minute}${
                second ? `:${second}` : ""
            }`;
        }

        return value;
    }

    let timeline = "";

    if (isCancelled) {
        const cancelledHistory = getStatusDate("cancelled");

        timeline = `
            <div class="tracking-cancelled">
                <div class="tracking-cancelled-title">
                    ✕ سفارش لغو شده است
                </div>

                ${
                    cancelledHistory
                        ? `
                            <div class="tracking-cancelled-date">
                                زمان لغو:
                                ${escapeHTML(
                                    formatStatusDate(cancelledHistory)
                                )}
                            </div>
                        `
                        : ""
                }
            </div>
        `;
    } else {
        timeline = statuses.map((status, index) => {
            const active = currentIndex >= index;
            const statusDate = getStatusDate(status);

            return `
                <div class="tracking-step ${
                    active ? "active" : ""
                }">

                    <div class="tracking-dot">
                        ${active ? "✓" : ""}
                    </div>

                    <div class="tracking-step-text">
                        <strong>
                            ${statusLabels[status]}
                        </strong>

                        ${
                            statusDate
                                ? `
                                    <span class="tracking-step-date">
                                        ${escapeHTML(
                                            formatStatusDate(statusDate)
                                        )}
                                    </span>
                                `
                                : ""
                        }
                    </div>

                </div>
            `;
        }).join("");
    }

    const orderItems = Array.isArray(order.items)
        ? order.items
        : [];

    const itemsList = orderItems.length
        ? orderItems.map(item => `
            <div class="tracking-item-row">
                <div class="tracking-item-info">
                    <strong>${escapeHTML(item.name || "")}</strong>
                    ${
                        item.part_number
                            ? `<span class="tracking-item-code">کد فنی: ${escapeHTML(item.part_number)}</span>`
                            : ""
                    }
                </div>

                <div class="tracking-item-qty">
                    ${escapeHTML(String(item.quantity ?? 1))} عدد
                </div>

                <div class="tracking-item-price">
                    ${formatPrice(
                        Number(item.price || 0) * Number(item.quantity || 1)
                    )}
                </div>
            </div>
        `).join("")
        : "";

    trackingResult.innerHTML = `
        <div class="tracking-card">

            <div class="tracking-header">

                <div>
                    <span>شماره سفارش</span>
                    <strong>
                        ${escapeHTML(String(order.id ?? ""))}
                    </strong>
                </div>

                <div>
                    <span>وضعیت</span>
                    <strong>
                        ${escapeHTML(
                            order.status_label ||
                            statusLabels[statusKey] ||
                            statusKey
                        )}
                    </strong>
                </div>

            </div>

            <div class="tracking-info">

                <div>
                    <span>نام مشتری</span>
                    <strong>
                        ${escapeHTML(order.customer_name || "")}
                    </strong>
                </div>

                <div>
                    <span>مبلغ سفارش</span>
                    <strong>
                        ${formatPrice(order.total)}
                    </strong>
                </div>

                <div>
                    <span>تاریخ ثبت</span>
                    <strong>
                        ${escapeHTML(order.created_at || "-")}
                    </strong>
                </div>

            </div>

            ${
                itemsList
                    ? `
                        <div class="tracking-items">
                            <div class="tracking-items-title">
                                محصولات سفارش
                            </div>
                            ${itemsList}
                        </div>
                    `
                    : ""
            }

            <div class="tracking-timeline">
                ${timeline}
            </div>

        </div>
    `;
}

    // --------------------------------------------------
    // رویداد محصولات (روی کل صفحه، برای هر گرید محصولی)
    // --------------------------------------------------

    document.addEventListener("click", event => {
        const button =
            event.target.closest(".add-to-cart-btn");

        if (!button) {
            return;
        }

        const productId = button.dataset.id;

        addToCart(productId);
    });

    // --------------------------------------------------
    // رویداد سبد خرید
    // --------------------------------------------------

    if (cartItems) {
        cartItems.addEventListener("click", event => {
            const button =
                event.target.closest("[data-action]");

            if (!button) {
                return;
            }

            const action = button.dataset.action;
            const productId = button.dataset.id;

            if (action === "plus") {
                changeQuantity(productId, 1);
            }

            if (action === "minus") {
                changeQuantity(productId, -1);
            }

            if (action === "remove") {
                removeFromCart(productId);
            }
        });
    }

    // --------------------------------------------------
    // فیلتر دسته‌بندی
    // --------------------------------------------------

    function filterByCategory(categoryName) {

        selectedCategory = categoryName || "همه";

        categoryChips.forEach(chip => {

            const chipCategory =
                chip.dataset.category ||
                chip.textContent.trim() ||
                "همه";

            chip.classList.toggle(
                "active",
                chipCategory === selectedCategory
            );
        });

        renderProducts();

        const productsSection =
            document.getElementById("productsSection");

        if (productsSection) {
            productsSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
    }

    categoryChips.forEach(chip => {
        chip.addEventListener("click", () => {

            filterByCategory(
                chip.dataset.category ||
                chip.textContent.trim() ||
                "همه"
            );
        });
    });

    function goToCategory(categoryName) {

        const category = categoryName || "همه";

        if (productsGrid) {
            filterByCategory(category);
        } else {
            window.location.href =
                "products.html?category=" +
                encodeURIComponent(category) +
                "#productsSection";
        }
    }

    document
        .querySelectorAll(".category-card")
        .forEach(card => {

            card.addEventListener("click", () => {

                goToCategory(
                    card.dataset.category || "همه"
                );
            });
        });

    const showAllCategoriesButton =
        document.getElementById("showAllCategories");

    if (showAllCategoriesButton) {
        showAllCategoriesButton.addEventListener("click", () => {
            goToCategory("همه");
        });
    }

    const clearFiltersButton =
        document.getElementById("clearFilters");

    if (clearFiltersButton) {
        clearFiltersButton.addEventListener("click", () => {

            if (searchInput) {
                searchInput.value = "";
            }

            if (carModelFilter) {
                carModelFilter.value = "";
            }

            if (priceFilter) {
                priceFilter.value = "all";
            }

            if (sortFilter) {
                sortFilter.value = "default";
            }

            selectedCategory = "همه";

            categoryChips.forEach(chip => {

                const chipCategory =
                    chip.dataset.category ||
                    chip.textContent.trim() ||
                    "همه";

                chip.classList.toggle(
                    "active",
                    chipCategory === "همه"
                );
            });

            renderProducts();
        });
    }

    // --------------------------------------------------
    // جستجو
    // --------------------------------------------------

    function performGlobalSearch(query) {

        const trimmed = (query || "").trim();

        if (productsGrid) {

            if (searchInput) {
                searchInput.value = trimmed;
            }

            renderProducts();

            const productsSection =
                document.getElementById("productsSection");

            if (productsSection) {
                productsSection.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }

        } else {
            window.location.href =
                "products.html?search=" +
                encodeURIComponent(trimmed) +
                "#productsSection";
        }
    }

    if (searchInput) {
        searchInput.addEventListener("input", () => {

            if (productSearch) {
                productSearch.value = searchInput.value;
            }

            if (productsGrid) {
                renderProducts();
            }
        });

        searchInput.addEventListener("keydown", (event) => {
            if (event.key === "Enter") {
                performGlobalSearch(searchInput.value);
            }
        });
    }

    if (searchButton) {
        searchButton.addEventListener("click", () => {
            performGlobalSearch(
                searchInput ? searchInput.value : ""
            );
        });
    }

    if (productSearch) {
        productSearch.addEventListener("input", () => {

            if (searchInput) {
                searchInput.value = productSearch.value;
            }

            renderProducts();
        });

        productSearch.addEventListener("keydown", (event) => {
            if (event.key === "Enter") {
                event.preventDefault();
                renderProducts();
            }
        });
    }

    // --------------------------------------------------
    // فیلتر خودرو
    // --------------------------------------------------

    if (carModelFilter) {
        carModelFilter.addEventListener("change", () => {
            renderProducts();
        });
    }

    // --------------------------------------------------
    // فیلتر قیمت
    // --------------------------------------------------

    if (priceFilter) {
        priceFilter.addEventListener("change", () => {
            renderProducts();
        });
    }

    // --------------------------------------------------
    // مرتب‌سازی
    // --------------------------------------------------

    if (sortFilter) {
        sortFilter.addEventListener("change", () => {
            renderProducts();
        });
    }

    // --------------------------------------------------
    // دکمه سبد خرید
    // --------------------------------------------------

    const cartButtons = document.querySelectorAll(
        "#cartButton, .cart-button, [data-open-cart]"
    );

    cartButtons.forEach(button => {
        button.addEventListener("click", openCart);
    });

    // --------------------------------------------------
    // بستن سبد
    // --------------------------------------------------

    if (closeCartButton) {
        closeCartButton.addEventListener("click", closeCart);
    }

    if (continueShoppingButton) {
        continueShoppingButton.addEventListener(
            "click",
            closeCart
        );
    }

    if (cartOverlay) {
        cartOverlay.addEventListener("click", event => {
            if (event.target === cartOverlay) {
                closeCart();
            }
        });
    }

    // --------------------------------------------------
    // Checkout
    // --------------------------------------------------

    if (checkoutButton) {
        checkoutButton.addEventListener(
            "click",
            openCheckout
        );
    }

    if (closeCheckoutButton) {
        closeCheckoutButton.addEventListener(
            "click",
            closeCheckout
        );
    }

    if (checkoutModal) {
        checkoutModal.addEventListener("click", event => {
            if (event.target === checkoutModal) {
                closeCheckout();
            }
        });
    }

    // --------------------------------------------------
    // فرم ثبت سفارش
    // --------------------------------------------------

    if (checkoutForm) {
        checkoutForm.addEventListener(
            "submit",
            submitOrder
        );
    }

    // اگر مشتری برای ثبت سفارش به صفحه ورود هدایت شده بود،
    // بعد از ورود دوباره فرم سفارش باز می‌شود.
    const pageParams = new URLSearchParams(window.location.search);
    if (pageParams.get("checkout") === "1") {
        pageParams.delete("checkout");
        const cleanUrl = window.location.pathname +
            (pageParams.toString() ? "?" + pageParams.toString() : "") +
            window.location.hash;
        window.history.replaceState({}, "", cleanUrl);
        openCheckout();
    }

    // --------------------------------------------------
    // فرم پیگیری
    // --------------------------------------------------

    if (trackingForm) {
        trackingForm.addEventListener(
            "submit",
            trackOrder
        );
    }

    // --------------------------------------------------
    // ESC
    // --------------------------------------------------

    document.addEventListener("keydown", event => {
        if (event.key !== "Escape") {
            return;
        }

        closeCart();
        closeCheckout();
    });

    // --------------------------------------------------
    // صفحه محصول
    // --------------------------------------------------

    async function loadProductDetail() {
        const detailRoot = document.getElementById("productDetail");

        if (!detailRoot) {
            return;
        }

        const productId = Number(new URLSearchParams(window.location.search).get("id"));

        if (!productId) {
            detailRoot.innerHTML = `
                <div class="empty-state">
                    محصولی انتخاب نشده است.
                </div>
            `;
            return;
        }

        try {
            const response = await fetch("/api/products");
            const data = await response.json();
            const product = Array.isArray(data)
                ? data.find(item => Number(item.id) === productId)
                : [];

            if (!product) {
                detailRoot.innerHTML = `
                    <div class="empty-state">
                        محصول مورد نظر پیدا نشد.
                    </div>
                `;
                return;
            }

            const quality = getQualityLabel(product);
            const reviews = [
                { name: "حسین", rating: 5, text: "کیفیت قطعه خوب بود و ارسال سریع انجام شد." },
                { name: "سعید", rating: 4, text: "قیمت مناسب بود و نصب راحت بود." },
                { name: "رضا", rating: 5, text: "از لحاظ دوام و کیفیت کاملاً راضی‌ام." }
            ];

            let average = 0;
            reviews.forEach(item => average += item.rating);
            average = (average / reviews.length).toFixed(1);
            // پیدا کردن محصولات مرتبط
            const normalizeText = value => String(value || "")
                .toLowerCase()
                .replace(/[ي]/g, "ی")
                .replace(/[ك]/g, "ک")
                .replace(/[\u200c]/g, " ")
                .trim();

            const ignoredWords = [
                "برای", "اصلی", "خودرو", "سوزوکی",
                "ویتارا", "قطعه", "یدکی", "مدل"
            ];

            const getWords = name => normalizeText(name)
                .split(/[\s،,؛;()\-]+/)
                .filter(word => word.length > 2 && !ignoredWords.includes(word));

            const currentWords = getWords(product.name);
            const currentCategory = normalizeText(product.category);

            const relatedProducts = data
                .filter(item => Number(item.id) !== Number(product.id))
                .map(item => {
                    const itemWords = getWords(item.name);
                    const sameCategory =
                        currentCategory &&
                        normalizeText(item.category) === currentCategory;

                    const similarWords = currentWords.filter(
                        word => itemWords.includes(word)
                    ).length;

                    return {
                        item,
                        score: (sameCategory ? 5 : 0) + similarWords * 2
                    };
                })
                .filter(item => item.score >= 2)
                .sort((a, b) => b.score - a.score)
                .slice(0, 4)
                .map(item => item.item);

            const productGallery = Array.isArray(product.images) && product.images.length
                ? [...new Set(product.images.filter(Boolean))]
                : (product.image ? [product.image] : ["images/part.svg"]);
            const safeGallery = productGallery.slice(0, 12);

            detailRoot.innerHTML = `
                <div class="product-detail-card">
                    <div class="product-detail-gallery">
                        <div class="product-detail-image-box">
                            <img
                                id="productMainGalleryImage"
                                src="${escapeHTML(safeGallery[0])}"
                                alt="${escapeHTML(product.name)}"
                                onerror="this.onerror=null;this.src='images/part.svg';"
                            >

                            ${safeGallery.length > 1 ? `
                                <button type="button"
                                    class="product-gallery-arrow product-gallery-prev"
                                    data-gallery-prev
                                    aria-label="تصویر قبلی">
                                    &#10094;
                                </button>

                                <button type="button"
                                    class="product-gallery-arrow product-gallery-next"
                                    data-gallery-next
                                    aria-label="تصویر بعدی">
                                    &#10095;
                                </button>

                                <span class="product-gallery-counter" id="productGalleryCounter">
                                    1 / ${safeGallery.length}
                                </span>
                            ` : ""}
                        </div>
                    </div>

                    <div class="product-detail-info">
                        <span class="quality-badge ${quality.includes("متفرقه") ? "quality-low" : quality.includes("باکیفیت") ? "quality-mid" : "quality-high"}">
                            ${escapeHTML(quality)}
                        </span>

                        <h1>${escapeHTML(product.name)}</h1>

                        <div class="product-detail-meta">
                            <span>کد فنی: ${escapeHTML(product.part_number || "-")}</span>
                            <span>مدل خودرو: ${escapeHTML(product.car_model || "-")}</span>
                            <span>موتور: ${escapeHTML(product.engine || "-")}</span>
                        </div>

                        <div class="product-detail-price">
                            ${formatPrice(product.price)}
                        </div>

                        <div class="product-detail-actions">
                            <button type="button" class="primary add-to-cart-btn" data-id="${product.id}">افزودن به سبد خرید</button>
                            <a href="products.html" class="secondary-link">بازگشت به محصولات</a>
                        </div>

                        <div class="product-detail-stock">
                            ${Number(product.stock) > 0 ? "موجود در انبار" : "ناموجود"}
                        </div>
                    </div>
                </div>

                <div class="product-detail-section">
                    <h3>توضیحات محصول</h3>
                    <p>${escapeHTML(product.description || "توضیحی برای این محصول ثبت نشده است.")}</p>
                </div>

                <div class="product-detail-section">
                    <h3>ویژگی‌های کلیدی</h3>
                    <ul class="detail-list">
                        <li>نوع قطعه: ${escapeHTML(product.category || "قطعه یدکی")}</li>
                        <li>وضعیت کیفیت: ${escapeHTML(quality)}</li>
                        <li>کد شاسی / VIN: ${escapeHTML(product.vin || product.vin_number || "ثبت نشده")}</li>
                        <li>موجودی انبار: ${Number(product.stock) > 0 ? `${product.stock} عدد` : "ناموجود"}</li>
                    </ul>
                </div>

                ${relatedProducts.length ? `
                    <div class="related-products-section">
                        <div class="related-products-heading">
                            <div>
                                <span class="related-eyebrow">SUGGESTED FOR YOU</span>
                                <h3>محصولات مرتبط</h3>
                                <p>قطعاتی که شاید برای خودروی شما نیاز باشند</p>
                            </div>
                            <span class="related-heading-icon">✦</span>
                        </div>

                        <div class="related-products-grid">
                            ${relatedProducts.map(item => `
                                <a href="product.html?id=${item.id}"
                                class="related-product-card">

                                    <div class="related-product-image">
                                        <span class="related-image-label">پیشنهاد ویژه</span>

                                        <img
                                            src="${escapeHTML(item.image || (Array.isArray(item.images) ? item.images[0] : '') || 'images/part.svg')}"
                                            alt="${escapeHTML(item.name)}"
                                            onerror="this.onerror=null;this.src='images/part.svg';"
                                        >
                                    </div>

                                    <div class="related-product-info">
                                        <h4>${escapeHTML(item.name)}</h4>

                                        <div class="related-product-bottom">
                                            <strong>${formatPrice(item.price)}</strong>
                                            <span class="related-product-arrow">←</span>
                                        </div>
                                    </div>
                                </a>
                            `).join("")}
                        </div>
                    </div>
                ` : ""}

                <div class="product-detail-section">
                    <h3>نظرات مشتریان</h3>
                    <div class="rating-summary">
                        <strong>${average}</strong>
                        <span>از 5</span>
                    </div>
                    <div class="reviews-list">
                        ${reviews.map(review => `
                            <div class="review-item">
                                <div class="review-header">
                                    <strong>${review.name}</strong>
                                    <span>${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}</span>
                                </div>
                                <p>${review.text}</p>
                            </div>
                        `).join("")}
                    </div>
                </div>
            `;

            let currentGalleryIndex = 0;

            const mainGalleryImage = document.getElementById("productMainGalleryImage");
            const galleryCounter = document.getElementById("productGalleryCounter");

            function showGalleryImage(index) {
                if (!mainGalleryImage || safeGallery.length === 0) return;

                currentGalleryIndex =
                    (index + safeGallery.length) % safeGallery.length;

                mainGalleryImage.src = safeGallery[currentGalleryIndex];

                if (galleryCounter) {
                    galleryCounter.textContent =
                        `${currentGalleryIndex + 1} / ${safeGallery.length}`;
                }
            }

            const previousGalleryButton =
                detailRoot.querySelector("[data-gallery-prev]");

            const nextGalleryButton =
                detailRoot.querySelector("[data-gallery-next]");

            if (previousGalleryButton) {
                previousGalleryButton.addEventListener("click", () => {
                    showGalleryImage(currentGalleryIndex - 1);
                });
            }

            if (nextGalleryButton) {
                nextGalleryButton.addEventListener("click", () => {
                    showGalleryImage(currentGalleryIndex + 1);
                });
            }

        } catch (error) {
            console.error("Product detail error:", error);
            detailRoot.innerHTML = `
                <div class="empty-state">
                    خطا در بارگذاری محصول.
                </div>
            `;
        }
    }

    async function loadAboutUs() {
        const aboutContent =
            document.getElementById("aboutContent");

        if (!aboutContent) {
            return;
        }

        try {
            const response =
                await fetch("/api/settings/about");

            const data =
                await response.json();

            const aboutText =
                (data.about || "").trim();

            aboutContent.textContent =
                aboutText ||
                "به‌زودی اطلاعاتی درباره فروشگاه اینجا قرار می‌گیرد.";

        } catch (error) {
            console.error(
                "About us error:",
                error
            );

            aboutContent.textContent =
                "به‌زودی اطلاعاتی درباره فروشگاه اینجا قرار می‌گیرد.";
        }
    }

    async function loadStaticContent(targetId, keyName, fallbackText) {
        const target = document.getElementById(targetId);

        if (!target) {
            return;
        }

        try {
            const response = await fetch(`/api/settings/${keyName}`);
            const data = await response.json();
            const value = String(data[keyName] || "").trim();
            target.innerHTML = value || fallbackText;
        } catch (error) {
            console.error(`${keyName} content error:`, error);
            target.innerHTML = fallbackText;
        }
    }

    function stripHTML(value) {
        return String(value || "")
            .replace(/<[^>]+>/g, " ")
            .replace(/&nbsp;/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    }

    function getArticlePreview(article) {
        const rawText = String(article.body || article.summary || "").trim();
        return rawText ? stripHTML(rawText).slice(0, 220) : "بدنهٔ مقاله ثبت نشده است.";
    }

    function getArticleTarget(article) {
        // Article cards always open the site's own detail page.
        // Optional external links are shown only at the bottom of the article body.
        const slug = String(article.slug || article.title || "article").toLowerCase().trim();
        return { url: `/article.html?slug=${encodeURIComponent(slug)}`, target: "_self" };
    }

    function renderFeaturedArticles(articles) {
        const grid = document.getElementById("importantArticlesGrid");
        if (!grid) return;
        const safeArticles = Array.isArray(articles) ? articles : [];
        if (!safeArticles.length) {
            grid.innerHTML = '<p class="articles-empty-state">هنوز مقاله‌ای منتشر نشده است.</p>';
            return;
        }
        grid.innerHTML = safeArticles.map(article => {
            const targetInfo = getArticleTarget(article);
            const preview = getArticlePreview(article);
            const imageMarkup = article.image
                ? `<img class="home-article-image" src="${escapeHTML(article.image)}" alt="${escapeHTML(article.title || 'تصویر مقاله')}" loading="lazy">`
                : '<div class="home-article-image home-article-image-placeholder">ویتارا پارت</div>';
            return `
                <a href="${escapeHTML(targetInfo.url)}" class="featured-article-card" style="display:block; text-decoration:none;" target="_self">
                    ${imageMarkup}
                    <div class="featured-article-content">
                        <div class="featured-article-tag">${escapeHTML(article.category || "مقاله")}</div>
                        <h3>${escapeHTML(article.title || "مقاله")}</h3>
                        <p>${escapeHTML(preview)}</p>
                        <div class="featured-article-meta">
                            <span>⏱ ${escapeHTML(article.readTime || "۵ دقیقه")}</span>
                            <span>${escapeHTML(article.author || "مدیریت فروشگاه")}</span>
                        </div>
                        <div style="margin-top: 12px; color: var(--primary); font-weight: 800;">خواندن مقاله ←</div>
                    </div>
                </a>
            `;
        }).join("");
    }

    function renderBlogArticleList(articles) {
        const list = document.getElementById("blogArticleList");

        if (!list) {
            return;
        }

        const safeArticles = Array.isArray(articles) && articles.length ? articles : [];

        if (!safeArticles.length) {
            list.innerHTML = "<p>هنوز مقاله‌ای ثبت نشده است.</p>";
            return;
        }

        list.innerHTML = safeArticles.map(article => {
            const targetInfo = getArticleTarget(article);
            const preview = getArticlePreview(article);

            return `
                <article class="blog-article-item" style="border: 1px solid var(--border); border-radius: 16px; padding: 18px 20px; margin-bottom: 16px; background: #fff;">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:10px; flex-wrap:wrap;">
                        <span style="background:#fff2f4; color:var(--primary); padding:6px 12px; border-radius:999px; font-size:11px; font-weight:800;">${escapeHTML(article.category || "مقاله")}</span>
                        <span style="color:var(--muted); font-size:12px;">${escapeHTML(article.readTime || "۵ دقیقه")}</span>
                    </div>
                    <h3 style="margin-bottom:10px; font-size:22px; color:var(--dark);">${escapeHTML(article.title || "مقاله")}</h3>
                    <p style="color:var(--muted); line-height:2; margin-bottom:14px;">${escapeHTML(preview)}</p>
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
                        <a href="${targetInfo.url}" target="${targetInfo.target}" rel="noopener noreferrer" style="color:var(--primary); font-weight:800; text-decoration:none;">خواندن کامل مقاله →</a>
                    </div>
                </article>
            `;
        }).join("");
    }

    async function loadFeaturedArticles() {
        try {
            const response = await fetch("/api/settings/articles");
            const data = await response.json();
            renderFeaturedArticles(data.articles || []);
            renderBlogArticleList(data.articles || []);
        } catch (error) {
            console.error("Featured articles error:", error);
            renderFeaturedArticles([]);
            renderBlogArticleList([]);
        }
    }

    async function loadArticleDetail() {
        const detailRoot = document.getElementById("articleDetail");

        if (!detailRoot) {
            return;
        }

        const params = new URLSearchParams(window.location.search);
        const slug = params.get("slug");

        if (!slug) {
            detailRoot.innerHTML = "<p>هیچ مقاله‌ای انتخاب نشده است.</p>";
            return;
        }

        try {
            const response = await fetch(`/api/articles/${encodeURIComponent(slug)}`);
            const data = await response.json();

            if (!response.ok || !data.article) {
                detailRoot.innerHTML = "<p>مقاله موردنظر پیدا نشد.</p>";
                return;
            }

            const article = data.article;
            const articleBody = String(article.body || article.content || article.summary || "").trim();
            // متن مدیر را به شکل متن امن و خوانا با حفظ پاراگراف‌ها نمایش بده.
            const bodyHtml = articleBody
                ? articleBody.split(/\n\s*\n/).map(paragraph => `<p>${escapeHTML(paragraph).replace(/\n/g, "<br>")}</p>`).join("")
                : "<p>متنی برای این مقاله ثبت نشده است.</p>";
            const rawLink = String(article.link || article.externalLink || "").trim();
            let externalLink = "";
            try {
                const parsedLink = new URL(rawLink);
                if (parsedLink.protocol === "http:" || parsedLink.protocol === "https:") externalLink = parsedLink.href;
            } catch (_) {}

            detailRoot.innerHTML = `
                <article class="article-page-box">
                    <div class="article-page-header">
                        <span class="featured-article-tag">${escapeHTML(article.category || "مقاله")}</span>
                        <h1>${escapeHTML(article.title || "مقاله")}</h1>
                        <div class="featured-article-meta" style="justify-content:flex-start;">
                            <span>✍️ ${escapeHTML(article.author || "مدیریت فروشگاه")}</span>
                            <span>👁 ${Number(article.views || 0).toLocaleString("fa-IR")}</span>
                            <span>⏱ ${escapeHTML(article.readTime || "۵ دقیقه")}</span>
                        </div>
                    </div>

                    ${article.image ? `<img class="article-detail-image" src="${escapeHTML(article.image)}" alt="${escapeHTML(article.title || 'تصویر مقاله')}" loading="eager">` : ""}
                    <div class="article-page-body">
                        ${bodyHtml}

                        ${externalLink ? `
                            <div style="margin-top: 28px; border: 1px solid var(--border); border-radius: 14px; padding: 18px 20px; background: #fffafc;">
                                <h3 style="margin: 0 0 10px; color: var(--dark);">مقاله کامل</h3>
                                <a href="${externalLink}" target="_blank" rel="noopener noreferrer" style="display:inline-block; background: var(--primary); color: #fff; padding: 10px 18px; border-radius: 10px; text-decoration: none; font-weight: 700;">
                                    باز کردن مقاله کامل
                                </a>
                            </div>
                        ` : ""}
                    </div>
                </article>
            `;
        } catch (error) {
            console.error("Article detail error:", error);
            detailRoot.innerHTML = "<p>خطا در بارگذاری مقاله.</p>";
        }
    }

    async function loadShopAddress() {
        const shopAddressBox =
            document.getElementById("shopAddressBox");

        if (!shopAddressBox) {
            return;
        }

        try {
            const response =
                await fetch("/api/settings/shop-address");

            const data =
                await response.json();

            const address =
                String(data.shopAddress || "").trim();

            if (!address) {
                shopAddressBox.textContent = "آدرس فروشگاه: به‌زودی";
                shopAddressBox.style.display = "flex";
                return;
            }

            shopAddressBox.textContent =
                "آدرس فروشگاه: " + address;
            shopAddressBox.style.display = "flex";

        } catch (error) {
            console.error(
                "Shop address error:",
                error
            );

            shopAddressBox.textContent = "آدرس فروشگاه: به‌زودی";
            shopAddressBox.style.display = "flex";
        }
    }

    // --------------------------------------------------
    // محصولات پرفروش
    // --------------------------------------------------

    async function loadBestsellers() {
        const bestsellersGrid =
            document.getElementById("bestsellersGrid");

        if (!bestsellersGrid) {
            return;
        }

        try {
            const response =
                await fetch("/api/products/bestsellers");

            const data =
                await response.json();

            const items =
                Array.isArray(data.products)
                    ? data.products.filter(product => {
                        const isAdminSelected =
                            Number(product.is_bestseller) === 1;

                        const salesCount = Number(
                            product.sales_count ??
                            product.sold_count ??
                            product.order_count ??
                            0
                        );

                        return isAdminSelected || salesCount > 10;
                    })
                    : [];

            bestsellersGrid.innerHTML = "";

            items.slice(0, 8).forEach(product => {
                bestsellersGrid.appendChild(
                    buildProductCard(product)
                );
            });

        } catch (error) {
            console.error(
                "Bestsellers error:",
                error
            );
        }
    }

    // --------------------------------------------------
    // اعمال فیلتر/جستجو از روی آدرس صفحه
    // (وقتی از صفحه‌ی دیگری با یک دسته یا جستجوی خاص می‌آییم)
    // --------------------------------------------------

    if (productsGrid) {

        const urlParams =
            new URLSearchParams(window.location.search);

        const urlCategory = urlParams.get("category");
        const urlSearch = urlParams.get("search");
        const urlCarModel = urlParams.get("car");

        if (urlCategory) {

            selectedCategory = urlCategory;

            categoryChips.forEach(chip => {

                const chipCategory =
                    chip.dataset.category ||
                    chip.textContent.trim() ||
                    "همه";

                chip.classList.toggle(
                    "active",
                    chipCategory === urlCategory
                );
            });
        }

        if (urlSearch) {

            if (searchInput) {
                searchInput.value = urlSearch;
            }

            if (productSearch) {
                productSearch.value = urlSearch;
            }
        }

        // فیلتر خودرو که از دکمه‌های راهنمای صفحه اصلی ارسال شده است
        if (urlCarModel && carModelFilter) {
            carModelFilter.value = urlCarModel;
        }
    }

    // --------------------------------------------------
    // شروع
    // --------------------------------------------------

    updateCartBadge();
    renderCart();
    loadProducts();
    loadProductDetail();
    loadAboutUs();
    loadFeaturedArticles();
    loadArticleDetail();
    loadShopAddress();
    loadBestsellers();
    loadStaticContent("warrantyContent", "warranty", "<p>در حال آماده‌سازی محتوای ضمانت...</p>");
    loadStaticContent("termsContent", "terms", "<p>در حال آماده‌سازی محتوای قوانین...</p>");
    loadStaticContent("blogContent", "blog", "<p>در حال آماده‌سازی محتوای مقالات...</p>");
});

// --------------------------------------------------
// راهنمای خودروها: فقط کارت انتخاب‌شده باز بماند
// --------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
    const guideDetails = Array.from(
        document.querySelectorAll(".suzuki-guide .guide-details")
    );

    guideDetails.forEach((detailsElement) => {
        const summary = detailsElement.querySelector(":scope > summary");
        if (!summary) return;

        // کنترل مستقیم کلیک برای جلوگیری از باز شدن ناخواسته چند کارت
        summary.addEventListener("click", (event) => {
            event.preventDefault();

            const shouldOpen = !detailsElement.open;

            guideDetails.forEach((otherDetails) => {
                otherDetails.open = false;
            });

            detailsElement.open = shouldOpen;
        });
    });
});


// Home page slider: play the intro movie once, then reveal clickable car cards.
(() => {
    const slides = Array.from(document.querySelectorAll('.home-slide'));
    const dots = Array.from(document.querySelectorAll('.slider-dot'));
    const next = document.querySelector('.slider-next');
    const prev = document.querySelector('.slider-prev');
    if (slides.length < 2) return;
    let active = 0;
    let timer = null;
    const delayForActive = () => slides[active]?.classList.contains('intro-slide') ? 13500 : 5500;
    const resetIntro = (slide) => {
        const film = slide.querySelector('.intro-driving-film');
        slide.classList.remove('intro-finished');
        const endScreen = slide.querySelector('.intro-end-screen');
        if (endScreen) endScreen.setAttribute('aria-hidden', 'true');
        if (film && film.tagName === 'VIDEO') {
            film.pause();
            try { film.currentTime = 0; } catch (_) {}
        }
    };
    const show = (index) => {
        const previous = slides[active];
        if (previous && previous !== slides[(index + slides.length) % slides.length]) resetIntro(previous);
        active = (index + slides.length) % slides.length;
        slides.forEach((slide, i) => {
            const selected = i === active;
            slide.classList.toggle('is-active', selected);
            slide.setAttribute('aria-hidden', selected ? 'false' : 'true');
            if (selected && slide.classList.contains('intro-slide')) {
                const film = slide.querySelector('.intro-driving-film');
                if (film && film.tagName === 'VIDEO') {
                    film.play().catch(() => {});
                }
            }
        });
        dots.forEach((dot, i) => {
            const selected = i === active;
            dot.classList.toggle('is-active', selected);
            if (selected) dot.setAttribute('aria-current', 'true');
            else dot.removeAttribute('aria-current');
        });
    };
    const stop = () => { if (timer) window.clearTimeout(timer); timer = null; };
    const schedule = () => {
        stop();
        if (slides[active]?.classList.contains('intro-slide') && slides[active].classList.contains('intro-finished')) return;
        timer = window.setTimeout(() => { show(active + 1); schedule(); }, delayForActive());
    };
    const go = (index) => { stop(); show(index); schedule(); };
    const intro = slides.find(slide => slide.classList.contains('intro-slide'));
    const introVideo = intro?.querySelector('video.intro-driving-film');
    introVideo?.addEventListener('ended', () => {
        if (slides[active] !== intro) return;
        stop();
        intro.classList.add('intro-finished');
        intro.querySelector('.intro-end-screen')?.setAttribute('aria-hidden', 'false');
    });
    introVideo?.addEventListener('error', () => {
        if (slides[active] !== intro) return;
        intro.classList.add('intro-finished');
        intro.querySelector('.intro-end-screen')?.setAttribute('aria-hidden', 'false');
        stop();
    });
    next?.addEventListener('click', () => go(active + 1));
    prev?.addEventListener('click', () => go(active - 1));
    dots.forEach((dot, i) => dot.addEventListener('click', () => go(i)));
    const slider = document.querySelector('.home-slider');
    slider?.addEventListener('mouseenter', stop);
    slider?.addEventListener('mouseleave', schedule);
    show(0);
    schedule();
})();;
