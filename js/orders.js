// =============================================
//  ShopFlow — Orders, Validation & Export
//  js/orders.js
// =============================================

// -------- Order State --------
let lastOrder  = null;
let allOrders  = JSON.parse(localStorage.getItem('sf_orders') || '[]');

// -------- Unique Order ID --------
function genOrderId() {
  const now = new Date();
  const date =
    now.getFullYear().toString().slice(-2) +
    String(now.getMonth() + 1).padStart(2, '0') +
    String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(Math.random() * 9000) + 1000;
  return `SF-${date}-${rand}`;
}

// -------- Field Validators --------
const validators = {
  fullname: v => v.trim().length >= 2,
  mobile:   v => /^[6-9]\d{9}$/.test(v.replace(/[\s\-+]/g, '').replace(/^91/, '')),
  email:    v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
  street:   v => v.trim().length >= 5,
  city:     v => v.trim().length >= 2,
  state:    v => v.trim().length >= 2,
  pincode:  v => /^\d{6}$/.test(v.trim())
};

function validateField(fieldId) {
  const input = document.getElementById(fieldId);
  const group = document.getElementById('fg-' + fieldId);
  if (!input || !group) return true;

  const isValid = validators[fieldId](input.value);
  input.classList.toggle('error', !isValid);
  group.classList.toggle('has-error', !isValid);
  return isValid;
}

function validateAll() {
  const fields = ['fullname', 'mobile', 'email', 'street', 'city', 'state', 'pincode'];
  return fields.map(validateField).every(Boolean);
}

// -------- Place Order --------
function placeOrder() {
  if (!validateAll()) {
    showToast('Please fill all required fields correctly', 'error');
    return;
  }
  if (getCart().length === 0) {
    showToast('Your cart is empty!', 'error');
    return;
  }

  const btn = document.getElementById('placeOrderBtn');
  btn.disabled = true;
  btn.textContent = 'Processing...';

  setTimeout(() => {
    const now      = new Date();
    const orderId  = genOrderId();
    const customer = {
      name:    document.getElementById('fullname').value.trim(),
      mobile:  document.getElementById('mobile').value.trim(),
      email:   document.getElementById('email').value.trim(),
      street:  document.getElementById('street').value.trim(),
      city:    document.getElementById('city').value.trim(),
      state:   document.getElementById('state').value.trim(),
      pincode: document.getElementById('pincode').value.trim(),
      notes:   document.getElementById('notes').value.trim()
    };

    lastOrder = {
      orderId,
      customer,
      items:       JSON.parse(JSON.stringify(getCart())),
      subtotal:    cartTotal(),
      shipping:    cartShipping(),
      total:       cartGrandTotal(),
      timestamp:   now.toISOString(),
      dateDisplay: now.toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      })
    };

    // 🔥 ADD BELOW lastOrder = { ... };

const orderData = {
  orderId: lastOrder.orderId,
  name: lastOrder.customer.name,
  mobile: lastOrder.customer.mobile,
  email: lastOrder.customer.email,
  address: `${lastOrder.customer.street}, ${lastOrder.customer.city}, ${lastOrder.customer.state} - ${lastOrder.customer.pincode}`,
  products: lastOrder.items.map(i => i.name + " (" + i.code + ")").join(", "),
  total: lastOrder.total
};

fetch("https://script.google.com/macros/s/AKfycbzbnXJjR4XEXGd49Yxk3GllkzzcEGwnw4jwjGIh_XdiFn8NU1_dNfkV-X9HvVeNB3Ly7g/exec", {
  method: "POST",
  mode: "no-cors",
  body: JSON.stringify(orderData),
  headers: {
    "Content-Type": "application/json"
  }
})
// ".then(() => console.log("✅ Sent to Google Sheets"))
// .catch(err => console.error("❌ Error:", err));"

    allOrders.push(lastOrder);
    localStorage.setItem('sf_orders', JSON.stringify(allOrders));

    clearCart();
    renderSuccess(lastOrder);
    goto('success');

    btn.disabled = false;
    btn.textContent = '✓ Place Order';
  }, 1200);
}

// -------- CSV / Excel Export --------
function ordersToCSV(orders) {
  const headers = [
    'Order ID', 'Customer Name', 'Mobile', 'Email',
    'Street', 'City', 'State', 'Pincode', 'Delivery Notes',
    'Product Names', 'Product Codes', 'Quantities', 'Unit Prices',
    'Subtotal', 'Shipping', 'Total', 'Date & Time'
  ];

  const rows = orders.map(o => {
    const names  = o.items.map(i => i.name).join(' | ');
    const codes  = o.items.map(i => i.code).join(' | ');
    const qtys   = o.items.map(i => i.qty).join(' | ');
    const prices = o.items.map(i => `₹${i.price}`).join(' | ');

    return [
      o.orderId,
      o.customer.name,
      o.customer.mobile,
      o.customer.email,
      o.customer.street,
      o.customer.city,
      o.customer.state,
      o.customer.pincode,
      o.customer.notes || '',
      names, codes, qtys, prices,
      o.subtotal,
      o.shipping,
      o.total,
      o.dateDisplay
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}

function triggerCSVDownload(csv, filename) {
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function downloadOrderCSV() {
  if (!lastOrder) return;
  triggerCSVDownload(ordersToCSV([lastOrder]), `Order_${lastOrder.orderId}.csv`);
  showToast('Order CSV downloaded! Open with Excel.', 'success');
}

function downloadAllOrdersCSV() {
  if (allOrders.length === 0) { showToast('No orders yet', 'info'); return; }
  triggerCSVDownload(ordersToCSV(allOrders), 'All_Orders_ShopFlow.csv');
  showToast(`Downloaded ${allOrders.length} orders`, 'success');
}
function generateQRCode() {

    const amount = cartGrandTotal();

    const upiLink =
    `upi://pay?pa=prabakratoz-1@okaxis&pn=ShopFlow&am=${amount}`;

    document.getElementById("qrcode").innerHTML = "";

    new QRCode(document.getElementById("qrcode"), {

        text: upiLink,

        width: 220,

        height: 220
    });
}
function confirmPayment() {

    const ok = confirm(
       "Have you completed payment?"
    );

    if(ok){

       placeOrder();

    }
}
