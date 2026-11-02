/* ALLURE cart. Loaded by every page. */

// Change this one line to change the currency everywhere.
const CURRENCY = "₦";
const STORAGE_KEY = "allure-cart";

function formatPrice(amount) {
  return CURRENCY + amount.toLocaleString("en-US");
}

/* Cart storage (kept in the browser, so it survives page changes) */

function loadCart() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch (error) {
    return [];
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch (error) {
    // Storage is blocked, so this cart will not be remembered.
  }
  updateCartCount();
}

function cartTotal(cart) {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function addToCart(product) {
  const cart = loadCart();
  const existing = cart.find((item) => item.id === product.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  saveCart(cart);
  return existing ? existing.qty : 1;
}

function changeQty(id, change) {
  const cart = loadCart();
  const item = cart.find((entry) => entry.id === id);
  if (!item) return;
  item.qty += change;
  saveCart(cart.filter((entry) => entry.qty > 0));
}

function removeItem(id) {
  saveCart(loadCart().filter((item) => item.id !== id));
}

function clearCart() {
  saveCart([]);
}

/* The number on the cart icon */

function updateCartCount() {
  const count = loadCart().reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll(".cart-link").forEach((link) => {
    link.setAttribute("aria-label", count === 1 ? "Cart, 1 item" : `Cart, ${count} items`);
  });
  document.querySelectorAll(".cart-count").forEach((badge) => {
    badge.textContent = count;
    badge.hidden = count === 0;
  });
}

/* Prices on the product cards */

function showPrices() {
  document.querySelectorAll(".piece[data-price]").forEach((piece) => {
    const price = document.createElement("p");
    price.className = "piece-price";
    price.textContent = formatPrice(Number(piece.dataset.price));
    piece.append(price);
  });
}

/* The full-screen product view */

function setupProductView() {
  if (!document.querySelector(".piece[data-id]")) return;

  const dialog = document.createElement("dialog");
  dialog.className = "product-view";
  dialog.setAttribute("aria-labelledby", "product-view-name");
  dialog.innerHTML = `
    <button type="button" class="button button--dark product-view__close">Close</button>
    <div class="product-view__body">
      <div class="arch product-view__arch"></div>
      <div>
        <h2 class="product-view__name" id="product-view-name"></h2>
        <p class="product-view__price"></p>
        <p class="product-view__desc"></p>
        <div class="product-view__actions">
          <button type="button" class="button button--solid" data-add>Add to cart</button>
          <button type="button" class="button button--dark" data-buy>Buy now</button>
        </div>
        <p class="product-view__status" role="status"></p>
      </div>
    </div>`;
  document.body.append(dialog);

  const arch = dialog.querySelector(".product-view__arch");
  const nameEl = dialog.querySelector(".product-view__name");
  const priceEl = dialog.querySelector(".product-view__price");
  const descEl = dialog.querySelector(".product-view__desc");
  const statusEl = dialog.querySelector(".product-view__status");
  let current = null;

  document.addEventListener("click", (event) => {
    const opener = event.target.closest(".piece-open");
    if (!opener) return;

    const piece = opener.closest(".piece");
    const sourceArch = piece.querySelector(".arch");
    const photo = sourceArch.querySelector("img");

    current = {
      id: piece.dataset.id,
      name: opener.textContent.trim(),
      price: Number(piece.dataset.price),
      image: photo ? photo.getAttribute("src") : "",
    };

    nameEl.textContent = current.name;
    priceEl.textContent = formatPrice(current.price);
    descEl.textContent = piece.dataset.description;
    statusEl.replaceChildren();
    arch.style.background = getComputedStyle(sourceArch).backgroundColor;
    arch.replaceChildren();
    if (photo) arch.append(photo.cloneNode());

    dialog.showModal();
    dialog.scrollTop = 0;
  });

  dialog.querySelector("[data-add]").addEventListener("click", () => {
    const qty = addToCart(current);
    const link = document.createElement("a");
    link.href = "cart.html";
    link.textContent = "View cart";
    statusEl.replaceChildren(`${qty} in your cart. `, link);
  });

  dialog.querySelector("[data-buy]").addEventListener("click", () => {
    addToCart(current);
    window.location.href = "checkout.html";
  });

  dialog.querySelector(".product-view__close").addEventListener("click", () => {
    dialog.close();
  });
}

/* Start up */

showPrices();
setupProductView();
updateCartCount();
window.addEventListener("pageshow", updateCartCount);
window.addEventListener("storage", updateCartCount);
