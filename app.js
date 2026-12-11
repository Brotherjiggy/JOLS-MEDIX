
/* =====================================================
   JOLS MEDIX — MAIN WEBSITE SCRIPT
   ===================================================== */

/* 1. SUPABASE CONFIGURATION
   Replace both placeholders with your own Supabase details.
*/
const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";

let supabaseClient = null;

if (
  window.supabase &&
  SUPABASE_URL !== "YOUR_SUPABASE_PROJECT_URL" &&
  SUPABASE_ANON_KEY !== "YOUR_SUPABASE_ANON_KEY"
) {
  supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
  );
}

/* 2. BUSINESS SETTINGS
   Replace the WhatsApp number with your real business number.
   Use country code, without +, spaces or leading zero.
   Example Nigeria: 2348012345678
*/
const WHATSAPP_NUMBER = "2340000000000";

/* 3. PRODUCT CATALOG
   Replace sample prices, descriptions and images with actual details.
   Set price to null if you do not want to display a price yet.
*/
const products = [
  {
    id: "lungitox",
    name: "Lungitox (Smokers Pride)",
    category: "PRODUCT COLLECTION",
    size: "30 Tea Bags",
    description: "Explore the Lungitox product from the JOLS MEDIX collection.",
    price: null,
    image: "images/lungitox.jpg"
  },
  {
    id: "eu-tea",
    name: "EU Tea (Eliminate Ulcer)",
    category: "PRODUCT COLLECTION",
    size: "150g",
    description: "Discover EU Tea from the JOLS MEDIX product range.",
    price: null,
    image: "images/eu-tea.jpg"
  },
  {
    id: "product-3",
    name: "JOLS MEDIX Product 3",
    category: "PRODUCT COLLECTION",
    size: "Product size",
    description: "Add the correct product information here.",
    price: null,
    image: "images/product-3.jpg"
  },
  {
    id: "product-4",
    name: "JOLS MEDIX Product 4",
    category: "PRODUCT COLLECTION",
    size: "Product size",
    description: "Add the correct product information here.",
    price: null,
    image: "images/product-4.jpg"
  },
  {
    id: "product-5",
    name: "JOLS MEDIX Product 5",
    category: "PRODUCT COLLECTION",
    size: "Product size",
    description: "Add the correct product information here.",
    price: null,
    image: "images/product-5.jpg"
  },
  {
    id: "product-6",
    name: "JOLS MEDIX Product 6",
    category: "PRODUCT COLLECTION",
    size: "Product size",
    description: "Add the correct product information here.",
    price: null,
    image: "images/product-6.jpg"
  }
];

/* 4. SMALL HELPERS */
const byId = (id) => document.getElementById(id);

function formatPrice(price) {
  if (price === null || price === undefined || price === "") {
    return "Contact for price";
  }

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0
  }).format(price);
}

/* 5. DISPLAY PRODUCT CARDS AND ORDER OPTIONS */
function renderProducts() {
  const grid = byId("product-grid");
  const select = byId("product-select");
  const count = byId("product-count");

  if (!grid || !select || !count) return;

  grid.innerHTML = "";
  select.innerHTML = '<option value="">Select a product</option>';

  products.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";

    const imageWrap = document.createElement("div");
    imageWrap.className = "product-image";

    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.name;
    image.loading = "lazy";
    image.onerror = () => {
      image.style.display = "none";
      imageWrap.style.background = "#e9e8df";
    };

    imageWrap.appendChild(image);

    const info = document.createElement("div");
    info.className = "product-info";

    const category = document.createElement("span");
    category.className = "product-category";
    category.textContent = product.category;

    const heading = document.createElement("h3");
    heading.textContent = product.name;

    const description = document.createElement("p");
    description.textContent = `${product.description} ${product.size ? "Size: " + product.size : ""}`;

    const bottom = document.createElement("div");
    bottom.className = "product-bottom";

    const price = document.createElement("span");
    price.className = "product-price";
    price.textContent = formatPrice(product.price);

    const orderButton = document.createElement("button");
    orderButton.type = "button";
    orderButton.className = "product-order";
    orderButton.textContent = "Order now";
    orderButton.addEventListener("click", () => {
      select.value = product.id;
      byId("order").scrollIntoView({ behavior: "smooth" });
    });

    bottom.append(price, orderButton);
    info.append(category, heading, description, bottom);
    card.append(imageWrap, info);
    grid.appendChild(card);

    const option = document.createElement("option");
    option.value = product.id;
    option.textContent = product.name;
    select.appendChild(option);
  });

  count.textContent = `${products.length} products`;
}

/* 6. HERO SLIDESHOW */
function setupSlideshow() {
  const slides = Array.from(document.querySelectorAll(".hero-slide"));
  const dots = Array.from(document.querySelectorAll(".slide-dot"));
  const previous = document.querySelector(".slide-prev");
  const next = document.querySelector(".slide-next");

  if (!slides.length) return;

  let currentSlide = 0;
  let slideshowTimer;

  function showSlide(index) {
    currentSlide = (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {
      slide.classList.toggle("active", i === currentSlide);
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle("active", i === currentSlide);
    });
  }

  function startSlideshow() {
    clearInterval(slideshowTimer);
    slideshowTimer = setInterval(() => {
      showSlide(currentSlide + 1);
    }, 5000);
  }

  previous?.addEventListener("click", () => {
    showSlide(currentSlide - 1);
    startSlideshow();
  });

  next?.addEventListener("click", () => {
    showSlide(currentSlide + 1);
    startSlideshow();
  });

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      showSlide(index);
      startSlideshow();
    });
  });

  document.querySelectorAll("[data-slide-product]").forEach((link) => {
    link.addEventListener("click", () => {
      const productId = link.dataset.slideProduct;
      const select = byId("product-select");

      if (select) select.value = productId;
    });
  });

  showSlide(0);
  startSlideshow();
}

/* 7. MOBILE NAVIGATION */
function setupMobileMenu() {
  const toggle = byId("menu-toggle");
  const nav = byId("main-nav");

  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

/* 8. ORDER FORM */
function setupOrderForm() {
  const form = byId("order-form");
  const message = byId("form-message");
  const submitButton = form?.querySelector(".submit-btn");

  if (!form || !message || !submitButton) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    message.textContent = "";
    message.className = "form-message";

    if (!form.reportValidity()) return;

    if (!supabaseClient) {
      message.textContent =
        "The order system is not connected yet. Please contact JOLS MEDIX directly.";
      message.classList.add("error");
      return;
    }

    const formData = new FormData(form);
    const productId = formData.get("product_id");
    const product = products.find((item) => item.id === productId);
    const quantity = Number(formData.get("quantity"));

    if (!product) {
      message.textContent = "Please select a valid product.";
      message.classList.add("error");
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
      message.textContent = "Please enter a quantity between 1 and 50.";
      message.classList.add("error");
      return;
    }

    const order = {
      customer_name: String(formData.get("customer_name")).trim(),
      phone: String(formData.get("phone")).trim(),
      email: String(formData.get("email") || "").trim() || null,
      state: String(formData.get("state")).trim(),
      city: String(formData.get("city")).trim(),
      address: String(formData.get("address")).trim(),
      product_id: product.id,
      product_name: product.name,
      quantity,
      payment_method: String(formData.get("payment_method")),
      status: "pending"
    };

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    try {
      const { error } = await supabaseClient
        .from("orders")
        .insert([order]);

      if (error) throw error;

      message.textContent =
        "Your order has been submitted successfully. JOLS MEDIX will contact you to confirm the details.";
      message.classList.add("success");

      form.reset();
      byId("product-quantity").value = "1";
    } catch (error) {
      console.error("Order submission error:", error);
      message.textContent =
        "We could not submit your order right now. Please try again or contact us on WhatsApp.";
      message.classList.add("error");
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Submit my order";
    }
  });
}

/* 9.  ACTIVITY NOTIFICATIONS
    Keep the visible ACTIVITY label in the HTML.
*/
function setupActivity() {
  const toast = byId("activity-toast");
  const closeButton = byId("toast-close");

  if (!toast) return;

  const visitor = [
    { name: "visitor", city: "Abuja", quantity: 3, product: "Lungitox" },
    { name: "visitor", city: "Port Harcourt", quantity: 2, product: "EU Tea" },
    { name: "visitor", city: "Calabar", quantity: 1, product: "Lungitox" },
    { name: "visitor", city: "Lagos", quantity: 2, product: "EU Tea" },
    { name: "visitor", city: "Enugu", quantity: 1, product: "Lungitox" },
    { name: "visitor", city: "Ibadan", quantity: 4, product: "EU Tea" }
  ];

  let current = 0;
  let showTimer;
  let nextTimer;

  function hideToast() {
    toast.classList.remove("show");
  }

  function showSample() {
    const sample = samples[current];

    byId("toast-avatar").textContent = "J";
    byId("toast-heading").textContent = "Example order activity";
    byId("toast-message").textContent =
      `${sample.quantity} × ${sample.product} · ${sample.city}`;
    byId("toast-time").textContent = "Illustrative sample — not a real order";

    toast.classList.add("show");

    clearTimeout(showTimer);
    showTimer = setTimeout(hideToast, 6500);

    current = (current + 1) % samples.length;

    const delay = 45000 + Math.floor(Math.random() * 15000);
    clearTimeout(nextTimer);
    nextTimer = setTimeout(showSample, delay);
  }

  closeButton?.addEventListener("click", () => {
    hideToast();
    clearTimeout(showTimer);
    clearTimeout(nextTimer);
  });

  nextTimer = setTimeout(showSample, 7000);
}

/* 10. FOOTER YEAR AND WHATSAPP LINK */
function setupBusinessDetails() {
  const year = byId("year");
  const whatsappLink = byId("whatsapp-link");

  if (year) year.textContent = new Date().getFullYear();

  if (whatsappLink) {
    whatsappLink.href = `https://wa.me/${WHATSAPP_NUMBER}`;
  }
}

/* 11. START THE WEBSITE */
document.addEventListener("DOMContentLoaded", () => {
  renderProducts();
  setupSlideshow();
  setupMobileMenu();
  setupOrderForm();
  setupDemoActivity();
  setupBusinessDetails();
});
