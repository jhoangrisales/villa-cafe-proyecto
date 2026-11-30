/**
 * admin.js — Panel de Administración Integral (E-commerce CRUD)
 * Cafetería Villa Café · Yopal, Casanare
 *
 * Acceso: 3 clics en el copyright, clic en el candado o Ctrl + Shift + A
 * Credenciales por defecto: admin / villacafe2026
 */

(function () {
  'use strict';

  const ADMIN_KEY  = 'villacafe_admin_creds';
  const PRICES_KEY = 'villacafe_prices';
  const HIDDEN_KEY = 'villacafe_hidden';
  const PROMOS_KEY = 'villacafe_promos';
  const DEFAULT_USER = 'admin';
  const DEFAULT_PASS = 'villacafe2026';

  /* =========================================
     1. TRIGGER OCULTO (3 clics, candado o shortcut)
     ========================================= */
  let triggerCount = 0;
  let triggerTimer = null;

  function handleAdminTrigger(e) {
    if (e && e.preventDefault) e.preventDefault();
    triggerCount++;
    clearTimeout(triggerTimer);
    triggerTimer = setTimeout(() => { triggerCount = 0; }, 3500);

    if (triggerCount >= 3) {
      triggerCount = 0;
      openAdminLogin();
    }
  }

  /* =========================================
     2. AUTENTICACIÓN
     ========================================= */
  function getCredentials() {
    try {
      const saved = JSON.parse(localStorage.getItem(ADMIN_KEY));
      return saved || { user: DEFAULT_USER, pass: DEFAULT_PASS };
    } catch {
      return { user: DEFAULT_USER, pass: DEFAULT_PASS };
    }
  }

  function openAdminLogin() {
    const overlay = document.getElementById('adminLoginOverlay');
    if (!overlay) return;

    overlay.classList.add('open');
    overlay.style.setProperty('display', 'flex', 'important');
    overlay.style.zIndex = '9999999';

    const userIn = document.getElementById('adminUser');
    const passIn = document.getElementById('adminPass');
    const errEl  = document.getElementById('adminLoginError');

    if (userIn) userIn.value = '';
    if (passIn) passIn.value = '';
    if (errEl)  errEl.classList.remove('show');

    setTimeout(() => { if (userIn) userIn.focus(); }, 120);
  }

  function closeAdminLogin() {
    const overlay = document.getElementById('adminLoginOverlay');
    if (overlay) {
      overlay.classList.remove('open');
      overlay.style.display = 'none';
    }
  }

  function adminLogin() {
    const userIn = document.getElementById('adminUser');
    const passIn = document.getElementById('adminPass');
    const user = (userIn ? userIn.value : '').trim();
    const pass = passIn ? passIn.value : '';
    const creds = getCredentials();

    if (user === creds.user && pass === creds.pass) {
      closeAdminLogin();
      openAdminPanel();
    } else {
      const errEl = document.getElementById('adminLoginError');
      if (errEl) errEl.classList.add('show');
      if (passIn) {
        passIn.value = '';
        passIn.focus();
      }
    }
  }

  function adminLogout() {
    closeAdminPanel();
    showAdminToast('Sesión de administrador cerrada');
  }

  function closeAdminPanel() {
    const panel = document.getElementById('adminPanel');
    if (panel) {
      panel.classList.remove('open');
      panel.style.display = 'none';
    }
  }

  /* =========================================
     3. PANEL PRINCIPAL & TABS
     ========================================= */
  function openAdminPanel() {
    renderProductsTable();
    loadStoreConfigForm();
    loadPromosConfigForm();

    const panel = document.getElementById('adminPanel');
    if (panel) {
      panel.classList.add('open');
      panel.style.setProperty('display', 'flex', 'important');
      panel.style.zIndex = '9999999';
    }
    switchAdminTab('productos');
  }

  function switchAdminTab(tab) {
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
    const btn = document.querySelector(`.admin-tab[data-tab="${tab}"]`);
    const sec = document.getElementById(`adminSection-${tab}`);
    if (btn) btn.classList.add('active');
    if (sec) sec.classList.add('active');

    if (tab === 'productos') {
      renderProductsTable();
    } else if (tab === 'config') {
      loadStoreConfigForm();
    } else if (tab === 'promos') {
      loadPromosConfigForm();
    }
  }

  /* =========================================
     4. GESTIÓN DE PRODUCTOS (CRUD)
     ========================================= */
  function getCatalogList() {
    if (typeof window.getCatalog === 'function') {
      return window.getCatalog();
    }
    try {
      return JSON.parse(localStorage.getItem('villacafe_catalog')) || [];
    } catch {
      return [];
    }
  }

  function saveCatalogList(catalog) {
    if (typeof window.saveCatalog === 'function') {
      window.saveCatalog(catalog);
    } else {
      localStorage.setItem('villacafe_catalog', JSON.stringify(catalog));
    }
  }

  function getPriceOverrides() {
    try { return JSON.parse(localStorage.getItem(PRICES_KEY)) || {}; } catch { return {}; }
  }

  function getHiddenProducts() {
    try { return JSON.parse(localStorage.getItem(HIDDEN_KEY)) || []; } catch { return []; }
  }

  function renderProductsTable() {
    const catalog = getCatalogList();
    const overrides = getPriceOverrides();
    const hidden = getHiddenProducts();
    const tbody = document.getElementById('adminProductsTbody');
    if (!tbody) return;

    // Filtros
    const searchVal = (document.getElementById('adminSearchInput')?.value || '').toLowerCase().trim();
    const catVal = (document.getElementById('adminCategoryFilter')?.value || 'todos').toLowerCase();

    let filtered = catalog.filter(p => {
      const matchName = p.name.toLowerCase().includes(searchVal) || 
                        (p.desc && p.desc.toLowerCase().includes(searchVal)) ||
                        (p.category && p.category.toLowerCase().includes(searchVal));
      const matchCat = catVal === 'todos' || (p.category && p.category.toLowerCase() === catVal);
      return matchName && matchCat;
    });

    // Actualizar Estadísticas
    const totalCount = catalog.length;
    const visibleCount = catalog.filter(p => !hidden.includes(p.id)).length;
    const statTotal = document.getElementById('adminStatTotal');
    const statVisibles = document.getElementById('adminStatVisibles');
    const statWa = document.getElementById('adminStatWa');
    const statDom = document.getElementById('adminStatDom');
    const tableSummary = document.getElementById('adminTableSummary');

    if (statTotal) statTotal.textContent = totalCount;
    if (statVisibles) statVisibles.textContent = visibleCount;

    const cfg = (typeof window.getStoreConfig === 'function') ? window.getStoreConfig() : {};
    if (statWa && cfg.whatsapp) {
      statWa.textContent = cfg.whatsapp.length === 12 && cfg.whatsapp.startsWith('57')
        ? `${cfg.whatsapp.slice(2, 5)} ${cfg.whatsapp.slice(5, 8)} ${cfg.whatsapp.slice(8)}`
        : cfg.whatsapp;
    }
    if (statDom) {
      const cUrb = cfg.costoDomicilioUrbano !== undefined ? cfg.costoDomicilioUrbano : (cfg.costoDomicilio || 7000);
      const cLej = cfg.costoDomicilioLejano !== undefined ? cfg.costoDomicilioLejano : 10000;
      statDom.textContent = `$${Number(cUrb).toLocaleString('es-CO')} / $${Number(cLej).toLocaleString('es-CO')}`;
    }
    if (tableSummary) {
      tableSummary.textContent = `Mostrando ${filtered.length} de ${totalCount} productos`;
    }

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align:center;padding:2.5rem 1rem;color:#64748b;">
            <i class="fa-solid fa-box-open" style="font-size:2.2rem;color:#cbd5e1;display:block;margin-bottom:0.5rem;"></i>
            No se encontraron productos que coincidan con la búsqueda o filtro.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = filtered.map(p => {
      const currentPrice = overrides[p.id] !== undefined ? overrides[p.id] : p.price;
      const isHidden = hidden.includes(p.id);
      const catDisplayName = p.categoryName || (p.category ? p.category.charAt(0).toUpperCase() + p.category.slice(1) : 'General');
      const imgUrl = p.img || 'assets/img/logo-villacafe.jpg';

      return `
        <tr id="admin-row-${p.id}" style="${isHidden ? 'opacity:0.55;background:#f8fafc;' : ''}">
          <td>
            <img class="admin-prod-thumb" src="${imgUrl}" alt="${p.name}" onerror="this.src='assets/img/logo-villacafe.jpg'">
          </td>
          <td>
            <div class="admin-prod-cell">
              <div>
                <strong>${p.name} ${p.badge ? `<span style="background:#c26a3a;color:#fff;font-size:0.65rem;padding:0.15rem 0.45rem;border-radius:4px;margin-left:0.3rem;">${p.badge}</span>` : ''}</strong>
                <span style="font-size:0.75rem;color:#64748b;display:block;max-width:320px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                  ${p.desc || 'Sin descripción'}
                </span>
              </div>
            </div>
          </td>
          <td>
            <span class="admin-cat-badge">${catDisplayName}</span>
          </td>
          <td>
            <div style="display:flex;align-items:center;gap:0.3rem;">
              <span style="color:#64748b;font-weight:700;">$</span>
              <input class="admin-price-input" type="number" min="0" step="100"
                     id="price-${p.id}" value="${currentPrice}">
            </div>
          </td>
          <td style="text-align:center;">
            <label class="admin-toggle" title="${isHidden ? 'Oculto en tienda' : 'Visible en tienda'}">
              <input type="checkbox" id="vis-${p.id}" ${isHidden ? '' : 'checked'}
                     onchange="toggleProductVisibility('${p.id}', this.checked)">
              <span class="admin-toggle-slider"></span>
            </label>
          </td>
          <td>
            <div class="admin-actions-cell" style="justify-content:center;">
              <button type="button" class="admin-btn-action edit" onclick="openProductModal('${p.id}')" title="Editar producto completo">
                <i class="fa-solid fa-pen-to-square"></i>
              </button>
              <button type="button" class="admin-btn-action delete" onclick="deleteProduct('${p.id}')" title="Eliminar producto">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function filterAdminProducts() {
    renderProductsTable();
  }

  /* =========================================
     5. MODAL CREAR / EDITAR PRODUCTO
     ========================================= */
  function openProductModal(id = null) {
    const overlay = document.getElementById('adminProductModalOverlay');
    if (!overlay) return;

    const modalTitle   = document.getElementById('adminModalTitle');
    const idInput      = document.getElementById('editProductId');
    const nameInput    = document.getElementById('editProductName');
    const priceInput   = document.getElementById('editProductPrice');
    const catSelect    = document.getElementById('editProductCategory');
    const customCatWrap= document.getElementById('customCategoryWrap');
    const customCatIn  = document.getElementById('editProductCustomCat');
    const badgeInput   = document.getElementById('editProductBadge');
    const imgPreset    = document.getElementById('editProductImgPreset');
    const imgUrlIn     = document.getElementById('editProductImgUrl');
    const descInput    = document.getElementById('editProductDesc');
    const imgPreview   = document.getElementById('editProductImgPreview');

    if (!id) {
      // MODO NUEVO PRODUCTO
      modalTitle.textContent = '+ Nuevo Producto';
      idInput.value = '';
      nameInput.value = '';
      priceInput.value = '';
      catSelect.value = 'comidas';
      customCatWrap.style.display = 'none';
      customCatIn.value = '';
      badgeInput.value = '';
      imgPreset.value = 'assets/img/products/empanadas-pipian.jpeg';
      imgUrlIn.value = '';
      imgUrlIn.style.display = 'none';
      descInput.value = '';
      updateImgPreview('assets/img/products/empanadas-pipian.jpeg');
    } else {
      // MODO EDITAR PRODUCTO
      modalTitle.textContent = 'Editar Producto';
      const catalog = getCatalogList();
      const p = catalog.find(item => item.id === id);
      if (!p) {
        showAdminToast('Error: Producto no encontrado');
        return;
      }

      const overrides = getPriceOverrides();
      const currentPrice = overrides[p.id] !== undefined ? overrides[p.id] : p.price;

      idInput.value    = p.id;
      nameInput.value  = p.name || '';
      priceInput.value = currentPrice || 0;
      badgeInput.value = p.badge || '';
      descInput.value  = p.desc || '';

      // Categoría
      const standardCats = ['comidas', 'bebidas', 'lacteos', 'panaderia'];
      if (standardCats.includes((p.category || '').toLowerCase())) {
        catSelect.value = p.category.toLowerCase();
        customCatWrap.style.display = 'none';
        customCatIn.value = '';
      } else {
        catSelect.value = 'otro';
        customCatWrap.style.display = 'block';
        customCatIn.value = p.categoryName || p.category || '';
      }

      // Imagen
      const currentImg = p.img || 'assets/img/logo-villacafe.jpg';
      let presetFound = false;
      for (let opt of imgPreset.options) {
        if (opt.value === currentImg) {
          imgPreset.value = currentImg;
          presetFound = true;
          break;
        }
      }
      if (presetFound) {
        imgUrlIn.style.display = 'none';
        imgUrlIn.value = '';
      } else {
        imgPreset.value = 'custom';
        imgUrlIn.style.display = 'block';
        imgUrlIn.value = currentImg;
      }
      updateImgPreview(currentImg);
    }

    overlay.classList.add('open');
    overlay.style.setProperty('display', 'flex', 'important');
    setTimeout(() => nameInput.focus(), 100);
  }

  function closeProductModal() {
    const overlay = document.getElementById('adminProductModalOverlay');
    if (overlay) {
      overlay.classList.remove('open');
      overlay.style.display = 'none';
    }
  }

  function onCategorySelectChange(val) {
    const customWrap = document.getElementById('customCategoryWrap');
    if (customWrap) {
      customWrap.style.display = (val === 'otro') ? 'block' : 'none';
      if (val === 'otro') {
        document.getElementById('editProductCustomCat')?.focus();
      }
    }
  }

  function onImgPresetChange(val) {
    const imgUrlIn = document.getElementById('editProductImgUrl');
    if (val === 'custom') {
      if (imgUrlIn) {
        imgUrlIn.style.display = 'block';
        imgUrlIn.focus();
        updateImgPreview(imgUrlIn.value || 'assets/img/logo-villacafe.jpg');
      }
    } else {
      if (imgUrlIn) {
        imgUrlIn.style.display = 'none';
      }
      updateImgPreview(val);
    }
  }

  function updateImgPreview(src) {
    const preview = document.getElementById('editProductImgPreview');
    const previewName = document.getElementById('previewFileName');
    if (preview) {
      preview.src = src || 'assets/img/logo-villacafe.jpg';
    }
    if (previewName) {
      const fileName = (src || '').split('/').pop() || 'Imagen';
      previewName.textContent = fileName;
    }
  }

  function saveProductModal() {
    const idInput     = document.getElementById('editProductId');
    const nameInput   = document.getElementById('editProductName');
    const priceInput  = document.getElementById('editProductPrice');
    const catSelect   = document.getElementById('editProductCategory');
    const customCatIn = document.getElementById('editProductCustomCat');
    const badgeInput  = document.getElementById('editProductBadge');
    const imgPreset   = document.getElementById('editProductImgPreset');
    const imgUrlIn    = document.getElementById('editProductImgUrl');
    const descInput   = document.getElementById('editProductDesc');

    const name = (nameInput?.value || '').trim();
    const price = parseInt(priceInput?.value, 10);

    if (!name) {
      alert('Por favor escribe un nombre para el producto.');
      nameInput?.focus();
      return;
    }
    if (isNaN(price) || price < 0) {
      alert('Por favor ingresa un precio válido (mayor o igual a 0).');
      priceInput?.focus();
      return;
    }

    // Resolver categoría y nombre legible
    let catKey = catSelect?.value || 'comidas';
    let catDisplayName = 'Comidas';
    if (catKey === 'otro') {
      const customName = (customCatIn?.value || '').trim();
      catKey = customName.toLowerCase().replace(/\s+/g, '-') || 'general';
      catDisplayName = customName || 'General';
    } else {
      const catNames = {
        comidas: 'Comidas',
        bebidas: 'Bebidas',
        lacteos: 'Lácteos',
        panaderia: 'Panadería'
      };
      catDisplayName = catNames[catKey] || 'General';
    }

    // Resolver imagen
    let imgSrc = imgPreset?.value || 'assets/img/logo-villacafe.jpg';
    if (imgSrc === 'custom') {
      imgSrc = (imgUrlIn?.value || '').trim() || 'assets/img/logo-villacafe.jpg';
    }

    const badge = (badgeInput?.value || '').trim();
    const desc = (descInput?.value || '').trim();
    const editingId = (idInput?.value || '').trim();

    let catalog = getCatalogList();

    if (editingId) {
      // EDITAR PRODUCTO EXISTENTE
      const idx = catalog.findIndex(item => item.id === editingId);
      if (idx >= 0) {
        catalog[idx].name = name;
        catalog[idx].price = price;
        catalog[idx].category = catKey;
        catalog[idx].categoryName = catDisplayName;
        catalog[idx].badge = badge;
        catalog[idx].img = imgSrc;
        catalog[idx].desc = desc;
      }
      // Actualizar precio en overrides también
      const overrides = getPriceOverrides();
      overrides[editingId] = price;
      localStorage.setItem(PRICES_KEY, JSON.stringify(overrides));
      showAdminToast(`"${name}" actualizado con éxito`);
    } else {
      // CREAR NUEVO PRODUCTO
      const newId = 'prod-' + Date.now();
      const newProduct = {
        id: newId,
        name: name,
        category: catKey,
        categoryName: catDisplayName,
        price: price,
        desc: desc,
        img: imgSrc,
        badge: badge
      };
      catalog.unshift(newProduct); // Añadir al inicio para visibilidad inmediata
      showAdminToast(`Nuevo producto "${name}" creado exitosamente`);
    }

    // Guardar catálogo
    saveCatalogList(catalog);

    // Refrescar vistas
    renderProductsTable();
    if (typeof window.renderProductos === 'function') {
      window.renderProductos();
    }
    if (typeof window.renderPedidoUI === 'function') {
      window.renderPedidoUI();
    }

    closeProductModal();
  }

  function deleteProduct(id) {
    const catalog = getCatalogList();
    const p = catalog.find(item => item.id === id);
    if (!p) return;

    if (!confirm(`¿Estás seguro de eliminar el producto "${p.name}"?\n\nEsta acción removerá el producto de la tienda.`)) {
      return;
    }

    const updatedCatalog = catalog.filter(item => item.id !== id);
    saveCatalogList(updatedCatalog);

    // Limpiar overrides y hidden de ese id
    const overrides = getPriceOverrides();
    if (overrides[id] !== undefined) {
      delete overrides[id];
      localStorage.setItem(PRICES_KEY, JSON.stringify(overrides));
    }
    let hidden = getHiddenProducts();
    if (hidden.includes(id)) {
      hidden = hidden.filter(h => h !== id);
      localStorage.setItem(HIDDEN_KEY, JSON.stringify(hidden));
    }

    // Refrescar vistas
    renderProductsTable();
    if (typeof window.renderProductos === 'function') {
      window.renderProductos();
    }
    if (typeof window.renderPedidoUI === 'function') {
      window.renderPedidoUI();
    }

    showAdminToast(`"${p.name}" ha sido eliminado`);
  }

  function saveQuickPrices() {
    const catalog = getCatalogList();
    const overrides = getPriceOverrides();

    catalog.forEach(p => {
      const input = document.getElementById(`price-${p.id}`);
      if (input) {
        const val = parseInt(input.value, 10);
        const finalVal = isNaN(val) ? 0 : Math.max(0, val);
        overrides[p.id] = finalVal;
        p.price = finalVal;
      }
    });

    localStorage.setItem(PRICES_KEY, JSON.stringify(overrides));
    saveCatalogList(catalog);

    if (typeof window.renderProductos === 'function') {
      window.renderProductos();
    }
    if (typeof window.renderPedidoUI === 'function') {
      window.renderPedidoUI();
    }

    renderProductsTable();
    showAdminToast('Precios de la tabla guardados correctamente');
  }

  /* =========================================
     6. VISIBILIDAD DE PRODUCTOS
     ========================================= */
  function toggleProductVisibility(id, visible) {
    let hidden = getHiddenProducts();
    if (visible) {
      hidden = hidden.filter(h => h !== id);
    } else {
      if (!hidden.includes(id)) hidden.push(id);
    }
    localStorage.setItem(HIDDEN_KEY, JSON.stringify(hidden));

    const row = document.getElementById(`admin-row-${id}`);
    if (row) {
      row.style.opacity = visible ? '1' : '0.55';
      row.style.background = visible ? '' : '#f8fafc';
    }

    // Actualizar contador
    const catalog = getCatalogList();
    const statVisibles = document.getElementById('adminStatVisibles');
    if (statVisibles) {
      statVisibles.textContent = catalog.filter(p => !hidden.includes(p.id)).length;
    }

    if (typeof window.renderProductos === 'function') {
      window.renderProductos();
    }

    showAdminToast(visible ? 'Producto visible en tienda' : 'Producto oculto en tienda');
  }

  /* =========================================
     7. CONFIGURACIÓN DEL NEGOCIO (TIENDA)
     ========================================= */
  function loadStoreConfigForm() {
    const cfg = (typeof window.getStoreConfig === 'function') ? window.getStoreConfig() : {};
    const inWa   = document.getElementById('cfgWhatsapp');
    const inNeq  = document.getElementById('cfgNequi');
    const inDomUrb = document.getElementById('cfgDomicilioUrbano') || document.getElementById('cfgDomicilio');
    const inDomLej = document.getElementById('cfgDomicilioLejano');
    const inDir  = document.getElementById('cfgDireccion');
    const inHor  = document.getElementById('cfgHorario');

    if (inWa)  inWa.value  = cfg.whatsapp || '573118362926';
    if (inNeq) inNeq.value = cfg.nequi || '3118362926';
    if (inDomUrb) inDomUrb.value = cfg.costoDomicilioUrbano !== undefined ? cfg.costoDomicilioUrbano : (cfg.costoDomicilio || 7000);
    if (inDomLej) inDomLej.value = cfg.costoDomicilioLejano !== undefined ? cfg.costoDomicilioLejano : 10000;
    if (inDir) inDir.value = cfg.direccion || 'Cra. 23 No. 12-86, Yopal, Casanare';
    if (inHor) inHor.value = cfg.horario || 'Lunes a Domingo: 6:00 AM - 8:00 PM';
  }

  function saveStoreConfigForm() {
    const inWa   = document.getElementById('cfgWhatsapp');
    const inNeq  = document.getElementById('cfgNequi');
    const inDomUrb = document.getElementById('cfgDomicilioUrbano') || document.getElementById('cfgDomicilio');
    const inDomLej = document.getElementById('cfgDomicilioLejano');
    const inDir  = document.getElementById('cfgDireccion');
    const inHor  = document.getElementById('cfgHorario');

    const cUrb = parseInt(inDomUrb?.value, 10) || 7000;
    const cLej = parseInt(inDomLej?.value, 10) || 10000;

    const newCfg = {
      whatsapp: (inWa?.value || '').trim() || '573118362926',
      nequi: (inNeq?.value || '').trim() || '3118362926',
      costoDomicilio: cUrb,
      costoDomicilioUrbano: cUrb,
      costoDomicilioLejano: cLej,
      direccion: (inDir?.value || '').trim() || 'Cra. 23 No. 12-86, Yopal, Casanare',
      horario: (inHor?.value || '').trim() || 'Lunes a Domingo: 6:00 AM - 8:00 PM'
    };

    if (typeof window.saveStoreConfig === 'function') {
      window.saveStoreConfig(newCfg);
    } else {
      localStorage.setItem('villacafe_config', JSON.stringify(newCfg));
    }

    if (typeof window.applyStoreConfigToUI === 'function') {
      window.applyStoreConfigToUI();
    }
    if (typeof window.renderPedidoUI === 'function') {
      window.renderPedidoUI();
    }
    if (typeof window.renderPaso2 === 'function') {
      window.renderPaso2();
    }

    // Actualizar stats del admin
    const statWa  = document.getElementById('adminStatWa');
    const statDom = document.getElementById('adminStatDom');
    if (statWa) {
      statWa.textContent = newCfg.whatsapp.length === 12 && newCfg.whatsapp.startsWith('57')
        ? `${newCfg.whatsapp.slice(2, 5)} ${newCfg.whatsapp.slice(5, 8)} ${newCfg.whatsapp.slice(8)}`
        : newCfg.whatsapp;
    }
    if (statDom) {
      statDom.textContent = `$${Number(cUrb).toLocaleString('es-CO')} / $${Number(cLej).toLocaleString('es-CO')}`;
    }

    showAdminToast('Configuración de la tienda guardada');
  }

  /* =========================================
     8. PROMOCIONES DEL BANNER
     ========================================= */
  const DEFAULT_PROMOS = {
    promo1: { title: 'Combo Desayuno Feliz', desc: 'Pide 2 Desayunos Especiales y te obsequiamos 1 tinto tradicional + 1 buñuelo recién hecho.', price: '$16.000', save: 'Ahorras $4.500' },
    promo2: { title: 'Dúo Empanada + Jugo', desc: 'Lleva 4 empanadas de pipián o harina y recibe 1 jugo natural de 240 ml totalmente gratis.', price: '$12.000', save: 'Jugo Gratis ($3.500)' },
    promo3: { title: 'Merienda Saludable', desc: 'Elige 3 bebidas naturales (yogurt, avena y kumis) y te regalamos 2 galletas artesanales de avena.', price: '$10.500', save: '2 Galletas Gratis' },
    promo4: { title: 'Paquete Familiar', desc: 'Pide 6 empanadas calientes y te incluimos 1 porción de ponqué casero esponjoso de cortesía.', price: '$18.000', save: 'Ponqué Gratis' }
  };

  function getPromosConfig() {
    try {
      const saved = JSON.parse(localStorage.getItem(PROMOS_KEY));
      return Object.assign({}, DEFAULT_PROMOS, saved || {});
    } catch {
      return DEFAULT_PROMOS;
    }
  }

  function loadPromosConfigForm() {
    const p = getPromosConfig();
    for (let i = 1; i <= 4; i++) {
      const key = `promo${i}`;
      const item = p[key] || DEFAULT_PROMOS[key];
      const tIn = document.getElementById(`promo${i}Title`);
      const dIn = document.getElementById(`promo${i}Desc`);
      const pIn = document.getElementById(`promo${i}Price`);
      const sIn = document.getElementById(`promo${i}Save`);
      if (tIn) tIn.value = item.title;
      if (dIn) dIn.value = item.desc;
      if (pIn) pIn.value = item.price;
      if (sIn) sIn.value = item.save;
    }
  }

  function savePromosConfig() {
    const updated = {};
    for (let i = 1; i <= 4; i++) {
      const key = `promo${i}`;
      updated[key] = {
        title: (document.getElementById(`promo${i}Title`)?.value || '').trim(),
        desc: (document.getElementById(`promo${i}Desc`)?.value || '').trim(),
        price: (document.getElementById(`promo${i}Price`)?.value || '').trim(),
        save: (document.getElementById(`promo${i}Save`)?.value || '').trim()
      };
    }
    localStorage.setItem(PROMOS_KEY, JSON.stringify(updated));
    applyPromosToBanner(updated);
    showAdminToast('Promociones del banner actualizadas');
  }

  function applyPromosToBanner(promos) {
    const p = promos || getPromosConfig();
    const cards = [
      { sel: '.card-desayuno', data: p.promo1 },
      { sel: '.card-empanadas', data: p.promo2 },
      { sel: '.card-merienda', data: p.promo3 },
      { sel: '.card-familiar', data: p.promo4 }
    ];

    cards.forEach(c => {
      const el = document.querySelector(c.sel);
      if (!el || !c.data) return;
      const titleEl = el.querySelector('.banner-promo-title');
      const descEl  = el.querySelector('.banner-promo-desc');
      const priceEl = el.querySelector('.banner-promo-price .val');
      const saveEl  = el.querySelector('.banner-promo-price .save');

      if (titleEl && c.data.title) {
        const iconSpan = titleEl.querySelector('span');
        const icon = iconSpan ? iconSpan.outerHTML : '';
        titleEl.innerHTML = `${icon} ${c.data.title}`;
      }
      if (descEl && c.data.desc) {
        descEl.innerHTML = c.data.desc;
      }
      if (priceEl && c.data.price) {
        priceEl.textContent = c.data.price;
      }
      if (saveEl && c.data.save) {
        saveEl.textContent = c.data.save;
      }
    });
  }

  /* =========================================
     9. CAMBIO DE CREDENCIALES & SEGURIDAD
     ========================================= */
  function saveAdminPassword() {
    const newUser = (document.getElementById('newAdminUser')?.value || '').trim();
    const newPass = document.getElementById('newAdminPass')?.value || '';
    const confirm = document.getElementById('confirmAdminPass')?.value || '';

    if (!newUser) {
      showAdminToast('Ingresa un nombre de usuario');
      return;
    }
    if (newPass !== confirm) {
      showAdminToast('Las contraseñas no coinciden');
      return;
    }
    if (newPass.length < 6) {
      showAdminToast('La contraseña debe tener al menos 6 caracteres');
      return;
    }
    localStorage.setItem(ADMIN_KEY, JSON.stringify({ user: newUser, pass: newPass }));
    const u = document.getElementById('newAdminUser');
    const p = document.getElementById('newAdminPass');
    const c = document.getElementById('confirmAdminPass');
    if (u) u.value = '';
    if (p) p.value = '';
    if (c) c.value = '';
    showAdminToast('Credenciales actualizadas correctamente');
  }

  /* =========================================
     10. RESTABLECER CATÁLOGO ORIGINAL
     ========================================= */
  function resetToDefaultCatalog() {
    if (!confirm('¿Estás seguro de restablecer el catálogo de fábrica?\n\nSe restaurarán los 17 productos iniciales de Villa Café y se eliminarán productos creados de prueba.')) {
      return;
    }

    const defaultCatalog = window.DEFAULT_CATALOG || [];
    if (defaultCatalog.length > 0) {
      saveCatalogList(defaultCatalog.slice());
    } else {
      localStorage.removeItem('villacafe_catalog');
    }
    localStorage.removeItem(PRICES_KEY);
    localStorage.removeItem(HIDDEN_KEY);

    renderProductsTable();
    if (typeof window.renderProductos === 'function') {
      window.renderProductos();
    }
    if (typeof window.renderPedidoUI === 'function') {
      window.renderPedidoUI();
    }

    showAdminToast('Catálogo restablecido a valores de fábrica');
  }

  /* =========================================
     11. TOAST NOTIFICACIONES
     ========================================= */
  function showAdminToast(msg) {
    const toast = document.getElementById('adminToast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2800);
  }

  /* =========================================
     12. EXPORTAR FUNCIONES AL ÁMBITO GLOBAL
     ========================================= */
  window.handleAdminTrigger       = handleAdminTrigger;
  window.openAdminLogin           = openAdminLogin;
  window.closeAdminLogin          = closeAdminLogin;
  window.adminLogin               = adminLogin;
  window.adminLogout              = adminLogout;
  window.openAdminPanel           = openAdminPanel;
  window.closeAdminPanel          = closeAdminPanel;
  window.switchAdminTab           = switchAdminTab;
  window.renderAdminProductsTable = renderProductsTable;
  window.filterAdminProducts      = filterAdminProducts;
  window.openProductModal         = openProductModal;
  window.closeProductModal        = closeProductModal;
  window.onCategorySelectChange   = onCategorySelectChange;
  window.onImgPresetChange        = onImgPresetChange;
  window.updateImgPreview         = updateImgPreview;
  window.saveProductModal         = saveProductModal;
  window.deleteProduct            = deleteProduct;
  window.saveQuickPrices          = saveQuickPrices;
  window.toggleProductVisibility  = toggleProductVisibility;
  window.saveStoreConfigForm      = saveStoreConfigForm;
  window.savePromosConfig         = savePromosConfig;
  window.saveAdminPassword        = saveAdminPassword;
  window.resetToDefaultCatalog    = resetToDefaultCatalog;
  window.showAdminToast           = showAdminToast;
  window.updateCartUI             = function () {
    if (typeof window.renderPedidoUI === 'function') window.renderPedidoUI();
  };

  /* =========================================
     13. INICIALIZACIÓN
     ========================================= */
  document.addEventListener('DOMContentLoaded', () => {
    applyPromosToBanner();

    ['adminUser', 'adminPass'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('keydown', e => { if (e.key === 'Enter') adminLogin(); });
    });

    // Atajo de teclado: Ctrl + Shift + A
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        openAdminLogin();
      }
    });
  });

})();
