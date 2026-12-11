
// =====================================
// JOLS MEDIX - SUPABASE CONFIGURATION
// =====================================

const SUPABASE_URL = "YOUR_SUPABASE_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";

const supabaseClient =
  SUPABASE_URL.startsWith("https://") &&
  SUPABASE_ANON_KEY !== "YOUR_SUPABASE_ANON_KEY"
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;


// =====================================
// PRODUCT ORDER BUTTONS
// =====================================

document.querySelectorAll(".order-product").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelector("#product-select").value =
      button.dataset.product;

    document.querySelector("#order").scrollIntoView({
      behavior: "smooth"
    });
  });
});


// =====================================
// ORDER FORM
// =====================================

const orderForm = document.querySelector("#order-form");
const formMessage = document.querySelector("#form-message");

orderForm.addEventListener("submit", async event => {
  event.preventDefault();

  if (!supabaseClient) {
    formMessage.textContent =
      "Please configure Supabase before submitting orders.";
    return;
  }

  const formData = new FormData(orderForm);

  const customer = {
    customer_name: formData.get("customer_name").trim(),
    phone: formData.get("phone").trim(),
    address: formData.get("address").trim(),
    product_name: formData.get("product"),
    quantity: Number(formData.get("quantity")),
    notification_consent:
      formData.get("notification_consent") === "on",
    payment_method: "cash_on_delivery",
    status: "pending"
  };

  if (
    !customer.customer_name ||
    !customer.phone ||
    !customer.address ||
    !customer.product_name
  ) {
    formMessage.textContent = "Please complete all required fields.";
    return;
  }

  const button = orderForm.querySelector("button[type=submit]");
  button.disabled = true;
  button.textContent = "SUBMITTING...";

  const { error } = await supabaseClient
    .from("orders")
    .insert(customer);

  button.disabled = false;
  button.textContent = "SUBMIT ORDER";

  if (error) {
    console.error(error);
    formMessage.textContent =
      "Unable to submit order. Please try again.";
    return;
  }

  orderForm.reset();

  formMessage.textContent =
    "Your order request has been received. Our team will contact you.";

});


// =====================================
// FLOATING NOTIFICATION SYSTEM
// =====================================

const notification =
  document.querySelector("#notification");

const notificationTitle =
  document.querySelector("#notification-title");

const notificationMessage =
  document.querySelector("#notification-message");

const notificationTime =
  document.querySelector("#notification-time");

const closeNotification =
  document.querySelector("#close-notification");

let notificationTimer;

const promotionalNotifications = [
  {
    title: "Welcome to JOLS MEDIX",
    message: "Explore our herbal product collection.",
    time: "Discover our products"
  },
  {
    title: "Free Delivery",
    message: "Enjoy free delivery in eligible locations.",
    time: "JOLS MEDIX"
  },
  {
    title: "Payment on Delivery",
    message: "Place your order and pay when it arrives.",
    time: "Convenient ordering"
  },
  {
    title: "Featured Product",
    message: "Discover Lungitox from JOLS MEDIX.",
    time: "Explore the collection"
  },
  {
    title: "Explore Our Collection",
    message: "EU Tea is featured in our product range.",
    time: "View product details"
  }
];

function showNotification(title, message, time) {
  notificationTitle.textContent = title;
  notificationMessage.textContent = message;
  notificationTime.textContent = time;

  notification.hidden = false;

  clearTimeout(notificationTimer);

  notificationTimer = setTimeout(() => {
    notification.hidden = true;
  }, 6000);
}

closeNotification.addEventListener("click", () => {
  notification.hidden = true;
  clearTimeout(notificationTimer);
});


// =====================================
// AUTOMATED PROMOTIONAL POPUPS
// =====================================

let promoIndex = 0;

function showPromotionalNotification() {
  const item = promotionalNotifications[promoIndex];

  showNotification(
    item.title,
    item.message,
    item.time
  );

  promoIndex =
    (promoIndex + 1) % promotionalNotifications.length;
}

// First popup after 8 seconds.
setTimeout(showPromotionalNotification, 8000);

// Rotate promotional popups at random intervals.
function schedulePromotionalPopup() {
  const delay = 18000 + Math.random() * 18000;

  setTimeout(() => {
    if (notification.hidden) {
      showPromotionalNotification();
    }

    schedulePromotionalPopup();
  }, delay);
}

schedulePromotionalPopup();


// =====================================
// REAL OPTED-IN ORDER NOTIFICATIONS
// =====================================

// This view is populated by the Supabase SQL below.
// Only customers who consented appear here.

async function showRecentRealOrder() {
  if (!supabaseClient || !notification.hidden) return;

  const { data, error } = await supabaseClient
    .from("public_order_notifications")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(10);

  if (error || !data || data.length === 0) return;

  const order = data.find(
    item => !sessionStorage.getItem("shown_" + item.id)
  );

  if (!order) return;

  sessionStorage.setItem("shown_" + order.id, "yes");

  const minutes = Math.max(
    1,
    Math.floor(
      (Date.now() - new Date(order.created_at).getTime()) / 60000
    )
  );

  showNotification(
    "Recent Order Submitted",
    `${order.first_name} from ${order.city || "Nigeria"} submitted an order for ${order.quantity} × ${order.product_name}.`,
    `${minutes} minutes ago`
  );
}

// Check for recent genuine orders periodically.
setInterval(showRecentRealOrder, 45000);

// First real-order check after 12 seconds.
setTimeout(showRecentRealOrder, 12000);
