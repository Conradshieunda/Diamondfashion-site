// main.js - Optimized for performance - Faster navigation and image loading
(() => {
  const app = { cart: [] };

  // Debounce helper for performance
  function debounce(fn, wait = 100) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        fn(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // Mobile menu with improved accessibility - OPTIMIZED
  function setupMobileMenu() {
    const toggle = document.querySelector('.nav-toggle');
    const menu = document.querySelector('.nav-menu');
    if (!toggle || !menu) return;

    function toggleMenu() {
      const active = menu.classList.toggle('active');
      toggle.setAttribute('aria-expanded', active);
      
      // Optimized - only prevent scroll when menu is active
      if (active) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
      
      // Use requestAnimationFrame for smoother animation
      requestAnimationFrame(() => {
        toggle.style.transform = active ? 'rotate(90deg)' : 'rotate(0)';
      });
    }

    // Use passive event listener for better performance
    toggle.addEventListener('click', toggleMenu, { passive: true });

    // Close menu when clicking links - OPTIMIZED
    const navLinks = document.querySelectorAll('.nav-menu .nav-link');
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        // Only handle if menu is active
        if (menu.classList.contains('active')) {
          e.stopPropagation();
          menu.classList.remove('active');
          toggle.setAttribute('aria-expanded', 'false');
          document.body.style.overflow = '';
          requestAnimationFrame(() => {
            toggle.style.transform = 'rotate(0)';
          });
        }
      }, { passive: true });
    });

    // Close on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('active')) {
        menu.classList.remove('active');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        requestAnimationFrame(() => {
          toggle.style.transform = 'rotate(0)';
        });
      }
    });
  }

  // Cart management
  function loadCart() {
    try {
      const cartData = localStorage.getItem('diamondfashion-cart');
      app.cart = cartData ? JSON.parse(cartData) : [];
    } catch (e) {
      app.cart = [];
      console.error('Error loading cart:', e);
    }
    return app.cart;
  }

  function saveCart() {
    try {
      localStorage.setItem('diamondfashion-cart', JSON.stringify(app.cart));
    } catch (e) {
      console.error('Error saving cart:', e);
    }
    updateCartCount();
    document.dispatchEvent(new Event('cart:updated'));
  }

  function updateCartCount() {
    loadCart();
    const total = app.cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    
    const cartCounts = document.querySelectorAll('.cart-count');
    cartCounts.forEach(el => {
      el.textContent = total;
      el.style.display = total > 0 ? 'inline-flex' : 'none';
      el.setAttribute('aria-label', `${total} items in cart`);
    });
  }

  // Optimized image loading with priority loading
  function lazyLoadImages() {
    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            const src = img.getAttribute('data-src');
            if (src) {
              // Load image with priority
              img.src = src;
              
              // Remove loading class when image loads
              img.onload = () => {
                img.classList.remove('img-loading');
                img.classList.add('loaded');
              };
              
              // Handle errors
              img.onerror = () => {
                img.classList.remove('img-loading');
                console.warn('Failed to load image:', src);
              };
            }
            observer.unobserve(img);
          }
        });
      }, {
        rootMargin: '50px 0px', // Start loading images 50px before they enter viewport
        threshold: 0.01
      });

      // Observe all lazy images
      document.querySelectorAll('img[data-src]').forEach(img => {
        // Add loading placeholder
        img.classList.add('img-loading');
        imageObserver.observe(img);
      });
    } else {
      // Fallback for older browsers - load all images immediately
      document.querySelectorAll('img[data-src]').forEach(img => {
        const src = img.getAttribute('data-src');
        if (src) {
          img.src = src;
          img.classList.add('loaded');
        }
      });
    }
  }

  // Preload critical images
  function preloadCriticalImages() {
    // Preload logo and hero image if they exist
    const preloadImages = [
      'images/logo.png',
      'images/hero-fashion.jpg'
    ];
    
    preloadImages.forEach(src => {
      const img = new Image();
      img.src = src;
    });
    
    // Add loaded class to hero background after a short delay
    setTimeout(() => {
      const heroBg = document.querySelector('.hero-with-bg, .page-header');
      if (heroBg) {
        heroBg.classList.add('loaded-bg');
      }
    }, 100);
  }

  // Optimized testimonial carousel - Simplified and smaller
  function initTestimonialCarousel() {
    const track = document.getElementById('testimonialTrack');
    const list = document.getElementById('testimonialList');
    const prev = document.getElementById('testPrev');
    const next = document.getElementById('testNext');
    
    if (!track || !list) return;
    
    const items = Array.from(list.children);
    if (items.length <= 1) return; // No need for carousel with 1 item
    
    let currentIndex = 0;
    let autoSlideInterval;
    let isAnimating = false;
    
    function updateCarousel(instant = false) {
      if (isAnimating) return;
      
      const translateX = -currentIndex * 100;
      
      if (instant) {
        list.style.transform = `translateX(${translateX}%)`;
      } else {
        isAnimating = true;
        list.style.transition = 'transform 0.3s ease';
        list.style.transform = `translateX(${translateX}%)`;
        
        setTimeout(() => {
          isAnimating = false;
        }, 300);
      }
      
      // Update accessibility
      items.forEach((item, index) => {
        item.setAttribute('aria-hidden', index !== currentIndex);
        item.setAttribute('tabindex', index === currentIndex ? '0' : '-1');
      });
    }
    
    function nextSlide() {
      if (isAnimating) return;
      currentIndex = (currentIndex + 1) % items.length;
      updateCarousel();
    }
    
    function prevSlide() {
      if (isAnimating) return;
      currentIndex = (currentIndex - 1 + items.length) % items.length;
      updateCarousel();
    }
    
    // Event listeners with passive for better performance
    prev?.addEventListener('click', prevSlide, { passive: true });
    next?.addEventListener('click', nextSlide, { passive: true });
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (e.target.closest('.testimonial-slider')) {
        if (e.key === 'ArrowLeft') prevSlide();
        if (e.key === 'ArrowRight') nextSlide();
      }
    });
    
    // Touch/swipe support with passive listeners
    let touchStartX = 0;
    track.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });
    
    track.addEventListener('touchend', (e) => {
      const touchEndX = e.changedTouches[0].clientX;
      const diff = touchStartX - touchEndX;
      
      if (Math.abs(diff) > 50) {
        if (diff > 0) nextSlide();
        else prevSlide();
      }
    }, { passive: true });
    
    // Auto-slide with pause on hover
    function startAutoSlide() {
      autoSlideInterval = setInterval(nextSlide, 5000);
    }
    
    function stopAutoSlide() {
      clearInterval(autoSlideInterval);
    }
    
    const slider = document.getElementById('testimonialSlider');
    slider?.addEventListener('mouseenter', stopAutoSlide, { passive: true });
    slider?.addEventListener('mouseleave', startAutoSlide, { passive: true });
    slider?.addEventListener('focusin', stopAutoSlide, { passive: true });
    slider?.addEventListener('focusout', startAutoSlide, { passive: true });
    
    // Initialize
    updateCarousel(true);
    startAutoSlide();
    
    // Handle resize with debounce
    window.addEventListener('resize', debounce(() => updateCarousel(true), 250));
  }
  
  // Cart and wishlist functions exposed to global scope
  window.addToCart = function(productId) {
    const product = (window.productCatalogue || []).find(p => p.id === productId);
    if (!product) {
      showNotification('Product not found', 'error');
      return;
    }
    
    const cart = loadCart();
    const existingItemIndex = cart.findIndex(item => item.id === productId);
    
    if (existingItemIndex > -1) {
      // Update quantity if item already in cart
      cart[existingItemIndex].quantity = (cart[existingItemIndex].quantity || 1) + 1;
      showNotification(`${product.name} quantity updated in cart`, 'info');
    } else {
      // Add new item to cart
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: 1,
        color: product.colors?.[0] || '',
        size: product.sizes?.[0] || ''
      });
      showNotification(`${product.name} added to cart!`, 'success');
    }
    
    app.cart = cart;
    saveCart();
  };
  
  window.addToWishlist = function(productId) {
    const product = (window.productCatalogue || []).find(p => p.id === productId);
    if (!product) {
      showNotification('Product not found', 'error');
      return;
    }
    
    // Load existing wishlist
    let wishlist = [];
    try {
      wishlist = JSON.parse(localStorage.getItem('diamondfashion-wishlist') || '[]');
    } catch (e) {
      console.error('Error loading wishlist:', e);
    }
    
    // Check if already in wishlist
    const alreadyInWishlist = wishlist.some(item => item.id === productId);
    
    if (alreadyInWishlist) {
      showNotification(`${product.name} is already in your wishlist`, 'info');
    } else {
      // Add to wishlist
      wishlist.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        addedAt: new Date().toISOString()
      });
      
      localStorage.setItem('diamondfashion-wishlist', JSON.stringify(wishlist));
      showNotification(`${product.name} added to wishlist!`, 'success');
    }
  };

  // Notification system - Optimized
  window.showNotification = function(msg, type = 'info') {
    // Use requestAnimationFrame for smoother animation
    requestAnimationFrame(() => {
      // Remove existing notification
      const existing = document.querySelector('.notification');
      if (existing) existing.remove();

      // Create new notification
      const notification = document.createElement('div');
      notification.className = `notification notification-${type}`;
      notification.setAttribute('role', 'alert');
      notification.setAttribute('aria-live', 'polite');
      notification.textContent = msg;

      document.body.appendChild(notification);

      // Auto-remove
      setTimeout(() => {
        requestAnimationFrame(() => {
          notification.style.opacity = '0';
          notification.style.transform = 'translateX(100%)';
          setTimeout(() => notification.remove(), 300);
        });
      }, 3000);
    });
  };

  // Optimized initialization - Load critical functions first
  function initCriticalFunctions() {
    // Set up mobile menu first (user interaction)
    setupMobileMenu();
    
    // Update cart count (visible to user)
    updateCartCount();
    
    // Preload critical images
    preloadCriticalImages();
  }

  function initNonCriticalFunctions() {
    // Lazy load non-critical images
    lazyLoadImages();
    
    // Initialize testimonial carousel if exists (non-critical)
    if (document.getElementById('testimonialList')) {
      initTestimonialCarousel();
    }
    
    // Newsletter form (non-critical)
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
      newsletterForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const email = this.querySelector('input[name="email"]');
        const button = this.querySelector('button[type="submit"]');
        
        if (!email.value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
          showNotification('Please enter a valid email address', 'error');
          return;
        }
        
        const originalText = button.textContent;
        button.disabled = true;
        button.innerHTML = '<span class="spinner"></span>Subscribing...';
        
        // Simulate API call
        setTimeout(() => {
          button.disabled = false;
          button.textContent = 'Subscribed!';
          showNotification('Successfully subscribed to newsletter!', 'success');
          this.reset();
          
          setTimeout(() => {
            button.textContent = originalText;
          }, 2000);
        }, 1000);
      });
    }
    
    // Listen for cart updates from other tabs
    window.addEventListener('storage', (e) => {
      if (e.key === 'diamondfashion-cart') {
        updateCartCount();
      }
    });
  }

  // Optimized DOMContentLoaded handling
  document.addEventListener('DOMContentLoaded', () => {
    // Run critical functions immediately
    initCriticalFunctions();
    
    // Run non-critical functions after a short delay
    setTimeout(initNonCriticalFunctions, 100);
  });

  // Expose functions to global scope
  window.loadCart = loadCart;
  window.saveCart = saveCart;
})();