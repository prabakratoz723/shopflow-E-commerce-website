// =============================================
//  ShopFlow — Navigation, Toast & App Init
//  js/app.js
// =============================================

// -------- Page Navigation --------
function goto(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-links button').forEach(b => b.classList.remove('active'));

  const pageEl = document.getElementById('page-' + page);
  if (pageEl) pageEl.classList.add('active');

  const navEl = document.getElementById('nav-' + page);
  if (navEl) navEl.classList.add('active');

  // Close mobile menu
  document.getElementById('navLinks').classList.remove('open');

  // Smooth scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Page-specific render hooks
  if (page === 'home')     renderFeatured();
  if (page === 'products') renderProducts(PRODUCTS);
  if (page === 'cart')     renderCart();
  if (page === 'checkout') renderCheckoutPreview();
}

// -------- Filter & Search --------
let activeFilter = 'all';

function filterProducts(category, btn) {
  activeFilter = category;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  applyFilters();
}

function searchProducts(query) {
  applyFilters(query);
}

function applyFilters(query) {
  query = (query || document.getElementById('searchInput').value).toLowerCase();

  let list = PRODUCTS;
  if (activeFilter !== 'all') {
    list = list.filter(p => p.category === activeFilter);
  }
  if (query) {
    list = list.filter(p =>
      p.name.toLowerCase().includes(query) ||
      p.code.toLowerCase().includes(query) ||
      p.desc.toLowerCase().includes(query)
    );
  }

  renderProducts(list);
}

// -------- Toast Notifications --------
function showToast(message, type = 'info') {
  const icons = { success: '✓', error: '✕', info: 'i' };
  const container = document.getElementById('toastContainer');

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span style="font-weight:700;font-size:15px">${icons[type]}</span>
    <span>${message}</span>`;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'slideOut 0.3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// -------- App Init --------
window.addEventListener('load', () => {
  // Hide loader after 1 second
  setTimeout(() => {
    const loader = document.getElementById('loader');
    loader.style.opacity = '0';
    setTimeout(() => { loader.style.display = 'none'; }, 500);
  }, 1000);

  // Initial renders
  renderFeatured();
  renderProducts(PRODUCTS);
  updateCartBadge();
});
