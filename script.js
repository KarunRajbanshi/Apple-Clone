// ---------- PRODUCT DATA ----------

const products = [
    {
        id: 1,
        name: "iPhone 17 Pro",
        category: "iPhone",
        price: 189900,
        description: "A powerful camera system and a brilliant display.",
        image: "Images/iphone17pro.jpg"
    },
    {
        id: 2,
        name: "iPhone 17",
        category: "iPhone",
        price: 149900,
        description: "A beautiful everyday iPhone, made to do more.",
        image: "Images/iphone17.jpg"
    },
    {
        id: 3,
        name: "MacBook Pro",
        category: "Mac",
        price: 289900,
        description: "Serious performance for demanding projects.",
        image: "Images/macbookpro.jpg"
    },
    {
        id: 4,
        name: "MacBook Air",
        category: "Mac",
        price: 179900,
        description: "Incredibly light. Ready for wherever you go.",
        image: "Images/macbookair.jpg"
    },
    {
        id: 5,
        name: "iPad Air",
        category: "iPad",
        price: 99900,
        description: "A versatile canvas for work, study and play.",
        image: "Images/ipadair.jpg"
    },
    {
        id: 6,
        name: "iPad Pro",
        category: "iPad",
        price: 159900,
        description: "A powerful experience in a remarkably thin design.",
        image: "Images/ipadpro.jpg"
    },
    {
        id: 7,
        name: "Apple Watch Series",
        category: "Watch",
        price: 59900,
        description: "Helpful health and fitness features on your wrist.",
        image: "Images/watch.jpg"
    },
    {
        id: 8,
        name: "AirPods Pro",
        category: "AirPods",
        price: 39900,
        description: "Immersive sound with active noise cancellation.",
        image: "Images/airpods.jpg"
    }
];

const CATEGORIES = ["iPhone", "Mac", "iPad", "Watch", "AirPods"];


// ---------- DOM HELPERS ----------

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const formatPrice = (amount) => "Rs. " + Math.round(amount).toLocaleString("en-IN");


// ---------- STATE ----------

const loadCart = () => {
    try {
        const saved = JSON.parse(localStorage.getItem("appleCart") || "[]");
        if (!Array.isArray(saved)) return [];

        // Match saved items against current product data so images/prices stay correct
        return saved.map((item) => {
            const product = products.find((p) => p.id === Number(item.id));
            if (!product) return null;
            const quantity = Math.max(1, Math.floor(Number(item.quantity)) || 1);
            return { ...product, quantity };
        }).filter(Boolean);
    } catch (error) {
        return [];
    }
};

let cart = loadCart();

let activeCategory = sessionStorage.getItem("appleCategory") || "all";
if (activeCategory !== "all" && !CATEGORIES.includes(activeCategory)) {
    activeCategory = "all";
}

let searchText = "";
let toastTimer = null;


// DOM references
const productGrid = $("#productGrid");
const cartItemsEl = $("#cartItems");
const cartDrawer = $("#cartDrawer");
const cartOverlay = $("#cartOverlay");
const drawerMenu = $("#drawerMenu");
const navOverlay = $("#navOverlay");
const hamburgerBtn = $("#hamburgerBtn");
const searchInput = $("#searchInput");
const toastEl = $("#toast");


// ---------- TOAST ----------

const showToast = (message) => {
    toastEl.textContent = message;
    toastEl.classList.add("show");

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toastEl.classList.remove("show");
    }, 2000);
};


// ---------- SCROLL LOCK ----------

const updateScrollLock = () => {
    const locked =
        cartDrawer.classList.contains("is-open") ||
        drawerMenu.classList.contains("is-open");

    document.body.style.overflow = locked ? "hidden" : "";
};


// ---------- DISPLAY PRODUCTS ----------

const renderProducts = () => {
    const filteredProducts = products.filter((product) => {
        const categoryMatch =
            activeCategory === "all" || product.category === activeCategory;

        const searchMatch =
            product.name.toLowerCase().includes(searchText) ||
            product.category.toLowerCase().includes(searchText);

        return categoryMatch && searchMatch;
    });

    if (filteredProducts.length === 0) {
        productGrid.innerHTML = '<p class="no-results">No products found.</p>';
        return;
    }

    productGrid.innerHTML = filteredProducts.map((product) => `
        <article class="product-card">
            <img
                src="${product.image}"
                alt="${product.name}"
                class="product-image"
                loading="lazy"
            >
            <div class="product-info">
                <p class="product-category">${product.category}</p>
                <h3>${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <p class="product-price">${formatPrice(product.price)}</p>
                <button class="add-btn" data-id="${product.id}" type="button">
                    Add to Bag
                </button>
            </div>
        </article>
    `).join("");
};


// ---------- CART ACTIONS ----------

const saveCart = () => {
    localStorage.setItem("appleCart", JSON.stringify(cart));
    renderCart();
};

const addToCart = (id) => {
    const product = products.find((item) => item.id === id);
    if (!product) return;

    const existingItem = cart.find((item) => item.id === id);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveCart();
    showToast(product.name + " added to your bag");
};

const changeQuantity = (id, change) => {
    const item = cart.find((product) => product.id === id);
    if (!item) return;

    item.quantity += change;
    cart = cart.filter((product) => product.quantity > 0);

    saveCart();
};

const removeProduct = (id) => {
    cart = cart.filter((item) => item.id !== id);
    saveCart();
    showToast("Product removed from bag");
};

const clearCart = () => {
    cart = [];
    saveCart();
    showToast("Your bag has been cleared");
};


// ---------- DISPLAY CART ----------

const renderCart = () => {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tax = subtotal * 0.13;
    const total = subtotal + tax;

    $("#cartCount").textContent = totalItems;
    $("#cartCount2").textContent = totalItems;

    $("#subtotal").textContent = formatPrice(subtotal);
    $("#tax").textContent = formatPrice(tax);
    $("#total").textContent = formatPrice(total);

    const isEmpty = cart.length === 0;

    $("#emptyCart").style.display = isEmpty ? "block" : "none";
    $("#cartFooter").style.display = isEmpty ? "none" : "block";

    cartItemsEl.innerHTML = cart.map((item) => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.name}">
            <div>
                <h4>${item.name}</h4>
                <p>${formatPrice(item.price)}</p>
                <div class="quantity">
                    <button data-id="${item.id}" data-change="-1" type="button" aria-label="Decrease quantity">−</button>
                    <span>${item.quantity}</span>
                    <button data-id="${item.id}" data-change="1" type="button" aria-label="Increase quantity">+</button>
                </div>
                <button class="remove-btn" data-remove="${item.id}" type="button">Remove</button>
            </div>
        </div>
    `).join("");
};


// ---------- DRAWERS ----------

const openCart = () => {
    closeMenu();
    cartDrawer.classList.add("is-open");
    cartOverlay.classList.add("is-open");
    updateScrollLock();
};

const closeCart = () => {
    cartDrawer.classList.remove("is-open");
    cartOverlay.classList.remove("is-open");
    updateScrollLock();
};

const openMenu = () => {
    closeCart();
    drawerMenu.classList.add("is-open");
    navOverlay.classList.add("is-open");
    hamburgerBtn.setAttribute("aria-expanded", "true");
    updateScrollLock();
};

const closeMenu = () => {
    drawerMenu.classList.remove("is-open");
    navOverlay.classList.remove("is-open");
    hamburgerBtn.setAttribute("aria-expanded", "false");
    updateScrollLock();
};


// ---------- CATEGORY / NAVIGATION ----------

const selectCategory = (category) => {
    activeCategory = category;
    sessionStorage.setItem("appleCategory", category);

    $$(".filter-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.category === category);
    });

    renderProducts();
};

const goToCategory = (category) => {
    if (category) {
        selectCategory(category);
    }

    closeMenu();
    closeCart();

    const target = $("#products");
    if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
};


// ---------- EVENTS: PRODUCTS & CART ----------

// Filter buttons
$$(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => selectCategory(btn.dataset.category));
});

// Search
searchInput.addEventListener("input", () => {
    searchText = searchInput.value.toLowerCase().trim();
    renderProducts();
});

// Category links (header nav, drawer menu, feature links, footer)
document.addEventListener("click", (event) => {
    const link = event.target.closest("[data-category-link]");
    if (!link) return;

    event.preventDefault();
    goToCategory(link.dataset.category);
});

// Add to bag
productGrid.addEventListener("click", (event) => {
    const button = event.target.closest(".add-btn");
    if (!button) return;

    addToCart(Number(button.dataset.id));
});

// Cart quantity & remove
cartItemsEl.addEventListener("click", (event) => {
    const quantityBtn = event.target.closest("[data-change]");
    if (quantityBtn) {
        changeQuantity(Number(quantityBtn.dataset.id), Number(quantityBtn.dataset.change));
        return;
    }

    const removeBtn = event.target.closest(".remove-btn");
    if (removeBtn) {
        removeProduct(Number(removeBtn.dataset.remove));
    }
});


// ---------- EVENTS: DRAWERS & BUTTONS ----------

$("#openCartBtn").addEventListener("click", openCart);
$("#closeCartBtn").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

hamburgerBtn.addEventListener("click", openMenu);
$("#closeMenuBtn").addEventListener("click", closeMenu);
navOverlay.addEventListener("click", closeMenu);

// Drawer buttons
$("#menuCartBtn").addEventListener("click", () => {
    closeMenu();
    openCart();
});

$("#menuClearBtn").addEventListener("click", () => {
    clearCart();
    closeMenu();
});

$("#menuTopBtn").addEventListener("click", () => {
    closeMenu();
    window.scrollTo({ top: 0, behavior: "smooth" });
});

$("#clearCartBtn").addEventListener("click", clearCart);

// Checkout (demo)
$("#checkoutBtn").addEventListener("click", () => {
    if (cart.length === 0) {
        showToast("Your bag is empty");
        return;
    }

    showToast("Demo checkout. No payment processed.");
});

// Escape closes any open drawer
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeCart();
        closeMenu();
    }
});


// ---------- INITIALIZE ----------

selectCategory(activeCategory);
renderCart();