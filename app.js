
/* ==========================================
   JOLS MEDIX — COMPLETE WEBSITE JAVASCRIPT
   ========================================== */

/* BUSINESS SETTINGS */
const SUPABASE_URL = "https://zyzowqlvuundcsyfoepu.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_fYkRqyg1eHboT8prN2sfrw_bPF9Q6Y3";
const WHATSAPP_NUMBER = "2348114298665";

/* ONLY TWO PRODUCTS */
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

/* SUPABASE INITIALIZATION — ORDER FORM ONLY */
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

const $ = (id) => document.getElementById(id);

/* DISPLAY THE CURRENT PRODUCT SALE PRICES */
function initializeProductPrices() {
  PRODUCTS.forEach((product) => {
    const priceElement = $(`${product.id}-price`);

    if (priceElement) {
      priceElement.textContent = new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
        maximumFractionDigits: 0
      }).format(product.salePrice);
    }
  });
}


/* ==========================================
   1. HERO SLIDESHOW
   ========================================== */

function initializeSlideshow() {
  const slides = [...document.querySelectorAll(".hero-slide")];
  const dots = [...document.querySelectorAll(".slide-dot")];

  const previous = $("slide-prev");
  const next = $("slide-next");

  if (!slides.length) return;

  let current = 0;
  let interval;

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
   2. NAVIGATION — DESKTOP AND MOBILE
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
   3. PRODUCT ORDER BUTTONS
   ========================================== */

function initializeProductButtons() {
  document.querySelectorAll(
    "[data-order-product], [data-select-product]"
  ).forEach((button) => {
    button.addEventListener("click", () => {
      const productId =
        button.dataset.orderProduct ||
        button.dataset.selectProduct;

      const select = $("product-select");

      if (select) {
        select.value = productId;
      }

      const orderSection = $("order");

      if (orderSection) {
        orderSection.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }
    });
  });
}


/* ==========================================
   4. WHATSAPP AND FOOTER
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
   5. JOLS MEDIX STANDALONE NOTIFICATIONS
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

  /* SAMPLE DISPLAY ENTRIES */

  const activities = [
    {
      name: "Alex from Lagos",
      quantity: 3,
      product: "Lungitox",
      minutes: 1,
      location: "Lagos, Nigeria",
      href: "#products"
    },
    {
      name: "Sarah from Port Harcourt",
      quantity: 1,
      product: "The EU Tea",
      minutes: 3,
      location: "Port Harcourt, Nigeria",
      href: "#products"
    },
    {
      name: "Michael from Abuja",
      quantity: 2,
      product: "Lungitox",
      minutes: 3,
      location: "Abuja, Nigeria",
      href: "#products"
    },
    {
      name: "Grace from Enugu",
      quantity: 4,
      product: "The EU Tea",
      minutes: 6,
      location: "Enugu, Nigeria",
      href: "#products"
    },
    {
      name: "Daniel from Benin City",
      quantity: 1,
      product: "Lungitox",
      minutes: 8,
      location: "Benin City, Nigeria",
      href: "#products"
    },
    {
      name: "Esther from Ibadan",
      quantity: 2,
      product: "The EU Tea",
      minutes: 1,
      location: "Ibadan, Nigeria",
      href: "#products"
    },
    {
      name: "David from Owerri",
      quantity: 3,
      product: "Lungitox",
      minutes: 2,
      location: "Owerri, Nigeria",
      href: "#products"
    },
    {
      name: "Rebecca from Warri",
      quantity: 1,
      product: "The EU Tea",
      minutes: 4,
      location: "Warri, Nigeria",
      href: "#products"
    },
    {
      name: "Samuel from Kano",
      quantity: 5,
      product: "Lungitox",
      minutes: 8,
      location: "Kano, Nigeria",
      href: "#products"
    },
    {
      name: "Victoria from Asaba",
      quantity: 2,
      product: "The EU Tea",
      minutes: 1,
      location: "Asaba, Nigeria",
      href: "#products"
    },
    {
      name: "Jennifer from Uyo",
      quantity: 2,
      product: "Lungitox",
      minutes: 3,
      location: "Uyo, Nigeria",
      href: "#products"
    },
    {
      name: "Samuel from Calabar",
      quantity: 1,
      product: "The EU Tea",
      minutes: 2,
      location: "Calabar, Nigeria",
      href: "#products"
    },
    {
      name: "Faith from Abeokuta",
      quantity: 3,
      product: "Lungitox",
      minutes: 6,
      location: "Abeokuta, Nigeria",
      href: "#products"
    },
    {
      name: "Joseph from Jos",
      quantity: 2,
      product: "The EU Tea",
      minutes: 2,
      location: "Jos, Nigeria",
      href: "#products"
    }
  ];

  /* TIMING SETTINGS */

  const FIRST_DELAY = 4000;
  const DISPLAY_DURATION = 4500;
  const NEXT_INTERVAL = 9000;

  let currentIndex = 0;
  let visibleTimer = null;
  let rotationTimer = null;
  let firstTimer = null;
  let dismissed = false;

  /* UPDATE NOTIFICATION */

  function showNotification() {
    if (dismissed) return;

    const item = activities[currentIndex];

    title.textContent = item.name;

    message.textContent =
      `Purchased ${item.quantity} ${
        item.quantity === 1 ? "quantity" : "quantities"
      } of ${item.product}.`;

    time.textContent =
      `${item.minutes} minutes ago`;

    if (location) {
      location.textContent = item.location;
    }

    link.textContent = "View product →";
    link.href = item.href;

    popup.classList.add("show");

    popup.setAttribute("aria-hidden", "false");

    currentIndex =
      (currentIndex + 1) % activities.length;

    clearTimeout(visibleTimer);

    visibleTimer = setTimeout(() => {
      hideNotification();
    }, DISPLAY_DURATION);
  }

  /* HIDE NOTIFICATION */

  function hideNotification() {
    popup.classList.remove("show");

    popup.setAttribute("aria-hidden", "true");
  }

  /* AUTOMATIC ROTATION */

  function scheduleNext() {
    clearTimeout(rotationTimer);

    rotationTimer = setTimeout(() => {
      if (dismissed) return;

      showNotification();

      scheduleNext();

    }, NEXT_INTERVAL);
  }

  /* CLOSE BUTTON */

  close?.addEventListener("click", () => {
    dismissed = true;

    hideNotification();

    clearTimeout(visibleTimer);
    clearTimeout(rotationTimer);
    clearTimeout(firstTimer);
  });

  /* START */

  firstTimer = setTimeout(() => {
    if (dismissed) return;

    showNotification();

    scheduleNext();

  }, FIRST_DELAY);
}



/* ==========================================
   6. ORDER FORM + PREMIUM CONFIRMATION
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
        "Online ordering is unavailable. Please contact JOLS MEDIX on WhatsApp.";

      message.classList.add("error");
      return;
    }

    const formData = new FormData(form);

    const productId = String(formData.get("product_id"));

    const product = PRODUCTS.find(
      (item) => item.id === productId
    );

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

    const order = {
      customer_name: String(
        formData.get("customer_name")
      ).trim(),

      phone: String(
        formData.get("phone")
      ).trim(),

      email: String(
        formData.get("email") || ""
      ).trim() || null,

      state: String(
        formData.get("state")
      ).trim(),

      city: String(
        formData.get("city")
      ).trim(),

      address: String(
        formData.get("address")
      ).trim(),

      product_id: product.id,
      product_name: product.name,
      quantity: quantity,

      payment_method: String(
        formData.get("payment_method")
      ),

      status: "pending"
    };

    submitButton.disabled = true;
    submitButton.textContent = "Submitting your order...";

    try {
      const { error } = await supabaseClient
        .from("orders")
        .insert([order]);

      if (error) throw error;

      /* ORDER SUCCESSFUL */

      const orderTotal = product.salePrice * quantity;

      form.reset();

      const quantityInput = $("quantity");

      if (quantityInput) {
        quantityInput.value = "1";
      }

      message.textContent = "";
      message.className = "form-message";

      showOrderConfirmation({
        customer: order.customer_name,
        phone: order.phone,
        product: product.name,
        quantity: quantity,
        total: orderTotal
      });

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
   7. PREMIUM ORDER SUCCESS PAGE
   ========================================== */

function showOrderConfirmation(order) {
  const oldScreen = $("jols-order-success");

  if (oldScreen) oldScreen.remove();

  const formatMoney = (amount) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0
    }).format(amount);

  const safe = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
      })[character]
    );

  const screen = document.createElement("div");

  screen.id = "jols-order-success";
  screen.className = "jols-success-screen";

  screen.innerHTML = `
    <div class="jols-success-decoration decoration-one"></div>
    <div class="jols-success-decoration decoration-two"></div>

    <div class="jols-success-content">

      <div class="jols-success-brand">
        <span class="jols-success-brand-mark">J</span>
        <span>JOLS <strong>MEDIX</strong></span>
      </div>

      <div class="jols-success-card">

        <div class="jols-success-icon">
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <circle cx="32" cy="32" r="29"/>
            <path d="M19 32.5 L27.5 41 L45 23"/>
          </svg>
        </div>

        <span class="jols-success-eyebrow">
          ORDER SUCCESSFULLY RECEIVED
        </span>

        <h1>
          Thank you,<br>
          <em>${safe(order.customer)}!</em>
        </h1>

        <p class="jols-success-message">
          Your order means a lot to us. We've successfully
          received your details and our team will be in touch
          to confirm your order and delivery arrangements.
        </p>

        <div class="jols-success-divider"></div>

        <div class="jols-receipt-heading">
          <span>YOUR ORDER SUMMARY</span>
          <span class="jols-pending-badge">
            Awaiting confirmation
          </span>
        </div>

        <div class="jols-receipt-row">
          <span>Product</span>
          <strong>${safe(order.product)}</strong>
        </div>

        <div class="jols-receipt-row">
          <span>Quantity</span>
          <strong>${order.quantity}</strong>
        </div>

        <div class="jols-receipt-row jols-receipt-total">
          <span>Order total</span>
          <strong>${formatMoney(order.total)}</strong>
        </div>

        <div class="jols-success-reminder">
          <span class="jols-reminder-icon">✦</span>
          <p>
            <strong>What's next?</strong>
            Keep your phone nearby. Our team will contact
            you to confirm your order and delivery details.
          </p>
        </div>

        <button
          type="button"
          class="jols-success-home"
          id="jols-success-home"
        >
          Continue exploring JOLS MEDIX
          <span>→</span>
        </button>

        <a
          class="jols-success-whatsapp"
          href="https://wa.me/2348114298665?text=${encodeURIComponent(
            "Hello JOLS MEDIX, I have just submitted an order for " +
            order.product +
            ". Please help me confirm my order."
          )}"
          target="_blank"
          rel="noopener noreferrer"
        >
          Have a question? Chat with our team
        </a>

      </div>

      <p class="jols-success-footer">
        THANK YOU FOR CHOOSING JOLS MEDIX
        <span>♥</span>
      </p>

    </div>
  `;

  document.body.appendChild(screen);

  document.body.style.overflow = "hidden";

  requestAnimationFrame(() => {
    screen.classList.add("visible");
  });

  $("jols-success-home").addEventListener("click", () => {
    screen.classList.remove("visible");

    setTimeout(() => {
      screen.remove();
      document.body.style.overflow = "";

      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    }, 300);
  });
}



/* ==========================================
   7. START ALL WEBSITE FEATURES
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
