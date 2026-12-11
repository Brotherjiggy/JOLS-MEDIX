
/* ==========================================
   JOLS MEDIX — FIXED WEBSITE JAVASCRIPT
   ========================================== */

/* BUSINESS SETTINGS */
const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";
const WHATSAPP_NUMBER = "2348114298665";

/* ONLY TWO PRODUCTS */
const PRODUCTS = [
  {
    id: "lungitox",
    name: "Lungitox (Smokers Pride)"
  },
  {
    id: "eu-tea",
    name: "The EU Tea (Eliminate Ulcer)"
  }
];

/* SUPABASE INITIALIZATION */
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

    if (toggle) {
      toggle.setAttribute("aria-expanded", "false");
    }
  }

  if (toggle) {
    toggle.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();

      const isOpen = nav.classList.toggle("open");

      toggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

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
  document.querySelectorAll("[data-order-product], [data-select-product]")
    .forEach((button) => {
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
   5. RECURRING STORE NOTIFICATIONS

   These are genuine store announcements.
   Do not use invented customer names or
   fabricated purchase claims as real orders.
   ========================================== */
function initializeNotifications() {
  const popup = $("site-notification");

  if (!popup) return;

  const title = $("notification-title");
  const time = $("notification-time");
  const message = $("notification-message");
  const link = $("notification-link");
  const close = $("notification-close");

  if (!title || !time || !message || !link) return;

  const announcements = [
    {
      title: "JOLS MEDIX",
      time: "Christmas Bonanza 2026",
      message: "Explore the JOLS MEDIX collection and discover our two featured products.",
      linkText: "Explore products →",
      href: "#products"
    },
    {
      title: "Lungitox",
      time: "JOLS MEDIX product collection",
      message: "Lungitox is available in our product collection. View the product details.",
      linkText: "View Lungitox →",
      href: "#products"
    },
    {
      title: "The EU Tea",
      time: "JOLS MEDIX product collection",
      message: "Discover The EU Tea, available in a 150g herbal powder pack.",
      linkText: "View The EU Tea →",
      href: "#products"
    },
    {
      title: "Order with JOLS MEDIX",
      time: "Online order enquiries",
      message: "You can submit your product order online. Our team will contact you to confirm it.",
      linkText: "Place an order →",
      href: "#order"
    },
    {
      title: "Delivery information",
      time: "JOLS MEDIX",
      message: "Delivery arrangements and payment options are confirmed with customers before dispatch.",
      linkText: "Contact us →",
      href: "#contact"
    }
  ];

  let index = 0;
  let visibleTimer;
  let nextTimer;
  let dismissed = false;

  function hideNotification() {
    popup.classList.remove("show");
    popup.setAttribute("aria-hidden", "true");
  }

  function showNotification() {
    if (dismissed) return;

    const item = announcements[index];

    title.textContent = item.title;
    time.textContent = item.time;
    message.textContent = item.message;
    link.textContent = item.linkText;
    link.href = item.href;

    popup.classList.add("show");
    popup.setAttribute("aria-hidden", "false");

    index = (index + 1) % announcements.length;

    clearTimeout(visibleTimer);
    clearTimeout(nextTimer);

    visibleTimer = setTimeout(hideNotification, 6500);
    nextTimer = setTimeout(showNotification, 35000);
  }

  close?.addEventListener("click", () => {
    dismissed = true;
    hideNotification();

    clearTimeout(visibleTimer);
    clearTimeout(nextTimer);
  });

  // Show first notification after 5 seconds.
  nextTimer = setTimeout(showNotification, 5000);
}

/* ==========================================
   6. ORDER FORM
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

    const productId = String(formData.get("product_id"));
    const product = PRODUCTS.find((item) => item.id === productId);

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
      quantity: quantity,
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
        "Thank you! Your order has been submitted. JOLS MEDIX will contact you to confirm the details.";
      message.classList.add("success");

      form.reset();

      const quantityInput = $("quantity");
      if (quantityInput) quantityInput.value = "1";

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
   7. START WEBSITE FEATURES
   ========================================== */
document.addEventListener("DOMContentLoaded", () => {
  initializeSlideshow();
  initializeNavigation();
  initializeProductButtons();
  initializeBusinessDetails();
  initializeNotifications();
  initializeOrderForm();

  console.log("JOLS MEDIX website initialized successfully.");
});
