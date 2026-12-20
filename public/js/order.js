/* ==================================================================
   order.js - the checkout page
   1. draws the cart from localStorage
   2. fills the form with the logged in user's data (if logged in)
   3. sends the order to the server with fetch()
   ================================================================== */

const cartItemsEl = document.getElementById("cartItems");
const cartTotalsEl = document.getElementById("cartTotals");
const orderForm = document.getElementById("orderForm");
const orderError = document.getElementById("orderError");

// ---------- draw the cart ----------
function renderCart() {
  const cart = getCart();

  if (cart.length === 0) {
    cartTotalsEl.style.display = "none";
    orderForm.style.display = "none";
    cartItemsEl.innerHTML = `
      <div class="cart-empty">
        <div class="big">Your order list is empty!</div>
        <p>Head over to the menu and pick something tasty.</p>
        <a class="button button-primary" href="menu.html" style="margin-top:16px">Open the menu</a>
      </div>`;
    return;
  }

  cartTotalsEl.style.display = "block";
  orderForm.style.display = "block";

  cartItemsEl.innerHTML = cart
    .map(
      (line) => `
    <div class="cart-item">
      <img src="${line.img}" alt="${line.name}">
      <div>
        <h4>${line.name}</h4>
        <span class="each">${fmtRs(line.price)} each</span>
        <div class="qty-stepper">
          <button type="button" data-dec="${line.id}" aria-label="less">-</button>
          <span>${line.qty}</span>
          <button type="button" data-inc="${line.id}" aria-label="more">+</button>
        </div>
      </div>
      <div>
        <div class="line-total">${fmtRs(line.price * line.qty)}</div>
        <a href="#" class="remove-link" data-remove="${line.id}">remove</a>
      </div>
    </div>`
    )
    .join("");

  // totals (delivery free above Rs. 1500)
  const food = cartTotal();
  const fee = deliveryFee();
  document.getElementById("foodTotal").textContent = fmtRs(food);
  document.getElementById("deliveryFee").textContent = fee === 0 ? "FREE" : fmtRs(fee);
  document.getElementById("grandTotal").textContent = fmtRs(food + fee);
}

// +/- and remove buttons inside the cart
cartItemsEl.addEventListener("click", (e) => {
  const inc = e.target.closest("[data-inc]");
  const dec = e.target.closest("[data-dec]");
  const rem = e.target.closest("[data-remove]");

  if (inc) changeQty(Number(inc.dataset.inc), +1);
  if (dec) changeQty(Number(dec.dataset.dec), -1);
  if (rem) {
    e.preventDefault();
    removeFromCart(Number(rem.dataset.remove));
  }
  if (inc || dec || rem) renderCart();
});

// ---------- prefill from /api/me ----------
async function prefillUser() {
  try {
    const res = await fetch("/api/me");
    const data = await res.json();

    if (data.user) {
      document.getElementById("customerName").value = data.user.name;
      document.getElementById("customerId").value = data.user.customerId;
    } else {
      // guest: make a simple temporary id like G-4821
      document.getElementById("customerId").value = "G-" + Math.floor(1000 + Math.random() * 9000);
    }
  } catch (e) {
    document.getElementById("customerId").value = "G-" + Math.floor(1000 + Math.random() * 9000);
  }

  // smallest day allowed = today, and a sensible default time of 7 in the evening
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  document.getElementById("day").min = `${yyyy}-${mm}-${dd}`;
  document.getElementById("day").value = `${yyyy}-${mm}-${dd}`;
  document.getElementById("time").value = "19:00";
}

// ---------- submit the order ----------
orderForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  orderError.classList.remove("show");

  // client side checks first (the server checks again anyway)
  const name = document.getElementById("customerName").value.trim();
  const cell = document.getElementById("cell").value.trim();
  const day = document.getElementById("day").value;
  const time = document.getElementById("time").value;
  const address = document.getElementById("address").value.trim();

  if (!name || !cell || !day || !time || !address) {
    orderError.textContent = "Please fill every field before placing the order.";
    orderError.classList.add("show");
    return;
  }

  const cart = getCart();
  const food = cartTotal();
  const fee = deliveryFee();

  const btn = document.getElementById("placeOrderBtn");
  btn.disabled = true;
  btn.textContent = "Placing order...";

  try {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: name,
        customerId: document.getElementById("customerId").value,
        cell: cell,
        day: day,
        time: time,
        items: cart.map((c) => ({ name: c.name, qty: c.qty, price: c.price })),
        total: food + fee,
        address: address,
      }),
    });

    const data = await res.json();

    if (data.ok) {
      // success: empty the cart and show the receipt view
      clearCart();
      renderCart();
      document.getElementById("checkoutFormWrap").style.display = "none";
      const successBox = document.getElementById("orderSuccess");
      document.getElementById("orderNoChip").textContent = data.orderNo;
      successBox.classList.add("show");
      successBox.scrollIntoView({ behavior: "smooth" });
    } else {
      orderError.textContent = data.error || "Something went wrong, please try again.";
      orderError.classList.add("show");
    }
  } catch (err) {
    orderError.textContent = "Cannot reach the server. Is it running?";
    orderError.classList.add("show");
  }

  btn.disabled = false;
  btn.textContent = "Place order";
});

// start
renderCart();
prefillUser();
