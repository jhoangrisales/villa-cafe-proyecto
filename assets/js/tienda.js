/**
 * tienda.js — Lógica de Tienda para Cafetería Villa Café
 * Colores: Blanco, Grises y Café
 * Nequi: 3118362926 | Wompi (sin PSE) | Efectivo
 */

var WA_NUMBER    = '573118362926';
var NEQUI_NUMERO = '3118362926';
var CART_KEY     = 'villacafe_cart';
var PRICES_KEY   = 'villacafe_prices';
var HIDDEN_KEY   = 'villacafe_hidden';
var CATALOG_KEY  = 'villacafe_catalog';
var CONFIG_KEY   = 'villacafe_config';
var PROMOS_KEY   = 'villacafe_promos';

const DEFAULT_CONFIG = {
  whatsapp: '573118362926',
  nequi: '3118362926',
  costoDomicilio: 7000,
  costoDomicilioUrbano: 7000,
  costoDomicilioLejano: 10000,
  direccion: 'Cra. 23 No. 12-86, Yopal, Casanare',
  horario: 'Lunes a Domingo: 6:00 AM - 8:00 PM'
};

function getStoreConfig() {
  try {
    const saved = JSON.parse(localStorage.getItem(CONFIG_KEY));
    const merged = Object.assign({}, DEFAULT_CONFIG, saved || {});
    if (!merged.costoDomicilioUrbano || merged.costoDomicilioUrbano === 3000) {
      merged.costoDomicilioUrbano = 7000;
    }
    if (!merged.costoDomicilioLejano) {
      merged.costoDomicilioLejano = 10000;
    }
    if (merged.costoDomicilio === 3000) {
      merged.costoDomicilio = 7000;
    }
    return merged;
  } catch {
    return Object.assign({}, DEFAULT_CONFIG);
  }
}

function saveStoreConfig(cfg) {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
}

// Catálogo maestro de los 17 productos de Villa Café
const PRODUCTOS_CATALOGO = [
  {
    id: 'emp-pipian',
    name: 'Empanadas de Pipián',
    category: 'comidas',
    categoryName: 'Comidas',
    price: 3000,
    desc: 'Crujientes empanadas de maíz rellenas de papa con pipián tradicional. Acompañadas de salsa hogao casero.',
    img: 'assets/img/products/empanadas-pipian.jpeg',
    badge: 'Favorito'
  },
  {
    id: 'emp-harina',
    name: 'Empanadas de Harina',
    category: 'comidas',
    categoryName: 'Comidas',
    price: 3000,
    desc: 'Doradas y crujientes empanadas de harina de trigo con delicioso relleno casero. Tostadas a la perfección.',
    img: 'assets/img/products/empanadas-harina.jpeg'
  },
  {
    id: 'bunuelos',
    name: 'Buñuelos con Chicha',
    category: 'comidas',
    categoryName: 'Comidas',
    price: 2000,
    desc: 'Buñuelos esponjosos y doraditos de queso costeño acompañados de chicha artesanal fresca.',
    img: 'assets/img/products/bunuelos-chicha.jpeg'
  },
  {
    id: 'bunuelos-choco',
    name: 'Buñuelos con Chocolate',
    category: 'comidas',
    categoryName: 'Comidas',
    price: 3000,
    desc: 'Tiernos buñuelos de queso recién preparados acompañados de chocolate caliente espumoso.',
    img: 'assets/img/products/chocolate-bunuelos.jpeg',
    badge: 'Popular'
  },
  {
    id: 'desayuno',
    name: 'Desayuno Especial',
    category: 'comidas',
    categoryName: 'Comidas',
    price: 8000,
    desc: 'Mazamorra con guanábana cremosa, buñuelo caliente y vaso de leche. Desayuno completo tradicional.',
    img: 'assets/img/products/desayuno.jpeg',
    badge: 'Desayuno'
  },
  {
    id: 'sandwich',
    name: 'Sándwich Villa Café',
    category: 'comidas',
    categoryName: 'Comidas',
    price: 4000,
    desc: 'Sándwich de jamón especial, queso derretido y lechuga fresca en pan artesanal tostado.',
    img: 'assets/img/products/sandwich.jpeg'
  },
  {
    id: 'mazamorra',
    name: 'Mazamorra con Buñuelos',
    category: 'comidas',
    categoryName: 'Comidas',
    price: 5000,
    desc: 'Mazamorra de maíz dulce y cremosa con uvas pasas, canela y buñuelos dorados por encima.',
    img: 'assets/img/products/mazamorra.jpeg'
  },
  {
    id: 'salpicon',
    name: 'Salpicón Especial',
    category: 'bebidas',
    categoryName: 'Bebidas',
    price: 5000,
    desc: 'Granizado refrescante de frutos rojos con yogurt cremoso y baño de leche condensada.',
    img: 'assets/img/products/salpicon.jpeg',
    badge: 'Refrescante'
  },
  {
    id: 'cafe-helado',
    name: 'Café Helado Especial',
    category: 'bebidas',
    categoryName: 'Bebidas',
    price: 4500,
    desc: 'Café especial helado con leche cremosa, hielo y toques sutiles de caramelo artesanal.',
    img: 'assets/img/products/limonada-cafe.jpeg'
  },
  {
    id: 'jugo',
    name: 'Jugo Natural 240 ml',
    category: 'bebidas',
    categoryName: 'Bebidas',
    price: 3500,
    desc: 'Jugo 100% fruta natural en botella de 240 ml. Mora, fresa, maracuyá y frutas de temporada.',
    img: 'assets/img/products/jugo-mora.jpeg'
  },
  {
    id: 'tinto',
    name: 'Tinto Tradicional',
    category: 'bebidas',
    categoryName: 'Bebidas',
    price: 2500,
    desc: 'Café negro tradicional colombiano, recién preparado, aromático y bien cargado.',
    img: 'assets/img/products/limonada-cafe.jpeg'
  },
  {
    id: 'cafe-leche',
    name: 'Café con Leche',
    category: 'bebidas',
    categoryName: 'Bebidas',
    price: 2500,
    desc: 'Café colombiano con leche caliente vaporizada, cremoso y reconfortante.',
    img: 'assets/img/products/bebidas-linea.jpeg'
  },
  {
    id: 'avena',
    name: 'Avena Natural 240 ml',
    category: 'lacteos',
    categoryName: 'Lácteos',
    price: 3500,
    desc: 'Avena natural casera y cremosa con canela. Sin conservantes artificiales, nutritiva.',
    img: 'assets/img/products/avena.jpeg'
  },
  {
    id: 'yogurt',
    name: 'Yogurt Natural 240 ml',
    category: 'lacteos',
    categoryName: 'Lácteos',
    price: 3500,
    desc: 'Yogurt natural espeso y cremoso elaborado diariamente sin colorantes artificiales.',
    img: 'assets/img/products/yogurt.jpeg'
  },
  {
    id: 'kumis',
    name: 'Kumis Natural 240 ml',
    category: 'lacteos',
    categoryName: 'Lácteos',
    price: 3500,
    desc: 'Kumis fermentado natural probiótico, suave y refrescante. También disponible por galón.',
    img: 'assets/img/products/kumis.jpeg'
  },
  {
    id: 'galletas',
    name: 'Galletas Artesanales',
    category: 'panaderia',
    categoryName: 'Panadería',
    price: 2500,
    desc: 'Galletas de avena horneadas con chispas de chocolate y nueces. Textura crujiente y casera.',
    img: 'assets/img/products/galletas.jpeg'
  },
  {
    id: 'torta',
    name: 'Torta / Ponqué Casero',
    category: 'panaderia',
    categoryName: 'Panadería',
    price: 3500,
    desc: 'Generosa porción de ponqué esponjoso con corteza dorada. Acompañante ideal para el café.',
    img: 'assets/img/products/torta.jpeg'
  }
];

// Estado del pedido
let pedidoEstado = {
  tipoId: 1, // 1: Domicilio, 2: Mesa, 3: Recoger
  tipoTexto: 'Entrega a domicilio',
  zonaDomicilio: 'urbana', // 'urbana' ($7.000) o 'lejana' ($10.000)
  direccion: '',
  barrio: '',
  mesa: '',
  formaPago: 'Nequi Negocios (3118362926)',
  cupon: '',
  descuentoPorc: 0,
  categoriaActiva: 'todos'
};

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

function getCatalog() {
  try {
    const saved = JSON.parse(localStorage.getItem(CATALOG_KEY));
    if (Array.isArray(saved) && saved.length > 0) {
      return saved;
    }
  } catch (e) {
    console.warn('Error al leer catálogo guardado:', e);
  }
  // Inicializar con el catálogo base
  saveCatalog(PRODUCTOS_CATALOGO);
  return PRODUCTOS_CATALOGO.slice();
}

function saveCatalog(cat) {
  localStorage.setItem(CATALOG_KEY, JSON.stringify(cat));
}

function getPriceOverrides() {
  try { return JSON.parse(localStorage.getItem(PRICES_KEY)) || {}; } catch { return {}; }
}

function getHiddenProducts() {
  try { return JSON.parse(localStorage.getItem(HIDDEN_KEY)) || []; } catch { return []; }
}

function formatCOP(n) {
  return '$' + Number(n).toLocaleString('es-CO');
}

/* ============================================================
   PASO 1: SELECCION DE TIPO DE PEDIDO
   ============================================================ */
function tipopedido(nombre, id) {
  pedidoEstado.tipoId = id;
  pedidoEstado.tipoTexto = nombre;

  document.querySelectorAll('.opcion-tipo').forEach(el => el.classList.remove('activa'));
  const activa = document.getElementById(`opcionTipo${id}`);
  if (activa) activa.classList.add('activa');

  renderPaso2();
  renderPedidoUI();
}
window.tipopedido = tipopedido;

function renderPaso2() {
  const container = document.getElementById('pasoContenidoDonde');
  if (!container) return;

  if (pedidoEstado.tipoId === 1) {
    const cfg = getStoreConfig();
    const costoUrbano = Number(cfg.costoDomicilioUrbano || 7000);
    const costoLejano = Number(cfg.costoDomicilioLejano || 10000);
    const esUrbana = (pedidoEstado.zonaDomicilio !== 'lejana');

    container.innerHTML = `
      <div class="donde-input-group">
        <input type="text" class="donde-input" id="inputDireccion"
          placeholder="Dirección exacta en Yopal (ej: Cra. 20 # 14-25)"
          value="${pedidoEstado.direccion}" oninput="pedidoEstado.direccion = this.value">
        <input type="text" class="donde-input" id="inputBarrio"
          placeholder="Barrio o referencia (ej: Centro / Frente al parque)"
          value="${pedidoEstado.barrio}" oninput="pedidoEstado.barrio = this.value">
      </div>

      <!-- Menú selector de zonas de domicilio -->
      <div class="donde-zona-wrap">
        <label class="donde-zona-titulo">
          <i class="fa-solid fa-map-location-dot" style="color:var(--color-accent);"></i>
          <span>Selecciona la zona de entrega:</span>
        </label>
        <div class="donde-zonas-grid">
          <!-- Opción 1: Zona Urbana ($7.000) -->
          <div class="zona-card ${esUrbana ? 'activa' : ''}" id="zonaCardUrbana" onclick="seleccionarZonaDomicilio('urbana')">
            <div class="zona-card-header">
              <div class="zona-radio-indicator">
                <i class="fa-solid ${esUrbana ? 'fa-circle-dot' : 'fa-circle'}"></i>
              </div>
              <div class="zona-info">
                <strong class="zona-nombre">Zona Urbana</strong>
                <span class="zona-desc">Casco urbano de Yopal y barrios centrales</span>
              </div>
            </div>
            <div class="zona-precio">${formatCOP(costoUrbano)}</div>
          </div>

          <!-- Opción 2: Zona Más Lejana ($10.000) -->
          <div class="zona-card ${!esUrbana ? 'activa' : ''}" id="zonaCardLejana" onclick="seleccionarZonaDomicilio('lejana')">
            <div class="zona-card-header">
              <div class="zona-radio-indicator">
                <i class="fa-solid ${!esUrbana ? 'fa-circle-dot' : 'fa-circle'}"></i>
              </div>
              <div class="zona-info">
                <strong class="zona-nombre">Zona Más Lejana / Periferia</strong>
                <span class="zona-desc">Veredas, condominios campestres, afueras</span>
              </div>
            </div>
            <div class="zona-precio">${formatCOP(costoLejano)}</div>
          </div>
        </div>
      </div>

      <div class="donde-info-box">
        <i class="fa-solid fa-motorcycle" style="color:var(--color-accent);font-size:1.15rem;"></i>
        <span>${esUrbana
          ? 'Envío en casco urbano de Yopal. Tiempo estimado: <strong>25 - 35 min</strong>.'
          : 'Envío a zonas más lejanas o campestres de Yopal. Tiempo estimado: <strong>40 - 55 min</strong>.'}</span>
      </div>
    `;
  } else if (pedidoEstado.tipoId === 2) {
    container.innerHTML = `
      <div class="donde-input-group">
        <input type="number" class="donde-input" id="inputMesa" min="1" max="30"
          placeholder="Número de mesa en Villa Café (ej: 4)"
          value="${pedidoEstado.mesa}" oninput="pedidoEstado.mesa = this.value">
      </div>
      <div class="donde-info-box">
        <i class="fa-solid fa-utensils" style="color:var(--color-accent);font-size:1.15rem;"></i>
        <span>¡Te llevamos tu pedido calientito y fresco directo a tu mesa!</span>
      </div>
    `;
  } else {
    container.innerHTML = `
      <div class="donde-info-box" style="border-left-color: var(--color-accent);">
        <i class="fa-solid fa-store" style="color:var(--color-accent);font-size:1.25rem;"></i>
        <div>
          <strong style="color:var(--color-gray-900);">Sede Principal Villa Café:</strong> Cra. 23 No. 12-86, Yopal, Casanare.<br>
          <span style="font-size:0.82rem;color:var(--color-gray-600);">
            Te preparamos el pedido para llevar en 15 - 20 min. ¡Sin costo de envío!
          </span>
        </div>
      </div>
    `;
  }
}

function seleccionarZonaDomicilio(zona) {
  pedidoEstado.zonaDomicilio = zona;
  const inDir = document.getElementById('inputDireccion');
  const inBar = document.getElementById('inputBarrio');
  if (inDir) pedidoEstado.direccion = inDir.value;
  if (inBar) pedidoEstado.barrio = inBar.value;

  renderPaso2();
  renderPedidoUI();
}
window.seleccionarZonaDomicilio = seleccionarZonaDomicilio;

/* ============================================================
   PASO 3: FILTRO DE CATEGORIAS Y RENDER DE PRODUCTOS
   ============================================================ */
function filtrarCategoria(cat) {
  pedidoEstado.categoriaActiva = cat;

  document.querySelectorAll('.categoria-pill').forEach(btn => {
    btn.classList.toggle('activa', btn.getAttribute('data-cat') === cat);
  });

  const selectMob = document.getElementById('selectCategoriaMobile');
  if (selectMob) selectMob.value = cat;

  renderProductos();
}
window.filtrarCategoria = filtrarCategoria;

function renderProductos() {
  const container = document.getElementById('productosGridTienda');
  const catTitle = document.getElementById('categoriaTituloTexto');
  if (!container) return;

  const catalog = getCatalog();
  const overrides = getPriceOverrides();
  const hidden = getHiddenProducts();

  let lista = catalog.filter(p => !hidden.includes(p.id));

  if (pedidoEstado.categoriaActiva !== 'todos') {
    lista = lista.filter(p => p.category === pedidoEstado.categoriaActiva);
  }

  const nombresTitulos = {
    todos: 'Todos los productos',
    comidas: 'Comidas Tradicionales',
    bebidas: 'Bebidas & Café Especial',
    lacteos: 'Lácteos Naturales',
    panaderia: 'Panadería Artesanal'
  };
  if (catTitle) {
    catTitle.textContent = nombresTitulos[pedidoEstado.categoriaActiva] || (pedidoEstado.categoriaActiva.toUpperCase());
  }

  if (lista.length === 0) {
    container.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:3rem 1.5rem;background:#fff;border-radius:14px;border:1px dashed #cbd5e1;color:#64748b;">
        <i class="fa-solid fa-mug-hot" style="font-size:2.4rem;color:#c26a3a;margin-bottom:0.8rem;display:block;"></i>
        <strong style="font-size:1.1rem;color:#1e293b;display:block;margin-bottom:0.3rem;">No hay productos disponibles en esta sección</strong>
        <p style="font-size:0.88rem;margin:0;">Selecciona otra categoría en el menú superior o explora "Todos".</p>
      </div>
    `;
    return;
  }

  container.innerHTML = lista.map(p => {
    const finalPrice = overrides[p.id] !== undefined ? overrides[p.id] : p.price;
    const catDisplayName = p.categoryName || (p.category ? p.category.charAt(0).toUpperCase() + p.category.slice(1) : 'General');
    const badgeHtml = p.badge ? `<span style="position:absolute;bottom:10px;left:10px;background:var(--color-accent);color:#fff;font-size:0.68rem;font-weight:800;padding:0.2rem 0.55rem;border-radius:4px;box-shadow:0 2px 6px rgba(0,0,0,0.25);">${p.badge}</span>` : '';
    const imgUrl = p.img || 'assets/img/logo/logo-villacafe.jpg';

    return `
      <div class="productoListado" data-id="${p.id}" data-category="${p.category || 'todos'}">
        <div class="productoListado__top">
          <img class="productoListado__img" src="${imgUrl}" alt="${p.name}" loading="lazy" onerror="this.src='assets/img/logo/logo-villacafe.jpg'">
          <span class="productoListado__cat-badge">${catDisplayName}</span>
          ${badgeHtml}
        </div>
        <div class="productoListado__body">
          <h3 class="productoListado__nombre">${p.name}</h3>
          <p class="productoListado__desc">${p.desc || ''}</p>
          <div class="productoListado__footer">
            <div class="productoListado__precio-wrap">
              <span class="productoListado__precio-label">UNIDAD</span>
              <span class="productoListado__precio">${formatCOP(finalPrice)}</span>
            </div>
            <button class="btn-add-unidad" onclick="agregarAlPedido('${p.id}')">
              <i class="fa-solid fa-plus"></i> AGREGAR
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}
window.renderProductos = renderProductos;

/* ============================================================
   CARRITO / RESUMEN DEL PEDIDO (COLUMNA DERECHA)
   ============================================================ */
function agregarAlPedido(id) {
  const catalog = getCatalog();
  const p = catalog.find(item => item.id === id);
  if (!p) return;

  const overrides = getPriceOverrides();
  const price = overrides[p.id] !== undefined ? overrides[p.id] : p.price;

  const cart = getCart();
  const idx = cart.findIndex(item => item.id === id);

  if (idx >= 0) {
    cart[idx].qty += 1;
    cart[idx].price = price;
    cart[idx].name = p.name;
    cart[idx].img = p.img || 'assets/img/logo/logo-villacafe.jpg';
  } else {
    cart.push({
      id: p.id,
      name: p.name,
      price: price,
      img: p.img || 'assets/img/logo/logo-villacafe.jpg',
      qty: 1
    });
  }

  saveCart(cart);
  renderPedidoUI();
  mostrarToast(`"${p.name}" agregado al pedido`);
}
window.agregarAlPedido = agregarAlPedido;

window.addToCart = function(product) {
  if (typeof product === 'string') {
    agregarAlPedido(product);
  } else if (product && product.id) {
    agregarAlPedido(product.id);
  }
};

function cambiarCantidad(id, delta) {
  const cart = getCart();
  const idx = cart.findIndex(item => item.id === id);
  if (idx < 0) return;

  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) {
    cart.splice(idx, 1);
  }
  saveCart(cart);
  renderPedidoUI();
}
window.cambiarCantidad = cambiarCantidad;

function eliminarItem(id) {
  const cart = getCart().filter(item => item.id !== id);
  saveCart(cart);
  renderPedidoUI();
}
window.eliminarItem = eliminarItem;

function seleccionarFormaPago(valor) {
  pedidoEstado.formaPago = valor;
  document.querySelectorAll('.forma-pago-radio').forEach(r => {
    const input = r.querySelector('input');
    if (input) {
      r.classList.toggle('seleccionada', input.value === valor);
    }
  });
}
window.seleccionarFormaPago = seleccionarFormaPago;

function copiarNequi() {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(NEQUI_NUMERO).then(() => {
      mostrarToast(`Número Nequi copiado: ${NEQUI_NUMERO}`);
    }).catch(() => {
      mostrarToast(`Nequi: ${NEQUI_NUMERO}`);
    });
  } else {
    const el = document.createElement('textarea');
    el.value = NEQUI_NUMERO;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    mostrarToast(`Número Nequi copiado: ${NEQUI_NUMERO}`);
  }
}
window.copiarNequi = copiarNequi;

function aplicarCupon() {
  const input = document.getElementById('inputCupon');
  if (!input) return;
  const codigo = input.value.trim().toUpperCase();

  if (codigo === 'VILLACAFE' || codigo === 'VILLACAFE10') {
    pedidoEstado.cupon = codigo;
    pedidoEstado.descuentoPorc = 0.10;
    mostrarToast('Cupón aplicado: 10% de descuento');
  } else if (codigo === '') {
    pedidoEstado.cupon = '';
    pedidoEstado.descuentoPorc = 0;
  } else {
    mostrarToast('Cupón no válido');
    pedidoEstado.cupon = '';
    pedidoEstado.descuentoPorc = 0;
  }
  renderPedidoUI();
}
window.aplicarCupon = aplicarCupon;

function renderPedidoUI() {
  const cart = getCart();
  const count = cart.reduce((sum, item) => sum + item.qty, 0);

  const headerBadge = document.getElementById('headerOrderBadge');
  const itemsCountBadge = document.getElementById('itemsCountBadge');
  const flotanteCantidad = document.getElementById('flotanteCantidad');
  if (headerBadge) headerBadge.textContent = count;
  if (itemsCountBadge) itemsCountBadge.textContent = `${count} ítems`;
  if (flotanteCantidad) flotanteCantidad.textContent = count;

  const listaContainer = document.getElementById('listaPedidoItems');
  if (!listaContainer) return;

  if (cart.length === 0) {
    listaContainer.innerHTML = `
      <div class="pedido-item-vacio">
        <i class="fa-solid fa-basket-shopping"></i>
        <strong>Tu pedido está vacío</strong>
        <p style="font-size:0.8rem;margin-top:0.3rem;">Elige deliciosos productos del catálogo.</p>
      </div>
    `;
  } else {
    listaContainer.innerHTML = cart.map(item => `
      <div class="pedido-fila-item">
        <img src="${item.img}" alt="${item.name}">
        <div class="pedido-fila-info">
          <div class="pedido-fila-nombre">${item.name}</div>
          <div class="pedido-fila-precio-u">${formatCOP(item.price)} c/u</div>
          <div class="pedido-fila-controles">
            <button class="btn-qty-mini" onclick="cambiarCantidad('${item.id}', -1)">−</button>
            <span class="qty-val-mini">${item.qty}</span>
            <button class="btn-qty-mini" onclick="cambiarCantidad('${item.id}', 1)">+</button>
          </div>
        </div>
        <div class="pedido-fila-total">${formatCOP(item.price * item.qty)}</div>
        <button class="btn-remove-item" onclick="eliminarItem('${item.id}')" title="Quitar">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      </div>
    `).join('');
  }

  const cfg = getStoreConfig();
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  
  let deliveryFee = 0;
  if (pedidoEstado.tipoId === 1) {
    deliveryFee = (pedidoEstado.zonaDomicilio === 'lejana')
      ? Number(cfg.costoDomicilioLejano || 10000)
      : Number(cfg.costoDomicilioUrbano || cfg.costoDomicilio || 7000);
  }
  const costoDomicilio = (pedidoEstado.tipoId === 1 && subtotal > 0) ? deliveryFee : 0;
  const descuento = Math.round(subtotal * pedidoEstado.descuentoPorc);
  const total = Math.max(0, subtotal + costoDomicilio - descuento);

  const elSubtotal = document.getElementById('resumenSubtotal');
  const elDomicilio = document.getElementById('resumenDomicilio');
  const elDescuentoWrap = document.getElementById('filaDescuento');
  const elDescuento = document.getElementById('resumenDescuento');
  const elTotal = document.getElementById('resumenTotal');
  const flotanteTotal = document.getElementById('flotanteTotal');
  const tipoLabel = document.getElementById('resumenTipoPedido');

  if (tipoLabel) {
    if (pedidoEstado.tipoId === 1) {
      const zonaTexto = pedidoEstado.zonaDomicilio === 'lejana' ? 'Zona Lejana' : 'Zona Urbana';
      tipoLabel.textContent = `Entrega a domicilio (${zonaTexto})`;
    } else {
      tipoLabel.textContent = pedidoEstado.tipoTexto;
    }
  }

  if (elSubtotal) elSubtotal.textContent = formatCOP(subtotal);
  if (elDomicilio) {
    if (costoDomicilio > 0) {
      const zonaTag = pedidoEstado.zonaDomicilio === 'lejana' ? 'Lejana' : 'Urbana';
      elDomicilio.innerHTML = `${formatCOP(costoDomicilio)} <span style="font-size:0.75rem;font-weight:600;color:var(--color-gray-500);">(${zonaTag})</span>`;
    } else {
      elDomicilio.textContent = 'Gratis';
    }
  }

  if (elDescuentoWrap && elDescuento) {
    if (descuento > 0) {
      elDescuentoWrap.style.display = 'flex';
      elDescuento.textContent = `-${formatCOP(descuento)}`;
    } else {
      elDescuentoWrap.style.display = 'none';
    }
  }

  if (elTotal) elTotal.textContent = formatCOP(total);
  if (flotanteTotal) flotanteTotal.textContent = formatCOP(total);
}
window.renderPedidoUI = renderPedidoUI;

/* ============================================================
   PROMOS DESDE EL BANNER SUPERIOR
   ============================================================ */
function agregarPromoBanner(promoId) {
  if (promoId === 'promo-desayuno') {
    agregarAlPedido('desayuno');
    agregarAlPedido('desayuno');
    mostrarToast('Promo Desayuno agregada: Reclama tinto + buñuelo gratis');
  } else if (promoId === 'promo-empanadas') {
    for (let i = 0; i < 4; i++) agregarAlPedido('emp-pipian');
    mostrarToast('4 Empanadas agregadas: Reclama jugo gratis de 240ml');
  } else if (promoId === 'promo-merienda') {
    agregarAlPedido('yogurt');
    agregarAlPedido('avena');
    agregarAlPedido('kumis');
    mostrarToast('3 Bebidas lácteas agregadas: Reclama 2 galletas gratis');
  } else if (promoId === 'promo-familiar') {
    for (let i = 0; i < 6; i++) agregarAlPedido('emp-pipian');
    mostrarToast('Paquete familiar agregado: Obsequio de 1 ponqué casero');
  }

  document.getElementById('columnaDerechaPedido')?.scrollIntoView({ behavior: 'smooth' });
}
window.agregarPromoBanner = agregarPromoBanner;

/* ============================================================
   CHECKOUT POR WHATSAPP (BOTON PRINCIPAL)
   ============================================================ */
function pagarPedidoWhatsApp() {
  const cart = getCart();
  if (cart.length === 0) {
    mostrarToast('Tu pedido está vacío. Elige algo del catálogo.');
    return;
  }

  if (pedidoEstado.tipoId === 1) {
    const dir = document.getElementById('inputDireccion')?.value.trim();
    if (!dir) {
      mostrarToast('Por favor ingresa la dirección de entrega en el Paso 2');
      document.getElementById('inputDireccion')?.focus();
      return;
    }
    pedidoEstado.direccion = dir;
    pedidoEstado.barrio = document.getElementById('inputBarrio')?.value.trim() || '';
  } else if (pedidoEstado.tipoId === 2) {
    const mesa = document.getElementById('inputMesa')?.value.trim();
    if (!mesa) {
      mostrarToast('Por favor ingresa el número de mesa en el Paso 2');
      document.getElementById('inputMesa')?.focus();
      return;
    }
    pedidoEstado.mesa = mesa;
  }

  // Validación de aceptación de política de tratamiento de datos personales
  const checkDatos = document.getElementById('checkAceptoDatos');
  if (checkDatos && !checkDatos.checked) {
    mostrarToast('Debes autorizar el tratamiento de datos para procesar tu pedido');
    checkDatos.focus();
    return;
  }

  const cfg = getStoreConfig();
  const waTarget = (cfg.whatsapp || WA_NUMBER).replace(/\D/g, '');
  const deliveryFee = (pedidoEstado.zonaDomicilio === 'lejana')
    ? Number(cfg.costoDomicilioLejano || 10000)
    : Number(cfg.costoDomicilioUrbano || cfg.costoDomicilio || 7000);

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const costoDomicilio = (pedidoEstado.tipoId === 1 && subtotal > 0) ? deliveryFee : 0;
  const descuento = Math.round(subtotal * pedidoEstado.descuentoPorc);
  const total = Math.max(0, subtotal + costoDomicilio - descuento);

  let msg = `*PEDIDO TIENDA VILLA CAFÉ*\n`;
  msg += `─────────────────────────\n`;

  if (pedidoEstado.tipoId === 1) {
    const zonaTexto = pedidoEstado.zonaDomicilio === 'lejana' ? 'Zona Más Lejana / Periferia' : 'Zona Urbana';
    msg += `*Tipo de pedido:* Entrega a domicilio (${zonaTexto})\n`;
    msg += `*Dirección:* ${pedidoEstado.direccion}\n`;
    if (pedidoEstado.barrio) msg += `*Barrio/Ref:* ${pedidoEstado.barrio}\n`;
    msg += `*Tarifa domicilio:* ${formatCOP(costoDomicilio)} (${zonaTexto})\n`;
  } else if (pedidoEstado.tipoId === 2) {
    msg += `*Tipo de pedido:* ${pedidoEstado.tipoTexto}\n`;
    msg += `*Mesa número:* ${pedidoEstado.mesa}\n`;
  } else {
    msg += `*Tipo de pedido:* ${pedidoEstado.tipoTexto}\n`;
    msg += `*Recoger en:* ${cfg.direccion || 'Sede Cra. 23 No. 12-86, Yopal'}\n`;
  }

  msg += `\n*DETALLES DE LA ORDEN:*\n`;
  cart.forEach(item => {
    msg += `• ${item.name} x${item.qty} = ${formatCOP(item.price * item.qty)}\n`;
  });

  msg += `─────────────────────────\n`;
  msg += `*Subtotal:* ${formatCOP(subtotal)}\n`;
  if (costoDomicilio > 0) {
    const zonaTag = pedidoEstado.zonaDomicilio === 'lejana' ? 'Zona Lejana' : 'Zona Urbana';
    msg += `*Domicilio (${zonaTag}):* ${formatCOP(costoDomicilio)}\n`;
  }
  if (descuento > 0) msg += `*Descuento cupón (${pedidoEstado.cupon}):* -${formatCOP(descuento)}\n`;
  msg += `*TOTAL A PAGAR: ${formatCOP(total)}*\n`;
  msg += `─────────────────────────\n`;
  msg += `*Forma de pago elegida:* ${pedidoEstado.formaPago}\n\n`;
  msg += `¿Me confirman para iniciar la preparación? Muchas gracias.`;

  const url = `https://wa.me/${waTarget}?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank');
}
window.pagarPedidoWhatsApp = pagarPedidoWhatsApp;

/* ============================================================
   UTILIDADES & TOAST
   ============================================================ */
function mostrarToast(texto) {
  let toast = document.getElementById('tiendaToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'tiendaToast';
    toast.style.cssText = `
      position: fixed;
      bottom: 2rem;
      left: 50%;
      transform: translateX(-50%) translateY(100px);
      background: #1f2937;
      color: #fff;
      padding: 0.75rem 1.4rem;
      border-radius: 50px;
      font-size: 0.88rem;
      font-weight: 700;
      z-index: 9999;
      box-shadow: 0 6px 20px rgba(0,0,0,0.25);
      border: 1.5px solid #c26a3a;
      transition: transform 0.3s ease;
      pointer-events: none;
      white-space: nowrap;
    `;
    document.body.appendChild(toast);
  }
  toast.textContent = texto;
  toast.style.transform = 'translateX(-50%) translateY(0)';
  setTimeout(() => {
    toast.style.transform = 'translateX(-50%) translateY(100px)';
  }, 2600);
}

function irAlPedidoMovil() {
  const el = document.getElementById('columnaDerechaPedido');
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}
window.irAlPedidoMovil = irAlPedidoMovil;

function applyStoreConfigToUI() {
  const cfg = getStoreConfig();
  // Header WhatsApp
  const phoneLinks = document.querySelectorAll('a[href*="wa.me"]');
  const cleanPhone = (cfg.whatsapp || '573118362926').replace(/\D/g, '');
  phoneLinks.forEach(link => {
    link.href = `https://wa.me/${cleanPhone}`;
    const span = link.querySelector('span');
    if (span && span.textContent.includes('311')) {
      span.textContent = cfg.whatsapp.length === 12 && cfg.whatsapp.startsWith('57')
        ? `${cfg.whatsapp.slice(2, 5)} ${cfg.whatsapp.slice(5, 8)} ${cfg.whatsapp.slice(8)}`
        : cfg.whatsapp;
    }
  });

  // Nequi en formas de pago
  const nequiTexts = document.querySelectorAll('.forma-pago-radio span strong');
  nequiTexts.forEach(el => {
    if (el.textContent.includes('Nequi')) {
      el.textContent = `Nequi Negocios (${cfg.nequi || '3118362926'})`;
    }
  });
}
window.applyStoreConfigToUI = applyStoreConfigToUI;

// Exponer a window para uso en el panel de administración
window.getCatalog       = getCatalog;
window.saveCatalog      = saveCatalog;
window.getStoreConfig   = getStoreConfig;
window.saveStoreConfig  = saveStoreConfig;
window.DEFAULT_CONFIG   = DEFAULT_CONFIG;
window.DEFAULT_CATALOG  = PRODUCTOS_CATALOGO;
window.formatCOP        = formatCOP;

/* ============================================================
   GESTIÓN DE COOKIES & POLÍTICAS LEGALES (HABEAS DATA)
   ============================================================ */
var COOKIES_KEY = 'villacafe_cookies_consent';

function initCookiesBanner() {
  const consent = localStorage.getItem(COOKIES_KEY);
  if (!consent) {
    setTimeout(() => {
      const banner = document.getElementById('cookieBanner');
      if (banner) banner.classList.add('show');
    }, 750);
  }
}

function aceptarCookies() {
  localStorage.setItem(COOKIES_KEY, 'accepted');
  const banner = document.getElementById('cookieBanner');
  if (banner) banner.classList.remove('show');
  closeModalCookies();
  mostrarToast('Preferencias de cookies guardadas');
}

function aceptarSoloNecesarias() {
  localStorage.setItem(COOKIES_KEY, 'essential');
  const banner = document.getElementById('cookieBanner');
  if (banner) banner.classList.remove('show');
  closeModalCookies();
  mostrarToast('Solo cookies necesarias activadas');
}

function openModalCookies() {
  const modal = document.getElementById('modalCookies');
  if (modal) modal.classList.add('open');
}

function closeModalCookies() {
  const modal = document.getElementById('modalCookies');
  if (modal) modal.classList.remove('open');
}

function openModalDatos() {
  const modal = document.getElementById('modalTratamientoDatos');
  if (modal) modal.classList.add('open');
}

function closeModalDatos() {
  const modal = document.getElementById('modalTratamientoDatos');
  if (modal) modal.classList.remove('open');
}

window.initCookiesBanner    = initCookiesBanner;
window.aceptarCookies       = aceptarCookies;
window.aceptarSoloNecesarias= aceptarSoloNecesarias;
window.openModalCookies     = openModalCookies;
window.closeModalCookies    = closeModalCookies;
window.openModalDatos       = openModalDatos;
window.closeModalDatos      = closeModalDatos;

/* ============================================================
   INICIALIZACION AL CARGAR LA PAGINA
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  applyStoreConfigToUI();
  checkWelcomeNotice();
  const btnWelcome = document.querySelector('.btn-welcome-accept');
  if (btnWelcome) {
    btnWelcome.addEventListener('click', (e) => {
      e.preventDefault();
      aceptarNotificacionInicial();
    });
  }
  initCookiesBanner();
  renderPaso2();
  renderProductos();
  renderPedidoUI();

  // Cerrar modales con tecla ESC y clic en fondo oscuro
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModalCookies();
      closeModalDatos();
    }
  });

  document.querySelectorAll('.legal-modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.classList.remove('open');
      }
    });
  });

  document.querySelectorAll('input[name="formaPago"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      seleccionarFormaPago(e.target.value);
    });
  });

  const selectMob = document.getElementById('selectCategoriaMobile');
  if (selectMob) {
    selectMob.addEventListener('change', (e) => {
      filtrarCategoria(e.target.value);
    });
  }
});

// Modales Legales Universales
function openLegalModal(modalId) {
  const m = document.getElementById(modalId);
  if (m) m.classList.add('open');
}

function closeLegalModal(modalId) {
  const m = document.getElementById(modalId);
  if (m) m.classList.remove('open');
}

window.openLegalModal = openLegalModal;
window.closeLegalModal = closeLegalModal;


// Notificación Obligatoria al Entrar
var WELCOME_NOTICE_KEY = 'villacafe_welcome_notice_accepted';

// Limpiar valor anterior de localStorage para que siempre aparezca al entrar
try {
  localStorage.removeItem(WELCOME_NOTICE_KEY);
} catch (e) {}

function checkWelcomeNotice() {
  const overlay = document.getElementById('welcomeNoticeOverlay');
  if (!overlay) return;
  const accepted = sessionStorage.getItem(WELCOME_NOTICE_KEY);
  if (accepted === 'true') {
    overlay.classList.remove('active');
    overlay.style.display = 'none';
    document.body.style.overflow = '';
  } else {
    overlay.style.display = 'flex';
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function aceptarNotificacionInicial() {
  try {
    sessionStorage.setItem(WELCOME_NOTICE_KEY, 'true');
    localStorage.setItem(COOKIES_KEY, 'all');
  } catch (e) {
    console.warn('Storage no disponible:', e);
  }
  const overlay = document.getElementById('welcomeNoticeOverlay');
  if (overlay) {
    overlay.classList.remove('active');
    setTimeout(() => {
      overlay.style.display = 'none';
    }, 300);
  }
  const banner = document.getElementById('cookieBanner');
  if (banner) {
    banner.classList.remove('show');
  }
  document.body.style.overflow = '';
  document.body.style.overflowY = 'auto';
  mostrarToast('¡Bienvenido a Cafetería Villa Café!');
}

function reabrirAvisoTerminos() {
  const overlay = document.getElementById('welcomeNoticeOverlay');
  if (overlay) {
    overlay.style.display = 'flex';
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

window.checkWelcomeNotice = checkWelcomeNotice;
window.aceptarNotificacionInicial = aceptarNotificacionInicial;
window.reabrirAvisoTerminos = reabrirAvisoTerminos;



