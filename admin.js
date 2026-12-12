
/* ==========================================
   JOLS MEDIX ADMIN DASHBOARD
   ========================================== */

/* EXISTING SUPABASE PROJECT SETTINGS */
const SUPABASE_URL =
  "https://zyzowqlvuundcsyfoepu.supabase.co";

const SUPABASE_ANON_KEY =
  "sb_publishable_fYkRqyg1eHboT8prN2sfrw_bPF9Q6Y3";

/* INITIALIZE SUPABASE */
const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);

/* ELEMENTS */
const $ = (id) => document.getElementById(id);

const loginSection = $("login-section");
const dashboardSection = $("dashboard-section");

const loginForm = $("login-form");
const loginButton = $("login-button");
const loginMessage = $("login-message");

const logoutButton = $("logout-button");
const refreshButton = $("refresh-button");

const ordersBody = $("orders-table-body");
const ordersMessage = $("orders-message");
const orderDetails = $("order-details");

const searchInput = $("search-orders");
const statusFilter = $("status-filter");

let allOrders = [];
let selectedOrder = null;

/* AVAILABLE ORDER STATUSES */
const STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled"
];


/* ==========================================
   1. MESSAGE HELPERS
   ========================================== */

function showMessage(element, text, type = "") {
  element.textContent = text;
  element.className = "message";

  if (type) {
    element.classList.add(type);
  }
}


/* ==========================================
   2. SAFE HTML OUTPUT
   ========================================== */

function escapeHTML(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[character]
  );
}


/* ==========================================
   3. DATE FORMATTING
   ========================================== */

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short"
  });
}


/* ==========================================
   4. CHECK ADMIN AUTHORIZATION
   ========================================== */

async function checkAdmin(user) {
  if (!user) return false;

  const { data, error } = await db
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    console.error("Admin verification error:", error);
    throw error;
  }

  return Boolean(data);
}


/* ==========================================
   5. SHOW DASHBOARD
   ========================================== */

async function showDashboard(user) {
  const isAdmin = await checkAdmin(user);

  if (!isAdmin) {
    await db.auth.signOut();

    loginSection.classList.remove("hidden");
    dashboardSection.classList.add("hidden");

    showMessage(
      loginMessage,
      "Access denied. This account is not authorized as an administrator.",
      "error"
    );

    return;
  }

  $("admin-email-display").textContent = user.email || "";

  loginSection.classList.add("hidden");
  dashboardSection.classList.remove("hidden");

  await loadOrders();
}


/* ==========================================
   6. LOGIN
   ========================================== */

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  showMessage(loginMessage, "");

  const email = $("admin-email").value.trim();
  const password = $("admin-password").value;

  if (!email || !password) {
    showMessage(
      loginMessage,
      "Enter your email and password.",
      "error"
    );
    return;
  }

  loginButton.disabled = true;
  loginButton.textContent = "Signing in...";

  try {
    const { data, error } = await db.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;

    await showDashboard(data.user);

  } catch (error) {
    console.error("Login error:", error);

    showMessage(
      loginMessage,
      error.message || "Unable to sign in. Please try again.",
      "error"
    );

  } finally {
    loginButton.disabled = false;
    loginButton.textContent = "Sign in";
  }
});


/* ==========================================
   7. LOAD ORDERS FROM SUPABASE
   ========================================== */

async function loadOrders() {
  showMessage(ordersMessage, "Loading orders...");

  ordersBody.innerHTML = `
    <tr>
      <td colspan="7" class="empty-cell">
        Loading orders...
      </td>
    </tr>
  `;

  try {
    const { data, error } = await db
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    allOrders = data || [];

    updateStatistics();
    renderOrders();

    showMessage(
      ordersMessage,
      allOrders.length
        ? "Orders loaded successfully."
        : "No customer orders have been submitted yet.",
      allOrders.length ? "success" : ""
    );

  } catch (error) {
    console.error("Loading orders failed:", error);

    ordersBody.innerHTML = `
      <tr>
        <td colspan="7" class="empty-cell">
          Unable to load orders. Check your database permissions.
        </td>
      </tr>
    `;

    showMessage(
      ordersMessage,
      error.message || "Could not retrieve orders.",
      "error"
    );
  }
}


/* ==========================================
   8. DASHBOARD STATISTICS
   ========================================== */

function updateStatistics() {
  const count = (status) =>
    allOrders.filter(
      (order) => order.status === status
    ).length;

  $("total-orders").textContent = allOrders.length;
  $("pending-orders").textContent = count("pending");
  $("processing-orders").textContent = count("processing");
  $("delivered-orders").textContent = count("delivered");

  $("orders-count").textContent =
    `${allOrders.length} ${
      allOrders.length === 1 ? "order" : "orders"
    }`;
}


/* ==========================================
   9. FILTER AND SEARCH
   ========================================== */

function getFilteredOrders() {
  const search = searchInput.value.trim().toLowerCase();
  const selectedStatus = statusFilter.value;

  return allOrders.filter((order) => {
    const searchableText = [
      order.customer_name,
      order.phone,
      order.email,
      order.product_name,
      order.product_id,
      order.city,
      order.state
    ].join(" ").toLowerCase();

    const matchesSearch =
      !search || searchableText.includes(search);

    const matchesStatus =
      selectedStatus === "all" ||
      order.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });
}


/* ==========================================
   10. DISPLAY ORDERS
   ========================================== */

function renderOrders() {
  const orders = getFilteredOrders();

  if (!orders.length) {
    ordersBody.innerHTML = `
      <tr>
        <td colspan="7" class="empty-cell">
          No matching orders found.
        </td>
      </tr>
    `;

    return;
  }

  ordersBody.innerHTML = orders.map((order) => {
    const id = escapeHTML(order.id);
    const status = STATUSES.includes(order.status)
      ? order.status
      : "pending";

    const options = STATUSES.map((item) => `
      <option
        value="${item}"
        ${item === status ? "selected" : ""}
      >
        ${item.charAt(0).toUpperCase() + item.slice(1)}
      </option>
    `).join("");

    return `
      <tr>
        <td class="order-number">
          #${id}
        </td>

        <td>
          <strong>${escapeHTML(order.customer_name)}</strong>
          <br>
          <small>${escapeHTML(order.phone)}</small>
        </td>

        <td>
          ${escapeHTML(order.product_name)}
        </td>

        <td>
          ${escapeHTML(order.quantity)}
        </td>

        <td>
          ${escapeHTML(formatDate(order.created_at))}
        </td>

        <td>
          <select
            class="status-select"
            data-status-id="${id}"
            aria-label="Choose order status"
          >
            ${options}
          </select>
        </td>

        <td>
          <button
            class="update-button"
            data-update-id="${id}"
            type="button"
          >
            Save
          </button>

          <button
            class="view-button"
            data-view-id="${id}"
            type="button"
          >
            View
          </button>
        </td>
      </tr>
    `;
  }).join("");
}


/* ==========================================
   11. SAVE ORDER STATUS
   ========================================== */

async function updateOrderStatus(orderId, button) {
  const select = document.querySelector(
    `[data-status-id="${CSS.escape(String(orderId))}"]`
  );

  if (!select) return;

  const newStatus = select.value;

  if (!STATUSES.includes(newStatus)) {
    showMessage(
      ordersMessage,
      "Invalid order status.",
      "error"
    );
    return;
  }

  button.disabled = true;
  button.textContent = "Saving...";

  try {
    const { data, error } = await db
      .from("orders")
      .update({ status: newStatus })
      .eq("id", orderId)
      .select()
      .single();

    if (error) throw error;

    const index = allOrders.findIndex(
      (order) => String(order.id) === String(orderId)
    );

    if (index !== -1) {
      allOrders[index] = data;
    }

    updateStatistics();
    renderOrders();

    if (
      selectedOrder &&
      String(selectedOrder.id) === String(orderId)
    ) {
      selectedOrder = data;
      showOrderDetails(data);
    }

    showMessage(
      ordersMessage,
      `Order #${orderId} updated to ${newStatus}.`,
      "success"
    );

  } catch (error) {
    console.error("Status update error:", error);

    showMessage(
      ordersMessage,
      error.message || "Could not update order status.",
      "error"
    );

  } finally {
    button.disabled = false;
    button.textContent = "Save";
  }
}


/* ==========================================
   12. DISPLAY FULL ORDER DETAILS
   ========================================== */

function showOrderDetails(order) {
  selectedOrder = order;

  const fields = [
    ["Order ID", order.id],
    ["Customer name", order.customer_name],
    ["Phone number", order.phone],
    ["Email address", order.email || "Not provided"],
    ["State", order.state],
    ["City / town", order.city],
    ["Delivery address", order.address],
    ["Product", order.product_name],
    ["Product ID", order.product_id],
    ["Quantity", order.quantity],
    ["Payment method", order.payment_method],
    ["Order status", order.status],
    ["Order date", formatDate(order.created_at)]
  ];

  orderDetails.classList.remove("empty-details");

  orderDetails.innerHTML = fields.map(([label, value]) => `
    <div class="detail-item">
      <small>${escapeHTML(label)}</small>
      <strong>${escapeHTML(value)}</strong>
    </div>
  `).join("");
}


/* ==========================================
   13. TABLE BUTTON EVENTS
   ========================================== */

ordersBody.addEventListener("click", async (event) => {
  const updateButton = event.target.closest("[data-update-id]");
  const viewButton = event.target.closest("[data-view-id]");

  if (updateButton) {
    const id = updateButton.dataset.updateId;

    await updateOrderStatus(id, updateButton);
  }

  if (viewButton) {
    const id = viewButton.dataset.viewId;

    const order = allOrders.find(
      (item) => String(item.id) === String(id)
    );

    if (order) {
      showOrderDetails(order);

      $("order-details").scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    }
  }
});


/* ==========================================
   14. SEARCH AND FILTER EVENTS
   ========================================== */

searchInput.addEventListener("input", renderOrders);

statusFilter.addEventListener("change", renderOrders);


/* ==========================================
   15. REFRESH ORDERS
   ========================================== */

refreshButton.addEventListener("click", loadOrders);


/* ==========================================
   16. LOGOUT
   ========================================== */

logoutButton.addEventListener("click", async () => {
  logoutButton.disabled = true;

  try {
    await db.auth.signOut();

    allOrders = [];
    selectedOrder = null;

    dashboardSection.classList.add("hidden");
    loginSection.classList.remove("hidden");

    loginForm.reset();
    orderDetails.textContent = "No order selected.";

  } catch (error) {
    console.error("Logout error:", error);

  } finally {
    logoutButton.disabled = false;
  }
});


/* ==========================================
   17. RESTORE EXISTING SESSION
   ========================================== */

async function initializeAdmin() {
  try {
    const { data, error } = await db.auth.getSession();

    if (error) throw error;

    if (data.session?.user) {
      await showDashboard(data.session.user);
    }

  } catch (error) {
    console.error("Session initialization error:", error);

    showMessage(
      loginMessage,
      "Unable to verify your session. Please sign in again.",
      "error"
    );
  }
}


/* ==========================================
   18. AUTHENTICATION STATE
   ========================================== */

db.auth.onAuthStateChange((event, session) => {
  if (event === "SIGNED_OUT") {
    dashboardSection.classList.add("hidden");
    loginSection.classList.remove("hidden");
  }
});


/* ==========================================
   START ADMIN DASHBOARD
   ========================================== */

initializeAdmin();
