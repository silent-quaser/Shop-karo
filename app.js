// ShopSphere — Project 05: Interactive Mini E-Commerce App
// Product data is intentionally stored as JavaScript objects, as required by the learner guide.
const products = [
  { id: 1, name: 'Form Study Notebook', price: 349, category: 'Desk', tag: 'Bestseller', image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=800&q=85', alt: 'Minimal notebook and stationery' },
  { id: 2, name: 'Everyday Ceramic Mug', price: 499, category: 'Living', tag: 'Made to last', image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=85', alt: 'Minimal ceramic coffee mug' },
  { id: 3, name: 'Studio Desk Lamp', price: 1299, category: 'Desk', tag: 'New arrival', image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=85', alt: 'Modern desk lamp' },
  { id: 4, name: 'Canvas Daily Tote', price: 699, category: 'Carry', tag: 'Everyday pick', image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=85', alt: 'Neutral canvas everyday bag' },
  { id: 5, name: 'Wireless Sound Pods', price: 1899, category: 'Tech', tag: 'Popular', image: 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=800&q=85', alt: 'Wireless earbuds' },
  { id: 6, name: 'Soft Form Cushion', price: 899, category: 'Living', tag: 'Soft touch', image: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=800&q=85', alt: 'Neutral decorative cushion' },
  { id: 7, name: 'Pocket Journal Set', price: 279, category: 'Desk', tag: 'Small favourite', image: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=800&q=85', alt: 'Open journal on a desk' },
  { id: 8, name: 'Insulated Travel Bottle', price: 749, category: 'Carry', tag: 'On the go', image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=85', alt: 'Reusable water bottle' }
];

const DELIVERY_FEE = 40;
const FREE_DELIVERY_THRESHOLD = 999;
const money = amount => amount.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const $ = selector => document.querySelector(selector);
const productGrid = $('#productGrid');
const cartDrawer = $('#cartDrawer');
const cartOverlay = $('#cartOverlay');
let activeCategory = 'All';
let searchTerm = '';
let sortMode = 'featured';
let toastTimer;

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem('shopsphere-cart') || '{}');
    return Object.fromEntries(Object.entries(saved).filter(([id, qty]) => products.some(p => p.id === Number(id)) && Number.isInteger(qty) && qty > 0));
  } catch { return {}; }
}
let cart = readCart();

function saveCart() {
  localStorage.setItem('shopsphere-cart', JSON.stringify(cart));
  renderCart();
}

function getVisibleProducts() {
  let visible = products.filter(product => {
    const matchesCategory = activeCategory === 'All' || product.category === activeCategory;
    const matchesSearch = `${product.name} ${product.category}`.toLowerCase().includes(searchTerm);
    return matchesCategory && matchesSearch;
  });
  if (sortMode === 'low') visible.sort((a, b) => a.price - b.price);
  if (sortMode === 'high') visible.sort((a, b) => b.price - a.price);
  return visible;
}

function renderProducts() {
  const visible = getVisibleProducts();
  if (!visible.length) {
    productGrid.innerHTML = '<div class="empty-results">No pieces found. Try another search.</div>';
    return;
  }
  productGrid.innerHTML = visible.map(product => `
    <article class="product-card">
      <div class="product-image-wrap">
        <img class="product-image" src="${product.image}" alt="${product.alt}" loading="lazy">
        <span class="product-tag">${product.tag}</span>
        <button class="quick-add" data-add="${product.id}" aria-label="Add ${product.name} to bag">+</button>
      </div>
      <div class="product-meta">
        <div><h3 class="product-name">${product.name}</h3><p class="product-category">${product.category}</p></div>
        <span class="product-price">${money(product.price)}</span>
      </div>
    </article>`).join('');
}

function cartEntries() {
  return Object.entries(cart).map(([id, quantity]) => ({ product: products.find(p => p.id === Number(id)), quantity })).filter(item => item.product);
}

function calculateTotals() {
  const subtotal = cartEntries().reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const delivery = subtotal > 0 && subtotal < FREE_DELIVERY_THRESHOLD ? DELIVERY_FEE : 0;
  return { subtotal, delivery, total: subtotal + delivery };
}

function renderCart() {
  const entries = cartEntries();
  const itemCount = entries.reduce((sum, item) => sum + item.quantity, 0);
  const totals = calculateTotals();
  $('#headerCount').textContent = itemCount;
  $('#drawerCount').textContent = `(${itemCount})`;
  $('#cartItems').innerHTML = entries.map(({ product, quantity }) => `
    <article class="cart-item">
      <img src="${product.image}" alt="${product.alt}">
      <div><h3>${product.name}</h3><p>${money(product.price)} each</p>
        <div class="quantity-control"><button data-quantity="${product.id}" data-delta="-1" aria-label="Decrease quantity">−</button><span>${quantity}</span><button data-quantity="${product.id}" data-delta="1" aria-label="Increase quantity">+</button></div>
      </div>
      <div class="cart-item-end"><strong>${money(product.price * quantity)}</strong><button class="remove-item" data-remove="${product.id}">Remove</button></div>
    </article>`).join('');
  $('#cartEmpty').classList.toggle('visible', entries.length === 0);
  $('#cartSummary').classList.toggle('hidden', entries.length === 0);
  $('#subtotalValue').textContent = money(totals.subtotal);
  $('#deliveryValue').textContent = totals.delivery === 0 && totals.subtotal > 0 ? 'FREE' : money(totals.delivery);
  $('#totalValue').textContent = money(totals.total);
  $('#deliveryNote').textContent = totals.subtotal >= FREE_DELIVERY_THRESHOLD ? 'You unlocked free delivery.' : `Add ${money(FREE_DELIVERY_THRESHOLD - totals.subtotal)} more for free delivery.`;
}

function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  showToast('Added to your bag');
}

function changeQuantity(id, delta) {
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  saveCart();
}

function removeItem(id) {
  delete cart[id];
  saveCart();
  showToast('Piece removed from your bag');
}

function openCart() {
  cartDrawer.classList.add('open');
  cartOverlay.classList.add('open');
  cartDrawer.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  cartDrawer.classList.remove('open');
  cartOverlay.classList.remove('open');
  cartDrawer.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}
function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 1900);
}

function openCheckoutPreview() {
  const entries = cartEntries();
  if (!entries.length) return;
  const totals = calculateTotals();
  $('#checkoutLines').innerHTML = entries.map(({ product, quantity }) => `<div class="checkout-line"><span>${product.name} × ${quantity}</span><span>${money(product.price * quantity)}</span></div>`).join('') + `<div class="checkout-line"><span>Delivery</span><span>${totals.delivery ? money(totals.delivery) : 'FREE'}</span></div>`;
  $('#checkoutTotal').textContent = money(totals.total);
  $('#checkoutDialog').showModal();
}

productGrid.addEventListener('click', event => {
  const button = event.target.closest('[data-add]');
  if (button) addToCart(Number(button.dataset.add));
});
$('#cartItems').addEventListener('click', event => {
  const quantityButton = event.target.closest('[data-quantity]');
  const removeButton = event.target.closest('[data-remove]');
  if (quantityButton) changeQuantity(Number(quantityButton.dataset.quantity), Number(quantityButton.dataset.delta));
  if (removeButton) removeItem(Number(removeButton.dataset.remove));
});
$('#categoryFilters').addEventListener('click', event => {
  const button = event.target.closest('[data-category]');
  if (!button) return;
  activeCategory = button.dataset.category;
  document.querySelectorAll('.filter-chip').forEach(chip => chip.classList.toggle('selected', chip === button));
  renderProducts();
});
$('#sortSelect').addEventListener('change', event => { sortMode = event.target.value; renderProducts(); });
$('#searchToggle').addEventListener('click', () => { $('#searchRow').classList.toggle('visible'); $('#searchInput').focus(); });
$('#searchInput').addEventListener('input', event => { searchTerm = event.target.value.trim().toLowerCase(); renderProducts(); });
$('#clearSearch').addEventListener('click', () => { $('#searchInput').value = ''; searchTerm = ''; renderProducts(); });
$('#openCart').addEventListener('click', openCart);
$('#closeCart').addEventListener('click', closeCart);
$('#continueShopping').addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);
$('#checkoutButton').addEventListener('click', openCheckoutPreview);
$('#closeDialog').addEventListener('click', () => $('#checkoutDialog').close());
$('#finishDemo').addEventListener('click', () => { $('#checkoutDialog').close(); cart = {}; saveCart(); closeCart(); showToast('Demo complete. Thanks for exploring!'); });
$('#mobileMenu').addEventListener('click', () => $('.main-nav').classList.toggle('open'));
document.querySelectorAll('.main-nav a').forEach(link => link.addEventListener('click', () => $('.main-nav').classList.remove('open')));
$('#newsletterForm').addEventListener('submit', event => {
  event.preventDefault();
  $('#newsletterMessage').textContent = 'Thanks for joining. This demo does not store email addresses.';
  $('#emailInput').value = '';
});
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeCart(); });

renderProducts();
renderCart();
