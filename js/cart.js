// =============================================
//  ShopFlow — Cart Module
//  js/cart.js
// =============================================

// -------- State --------
let cart = JSON.parse(localStorage.getItem('sf_cart') || '[]');

// -------- Persistence --------
function saveCart() {
  localStorage.setItem('sf_cart', JSON.stringify(cart));
  updateCartBadge();
}

// -------- Getters --------
function getCart() {
  return cart;
}

function cartTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function cartCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function cartShipping() {
  const subtotal = cartTotal();
  return subtotal > 1999 ? 0 : 99;
}

function cartGrandTotal() {
  return cartTotal() + cartShipping();
}

// -------- Mutations --------
function addToCart(id, btnEl) {
  const product = PRODUCTS.find(p => p.id === id);
  if (!product) return;

  const existing = cart.find(c => c.id === id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  saveCart();

  if (btnEl) {
    btnEl.textContent = 'Added';
    btnEl.classList.add('added');
  }

  showToast(`${product.emoji} ${product.name} added to cart!`, 'success');
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  renderCart();
}

function changeQty(id, delta) {
  const item = cart.find(c => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(id);
    return;
  }
  saveCart();
  renderCart();
}

function clearCart() {
  cart = [];
  saveCart();
  renderCart();
  showToast('Cart cleared', 'info');
}

// -------- Badge --------
function updateCartBadge() {
  const count = cartCount();
  const badge = document.getElementById('cartBadge');
  const countEl = document.getElementById('cartItemCount');
  if (badge) badge.textContent = count;
  if (countEl) countEl.textContent = count + ' item' + (count !== 1 ? 's' : '');
}
