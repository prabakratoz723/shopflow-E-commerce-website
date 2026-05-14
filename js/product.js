// Get product ID from URL
const params = new URLSearchParams(window.location.search);
const productId = params.get("id");

// Find product
const product = PRODUCTS.find(p => p.id === productId);

// Safety check (important)
if (!product) {
  document.body.innerHTML = "<h2>Product not found</h2>";
}

// Show data
document.getElementById("pname").innerText = product.name;
document.getElementById("pdesc").innerText = product.desc;
document.getElementById("pprice").innerText = "₹" + product.price;
document.getElementById("pfulldesc").innerText =
  product.fullDesc || "No detailed description available.";

// Image
document.getElementById("pimg").src =
  product.image || "https://via.placeholder.com/300";

// Add to cart
function addToCartFromPage() {
  addToCart(product.id);
  alert("Added to cart!");
}
if (!product) {
  alert("Invalid product!");
  window.location.href = "index.html";
}