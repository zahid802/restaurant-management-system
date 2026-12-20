/* ==================================================================
   menu.js - the menu page
   Draws the dish cards and filters them by category buttons.
   ================================================================== */

const menuGrid = document.getElementById("menuGrid");
const filterRow = document.getElementById("filterRow");

// draw the cards for one category (or all)
function renderMenu(category) {
  const dishes = category === "All" ? MENU : MENU.filter((d) => d.category === category);

  menuGrid.innerHTML = dishes
    .map(
      (dish) => `
    <article class="dish-card">
      <div class="dish-img"><img src="${dish.img}" alt="${dish.name}" loading="lazy"></div>
      <div class="dish-body">
        <span class="tag">${dish.category}</span>
        <h3>${dish.name}</h3>
        <p class="dish-desc">${dish.desc}</p>
        <div class="dish-foot">
          <span class="price">${fmtRs(dish.price)}</span>
          <button class="button button-primary button-small" data-add="${dish.id}">Add to order</button>
        </div>
      </div>
    </article>`
    )
    .join("");
}

// filter buttons
filterRow.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-cat]");
  if (!btn) return;

  // move the .active class to the pressed button
  filterRow.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");

  renderMenu(btn.dataset.cat);
});

// add buttons (one listener on the whole grid)
menuGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-add]");
  if (btn) addToCart(Number(btn.dataset.add));
});

renderMenu("All");
