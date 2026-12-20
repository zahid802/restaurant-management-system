/* ==================================================================
   my-orders.js - order tracking page
   Loads the user's own orders from GET /api/orders.
   ================================================================== */

const orderList = document.getElementById("orderList");
const loginRequired = document.getElementById("loginRequired");

// turn a status into the badge class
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

// a nicer date for the order header
function prettyStamp(iso) {
  const d = new Date(iso);
  return d.toLocaleString("en-GB", {
    day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit",
  });
}

async function loadMyOrders() {
  try {
    const res = await fetch("/api/orders");

    if (res.status === 401) {
      loginRequired.style.display = "block";
      return;
    }

    const data = await res.json();

    if (!data.orders.length) {
      orderList.innerHTML = `
        <div class="cart-empty" style="border:1px dashed var(--line);border-radius:20px;background:#fff">
          <div class="big">No orders yet!</div>
          <p>Your first order will show up here right after you place it.</p>
          <a class="button button-primary" href="menu.html" style="margin-top:16px">Order something</a>
        </div>`;
      return;
    }

    orderList.innerHTML = data.orders
      .map(
        (o) => `
      <article class="order-card">
        <div class="order-card-head">
          <h3>Order ${o.order_no}<small>placed ${prettyStamp(o.created_at)}</small></h3>
          ${statusBadge(o.status)}
        </div>
        <div class="order-card-body">
          <ul class="order-items">
            ${o.items.map((it) => `<li><span>${it.qty} x ${it.name}</span><span>${fmtRs(it.price * it.qty)}</span></li>`).join("")}
          </ul>
          <div class="order-meta">
            <span>Customer ID: <strong>${o.customer_id}</strong></span>
            <span>Cell: <strong>${o.cell}</strong></span>
            <span>Day: <strong>${o.day}</strong></span>
            <span>Time: <strong>${o.time}</strong></span>
          </div>
          <div class="order-meta"><span>Address: <strong>${o.address}</strong></span></div>
          <div class="order-total-line"><span>Total amount</span><span class="price">${fmtRs(o.total)}</span></div>
        </div>
      </article>`
      )
      .join("");
  } catch (e) {
    orderList.innerHTML = `<div class="cart-empty">Cannot reach the server. Is it running?</div>`;
  }
}

loadMyOrders();
