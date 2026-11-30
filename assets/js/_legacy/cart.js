/**
 * cart.js — Lógica del carrito de compras (LocalStorage)
 * Cafetería Villa Café
 */

const CART_KEY = 'villacafe_cart';
const WA_NUMBER = '573118362926'; // 57 = Colombia

/* ---- Helpers de almacenamiento ---- */
function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

/* ---- Operaciones del carrito ---- */
function addToCart(product) {
  const cart = getCart();
  const idx  = cart.findIndex(item => item.id === product.id);
  if (idx >= 0) {
    cart[idx].qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  saveCart(cart);
  updateCartUI();
  showToast(`✅ "${product.name}" añadido al pedido`);
}

function removeFromCart(id) {
  const cart = getCart().filter(item => item.id !== id);
  saveCart(cart);
  updateCartUI();
}

function changeQty(id, delta) {
  const cart = getCart();
  const idx  = cart.findIndex(item => item.id === id);
  if (idx < 0) return;
  cart[idx].qty = Math.max(0, cart[idx].qty + delta);
  if (cart[idx].qty === 0) cart.splice(idx, 1);
  saveCart(cart);
  updateCartUI();
}

function clearCart() {
  saveCart([]);
  updateCartUI();
}

/* ---- Formato de pesos colombianos ---- */
function formatCOP(amount) {
  return '$' + amount.toLocaleString('es-CO');
}

/* ---- Render del carrito ---- */
function updateCartUI() {
  const cart    = getCart();
  const badge   = document.getElementById('cartBadge');
  const itemsEl = document.getElementById('cartItems');
  const totalEl = document.getElementById('cartTotal');
  const count   = cart.reduce((s, i) => s + i.qty, 0);

  /* Badge */
  if (badge) {
    badge.textContent = count;
    badge.classList.toggle('visible', count > 0);
  }

  if (!itemsEl) return;

  /* Vacío */
  if (cart.length === 0) {
    itemsEl.innerHTML = `
      <div class="cart-empty">
        <span class="cart-empty-icon">🛒</span>
        <p>Tu pedido está vacío.<br>¡Agrega algo delicioso!</p>
      </div>`;
    if (totalEl) totalEl.innerHTML = '<span>0 ítems</span><span>$0</span>';
    return;
  }

  /* Items */
  itemsEl.innerHTML = cart.map(item => {
    const hasPrice = item.price && item.price > 0;
    const lineTotal = hasPrice ? formatCOP(item.price * item.qty) : 'Consultar';
    return `
    <div class="cart-item" data-id="${item.id}">
      <img class="cart-item__img" src="${item.img}" alt="${item.name}">
      <div class="cart-item__info">
        <div class="cart-item__name">${item.name}</div>
        ${hasPrice ? `<div class="cart-item__unit-price">${formatCOP(item.price)} c/u</div>` : '<div class="cart-item__unit-price">Precio a confirmar</div>'}
        <div class="cart-item__controls">
          <button class="qty-btn" onclick="changeQty('${item.id}', -1)">−</button>
          <span class="qty-value">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty('${item.id}', +1)">+</button>
          <span class="cart-item__line-total">${lineTotal}</span>
        </div>
      </div>
      <button class="cart-item__remove" onclick="removeFromCart('${item.id}')" title="Eliminar">🗑</button>
    </div>
  `}).join('');

  /* Total */
  const knownTotal = cart.reduce((s, i) => s + ((i.price || 0) * i.qty), 0);
  const hasUnknown = cart.some(i => !i.price || i.price === 0);
  if (totalEl) {
    const totalText = knownTotal > 0
      ? formatCOP(knownTotal) + (hasUnknown ? ' + más' : '')
      : (hasUnknown ? 'Consultar' : '$0');
    totalEl.innerHTML = `<span>${count} ítem${count !== 1 ? 's' : ''}</span><strong>${totalText}</strong>`;
  }
}

/* ---- Envío por WhatsApp ---- */
function sendCartToWhatsApp() {
  const cart = getCart();
  if (cart.length === 0) {
    showToast('⚠️ Tu carrito está vacío');
    return;
  }

  const knownTotal = cart.reduce((s, i) => s + ((i.price || 0) * i.qty), 0);
  const hasUnknown = cart.some(i => !i.price || i.price === 0);

  let message = '¡Hola! Quiero hacer un pedido en Cafetería Villa Café:\n\n';
  cart.forEach(item => {
    const lineTotal = (item.price && item.price > 0)
      ? ` = ${formatCOP(item.price * item.qty)}`
      : ' (precio a confirmar)';
    message += `• ${item.name} × ${item.qty}${lineTotal}\n`;
  });

  if (knownTotal > 0) {
    message += `\n💰 Total estimado: ${formatCOP(knownTotal)}`;
    if (hasUnknown) message += ' (+ ítems sin precio confirmado)';
  }
  message += '\n\n¿Cuál es el total final? ¡Gracias! 😊';

  const encoded = encodeURIComponent(message);
  window.open(`https://wa.me/${WA_NUMBER}?text=${encoded}`, '_blank');
}

/* ---- Pedido rápido de un producto ---- */
function quickOrderWhatsApp(productName) {
  const message = `¡Hola! Me interesa pedir:\n\n• ${productName}\n\n¿Está disponible? ¡Gracias! 😊`;
  const encoded = encodeURIComponent(message);
  window.open(`https://wa.me/${WA_NUMBER}?text=${encoded}`, '_blank');
}

/* ---- Copiar número Nequi Negocios ---- */
function copyNequi() {
  const number = '3118362926';
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(number).then(() => {
      showToast('📋 Número Nequi copiado: 311 836 2926');
    }).catch(() => {
      showToast('📋 Nequi Negocios: 311 836 2926');
    });
  } else {
    // Fallback para navegadores sin Clipboard API
    const el = document.createElement('textarea');
    el.value = number;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    showToast('📋 Número Nequi copiado: 311 836 2926');
  }
}


/* ---- Init ---- */
document.addEventListener('DOMContentLoaded', () => {
  updateCartUI();

  /* Abrir/cerrar panel */
  const cartBtn     = document.getElementById('cartBtn');
  const cartOverlay = document.getElementById('cartOverlay');
  const cartClose   = document.getElementById('cartClose');
  const checkoutBtn = document.getElementById('checkoutWhatsapp');

  if (cartBtn)     cartBtn.addEventListener('click', () => cartOverlay?.classList.add('open'));
  if (cartClose)   cartClose.addEventListener('click', () => cartOverlay?.classList.remove('open'));
  if (cartOverlay) cartOverlay.addEventListener('click', e => {
    if (e.target === cartOverlay) cartOverlay.classList.remove('open');
  });
  if (checkoutBtn) checkoutBtn.addEventListener('click', sendCartToWhatsApp);
});
