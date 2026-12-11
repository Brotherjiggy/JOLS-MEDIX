
/* ==========================================
   JOLS MEDIX — WEBSITE JAVASCRIPT
   ========================================== */

/* BUSINESS SETTINGS */
const SUPABASE_URL = "https://zyzowqlvuundcsyfoepu.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_fYkRqyg1eHboT8prN2sfrw_bPF9Q6Y3";
const WHATSAPP_NUMBER = "2348114298665";

/* PRODUCT CATALOGUE */
const PRODUCTS = [
  {
    id: "lungitox",
    name: "Lungitox (Smokers Pride)",
    regularPrice: 32000,
    salePrice: 27500
  },
  {
    id: "eu-tea",
    name: "The EU Tea (Eliminate Ulcer)",
    regularPrice: 36000,
    salePrice: 27500
  }
];

/* SUPABASE INITIALIZATION */
let supabaseClient = null;

if (
  window.supabase &&
  SUPABASE_URL.startsWith("https://") &&
  SUPABASE_ANON_KEY.length > 20
) {
  supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
  );
}

const $ = (id) => document.getElementById(id);

function formatNaira(amount) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0
  }).format(amount);
}

function getProduct(productId) {
  return PRODUCTS.find((product) => product.id === productId);
}

/* ==========================================
   1. PRODUCT PRICES
   ========================================== */

function initializeProductPrices() {
  PRODUCTS.forEach((product) => {
    const priceElement = $(`${product.id}-price`);

    if (priceElement) {
      priceElement.textContent = formatNaira(product.salePrice);
    }
  });
}

/* ==========================================
   2. HERO SLIDESHOW
   ========================================== */

function initializeSlideshow() {
  const slides = [...document.querySelectorAll(".hero-slide")];
  const dots = [...document.querySelectorAll(".slide-dot")];

  const previous = $("slide-prev");
  const next = $("slide-next");

  if (!slides.length) return;

  let current = 0;
  let interval = null;

  function displaySlide(index) {
    current = (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {
      slide.classList.toggle("active", i === current);
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle("active", i === current);
      dot.setAttribute("aria-pressed", String(i === current));
    });
  }

  function restartSlideshow() {
    clearInterval(interval);

    interval = setInterval(() => {
      displaySlide(current + 1);
    }, 6000);
  }

  previous?.addEventListener("click", () => {
    displaySlide(current - 1);
    restartSlideshow();
  });

  next?.addEventListener("click", () => {
    displaySlide(current + 1);
    restartSlideshow();
  });

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      displaySlide(index);
      restartSlideshow();
    });
  });

  displaySlide(0);
  restartSlideshow();
}

/* ==========================================
   3. NAVIGATION — DESKTOP AND MOBILE
   ========================================== */

function initializeNavigation() {
  const toggle = $("menu-toggle");
  const nav = $("main-nav");

  if (!nav) return;

  function closeMenu() {
    nav.classList.remove("open");
    toggle?.setAttribute("aria-expanded", "false");
  }

  toggle?.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();

    const isOpen = nav.classList.toggle("open");

    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href").slice(1);
      const target = document.getElementById(targetId);

      if (!target) return;

      event.preventDefault();

      closeMenu();

      target.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });

      history.replaceState(null, "", `#${targetId}`);
    });
  });

  document.addEventListener("click", (event) => {
    if (
      nav.classList.contains("open") &&
      !nav.contains(event.target) &&
      !toggle?.contains(event.target)
    ) {
      closeMenu();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 650) {
      closeMenu();
    }
  });
}

/* ==========================================
   4. PRODUCT ORDER BUTTONS
   ========================================== */

function initializeProductButtons() {
  document.querySelectorAll(
    "[data-order-product], [data-select-product]"
  ).forEach((button) => {
    button.addEventListener("click", () => {
      const productId =
        button.dataset.orderProduct ||
        button.dataset.selectProduct;

      selectProduct(productId);
    });
  });
}

function selectProduct(productId) {
  const product = getProduct(productId);

  if (!product) return;

  const select = $("product-select");

  if (select) {
    select.value = productId;

    select.dispatchEvent(
      new Event("change", { bubbles: true })
    );
  }

  const orderSection = $("order");

  if (orderSection) {
    orderSection.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }
}

/* ==========================================
   5. WHATSAPP AND FOOTER
   ========================================== */

function initializeBusinessDetails() {
  const year = $("year");
  const whatsapp = $("whatsapp-link");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  if (whatsapp) {
    whatsapp.href = `https://wa.me/${WHATSAPP_NUMBER}`;
    whatsapp.target = "_blank";
    whatsapp.rel = "noopener noreferrer";
  }
}

/* ==========================================
   6. STANDALONE PROMOTIONAL POPUP

   Independent of Supabase.
   Does not read orders.
   Does not verify payments.
   Does not claim that sample activity
   represents actual customer purchases.
   ========================================== */

function initializeNotifications() {
  const popup = $("site-notification");

  if (!popup) return;

  const title = $("notification-title");
  const message = $("notification-message");
  const time = $("notification-time");
  const location = $("notification-location");
  const link = $("notification-link");
  const close = $("notification-close");

  if (!title || !message || !time || !link) return;

  const activities = [
    {
      title: "JOLS MEDIX Product Highlight",
      message: "Discover Lungitox — Smokers Pride, 30 Tea Bags.",
      label: "Christmas collection",
      location: "Lungitox",
      href: "#products"
    },
    {
      title: "Christmas Bonanza 2026",
      message: "Explore The EU Tea — Eliminate Ulcer, 150g.",
      label: "Featured product",
      location: "The EU Tea",
      href: "#products"
    },
    {
      title: "Special Christmas Offer",
      message: "Lungitox is currently featured at ₦27,500.",
      label: "Sale price",
      location: "Lungitox",
      href: "#products"
    },
    {
      title: "JOLS MEDIX Store Update",
      message: "The EU Tea is featured in our Christmas collection at ₦27,500.",
      label: "Sale price",
      location: "The EU Tea",
      href: "#products"
    }
  ];

  const FIRST_DELAY = 5000;
  const DISPLAY_DURATION = 5000;
  const NEXT_INTERVAL = 14000;

  let currentIndex = 0;
  let visibleTimer = null;
  let rotationTimer = null;
  let firstTimer = null;
  let dismissed = false;

  function hideNotification() {
    popup.classList.remove("show");
    popup.setAttribute("aria-hidden", "true");
  }

  function showNotification() {
    if (dismissed) return;

    const item = activities[currentIndex];

    title.textContent = item.title;
    message.textContent = item.message;
    time.textContent = item.label;

    if (location) {
      location.textContent = item.location;
    }

    link.textContent = "View product →";
    link.href = item.href;

    popup.classList.add("show");
    popup.setAttribute("aria-hidden", "false");

    currentIndex = (currentIndex + 1) % activities.length;

    clearTimeout(visibleTimer);

    visibleTimer = setTimeout(() => {
      hideNotification();
    }, DISPLAY_DURATION);
  }

  function scheduleNext() {
    clearTimeout(rotationTimer);

    rotationTimer = setTimeout(() => {
      if (dismissed) return;

      showNotification();
      scheduleNext();
    }, NEXT_INTERVAL);
  }

  close?.addEventListener("click", () => {
    dismissed = true;

    hideNotification();

    clearTimeout(visibleTimer);
    clearTimeout(rotationTimer);
    clearTimeout(firstTimer);
  });

  firstTimer = setTimeout(() => {
    if (dismissed) return;

    showNotification();
    scheduleNext();
  }, FIRST_DELAY);
}

/* ==========================================
   7. ORDER FORM — SUPABASE
   ========================================== */

function initializeOrderForm() {
  const form = $("order-form");
  const message = $("form-message");
  const submitButton = $("submit-button");

  if (!form || !message || !submitButton) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    message.textContent = "";
    message.className = "form-message";

    if (!form.reportValidity()) return;

    if (!supabaseClient) {
      message.textContent =
        "Online ordering is not connected yet. Please contact JOLS MEDIX on WhatsApp.";

      message.classList.add("error");
      return;
    }

    const formData = new FormData(form);

    const productId = String(
      formData.get("product_id") || ""
    );

    const product = getProduct(productId);

    const quantity = Number(formData.get("quantity"));

    if (!product) {
      message.textContent = "Please select a valid product.";
      message.classList.add("error");
      return;
    }

    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 50
    ) {
      message.textContent =
        "Please enter a quantity between 1 and 50.";

      message.classList.add("error");
      return;
    }

    /*
      The current orders table stores the product and quantity.
      Price columns have not yet been added to that table.
      This keeps the insert compatible with your existing schema.
    */

    const order = {
      customer_name: String(
        formData.get("customer_name") || ""
      ).trim(),

      phone: String(
        formData.get("phone") || ""
      ).trim(),

      email: String(
        formData.get("email") || ""
      ).trim() || null,

      state: String(
        formData.get("state") || ""
      ).trim(),

      city: String(
        formData.get("city") || ""
      ).trim(),

      address: String(
        formData.get("address") || ""
      ).trim(),

      product_id: product.id,
      product_name: product.name,
      quantity: quantity,

      payment_method: String(
        formData.get("payment_method") || ""
      ),

      status: "pending"
    };

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    try {
      const { error } = await supabaseClient
        .from("orders")
        .insert([order]);

      if (error) {
        throw error;
      }

      const total = product.salePrice * quantity;

      message.textContent =
        `Thank you! Your order has been submitted. ` +
        `Product: ${product.name}. ` +
        `Quantity: ${quantity}. ` +
        `Sale total: ${formatNaira(total)}. ` +
        `JOLS MEDIX will contact you to confirm the details.`;

      message.classList.add("success");

      form.reset();

      const quantityInput = $("quantity");

      if (quantityInput) {
        quantityInput.value = "1";
      }

    } catch (error) {
      console.error("Order submission error:", error);

      message.textContent =
        "Your order could not be submitted. Please try again or contact us on WhatsApp.";

      message.classList.add("error");

    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Submit my order";
    }
  });
}

/* ==========================================
   8. START ALL WEBSITE FEATURES
   ========================================== */

document.addEventListener("DOMContentLoaded", () => {
  initializeProductPrices();
  initializeSlideshow();
  initializeNavigation();
  initializeProductButtons();
  initializeBusinessDetails();
  initializeNotifications();
  initializeOrderForm();

  console.log(
    "JOLS MEDIX website initialized successfully."
  );
});
