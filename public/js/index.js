/* ==================================================================
   index.js - only for the home page
   Loads the "popular" dishes into the grid on index.html
   ================================================================== */

const popularGrid = document.getElementById("popularGrid");

if (popularGrid) {
  const popular = MENU.filter((dish) => dish.popular);

  popularGrid.innerHTML = popular
    .map(
      (dish) => `
    <article class="dish-card">
      <div class="dish-img"><img src="${dish.img}" alt="${dish.name}"></div>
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

  // one listener for all the Add buttons (event delegation)
  popularGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add]");
    if (btn) addToCart(Number(btn.dataset.add));
  });
}
