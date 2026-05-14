// =============================================
//  ShopFlow — UI Render Module
//  js/render.js
// =============================================

// -------- Product Card --------
function createCard(product) {
  const inCart = getCart().find(c => c.id === product.id);

  return `
    <div class="product-card" onclick="window.location.href='product.html?id=${product.id}'">
      ${product.badge ? `<span class="badge badge-${product.badge}">${product.badge}</span>` : ''}


      <img
   src="${product.image}"
   class="product-img"
   alt="${product.name}"
>

      <div class="product-info">
        <div class="product-code">${product.code}</div>
        <div class="product-name">${product.name}</div>
        <div class="product-desc">${product.desc}</div>
        <div class="product-footer">
          <div>
            <span class="product-price">₹${product.price.toLocaleString('en-IN')}</span>
            ${product.oldPrice
              ? `<span class="price-old">₹${product.oldPrice.toLocaleString('en-IN')}</span>`
              : ''}
          </div>
          <button
            class="btn-add ${inCart ? 'added' : ''}"
           onclick="event.stopPropagation(); addToCart('${product.id}', this)"
          >
            ${inCart ? 'Added' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>`;
}

// -------- Featured Grid (Home) --------
function renderFeatured() {
  const featured = PRODUCTS.filter(p => p.badge).slice(0, 4);
  document.getElementById('featuredGrid').innerHTML = featured.map(createCard).join('');
}

// -------- Products Grid --------
function renderProducts(list) {
  document.getElementById('productsGrid').innerHTML = list.length
    ? list.map(createCard).join('')
    : `<div style="grid-column:1/-1; text-align:center; padding:60px; color:var(--muted);">
         No products found
       </div>`;
}

// -------- Cart Page --------
function renderCart() {
  const el = document.getElementById('cartContent');
  if (!el) return;

  if (getCart().length === 0) {
    el.innerHTML = `
      <div class="cart-empty">
        <div class="icon">🛒</div>
        <p>Your cart is empty. Start shopping!</p>
        <button class="btn-primary" onclick="goto('products')">Browse Products</button>
      </div>`;
    return;
  }

  const subtotal = cartTotal();
  const shipping = cartShipping();
  const total    = cartGrandTotal();

  el.innerHTML = `
    <div class="cart-layout">
      <div>
        ${getCart().map(item => `
          <div class="cart-item" id="ci-${item.id}">
            <div class="cart-item-emoji">${item.emoji}</div>
            <div class="cart-item-info">
              <div class="cart-item-name">${item.name}</div>
              <div class="cart-item-code">${item.code}</div>
              <div class="cart-item-price">₹${(item.price * item.qty).toLocaleString('en-IN')}</div>
            </div>
            <div class="qty-control">
              <button class="qty-btn" onclick="changeQty('${item.id}', -1)">−</button>
              <span class="qty-num">${item.qty}</span>
              <button class="qty-btn" onclick="changeQty('${item.id}', 1)">+</button>
            </div>
            <button class="remove-btn" onclick="removeFromCart('${item.id}')" title="Remove">✕</button>
          </div>`).join('')}
      </div>
      <div>
        <div class="cart-summary">
          <div class="summary-title">Order Summary</div>
          <div class="summary-row">
            <span>Subtotal (${cartCount()} items)</span>
            <span>₹${subtotal.toLocaleString('en-IN')}</span>
          </div>
          <div class="summary-row">
            <span>Shipping</span>
            <span>${shipping === 0
              ? '<span style="color:var(--green)">FREE</span>'
              : '₹' + shipping}</span>
          </div>
          ${shipping > 0
            ? `<div class="summary-row">
                 <span style="font-size:12px;color:var(--muted)">
                   Add ₹${(2000 - subtotal).toLocaleString('en-IN')} more for free shipping
                 </span>
               </div>`
            : ''}
          <div class="summary-row total">
            <span>Total</span>
            <span>₹${total.toLocaleString('en-IN')}</span>
          </div>
          <button class="btn-checkout" onclick="goto('checkout')">Proceed to Checkout →</button>
          <button class="btn-clear" onclick="clearCart()">Clear Cart</button>
        </div>
      </div>
    </div>`;
}

// -------- Checkout Preview --------
function renderCheckoutPreview() {
  if (getCart().length === 0) { goto('cart'); return; }

  const subtotal = cartTotal();
  const shipping = cartShipping();
  const total    = cartGrandTotal();

  document.getElementById('checkoutItemsPreview').innerHTML = getCart().map(item => `
    <div class="preview-item">
      <span class="preview-item-name">
        ${item.emoji} ${item.name}
        <span class="preview-item-qty">×${item.qty}</span>
      </span>
      <span class="preview-item-price">₹${(item.price * item.qty).toLocaleString('en-IN')}</span>

    </div>`).join('');

  document.getElementById('checkoutSummaryRows').innerHTML = `
    <div class="summary-row" style="margin-top:12px">
      <span>Subtotal</span><span>₹${subtotal.toLocaleString('en-IN')}</span>
    </div>
    <div class="summary-row">
      <span>Shipping</span>
      <span>${shipping === 0
        ? '<span style="color:var(--green)">FREE</span>'
        : '₹' + shipping}</span>
    </div>
    <div class="summary-row total">
      <span>Total</span><span>₹${total.toLocaleString('en-IN')}</span>
    </div>`
    ;
    generateQRCode();
}

// -------- Success / Receipt --------
function renderSuccess(order) {
  if (!order) return;

  document.getElementById('successOrderId').textContent = order.orderId;

  document.getElementById('orderReceipt').innerHTML = `
    <div style="font-family:var(--font-head);font-size:16px;font-weight:600;margin-bottom:16px;color:var(--accent3);">
      Order Receipt
    </div>
    <div style="font-size:13px;color:var(--muted);margin-bottom:4px;">Customer</div>
    <div style="font-size:15px;margin-bottom:12px;">
      ${order.customer.name} · ${order.customer.mobile}
    </div>
    <div style="font-size:13px;color:var(--muted);margin-bottom:4px;">Delivery Address</div>
    <div style="font-size:14px;margin-bottom:16px;line-height:1.6;">
      ${order.customer.street}, ${order.customer.city},
      ${order.customer.state} — ${order.customer.pincode}
    </div>
    <div style="font-size:13px;color:var(--muted);margin-bottom:8px;">Items Ordered</div>
    ${order.items.map(i => `
      <div style="display:flex;justify-content:space-between;font-size:14px;padding:6px 0;border-bottom:1px solid var(--border)">
        <span>${i.emoji} ${i.name} ×${i.qty}</span>
        <span style="color:var(--accent3)">₹${(i.price * i.qty).toLocaleString('en-IN')}</span>
      </div>`).join('')}
    <div style="display:flex;justify-content:space-between;font-size:16px;font-weight:600;padding-top:12px;margin-top:4px;">
      <span>Total Paid</span>
      <span style="color:var(--green)">₹${order.total.toLocaleString('en-IN')}</span>
    </div>
    <div style="font-size:12px;color:var(--muted);margin-top:8px;">
      Ordered on ${order.dateDisplay}
    </div>`;
}
