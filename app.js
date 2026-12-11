
/* ==========================================
   JOLS MEDIX — CHRISTMAS BONANZA WEBSITE
   ========================================== */

/* 1. SUPABASE SETTINGS
   Insert your own project URL and public anon key.
   NEVER place your service-role key in this file.
*/
const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";

/* 2. BUSINESS WHATSAPP NUMBER
   Use country code, without + or leading zero.
*/
const WHATSAPP_NUMBER = "2340000000000";

/* 3. ONLY THE TWO JOLS MEDIX PRODUCTS */
const products = [
  {
    id: "lungitox",
    name: "Lungitox (Smokers Pride)",
    size: "30 Tea Bags",
    price: null
  },
  {
    id: "eu-tea",
    name: "The EU Tea (Eliminate Ulcer)",
    size: "150g Herbal Powder",
    price: null
  }
];

/* 4. CONNECT TO SUPABASE */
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

/* 5. GENERAL HELPERS */
const getElement = (id) => document.getElementById(id);

function formatPrice(price) {
  if (price === null || price === undefined) {
    return "Contact for price";
  }

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0
  }).format(price);
}

/* 6. HERO SLIDESHOW */
function initializeSlideshow() {
  const slides = Array.from(
    document.querySelectorAll(".hero-slide")
  );

  const dots = Array.from(
    document.querySelectorAll(".slide-dot")
  );

  const previous = getElement("slide-prev");
  const next = getElement("slide-next");

  if (!slides.length) return;

  let activeSlide = 0;
  let timer;

  function showSlide(index) {
    activeSlide = (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {
      slide.classList.toggle("active", i === activeSlide);
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle("active", i === activeSlide);
    });
  }

  function restartTimer() {
    clearInterval(timer);

    timer = setInterval(() => {
      showSlide(activeSlide + 1);
    }, 6000);
  }

  previous?.addEventListener("click", () => {
    showSlide(activeSlide - 1);
    restartTimer();
  });

  next?.addEventListener("click", () => {
    showSlide(activeSlide + 1);
    restartTimer();
  });

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      showSlide(index);
      restartTimer();
    });
  });

  showSlide(0);
  restartTimer();
}

/* 7. PRODUCT BUTTONS SELECT THE RIGHT PRODUCT */
function initializeProductButtons() {
  document.querySelectorAll("[data-order-product], [data-select-product]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        const productId =
          button.dataset.orderProduct ||
          button.dataset.selectProduct;

        const select = getElement("product-select");

        if (select) {
          select.value = productId;
        }
      });
    });
}

/* 8. MOBILE NAVIGATION */
function initializeMobileMenu() {
  const toggle = getElement("menu-toggle");
  const nav = getElement("main-nav");

  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const opened = nav.classList.toggle("open");

    toggle.setAttribute("aria-expanded", String(opened));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

/* 9. WHATSAPP AND FOOTER */
function initializeBusinessDetails() {
  const year = getElement("year");
  const whatsapp = getElement("whatsapp-link");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  if (whatsapp) {
    whatsapp.href = `https://wa.me/${081 1429 8665}`;
  }
}

/* 10. RECURRING WEBSITE NOTIFICATION
   These are store announcements, not fabricated customer orders.
*/
function initializeNotifications() {
  const popup = getElement("site-notification");
  const close = getElement("notification-close");

  if (!popup) return;

  const announcements = [
    {
      title: "JOLS MEDIX",
      time: "Christmas Bonanza 2026",
      message: "The JOLS MEDIX Christmas Bonanza is here. Explore our two featured products.",
      link: "Explore products →",
      href: "#products"
    },
    {
      title: "Christmas collection",
      time: "JOLS MEDIX",
      message: "Discover Lungitox and The EU Tea in our current product collection.",
      link: "View the collection →",
      href: "#products"
    },
    {
      title: "Order with JOLS MEDIX",
      time: "Delivery information",
      message: "Submit your order online. Our team will confirm availability and delivery arrangements.",
      link: "Place an order →",
      href: "#order"
    },
    {
      title: "Payment options",
      time: "JOLS MEDIX",
      message: "Payment on delivery may be available in supported locations. Contact us to confirm.",
      link: "Order now →",
      href: "#order"
    }
  ];

  let index = 0;
  let showTimer = null;
  let nextTimer = null;
  let dismissed = false;

  function hidePopup() {
    popup.classList.remove("show");
    popup.setAttribute("aria-hidden", "true");
  }

  function showPopup() {
    if (dismissed) return;

    const item = announcements[index];

    getElement("notification-title").textContent = item.title;
    getElement("notification-time").textContent = item.time;
    getElement("notification-message").textContent = item.message;

    const link = getElement("notification-link");
    link.textContent = item.link;
    link.href = item.href;

    popup.classList.add("show");
    popup.setAttribute("aria-hidden", "false");

    index = (index + 1) % announcements.length;

    clearTimeout(showTimer);
    showTimer = setTimeout(hidePopup, 6500);

    clearTimeout(nextTimer);
    nextTimer = setTimeout(showPopup, 45000);
  }

  close?.addEventListener("click", () => {
    dismissed = true;
    hidePopup();
    clearTimeout(showTimer);
    clearTimeout(nextTimer);
  });

  // First appearance after a short delay.
  nextTimer = setTimeout(showPopup, 7000);
}

/* 11. ORDER FORM AND SUPABASE */
function initializeOrderForm() {
  const form = getElement("order-form");
  const message = getElement("form-message");
  const submitButton = getElement("submit-button");

  if (!form || !message || !submitButton) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    message.textContent = "";
    message.className = "form-message";

    if (!form.reportValidity()) return;

    if (!supabaseClient) {
      message.textContent =
        "The online order system is not connected yet. Please contact JOLS MEDIX directly.";
      message.classList.add("error");
      return;
    }

    const data = new FormData(form);
    const productId = String(data.get("product_id"));
    const product = products.find((item) => item.id === productId);
    const quantity = Number(data.get("quantity"));

    if (!product) {
      message.textContent = "Please select one of the two products.";
      message.classList.add("error");
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
      message.textContent = "Enter a quantity between 1 and 50.";
      message.classList.add("error");
      return;
    }

    const order = {
      customer_name: String(data.get("customer_name")).trim(),
      phone: String(data.get("phone")).trim(),
      email: String(data.get("email") || "").trim() || null,
      state: String(data.get("state")).trim(),
      city: String(data.get("city")).trim(),
      address: String(data.get("address")).trim(),
      product_id: product.id,
      product_name: product.name,
      quantity: quantity,
      payment_method: String(data.get("payment_method")),
      status: "pending"
    };

    submitButton.disabled = true;
    submitButton.textContent = "Submitting order...";

    try {
      const { error } = await supabaseClient
        .from("orders")
        .insert([order]);

      if (error) throw error;

      message.textContent =
        "Thank you! Your order has been received. JOLS MEDIX will contact you to confirm the details.";
      message.classList.add("success");

      form.reset();
      getElement("quantity").value = "1";

    } catch (error) {
      console.error("JOLS MEDIX order error:", error);

      message.textContent =
        "We could not submit your order. Please try again or contact us on WhatsApp.";
      message.classList.add("error");

    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Submit my order";
    }
  });
}

/* 12. INITIALIZE EVERYTHING */
document.addEventListener("DOMContentLoaded", () => {
  initializeSlideshow();
  initializeProductButtons();
  initializeMobileMenu();
  initializeBusinessDetails();
  initializeNotifications();
  initializeOrderForm();
});
