
// ==========================================
// JOLS MEDIX - MAIN JAVASCRIPT
// ==========================================

// 1. SUPABASE CONFIGURATION

const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";

const supabaseClient =
  SUPABASE_URL.startsWith("https://") &&
  SUPABASE_ANON_KEY !== "YOUR_SUPABASE_ANON_KEY"
    ? window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_ANON_KEY
      )
    : null;


// ==========================================
// 2. PRODUCT CATALOGUE
// Add more products by adding objects below.
// ==========================================

const products = [
  {
    id: "lungitox",
    name: "Lungitox (Smokers Pride)",
    category: "HERBAL TEA",
    size: "30 Tea Bags",
    price: 0,
    image: "images/lungitox.jpg",
    description: "Add the verified product description here."
  },

  {
    id: "eu-tea",
    name: "EU Tea (Eliminate Ulcer)",
    category: "HERBAL POWDER",
    size: "150g",
    price: 0,
    image: "images/eu-tea.jpg",
    description: "Add the verified product description here."
  },

  {
    id: "product-three",
    name: "Product Three",
    category: "PRODUCT COLLECTION",
    size: "Enter size",
    price: 0,
    image: "images/product-3.jpg",
    description: "Add your third product information here."
  },

  {
    id: "product-four",
    name: "Product Four",
    category: "PRODUCT COLLECTION",
    size: "Enter size",
    price: 0,
    image: "images/product-4.jpg",
    description: "Add your fourth product information here."
  },

  {
    id: "product-five",
    name: "Product Five",
    category: "PRODUCT COLLECTION",
    size: "Enter size",
    price: 0,
    image: "images/product-5.jpg",
    description: "Add your fifth product information here."
  },

  {
    id: "product-six",
    name: "Product Six",
    category: "PRODUCT COLLECTION",
    size: "Enter size",
    price: 0,
    image: "images/product-6.jpg",
    description: "Add your sixth product information here."
  }
];


// ==========================================
// 3. DISPLAY PRODUCTS
// ==========================================

const productGrid = document.querySelector("#product-grid");
const productSelect = document.querySelector("#product-select");

function formatPrice(price) {
  if (!price) return "PRICE TO BE CONFIRMED";

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0
  }).format(price);
}

function displayProducts() {
  productGrid.innerHTML = "";

  productSelect.innerHTML =
    '<option value="">Choose a product</option>';

  products.forEach((product, index) => {

    const card = document.createElement("article");
    card.className = "product-card";

    const image = document.createElement("div");
    image.className = "product-image";

    const img = document.createElement("img");
    img.src = product.image;
    img.alt = product.name;
    img.loading = "lazy";

    img.onerror = () => {
      image.classList.add("image-unavailable");
      img.style.display = "none";
      image.dataset.placeholder = product.name;
    };

    const number = document.createElement("span");
    number.className = "product-number";
    number.textContent =
      `PRODUCT ${String(index + 1).padStart(2, "0")}`;

    image.append(img, number);

    const info = document.createElement("div");
    info.className = "product-info";

    const category = document.createElement("span");
    category.className = "eyebrow";
    category.textContent = product.category;

    const title = document.createElement("h3");
    title.textContent = product.name;

    const size = document.createElement("p");
    size.textContent = product.size;

    const price = document.createElement("div");
    price.className = "product-price";
    price.textContent = formatPrice(product.price);

    const description = document.createElement("p");
    description.textContent = product.description;

    const button = document.createElement("a");
    button.className = "product-order";
    button.href = "#order";
    button.textContent = "ORDER THIS PRODUCT →";

    button.addEventListener("click", () => {
      productSelect.value = product.id;
    });

    info.append(
      category,
      title,
      size,
      price,
      description,
      button
    );

    card.append(image, info);
    productGrid.appendChild(card);

    const option = document.createElement("option");
    option.value = product.id;
    option.textContent = product.name;

    productSelect.appendChild(option);
  });

  document.querySelector("#product-count").textContent =
    `${products.length} PRODUCTS`;
}

displayProducts();


// ==========================================
// 4. MOBILE NAVIGATION
// ==========================================

const menuToggle = document.querySelector("#menu-toggle");
const nav = document.querySelector(".header nav");

menuToggle.addEventListener("click", () => {
  nav.classList.toggle("active");
});

nav.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    nav.classList.remove("active");
  });
});


// ==========================================
// 5. ORDER SUBMISSION
// ==========================================

const orderForm = document.querySelector("#order-form");
const formMessage = document.querySelector("#form-message");

orderForm.addEventListener("submit", async event => {
  event.preventDefault();

  if (!supabaseClient) {
    formMessage.textContent =
      "Connect your Supabase credentials before accepting orders.";
    return;
  }

  const data = new FormData(orderForm);

  const selectedProduct = products.find(
    product => product.id === data.get("product")
  );

  if (!selectedProduct) {
    formMessage.textContent = "Please select a valid product.";
    return;
  }

  const order = {
    customer_name: String(data.get("customer_name")).trim(),
    phone: String(data.get("phone")).trim(),
    address: String(data.get("address")).trim(),
    city: String(data.get("city")).trim(),
    product_name: selectedProduct.name,
    quantity: Number(data.get("quantity")),
    note: String(data.get("note") || "").trim(),
    payment_method: "cash_on_delivery",
    notification_consent:
      data.get("notification_consent") === "on",
    status: "pending"
  };

  const button = orderForm.querySelector(".submit-btn");

  button.disabled = true;
  button.textContent = "PROCESSING ORDER...";

  const { error } = await supabaseClient
    .from("orders")
    .insert(order);

  button.disabled = false;
  button.textContent = "SUBMIT MY ORDER →";

  if (error) {
    console.error(error);
    formMessage.textContent =
      "Order submission failed. Please try again.";
    return;
  }

  orderForm.reset();

  formMessage.textContent =
    "Thank you! Your order request has been received. We will contact you for confirmation.";
});


// ==========================================
// 6. NOTIFICATION SYSTEM
// ==========================================

const toast = document.querySelector("#order-toast");

const toastHeading =
  document.querySelector("#toast-heading");

const toastMessage =
  document.querySelector("#toast-message");

const toastTime =
  document.querySelector("#toast-time");

let toastTimeout;

function showToast(title, message, time) {

  toastHeading.textContent = title;
  toastMessage.textContent = message;
  toastTime.textContent = time;

  toast.hidden = false;

  clearTimeout(toastTimeout);

  toastTimeout = setTimeout(() => {
    toast.hidden = true;
  }, 6500);
}

document.querySelector("#toast-close")
  .addEventListener("click", () => {
    toast.hidden = true;
    clearTimeout(toastTimeout);
  });


// ==========================================
// 7. AUTOMATED PROMOTIONAL NOTIFICATIONS
// These are NOT fake purchase notifications.
// ==========================================

const promotionalMessages = [
  {
    title: "Welcome to JOLS MEDIX",
    message: "Discover our growing herbal product collection.",
    time: "Explore our collection"
  },
  {
    title: "Free Delivery",
    message: "Free delivery is available in eligible locations.",
    time: "JOLS MEDIX"
  },
  {
    title: "Payment on Delivery",
    message: "Place your order and pay when it arrives.",
    time: "Convenient shopping"
  },
  {
    title: "Explore Lungitox",
    message: "Discover our Lungitox product presentation.",
    time: "Featured collection"
  },
  {
    title: "Discover EU Tea",
    message: "Explore the EU Tea product information.",
    time: "View product details"
  }
];

let promoIndex = 0;

function showPromo() {
  const message = promotionalMessages[promoIndex];

  showToast(
    message.title,
    message.message,
    message.time
  );

  promoIndex =
    (promoIndex + 1) % promotionalMessages.length;
}

function schedulePromo() {
  const delay = 22000 + Math.random() * 18000;

  setTimeout(() => {
    if (toast.hidden) {
      showPromo();
    }

    schedulePromo();
  }, delay);
}

setTimeout(showPromo, 9000);
schedulePromo();


// ==========================================
// 8. REAL RECENT-ORDER NOTIFICATIONS
// Only customers who opted in are displayed.
// ==========================================

let displayedOrders = new Set();
let realOrders = [];
let orderCursor = 0;

function timeAgo(date) {
  const minutes = Math.max(
    1,
    Math.floor((Date.now() - new Date(date).getTime()) / 60000)
  );

  if (minutes < 60) {
    return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  }

  return `${Math.floor(hours / 24)} days ago`;
}

async function fetchRealOrders() {
  if (!supabaseClient) return;

  const { data, error } = await supabaseClient
    .from("public_order_notifications")
    .select("id, first_name, city, product_name, quantity, created_at")
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) {
    console.error("Notification loading failed:", error);
    return;
  }

  realOrders = (data || []).filter(
    order => !displayedOrders.has(order.id)
  );

  orderCursor = 0;
}

function showRealOrder() {
  if (toast.hidden === false) return;

  if (!realOrders.length || orderCursor >= realOrders.length) {
    fetchRealOrders();
    return;
  }

  const order = realOrders[orderCursor++];

  displayedOrders.add(order.id);

  const name = order.first_name || "A customer";
  const city = order.city || "Nigeria";

  showToast(
    "Recent Order Submitted",
    `${name} from ${city} submitted an order for ${order.quantity} × ${order.product_name}.`,
    timeAgo(order.created_at)
  );
}

if (supabaseClient) {
  fetchRealOrders();

  setTimeout(showRealOrder, 14000);

  setInterval(showRealOrder, 42000);

  setInterval(fetchRealOrders, 90000);
}


// ==========================================
// 9. LOAD CUSTOMER REVIEWS
// ==========================================

async function loadReviews() {
  if (!supabaseClient) return;

  const { data, error } = await supabaseClient
    .from("reviews")
    .select("customer_name, rating, review_text")
    .eq("approved", true)
    .order("created_at", { ascending: false })
    .limit(6);

  if (error) {
    console.warn("Reviews unavailable:", error.message);
    return;
  }

  const reviewGrid = document.querySelector("#review-grid");
  reviewGrid.replaceChildren();

  if (!data.length) {
    reviewGrid.textContent =
      "Approved customer reviews will appear here.";
    return;
  }

  data.forEach(review => {
    const card = document.createElement("article");
    card.className = "review-card";

    const stars = document.createElement("div");
    stars.className = "stars";
    stars.textContent = "★".repeat(
      Math.max(0, Math.min(5, review.rating))
    );

    const text = document.createElement("p");
    text.textContent = review.review_text;

    const name = document.createElement("strong");
    name.textContent = review.customer_name;

    card.append(stars, text, name);
    reviewGrid.appendChild(card);
  });
}

loadReviews();


// ==========================================
// 10. FOOTER YEAR
// ==========================================

document.querySelector("#year").textContent =
  new Date().getFullYear();
