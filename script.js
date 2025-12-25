// Simple cart implementation using localStorage
const CART_KEY = "quickbite_cart_v1";

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch (e) {
    return [];
  }
}
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  renderCartCount();
}

function findParentCard(el) {
  return el.closest(".card");
}
function addToCartFromBtn(btn) {
  const card = findParentCard(btn);
  if (!card) return;
  const item = {
    id: card.dataset.id,
    name: card.dataset.name,
    price: parseFloat(card.dataset.price),
  };
  addToCart(item);
}

function addToCart(item) {
  const cart = loadCart();
  const existing = cart.find((i) => i.id === item.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...item, qty: 1 });
  }
  saveCart(cart);
  showToast(`${item.name} added`);
}

function renderCartCount() {
  const cart = loadCart();
  const count = cart.reduce((s, i) => s + i.qty, 0);
  document.getElementById("cart-count").textContent = count;
}

function openCart() {
  const modal = document.getElementById("cart-modal");
  modal.setAttribute("aria-hidden", "false");
  renderCart();
}
function closeCart() {
  const modal = document.getElementById("cart-modal");
  modal.setAttribute("aria-hidden", "true");
}

function renderCart() {
  const container = document.getElementById("cart-items");
  container.innerHTML = "";
  const cart = loadCart();
  if (cart.length === 0) {
    container.innerHTML = "<p>Your cart is empty.</p>";
    document.getElementById("cart-subtotal").textContent = "$0.00";
    return;
  }
  cart.forEach((item) => {
    const el = document.createElement("div");
    el.className = "cart-item";
    el.innerHTML = `
      <div class="meta">
        <div class="name">${escapeHtml(item.name)}</div>
        <div class="price">$${item.price.toFixed(2)}</div>
      </div>
      <div class="qty-controls">
        <button onclick="changeQty('${item.id}', -1)">-</button>
        <div>${item.qty}</div>
        <button onclick="changeQty('${item.id}', 1)">+</button>
        <button onclick="removeItem('${item.id}')">Remove</button>
      </div>
    `;
    container.appendChild(el);
  });
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  document.getElementById("cart-subtotal").textContent = `$${subtotal.toFixed(
    2
  )}`;
}

function changeQty(id, delta) {
  const cart = loadCart();
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    const idx = cart.findIndex((i) => i.id === id);
    cart.splice(idx, 1);
  }
  saveCart(cart);
  renderCart();
}

function removeItem(id) {
  const cart = loadCart();
  const idx = cart.findIndex((i) => i.id === id);
  if (idx >= 0) cart.splice(idx, 1);
  saveCart(cart);
  renderCart();
}

function placeOrder() {
  const cart = loadCart();
  if (cart.length === 0) {
    alert("Cart is empty");
    return;
  }
  // Simulate placing order
  const summary = cart.map((i) => `${i.qty}× ${i.name}`).join("\n");
  alert(`Order placed:\n\n${summary}\n\nThank you!`);
  localStorage.removeItem(CART_KEY);
  renderCart();
  closeCart();
  renderCartCount();
}

function showToast(msg) {
  // lightweight toast
  const t = document.createElement("div");
  t.textContent = msg;
  t.style.position = "fixed";
  t.style.right = "1rem";
  t.style.bottom = "1rem";
  t.style.background = "#222";
  t.style.color = "#fff";
  t.style.padding = ".5rem  .75rem";
  t.style.borderRadius = "6px";
  t.style.opacity = "0";
  t.style.transition = "opacity .2s";
  document.body.appendChild(t);
  requestAnimationFrame(() => (t.style.opacity = "1"));
  setTimeout(() => {
    t.style.opacity = "0";
    setTimeout(() => t.remove(), 250);
  }, 1000);
}

function escapeHtml(s) {
  return s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[
        c
      ])
  );
}

// UI bindings
document.getElementById("cart-btn").addEventListener("click", openCart);
document.getElementById("close-cart").addEventListener("click", closeCart);
document.getElementById("place-order").addEventListener("click", placeOrder);

// init
renderCartCount();
