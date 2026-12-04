const PRODUCTS = [
  { id: 101, name: "Scientific Calculator FX-991EX", category: "Electronics", price: 1295, desc: "400+ functions, approved for engineering exams." },
  { id: 102, name: "Arduino Uno R3 Starter Kit", category: "Electronics", price: 1850, desc: "Includes breadboard, sensors, and jumper wires." },
  { id: 103, name: "University Hackathon Hoodie", category: "Apparel", price: 899, desc: "100% cotton fleece, navy blue with crest." },
  { id: 104, name: "Engineering Lab Coat (White)", category: "Apparel", price: 450, desc: "Full-sleeve cotton lab coat for electronics/chem labs." },
  { id: 105, name: "A4 Spiral Lab Record Book (Set of 3)", category: "Stationery", price: 240, desc: "200 ruled + graph pages per notebook." },
  { id: 106, name: "Geometry & Drafting Instrument Box", category: "Stationery", price: 320, desc: "Precision compass and scale set for EG lab." }
];

const getCart = () => JSON.parse(localStorage.getItem("kl_cart")) || [];
const saveCart = (cart) => {
  localStorage.setItem("kl_cart", JSON.stringify(cart));
  updateCartBadge();
};

function updateCartBadge() {
  const badge = document.getElementById("nav-cart-count");
  if (!badge) return;
  const totalItems = getCart().reduce((sum, item) => sum + item.qty, 0);
  badge.textContent = totalItems;
}
updateCartBadge();

// 1. Catalogue Page Logic
const productGrid = document.getElementById("product-grid");
const searchInput = document.getElementById("search-input");
const categorySelect = document.getElementById("category-select");

function renderCatalogue() {
  if (!productGrid) return;
  const term = searchInput.value.toLowerCase();
  const cat = categorySelect.value;

  const filtered = PRODUCTS.filter(p =>
    (cat === "all" || p.category === cat) &&
    (p.name.toLowerCase().includes(term) || p.desc.toLowerCase().includes(term))
  );

  productGrid.innerHTML = filtered.length
    ? filtered.map(p => `
        <article class="product-card">
          <div>
            <span class="tag">${p.category}</span>
            <h2 style="font-size:1.1rem;margin-top:0.5rem;">${p.name}</h2>
            <p style="font-size:0.9rem;color:#475569;margin-top:0.35rem;">${p.desc}</p>
          </div>
          <div>
            <p class="price">₹${p.price.toLocaleString("en-IN")}</p>
            <button class="btn-buy" data-add-id="${p.id}">Add to Cart</button>
          </div>
        </article>
      `).join("")
    : `<p>No matching products found.</p>`;
}

if (productGrid) {
  renderCatalogue();
  searchInput.addEventListener("input", renderCatalogue);
  categorySelect.addEventListener("change", renderCatalogue);

  // Event delegation for Add to Cart
  productGrid.addEventListener("click", (e) => {
    const id = Number(e.target.dataset.addId);
    if (!id) return;
    const cart = getCart();
    const existing = cart.find(item => item.id === id);
    if (existing) {
      existing.qty += 1;
    } else {
      const product = PRODUCTS.find(p => p.id === id);
      cart.push({ ...product, qty: 1 });
    }
    saveCart(cart);
    e.target.textContent = "Added ✓";
    setTimeout(() => (e.target.textContent = "Add to Cart"), 800);
  });
}

// 2. Cart Page Logic
const cartContainer = document.getElementById("cart-container");

function renderCart() {
  if (!cartContainer) return;
  const cart = getCart();
  if (cart.length === 0) {
    cartContainer.innerHTML = `<div class="panel"><p>Your cart is empty. <a href="index.html">Browse catalogue</a>.</p></div>`;
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  cartContainer.innerHTML = `
    <div class="panel">
      ${cart.map(item => `
        <div class="cart-item">
          <div>
            <h3>${item.name}</h3>
            <p>₹${item.price.toLocaleString("en-IN")} each</p>
          </div>
          <div class="qty-controls">
            <button class="qty-btn" data-action="dec" data-id="${item.id}" aria-label="Decrease quantity">-</button>
            <span>${item.qty}</span>
            <button class="qty-btn" data-action="inc" data-id="${item.id}" aria-label="Increase quantity">+</button>
            <button class="qty-btn" data-action="rem" data-id="${item.id}" style="color:#dc2626;">Remove</button>
          </div>
        </div>
      `).join("")}
      <div style="margin-top:1.5rem;text-align:right;">
        <p style="font-size:1.25rem;font-weight:800;">Subtotal: ₹${subtotal.toLocaleString("en-IN")}</p>
        <a href="checkout.html" class="btn-buy" style="display:inline-block;width:auto;text-decoration:none;margin-top:0.75rem;">Proceed to Checkout →</a>
      </div>
    </div>
  `;
}

if (cartContainer) {
  renderCart();
  cartContainer.addEventListener("click", (e) => {
    const { action, id } = e.target.dataset;
    if (!action) return;
    let cart = getCart();
    const item = cart.find(i => i.id === Number(id));
    if (action === "inc") item.qty += 1;
    if (action === "dec") item.qty -= 1;
    if (action === "rem" || item.qty <= 0) cart = cart.filter(i => i.id !== Number(id));
    saveCart(cart);
    renderCart();
  });
}

// 3. Checkout Page Logic
const checkoutSummary = document.getElementById("checkout-summary");
const checkoutForm = document.getElementById("checkout-form");

if (checkoutSummary) {
  const cart = getCart();
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const gst = Math.round(subtotal * 0.05);
  const total = subtotal + gst;

  checkoutSummary.innerHTML = `
    <h2>Order Summary</h2>
    <ul style="list-style:none;margin:1rem 0;">
      ${cart.map(i => `<li style="display:flex;justify-content:space-between;margin-bottom:0.5rem;"><span>${i.name} × ${i.qty}</span><span>₹${(i.price * i.qty).toLocaleString("en-IN")}</span></li>`).join("")}
    </ul>
    <hr />
    <p style="margin-top:0.75rem;">Subtotal: ₹${subtotal.toLocaleString("en-IN")}</p>
    <p>GST (5%): ₹${gst.toLocaleString("en-IN")}</p>
    <p style="font-size:1.2rem;font-weight:800;margin-top:0.5rem;">Total Payable: ₹${total.toLocaleString("en-IN")}</p>
  `;

  checkoutForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (cart.length === 0) return alert("Your cart is empty!");
    const orderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    const receipt = document.getElementById("order-receipt");
    receipt.textContent = `Order Confirmed! Order ID: ${orderId} for ${checkoutForm.custName.value} (${checkoutForm.rollNo.value}) via ${checkoutForm.payMethod.value}.`;
    receipt.classList.remove("hidden");
    saveCart([]);
    checkoutForm.reset();
  });
}