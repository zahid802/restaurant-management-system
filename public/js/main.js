/* ==================================================================
   main.js
   Shared code that runs on EVERY page of the site:
   1. cart saved in localStorage (so it survives a page refresh)
   2. header: shows Login/Register or the user chip with the name
   3. mobile burger menu
   ================================================================== */

/* ---------- 1. CART (localStorage) ---------- */

// read the cart array from localStorage
function getCart() {
  try {
    return JSON.parse(localStorage.getItem("sg_cart")) || [];
  } catch (e) {
    return [];
  }
}

// save the cart array back to localStorage
function saveCart(cart) {
  localStorage.setItem("sg_cart", JSON.stringify(cart));
  updateCartBadge();
}

// add one dish to the cart (or increase qty if it is already there)
function addToCart(id) {
  const dish = MENU.find((m) => m.id === id);
  if (!dish) return;

  const cart = getCart();
  const line = cart.find((c) => c.id === id);
  if (line) {
    line.qty += 1;
  } else {
    cart.push({ id: dish.id, name: dish.name, price: dish.price, img: dish.img, qty: 1 });
  }
  saveCart(cart);
  toast(dish.name + " added to your order");
}

// change quantity of a cart line by +1 or -1 (removes the line at 0)
function changeQty(id, delta) {
  let cart = getCart();
  const line = cart.find((c) => c.id === id);
  if (!line) return;
  line.qty += delta;
  if (line.qty <= 0) cart = cart.filter((c) => c.id !== id);
  saveCart(cart);
}

function removeFromCart(id) {
  saveCart(getCart().filter((c) => c.id !== id));
}

function clearCart() {
  saveCart([]);
}

// total items count (sum of quantities, used for the badge)
function cartCount() {
  return getCart().reduce((sum, line) => sum + line.qty, 0);
}

// total money (price * qty of every line)
function cartTotal() {
  return getCart().reduce((sum, line) => sum + line.qty * line.price, 0);
}

// delivery is free above Rs. 1500, otherwise Rs. 99
function deliveryFee() {
  const total = cartTotal();
  if (total === 0) return 0;
  return total >= 1500 ? 0 : 99;
}

// paint the little red bubble on the cart button
function updateCartBadge() {
  const el = document.getElementById("cartCount");
  if (!el) return;
  const n = cartCount();
  el.textContent = n;
  el.style.display = n > 0 ? "grid" : "none";
}

/* ---------- 2. HEADER (logged in or guest) ---------- */

// ask the server who we are and fix the header links
async function loadHeaderUser() {
  const slot = document.getElementById("navActions");
  if (!slot) return;

  try {
    const res = await fetch("/api/me");
    const data = await res.json();

    if (data.user) {
      const initials = data.user.name.trim().charAt(0).toUpperCase();
      slot.innerHTML = `
        <a class="cart-link button button-outline button-small" href="order.html">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1.6"/><circle cx="19" cy="21" r="1.6"/><path d="M2.5 3h2l2.6 12.5a2 2 0 0 0 2 1.5h9.2a2 2 0 0 0 2-1.6L22 7H6"/></svg>
          <span class="cart-label">My Order</span> <span class="cart-count" id="cartCount">0</span>
        </a>
        <div class="user-chip">
          <span class="avatar">${initials}</span>
          <span class="chip-name">${escapeHtml(data.user.name)}</span>
          <a href="#" class="logout-link" id="logoutLink">Logout</a>
        </div>`;

      document.getElementById("logoutLink").addEventListener("click", async (e) => {
        e.preventDefault();
        await fetch("/api/logout", { method: "POST" });
        window.location.href = "index.html";
      });
    } else {
      slot.innerHTML = `
        <a class="cart-link button button-outline button-small" href="order.html">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1.6"/><circle cx="19" cy="21" r="1.6"/><path d="M2.5 3h2l2.6 12.5a2 2 0 0 0 2 1.5h9.2a2 2 0 0 0 2-1.6L22 7H6"/></svg>
          <span class="cart-label">My Order</span> <span class="cart-count" id="cartCount">0</span>
        </a>
        <a class="button button-outline button-small" href="login.html">Login</a>
        <a class="button button-primary button-small" href="register.html">Sign up</a>`;
    }
  } catch (e) {
    // server not reachable: still show the basic links
    slot.innerHTML = `
      <a class="button button-outline button-small" href="login.html">Login</a>
      <a class="button button-primary button-small" href="register.html">Sign up</a>`;
  }
  updateCartBadge();
}

// tiny helper so nobody can inject html through a name
function escapeHtml(text) {
  const d = document.createElement("div");
  d.textContent = text;
  return d.innerHTML;
}

/* ---------- 3. MOBILE MENU ---------- */
function setupMobileMenu() {
  const btn = document.getElementById("menuToggle");
  const header = document.getElementById("siteHeader");
  if (btn && header) {
    btn.addEventListener("click", () => header.classList.toggle("nav-open"));
  }
}

/* ---------- 4. the small black toast that says "added to your order" ---------- */
function toast(message) {
  // remove the old one if it is still there
  const old = document.getElementById("sgToast");
  if (old) old.remove();

  const t = document.createElement("div");
  t.id = "sgToast";
  t.textContent = message;
  t.style.cssText = [
    "position:fixed", "left:50%", "bottom:26px", "transform:translateX(-50%)",
    "background:#1c1917", "color:#fff", "padding:11px 18px", "border-radius:12px",
    "font-size:14px", "font-weight:650", "z-index:999", "box-shadow:0 10px 24px rgba(0,0,0,.25)",
  ].join(";");
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2200);
}

/* ---------- run on every page ---------- */
loadHeaderUser();
setupMobileMenu();
