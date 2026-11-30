/**
 * promos.js — Lógica de promociones automáticas
 * Cafetería Villa Café
 *
 * Cada promo tiene:
 *   id          → identificador único
 *   title       → nombre visible
 *   reward      → texto del premio
 *   check(cart) → función que retorna true si la condición se cumple
 *   message     → descripción corta para el carrito
 */

const PROMOTIONS = [
  {
    id: 'promo-desayuno',
    title: '☕ Combo Desayuno Feliz',
    reward: '1 café + 1 buñuelo GRATIS',
    message: '¡Tienes 2 Desayunos Especiales! Pide tu café + buñuelo gratis al recoger.',
    check(cart) {
      const item = cart.find(i => i.id === 'desayuno');
      return item && item.qty >= 2;
    }
  },
  {
    id: 'promo-empanada',
    title: '🧃 Dúo Empanada + Jugo',
    reward: '1 jugo natural GRATIS',
    message: '¡Llevas 4 empanadas! Reclama tu jugo natural de 240 ml gratis.',
    check(cart) {
      const empanadas = cart
        .filter(i => i.id === 'emp-pipian' || i.id === 'emp-harina')
        .reduce((sum, i) => sum + i.qty, 0);
      return empanadas >= 4;
    }
  },
  {
    id: 'promo-lacteos',
    title: '🥛 Merienda Saludable',
    reward: '2 galletas artesanales GRATIS',
    message: '¡3 bebidas naturales en tu pedido! Llévate 2 galletas artesanales gratis.',
    check(cart) {
      const bebidas = cart
        .filter(i => ['yogurt', 'avena', 'kumis'].includes(i.id))
        .reduce((sum, i) => sum + i.qty, 0);
      return bebidas >= 3;
    }
  }
];

/* ---- Evaluar promos y actualizar sección en el carrito ---- */
function evaluatePromos() {
  const cart            = getCart();
  const activePromos    = PROMOTIONS.filter(p => p.check(cart));
  const container       = document.getElementById('cartPromos');

  if (!container) return;

  if (activePromos.length === 0) {
    container.innerHTML = '';
    container.style.display = 'none';
    return;
  }

  container.style.display = 'flex';
  container.innerHTML = `
    <div class="cart-promo-title">🎉 Promos activas en tu pedido</div>
    ${activePromos.map(p => `
      <div class="cart-promo-item">
        <span>🎁</span>
        <div>
          <strong>${p.title}</strong><br>
          ${p.message}
        </div>
      </div>
    `).join('')}
  `;
}

/* ---- Atajo: agregar N unidades de un producto desde el botón de promo ---- */
function addPromoToCart(productId, productName, productImg, qty, price) {
  for (let i = 0; i < qty; i++) {
    addToCart({ id: productId, name: productName, img: productImg, price: price || 0 });
  }
  // Abrir carrito automáticamente
  document.getElementById('cartOverlay')?.classList.add('open');
}
window.addPromoToCart = addPromoToCart;

/* ---- Sobrescribir updateCartUI para incluir evaluación de promos ---- */
const _originalUpdateCartUI = updateCartUI;
function updateCartUIWithPromos() {
  _originalUpdateCartUI();
  evaluatePromos();
}
window.updateCartUI = updateCartUIWithPromos;

/* ---- Init ---- */
document.addEventListener('DOMContentLoaded', () => {
  evaluatePromos();
});
