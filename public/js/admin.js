/* ==================================================================
   admin.js - the staff panel
   The password is checked by the server on EVERY admin request
   through the "x-admin-key" header. We keep it in sessionStorage
   only, so closing the tab locks the panel again.
   ================================================================== */

const adminGate = document.getElementById("adminGate");
const adminDashboard = document.getElementById("adminDashboard");
const adminError = document.getElementById("adminError");
const ordersBody = document.getElementById("ordersBody");
const customersBody = document.getElementById("customersBody");

let adminKey = sessionStorage.getItem("sg_admin_key") || "";
let latestOrders = [];

function statusBadge(status) {
  const map = {
    "Pending": "st-pending",
    "Preparing": "st-preparing",
    "On the way": "st-ontheway",
    "Delivered": "st-delivered",
    "Cancelled": "st-cancelled",
  };
  return `<span class="status-badge ${map[status] || "st-pending"}">${status}</span>`;
}

function prettyStamp(iso) {
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit",
  });
}

// ---------- gate ----------
function showDashboard() {
  adminGate.style.display = "none";
  adminDashboard.style.display = "block";
  loadAdminData();
}

document.getElementById("adminForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  adminError.classList.remove("show");

  const password = document.getElementById("adminPassword").value;

  try {
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = await res.json();

    if (data.ok) {
      adminKey = password;
      sessionStorage.setItem("sg_admin_key", adminKey);
      showDashboard();
    } else {
      adminError.textContent = data.error;
      adminError.classList.add("show");
    }
  } catch (err) {
    adminError.textContent = "Cannot reach the server.";
    adminError.classList.add("show");
  }
});

// if we already unlocked it in this tab, skip the gate
if (adminKey) showDashboard();

document.getElementById("logoutAdmin").addEventListener("click", () => {
  sessionStorage.removeItem("sg_admin_key");
  window.location.reload();
});

document.getElementById("refreshBtn").addEventListener("click", loadAdminData);

// ---------- load everything ----------
async function loadAdminData() {
  try {
    const res = await fetch("/api/admin/data", { headers: { "x-admin-key": adminKey } });

    if (res.status === 401) {
      sessionStorage.removeItem("sg_admin_key");
      adminKey = "";
      adminDashboard.style.display = "none";
      adminGate.style.display = "block";
      return;
    }

    const data = await res.json();
    latestOrders = data.orders;

    // stats
    document.getElementById("statTotal").textContent = data.stats.totalOrders;
    document.getElementById("statPending").textContent = data.stats.pending;
    document.getElementById("statRevenue").textContent = fmtRs(data.stats.revenue);

    renderOrders();
    renderCustomers(data.customers);
  } catch (e) {
    alert("Cannot reach the server.");
  }
}

// ---------- orders table ----------
function renderOrders() {
  if (!latestOrders.length) {
    ordersBody.innerHTML = `<tr><td colspan="9">No orders yet. Place one from the site to test!</td></tr>`;
    return;
  }

  ordersBody.innerHTML = latestOrders
    .map(
      (o) => `
    <tr>
      <td><strong>${o.order_no}</strong><br><small style="color:var(--muted)">${prettyStamp(o.created_at)}</small></td>
      <td><strong>${o.customer_name}</strong><br><small style="color:var(--muted)">${o.customer_id}</small></td>
      <td>${o.cell}</td>
      <td>${o.day}<br><small style="color:var(--muted)">${o.time}</small></td>
      <td class="items-cell">${o.items.map((it) => `${it.qty} x ${it.name}`).join(", ")}</td>
      <td><strong>${fmtRs(o.total)}</strong></td>
      <td class="items-cell">${o.address}</td>
      <td>
        ${statusBadge(o.status)}<br>
        <select data-order="${o.id}" style="margin-top:7px">
          ${["Pending", "Preparing", "On the way", "Delivered", "Cancelled"]
            .map((s) => `<option ${s === o.status ? "selected" : ""}>${s}</option>`)
            .join("")}
        </select>
      </td>
      <td><button class="delete-btn" data-del="${o.id}">delete</button></td>
    </tr>`
    )
    .join("");
}

// status change + delete (delegation on the table body)
ordersBody.addEventListener("change", async (e) => {
  const select = e.target.closest("select[data-order]");
  if (!select) return;

  await fetch("/api/admin/status", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-admin-key": adminKey },
    body: JSON.stringify({ id: Number(select.dataset.order), status: select.value }),
  });

  loadAdminData();
});

ordersBody.addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-del]");
  if (!btn) return;
  if (!confirm("Delete this order? This cannot be undone.")) return;

  await fetch("/api/admin/order/" + btn.dataset.del, {
    method: "DELETE",
    headers: { "x-admin-key": adminKey },
  });

  loadAdminData();
});

// ---------- customers table ----------
function renderCustomers(customers) {
  if (!customers.length) {
    customersBody.innerHTML = `<tr><td colspan="6">No registered customers yet.</td></tr>`;
    return;
  }

  customersBody.innerHTML = customers
    .map(
      (c) => `
    <tr>
      <td>${c.id}</td>
      <td><strong>${c.customer_id}</strong></td>
      <td>${c.name}</td>
      <td>${c.email}</td>
      <td>${c.phone}</td>
      <td>${prettyStamp(c.created_at)}</td>
    </tr>`
    )
    .join("");
}

// ---------- tabs ----------
document.getElementById("tabOrders").addEventListener("click", () => {
  document.getElementById("tabOrders").classList.add("active");
  document.getElementById("tabCustomers").classList.remove("active");
  document.getElementById("ordersTableWrap").style.display = "block";
  document.getElementById("customersTableWrap").style.display = "none";
});

document.getElementById("tabCustomers").addEventListener("click", () => {
  document.getElementById("tabCustomers").classList.add("active");
  document.getElementById("tabOrders").classList.remove("active");
  document.getElementById("customersTableWrap").style.display = "block";
  document.getElementById("ordersTableWrap").style.display = "none";
});
