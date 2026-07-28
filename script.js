const products = [
  {
    id: 'classic-gold',
    name: 'Classic Gold Frame',
    description: 'A warm gilded frame with crisp corners and rich tonal depth.',
    price: 120,
    image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80',
    accent: 'Gold finish'
  },
  {
    id: 'walnut-arch',
    name: 'Walnut Arch',
    description: 'An architectural frame for portrait work and statement pieces.',
    price: 150,
    image: 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&w=900&q=80',
    accent: 'Bespoke walnut'
  },
  {
    id: 'metal-oval',
    name: 'Metal Oval',
    description: 'Clean, sculptural lines with a gallery feel for intimate art.',
    price: 135,
    image: 'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=900&q=80',
    accent: 'Matte metal'
  },
  {
    id: 'linen-rectangle',
    name: 'Linen Rectangle',
    description: 'Soft neutral framing that suits prints, certificates, and editorial work.',
    price: 110,
    image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80',
    accent: 'Linen border'
  }
];

const sizeOptions = ['A5', 'A4', 'A3', 'A2', 'A1', 'Custom'];
const shapeOptions = ['Square', 'Rectangle', 'Circle', 'Oval', 'Hexagon', 'Arch', 'Custom'];
const materialOptions = ['Wood', 'Metal', 'Acrylic', 'Classic border'];
const businessNumber = '+15551234567';

const state = {
  cart: [],
  openCart: false,
  openModal: false
};

const productGrid = document.getElementById('productGrid');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const cartTotal = document.getElementById('cartTotal');
const cartDrawer = document.getElementById('cartDrawer');
const overlay = document.getElementById('overlay');
const checkoutModal = document.getElementById('checkoutModal');
const checkoutForm = document.getElementById('checkoutForm');

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(value);
}

function calculatePrice(product, size, shape, material) {
  const sizeMap = { A5: 0, A4: 20, A3: 45, A2: 70, A1: 100, Custom: 140 };
  const shapeMap = { Square: 0, Rectangle: 8, Circle: 20, Oval: 20, Hexagon: 35, Arch: 25, Custom: 45 };
  const materialMap = { Wood: 0, Metal: 18, Acrylic: 15, 'Classic border': 10 };

  return product.price + (sizeMap[size] || 0) + (shapeMap[shape] || 0) + (materialMap[material] || 0);
}

function renderProducts() {
  productGrid.innerHTML = products
    .map((product) => {
      const sizeSelect = sizeOptions
        .map((size) => `<option value="${size}">${size}</option>`)
        .join('');
      const shapeSelect = shapeOptions
        .map((shape) => `<option value="${shape}">${shape}</option>`)
        .join('');
      const materialSelect = materialOptions
        .map((material) => `<option value="${material}">${material}</option>`)
        .join('');

      return `
        <article class="product-card">
          <img src="${product.image}" alt="${product.name}" />
          <div class="product-body">
            <div class="card-top">
              <div>
                <h3>${product.name}</h3>
                <p class="hero-text">${product.description}</p>
              </div>
              <span class="chip">${product.accent}</span>
            </div>
            <div class="variant-grid">
              <label>
                Size
                <select data-role="size">${sizeSelect}</select>
              </label>
              <label>
                Shape
                <select data-role="shape">${shapeSelect}</select>
              </label>
              <label>
                Material
                <select data-role="material">${materialSelect}</select>
              </label>
            </div>
            <div class="product-meta">
              <span>Starting at</span>
              <span class="price" data-role="price">${formatCurrency(calculatePrice(product, 'A4', 'Rectangle', 'Wood'))}</span>
            </div>
            <div class="card-actions">
              <button type="button" class="btn btn-primary small" data-action="cart">Add to cart</button>
              <button type="button" class="btn btn-secondary small" data-action="whatsapp">WhatsApp</button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  productGrid.querySelectorAll('.product-card').forEach((card) => {
    const product = products.find((item) => item.name === card.querySelector('h3').textContent);

    const updatePrice = () => {
      const size = card.querySelector('[data-role="size"]').value;
      const shape = card.querySelector('[data-role="shape"]').value;
      const material = card.querySelector('[data-role="material"]').value;
      const price = calculatePrice(product, size, shape, material);
      card.querySelector('[data-role="price"]').textContent = formatCurrency(price);
    };

    card.querySelectorAll('select').forEach((select) => select.addEventListener('change', updatePrice));
    updatePrice();

    card.querySelector('[data-action="cart"]').addEventListener('click', () => {
      const size = card.querySelector('[data-role="size"]').value;
      const shape = card.querySelector('[data-role="shape"]').value;
      const material = card.querySelector('[data-role="material"]').value;
      addToCart(product, { size, shape, material });
      openCartDrawer();
    });

    card.querySelector('[data-action="whatsapp"]').addEventListener('click', () => {
      const size = card.querySelector('[data-role="size"]').value;
      const shape = card.querySelector('[data-role="shape"]').value;
      const material = card.querySelector('[data-role="material"]').value;
      const item = {
        name: product.name,
        size,
        shape,
        material,
        quantity: 1,
        price: calculatePrice(product, size, shape, material)
      };
      sendWhatsAppMessage([{ ...item }], 'Quick order from the showroom');
    });
  });
}

function addToCart(product, options) {
  const price = calculatePrice(product, options.size, options.shape, options.material);
  const existingItem = state.cart.find(
    (item) => item.name === product.name && item.size === options.size && item.shape === options.shape && item.material === options.material
  );

  if (existingItem) {
    existingItem.quantity += 1;
    existingItem.lineTotal = existingItem.quantity * existingItem.price;
  } else {
    state.cart.push({
      name: product.name,
      size: options.size,
      shape: options.shape,
      material: options.material,
      quantity: 1,
      price,
      lineTotal: price
    });
  }

  renderCart();
}

function renderCart() {
  cartCount.textContent = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = state.cart.reduce((sum, item) => sum + item.lineTotal, 0);
  cartTotal.textContent = formatCurrency(total);

  if (!state.cart.length) {
    cartItems.innerHTML = '<p>Your cart is empty.</p>';
    return;
  }

  cartItems.innerHTML = state.cart
    .map(
      (item) => `
        <div class="cart-item">
          <strong>${item.name}</strong>
          <span>${item.quantity} × ${item.size} • ${item.shape} • ${item.material}</span>
          <div class="cart-total"><span>${formatCurrency(item.lineTotal)}</span></div>
        </div>
      `
    )
    .join('');
}

function openCartDrawer() {
  state.openCart = true;
  cartDrawer.classList.add('open');
  overlay.hidden = false;
}

function closeCartDrawer() {
  state.openCart = false;
  cartDrawer.classList.remove('open');
  overlay.hidden = true;
}

function openCheckoutModal() {
  state.openModal = true;
  checkoutModal.classList.add('open');
  checkoutModal.setAttribute('aria-hidden', 'false');
  overlay.hidden = false;
}

function closeCheckoutModal() {
  state.openModal = false;
  checkoutModal.classList.remove('open');
  checkoutModal.setAttribute('aria-hidden', 'true');
  overlay.hidden = true;
}

function sendWhatsAppMessage(items, note) {
  const formData = new FormData(checkoutForm);
  const customerName = formData.get('name') || 'Guest';
  const phone = formData.get('phone') || 'Please share your phone number';
  const address = formData.get('address') || 'Address not provided';
  const instructions = formData.get('notes') || 'No special instructions';

  const lines = [
    'New order request from Atelier Frame Studio',
    '',
    `Customer: ${customerName}`,
    `Phone: ${phone}`,
    `Address: ${address}`,
    `Special instructions: ${instructions}`,
    `Note: ${note}`,
    ''
  ];

  items.forEach((item, index) => {
    lines.push(`Item ${index + 1}: ${item.name} | ${item.size} | ${item.shape} | ${item.material} | Qty ${item.quantity}`);
  });

  const message = lines.join('\n');
  const url = `https://wa.me/${businessNumber}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank', 'noopener');
  closeCheckoutModal();
  closeCartDrawer();
  checkoutForm.reset();
}

function handleCheckout(event) {
  event.preventDefault();

  if (!state.cart.length) {
    alert('Please add at least one frame to the cart before ordering.');
    return;
  }

  sendWhatsAppMessage(state.cart, 'Order from the cart drawer');
}

window.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  renderCart();

  document.getElementById('openCartBtn').addEventListener('click', openCartDrawer);
  document.getElementById('closeCartBtn').addEventListener('click', closeCartDrawer);
  document.getElementById('closeModalBtn').addEventListener('click', closeCheckoutModal);
  document.getElementById('checkoutBtn').addEventListener('click', () => {
    closeCartDrawer();
    openCheckoutModal();
  });
  document.getElementById('customOrderBtn').addEventListener('click', (event) => {
    event.preventDefault();
    openCheckoutModal();
  });
  overlay.addEventListener('click', () => {
    if (state.openCart) closeCartDrawer();
    if (state.openModal) closeCheckoutModal();
  });
  checkoutForm.addEventListener('submit', handleCheckout);
});
