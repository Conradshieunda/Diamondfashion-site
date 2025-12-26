// products.js - Optimized for faster image loading
(() => {
  const catalogue = [
    { id: 'p1', name: 'Classic White Tee', price: 19.99, image: 'images/products/tee.jpg', category: 'clothing', description: '100% organic cotton basic tee for everyday comfort', tags: ['basic','casual','cotton'], colors: ['White','Black','Gray','Navy'], sizes: ['S','M','L','XL'], hasVariants: true },
    { id: 'p2', name: 'Everyday Denim Jacket', price: 69.00, image: 'images/products/jacket.jpg', category: 'clothing', description: 'Classic denim jacket with modern fit and durable construction', tags: ['denim','jacket','casual','outerwear'], colors: ['Blue','Black','Light Blue'], sizes: ['S','M','L','XL','XXL'], hasVariants: true },
    { id: 'p3', name: 'Minimal Leather Bag', price: 89.50, image: 'images/products/bag.jpg', category: 'accessories', description: 'Genuine leather crossbody bag with multiple compartments', tags: ['leather','bag','accessory','premium'], colors: ['Brown','Black','Tan'], sizes: ['One Size'], hasVariants: true },
    { id: 'p4', name: 'Comfort Slip-Ons', price: 49.99, image: 'images/products/shoes.jpg', category: 'shoes', description: 'Breathable casual slip-on shoes with memory foam insoles', tags: ['shoes','casual','comfort','footwear'], colors: ['White','Black','Gray','Blue'], sizes: ['6','7','8','9','10','11'], hasVariants: true },
    { id: 'p5', name: 'Sustainable Hoodie', price: 59.99, image: 'images/products/hoodie.jpg', category: 'clothing', description: 'Eco-friendly fleece hoodie made from recycled materials', tags: ['hoodie','casual','eco-friendly','warm'], colors: ['Black','Gray','Navy','Green'], sizes: ['S','M','L','XL'], hasVariants: true },
    { id: 'p6', name: 'Silk Scarf', price: 29.99, image: 'images/products/scarf.jpg', category: 'accessories', description: 'Hand-dyed silk scarf with elegant patterns', tags: ['scarf','silk','accessory','elegant'], colors: ['Red/White','Blue/Gold','Green/Pattern','Purple/Pattern'], sizes: ['One Size'], hasVariants: true },
    { id: 'p7', name: 'Elegant Summer Dress', price: 23.00, image: 'images/products/dress.jpg', category: 'clothing', description: 'Lightweight summer dress with floral pattern', tags: ['dress','summer','floral','lightweight'], colors: ['Floral Pink','Floral Blue','Floral Yellow'], sizes: ['XS','S','M','L'], hasVariants: true },
    { id: 'p8', name: 'Casual Button Shirt', price: 7.00, image: 'images/products/shirt.jpg', category: 'clothing', description: 'Comfortable cotton button-down shirt', tags: ['shirt','casual','cotton','office'], colors: ['White','Blue','Gray','Pink'], sizes: ['S','M','L','XL'], hasVariants: true },
    { id: 'p9', name: 'Leather Wallet', price: 5.00, image: 'images/products/wallet.jpg', category: 'accessories', description: 'Genuine leather wallet with multiple card slots', tags: ['wallet','leather','accessory','compact'], colors: ['Black','Brown','Tan','Red'], sizes: ['One Size'], hasVariants: true },
    { id: 'p10', name: 'Premium Sneakers', price: 30.00, image: 'images/products/sneaker.jpg', category: 'shoes', description: 'Stylish sneakers with cushioned soles', tags: ['sneakers','casual','comfort','trendy'], colors: ['White','Black','Gray','Blue/White'], sizes: ['7','8','9','10','11'], hasVariants: true },
    { id: 'p11', name: 'Classic Trousers', price: 15.00, image: 'images/products/trouser.jpg', category: 'clothing', description: 'Well-fitted trousers for formal occasions', tags: ['trousers','formal','office','smart'], colors: ['Black','Navy','Gray','Khaki'], sizes: ['28','30','32','34','36'], hasVariants: true },
    { id: 'p12', name: 'Basic T-Shirt', price: 8.00, image: 'images/products/tshirt.jpg', category: 'clothing', description: 'Essential cotton t-shirt for everyday wear', tags: ['t-shirt','basic','casual','cotton'], colors: ['White','Black','Gray','Navy','Red'], sizes: ['S','M','L','XL'], hasVariants: true }
  ];

  // expose catalogue globally for checkout and main
  window.productCatalogue = catalogue;

  function formatCurrency(v){ return '$' + Number(v || 0).toFixed(2); }
  function escapeHtml(s){ return String(s || '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

  function renderFeatured() {
    const featuredEl = document.getElementById('featuredProducts');
    if (!featuredEl) return;
    
    // Clear with minimal DOM manipulation
    featuredEl.innerHTML = '';
    const featured = catalogue.slice(0, 4);
    
    // Use DocumentFragment for batch DOM updates
    const fragment = document.createDocumentFragment();
    
    featured.forEach(p => {
      const card = document.createElement('div'); 
      card.className = 'product-card';
      card.innerHTML = `
        <div class="img-wrap">
          <img data-src="${p.image}" alt="${escapeHtml(p.name)}" loading="lazy" 
               width="240" height="240" class="img-loading" />
        </div>
        <h4>${escapeHtml(p.name)}</h4>
        <p class="description">${escapeHtml(p.description)}</p>
        <div class="product-price">${formatCurrency(p.price)}</div>
        <div class="product-tags">${p.tags.map(tag => `<span>${escapeHtml(tag)}</span>`).join('')}</div>
        <div style="margin-top:.5rem;display:flex;gap:.5rem;flex-wrap:wrap">
          <button class="btn btn-primary" type="button" onclick="addToCart('${p.id}')" aria-label="Add ${escapeHtml(p.name)} to cart">Add to cart</button>
          <button class="btn btn-secondary" type="button" onclick="addToWishlist('${p.id}')" aria-label="Add ${escapeHtml(p.name)} to wishlist">Wishlist</button>
        </div>
      `;
      fragment.appendChild(card);
    });
    
    featuredEl.appendChild(fragment);
    
    // Trigger lazy loading after DOM update
    if (window.lazyLoadImages) {
      setTimeout(window.lazyLoadImages, 0);
    }
  }

  function renderAllProducts(products = catalogue) {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;
    
    // Clear with minimal DOM manipulation
    grid.innerHTML = '';

    if (!products.length) {
      grid.innerHTML = `<div class="empty-cart-message" style="grid-column:1/-1;text-align:center"><h3>No products found</h3><p>Try adjusting your filters or search term</p><button class="btn btn-outline" onclick="resetFilters()">Reset Filters</button></div>`;
      return;
    }

    // Use DocumentFragment for batch DOM updates
    const fragment = document.createDocumentFragment();
    
    products.forEach(p => {
      const card = document.createElement('div');
      card.className = 'product-card';
      card.innerHTML = `
        <div class="img-wrap">
          <img data-src="${p.image}" alt="${escapeHtml(p.name)}" loading="lazy"
               width="240" height="240" class="img-loading" />
        </div>
        <h4>${escapeHtml(p.name)}</h4>
        <p class="description">${escapeHtml(p.description)}</p>
        <div class="product-price">${formatCurrency(p.price)}</div>
        <div class="product-tags">${p.tags.map(tag => `<span>${escapeHtml(tag)}</span>`).join('')}</div>
        <div style="margin-top:.5rem;display:flex;gap:.5rem;flex-wrap:wrap">
          <button class="btn btn-primary" type="button" onclick="addToCart('${p.id}')" aria-label="Add ${escapeHtml(p.name)} to cart">Add to cart</button>
          <button class="btn btn-secondary" type="button" onclick="addToWishlist('${p.id}')" aria-label="Add ${escapeHtml(p.name)} to wishlist">Wishlist</button>
        </div>
      `;
      fragment.appendChild(card);
    });
    
    grid.appendChild(fragment);
    
    // Trigger lazy loading after DOM update
    if (window.lazyLoadImages) {
      setTimeout(window.lazyLoadImages, 0);
    }
  }

  // Filters and search
  window.resetFilters = function() {
    const cat = document.getElementById('categoryFilter');
    const price = document.getElementById('priceFilter');
    const search = document.getElementById('searchFilter');
    const sort = document.getElementById('sortFilter');
    if (cat) cat.value = 'all';
    if (price) price.value = 'all';
    if (search) search.value = '';
    if (sort) sort.value = 'default';
    renderAllProducts();
    window.showNotification && window.showNotification('Filters reset', 'info');
  };

  function applyFilters(){
    const cat = document.getElementById('categoryFilter')?.value || 'all';
    const price = document.getElementById('priceFilter')?.value || 'all';
    const search = document.getElementById('searchFilter')?.value || '';
    const sort = document.getElementById('sortFilter')?.value || 'default';

    let items = catalogue.slice();

    if (cat !== 'all') items = items.filter(i => i.category === cat);
    if (search.trim()) {
      const term = search.toLowerCase();
      items = items.filter(i => i.name.toLowerCase().includes(term) || i.description.toLowerCase().includes(term) || i.tags.some(t => t.toLowerCase().includes(term)));
    }
    if (price !== 'all') {
      if (price === '0-50') items = items.filter(i => i.price <= 50);
      else if (price === '50-100') items = items.filter(i => i.price > 50 && i.price <= 100);
      else if (price === '100+') items = items.filter(i => i.price > 100);
    }
    if (sort !== 'default') {
      if (sort === 'price-low') items.sort((a,b) => a.price - b.price);
      if (sort === 'price-high') items.sort((a,b) => b.price - a.price);
      if (sort === 'name-asc') items.sort((a,b) => a.name.localeCompare(b.name));
    }

    renderAllProducts(items);

    const resultsCount = document.getElementById('resultsCount');
    if (resultsCount) resultsCount.textContent = `${items.length} product${items.length !== 1 ? 's' : ''} found`;
  }

  // Optimized debounce
  function debounce(fn, wait=250){ 
    let t; 
    return function(...args){ 
      clearTimeout(t); 
      t = setTimeout(() => fn(...args), wait); 
    }; 
  }

  // Optimized initialization
  document.addEventListener('DOMContentLoaded', () => {
    // Render products immediately
    renderFeatured();
    renderAllProducts();

    // Setup filters after initial render
    setTimeout(() => {
      const filterContainer = document.querySelector('.filter-controls');
      if (filterContainer && !document.getElementById('resultsCount')) {
        const resultsEl = document.createElement('div');
        resultsEl.id = 'resultsCount';
        resultsEl.style.color = 'var(--muted)';
        resultsEl.style.fontSize = '0.9rem';
        resultsEl.style.marginLeft = 'auto';
        resultsEl.textContent = `${catalogue.length} products found`;
        filterContainer.appendChild(resultsEl);
      }

      if (filterContainer && !document.getElementById('sortFilter')) {
        const sortHtml = `<select id="sortFilter" aria-label="Sort products"><option value="default">Sort by</option><option value="price-low">Price: Low to High</option><option value="price-high">Price: High to Low</option><option value="name-asc">Name: A to Z</option></select>`;
        filterContainer.insertAdjacentHTML('beforeend', sortHtml);
      }

      document.getElementById('categoryFilter')?.addEventListener('change', applyFilters);
      document.getElementById('priceFilter')?.addEventListener('change', applyFilters);
      document.getElementById('searchFilter')?.addEventListener('input', debounce(applyFilters, 300));
      document.getElementById('sortFilter')?.addEventListener('change', applyFilters);
    }, 100);
  });
})();