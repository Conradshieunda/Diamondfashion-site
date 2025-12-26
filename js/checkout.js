// checkout.js - Optimized for performance and responsive images
(() => {
  const CART_KEY = 'diamondfashion-cart';
  const SHIPPING = 5.99;
  const TAX_RATE = 0;
  const KES_RATE = 125;

  // Memoized functions for performance
  const formatCurrency = (v) => '$' + Number(v || 0).toFixed(2);
  const escapeHtml = (s) => {
    if (typeof s !== 'string') return '';
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  };

  function loadCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (e) {
      console.error('Error saving cart:', e);
    }
    document.dispatchEvent(new CustomEvent('cart:updated'));
  }

  // Throttled render function
  let renderTimeout;
  function scheduleRender() {
    if (renderTimeout) clearTimeout(renderTimeout);
    renderTimeout = setTimeout(renderCheckout, 50);
  }

  function renderCheckout() {
    const cart = loadCart();
    const emptyEl = document.getElementById('emptyCartMessage');
    const formEl = document.getElementById('checkoutForm');
    const orderItemsEl = document.getElementById('orderItems');
    const summaryItemsEl = document.getElementById('summaryItems');

    if (!orderItemsEl || !summaryItemsEl) return;

    if (!cart.length) {
      if (emptyEl) emptyEl.style.display = 'block';
      if (formEl) formEl.style.display = 'none';
      if (summaryItemsEl) summaryItemsEl.innerHTML = '';
      updateTotals(0);
      return;
    }

    if (emptyEl) emptyEl.style.display = 'none';
    if (formEl) formEl.style.display = 'block';

    // Clear existing content efficiently
    orderItemsEl.innerHTML = '';
    summaryItemsEl.innerHTML = '';

    // Create document fragment for batch DOM updates
    const orderFragment = document.createDocumentFragment();
    const summaryFragment = document.createDocumentFragment();

    cart.forEach((item, idx) => {
      const product = (window.productCatalogue || []).find(p => p.id === item.id) || {};
      
      // Ensure image URL is correct - fix for Organic Cotton T-Shirt
      let imageUrl = item.image || product.image || 'images/logo.png';
      // If image path doesn't start correctly, prepend the correct path
      if (imageUrl && !imageUrl.startsWith('http') && !imageUrl.startsWith('/') && !imageUrl.startsWith('images/')) {
        imageUrl = 'images/' + imageUrl;
      }
      
      // Create order item
      const orderItem = document.createElement('div');
      orderItem.className = 'order-item';
      orderItem.innerHTML = `
        <div class="order-item-content">
          <div class="order-item-image">
            <img class="order-thumb" src="${imageUrl}" 
                 alt="${escapeHtml(item.name || product.name || '')}"
                 width="80" height="80" loading="lazy" 
                 onerror="this.onerror=null; this.src='images/logo.png';" />
          </div>
          <div class="order-item-details">
            <div class="order-item-header">
              <div>
                <div class="order-item-name">${escapeHtml(item.name || product.name || '')}</div>
                <div class="item-variant" id="itemVariant-${idx}"></div>
              </div>
              <div class="order-item-price">
                <div>${formatCurrency(item.price || product.price || 0)}</div>
                <div class="quantity-controls" aria-label="Quantity controls">
                  <button class="quantity-btn" data-index="${idx}" data-op="-1" aria-label="Decrease quantity">−</button>
                  <div class="quantity-display" id="qtyDisplay-${idx}">${item.quantity || 1}</div>
                  <button class="quantity-btn" data-index="${idx}" data-op="+1" aria-label="Increase quantity">+</button>
                </div>
              </div>
            </div>
            <div class="order-item-actions" style="margin-top:.6rem;display:flex;gap:.5rem;flex-wrap:wrap;align-items:center">
              ${product.colors?.length ? createSelectHTML(product.colors, `color-${idx}`, item.color || '') : ''}
              ${product.sizes?.length ? createSelectHTML(product.sizes, `size-${idx}`, item.size || '') : ''}
              <button class="btn btn-outline" data-remove-index="${idx}" aria-label="Remove item">Remove</button>
            </div>
          </div>
        </div>
      `;
      orderFragment.appendChild(orderItem);

      // Create summary item
      const summaryItem = document.createElement('div');
      summaryItem.className = 'order-item';
      summaryItem.innerHTML = `
        <div class="summary-item-content">
          <div class="summary-item-image">
            <img class="order-thumb" src="${imageUrl}" 
                 alt="${escapeHtml(item.name || product.name || '')}"
                 width="64" height="64" loading="lazy"
                 onerror="this.onerror=null; this.src='images/logo.png';" />
          </div>
          <div class="summary-item-details">
            <div class="summary-item-name">${escapeHtml(item.name || product.name || '')}</div>
            <div class="summary-variant" id="summaryVariant-${idx}"></div>
          </div>
          <div class="summary-item-total">
            ${formatCurrency((item.price || product.price || 0) * (item.quantity || 1))}
          </div>
        </div>
      `;
      summaryFragment.appendChild(summaryItem);
    });

    orderItemsEl.appendChild(orderFragment);
    summaryItemsEl.appendChild(summaryFragment);

    // Add event listeners using event delegation
    orderItemsEl.addEventListener('click', handleOrderItemClick);
    
    // Variant select changes
    orderItemsEl.addEventListener('change', handleVariantChange);

    // Initialize variant displays
    cart.forEach((item, idx) => {
      updateVariantDisplay(idx, item);
    });

    renderTotalsFromCart(cart);
  }

  function handleOrderItemClick(e) {
    const target = e.target;
    
    // Quantity buttons
    if (target.classList.contains('quantity-btn')) {
      e.preventDefault();
      const idx = parseInt(target.getAttribute('data-index'));
      const op = parseInt(target.getAttribute('data-op'));
      updateQuantity(idx, op);
    }
    
    // Remove button
    if (target.hasAttribute('data-remove-index')) {
      e.preventDefault();
      const idx = parseInt(target.getAttribute('data-remove-index'));
      removeItem(idx);
    }
  }

  function handleVariantChange(e) {
    const target = e.target;
    if (target.classList.contains('variant-select')) {
      const id = target.id;
      const match = id.match(/(color|size)-(\d+)/);
      if (match) {
        const [, type, idx] = match;
        const cart = loadCart();
        if (cart[idx]) {
          cart[idx][type] = target.value;
          saveCart(cart);
          updateVariantDisplay(idx, cart[idx]);
          renderTotalsFromCart(cart);
        }
      }
    }
  }

  function updateQuantity(idx, op) {
    const cart = loadCart();
    if (cart[idx]) {
      cart[idx].quantity = Math.max(1, (cart[idx].quantity || 1) + op);
      saveCart(cart);
      scheduleRender();
      window.showNotification?.('Cart updated', 'info');
    }
  }

  function removeItem(idx) {
    const cart = loadCart();
    if (cart[idx]) {
      const itemName = cart[idx].name;
      cart.splice(idx, 1);
      saveCart(cart);
      scheduleRender();
      window.showNotification?.(`${itemName} removed from cart`, 'info');
    }
  }

  function updateVariantDisplay(idx, item) {
    const parts = [];
    if (item.color) parts.push(`Color: ${escapeHtml(item.color)}`);
    if (item.size) parts.push(`Size: ${escapeHtml(item.size)}`);
    const text = parts.join(' • ');
    
    const variantEl = document.getElementById(`itemVariant-${idx}`);
    const summaryEl = document.getElementById(`summaryVariant-${idx}`);
    const qtyEl = document.getElementById(`qtyDisplay-${idx}`);
    
    if (variantEl) variantEl.textContent = text;
    if (summaryEl) summaryEl.textContent = text;
    if (qtyEl) qtyEl.textContent = item.quantity || 1;
  }

  function renderTotalsFromCart(cart) {
    const subtotal = cart.reduce((sum, item) => {
      return sum + ((item.price || 0) * (item.quantity || 1));
    }, 0);
    updateTotals(subtotal);
  }

  function updateTotals(subtotal) {
    const tax = subtotal * TAX_RATE;
    const grand = subtotal + SHIPPING + tax;
    
    const updateElement = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };
    
    updateElement('subtotal', formatCurrency(subtotal));
    updateElement('tax', formatCurrency(tax));
    updateElement('grandTotal', formatCurrency(grand));
    updateElement('summarySubtotal', formatCurrency(subtotal));
    updateElement('summaryTax', formatCurrency(tax));
    updateElement('summaryGrandTotal', formatCurrency(grand));
    updateElement('usdTotal', formatCurrency(grand));
    
    const mpesaEl = document.getElementById('mpesaTotal');
    if (mpesaEl) {
      mpesaEl.textContent = `Ksh ${Math.round(grand * KES_RATE).toLocaleString()}`;
    }
  }

  function createSelectHTML(opts = [], id, selected = '') {
    const options = opts.map(opt => {
      const isSelected = String(opt) === String(selected);
      return `<option value="${escapeHtml(opt)}" ${isSelected ? 'selected' : ''}>${escapeHtml(opt)}</option>`;
    }).join('');
    
    return `<select id="${id}" class="variant-select" aria-label="${escapeHtml(id)}">${options}</select>`;
  }

  // Initialize
  document.addEventListener('DOMContentLoaded', () => {
    renderCheckout();
    
    const form = document.getElementById('checkoutForm');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const cart = loadCart();
        
        if (!cart.length) {
          window.showNotification?.('Your cart is empty', 'error');
          return;
        }

        // Validate required fields
        const requiredFields = ['firstName', 'lastName', 'checkoutEmail', 'phone', 'address', 'city', 'state', 'zipCode', 'country'];
        const missingFields = requiredFields.filter(fieldId => {
          const field = document.getElementById(fieldId);
          return field && !field.value.trim();
        });

        if (missingFields.length > 0) {
          window.showNotification?.('Please fill in all required fields', 'error');
          missingFields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) field.classList.add('invalid');
          });
          return;
        }

        // Validate variants for products that have them
        const missingVariants = cart.some(item => {
          const product = (window.productCatalogue || []).find(p => p.id === item.id) || {};
          if (product.hasVariants) {
            return (product.colors?.length && !item.color) || 
                   (product.sizes?.length && !item.size);
          }
          return false;
        });

        if (missingVariants) {
          window.showNotification?.('Please select color/size for all items', 'error');
          return;
        }

        // Process order
        window.showNotification?.('Order placed successfully! Thank you.', 'success');
        
        setTimeout(() => {
          localStorage.removeItem(CART_KEY);
          document.dispatchEvent(new CustomEvent('cart:updated'));
          window.location.href = 'index.html';
        }, 1500);
      });
    }
  });

  // Listen for cart updates
  document.addEventListener('cart:updated', scheduleRender);
  
  window.addEventListener('storage', (e) => {
    if (e.key === CART_KEY) {
      scheduleRender();
    }
  });
})();