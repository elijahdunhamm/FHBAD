// ========================================
// FRESH HOT BREAD - MAIN JAVASCRIPT
// With Dashboard Sync + Order Form
// ========================================

// ========== API CONFIGURATION ==========
const API_URL = 'http://localhost:5000';

// ========== LOAD DYNAMIC CONTENT FROM DASHBOARD ==========
async function loadDynamicContent() {
  console.log('🔄 Loading content from dashboard...');
  
  try {
    const response = await fetch(`${API_URL}/api/content`);
    
    if (!response.ok) {
      throw new Error(`API returned status ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.success && data.content) {
      const content = data.content;
      
      // Hero Section
      const heroTitle = document.querySelector('.hero h1');
      if (heroTitle && content.hero_title) {
        heroTitle.innerHTML = content.hero_title.replace('Bread', '') + '<br><span class="highlight">Bread</span>';
      }
      
      const heroSubtitle = document.querySelector('.hero-subtitle');
      if (heroSubtitle && content.hero_subtitle) {
        heroSubtitle.textContent = content.hero_subtitle;
      }
      
      const heroDescription = document.querySelector('.hero-description');
      if (heroDescription && content.hero_description) {
        heroDescription.textContent = content.hero_description;
      }
      
      // Special Badge
      const specialLabel = document.querySelector('.special-label');
      if (specialLabel && content.special_label) {
        specialLabel.textContent = content.special_label;
      }
      
      const specialDiscount = document.querySelector('.special-discount');
      if (specialDiscount && content.special_discount) {
        specialDiscount.textContent = content.special_discount;
      }
      
      const specialToday = document.querySelector('.special-today');
      if (specialToday && content.special_text) {
        specialToday.textContent = content.special_text;
      }
      
      // Product Section
      const productName = document.querySelector('.product-header h3');
      if (productName && content.product_name) {
        productName.textContent = content.product_name;
      }
      
      const productDesc = document.querySelector('.product-desc');
      if (productDesc && content.product_description) {
        productDesc.textContent = content.product_description;
      }
      
      // Contact Info
      const contactCards = document.querySelectorAll('.contact-card');
      contactCards.forEach(function(card) {
        const title = card.querySelector('h3');
        if (!title) return;
        
        const titleText = title.textContent.trim();
        const paragraph = card.querySelector('p');
        
        if (titleText === 'Phone' && content.phone && paragraph) {
          const link = paragraph.querySelector('a');
          if (link) {
            link.textContent = content.phone;
            link.href = 'tel:' + content.phone.replace(/[^0-9+]/g, '');
          }
        }
        
        if (titleText === 'Email' && content.email && paragraph) {
          const link = paragraph.querySelector('a');
          if (link) {
            link.textContent = content.email;
            link.href = 'mailto:' + content.email;
          }
        }
        
        if (titleText === 'Hours' && content.business_hours && paragraph) {
          paragraph.innerHTML = content.business_hours;
        }
        
        if (titleText === 'Location' && content.location && paragraph) {
          paragraph.innerHTML = content.location;
        }
      });
      
      console.log('✅ Content loaded from dashboard!');
    }
  } catch (error) {
    console.warn('⚠️ Could not load from dashboard:', error.message);
  }
}

// ========== MAIN APP ==========
document.addEventListener("DOMContentLoaded", function() {
  
  // Load dynamic content
  loadDynamicContent();

  // ========== PAGE LOADER ==========
  const pageLoader = document.getElementById('page-loader');
  if (pageLoader) {
    setTimeout(function() {
      pageLoader.classList.add('loaded');
    }, 800);
  }

  // ========== NAVIGATION ==========
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.getElementById("nav-links");
  const navbar = document.getElementById("navbar");

  if (hamburger && navLinks) {
    hamburger.addEventListener("click", function(e) {
      e.preventDefault();
      e.stopPropagation();
      hamburger.classList.toggle("active");
      navLinks.classList.toggle("active");
    });
    
    navLinks.querySelectorAll("a").forEach(function(link) {
      link.addEventListener("click", function() {
        hamburger.classList.remove("active");
        navLinks.classList.remove("active");
      });
    });

    document.addEventListener("click", function(e) {
      if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
        hamburger.classList.remove("active");
        navLinks.classList.remove("active");
      }
    });
  }

  // ========== SCROLL EFFECTS ==========
  window.addEventListener("scroll", function() {
    const currentScroll = window.pageYOffset;
    
    if (navbar) {
      if (currentScroll > 50) {
        navbar.classList.add("scrolled");
      } else {
        navbar.classList.remove("scrolled");
      }
    }
    
    const backToTop = document.getElementById("back-to-top");
    if (backToTop) {
      if (currentScroll > 500) {
        backToTop.classList.add("visible");
      } else {
        backToTop.classList.remove("visible");
      }
    }
  });

  // ========== CART VARIABLES ==========
  const addToCartBtn = document.getElementById('add-to-cart-btn');
  const quantitySelect = document.getElementById('quantity');
  const cartItems = document.getElementById('cart-items');
  const cartTotal = document.getElementById('cart-total');
  const cartEmptyMsg = document.querySelector('.cart-empty');
  const selectedPriceDisplay = document.getElementById('selected-price');
  const cartToggle = document.getElementById("cart-toggle");
  const miniCart = document.getElementById("mini-cart");
  const cartClose = document.getElementById("cart-close");
  const cartOverlay = document.getElementById("cart-overlay");
  const checkoutBtn = document.getElementById("checkout-btn");
  const toast = document.getElementById("toast");
  const cartFooter = document.querySelector('.cart-footer');
  const paymentSection = document.getElementById('payment-section');

  let cart = [];
  let total = 0;
  let isProcessingPayment = false;

  // ========== TOAST ==========
  function showToast(message, isError = false) {
    if (toast) {
      const toastMessage = toast.querySelector('.toast-message');
      const toastIcon = toast.querySelector('.toast-icon');
      
      if (toastMessage) toastMessage.textContent = message;
      
      toast.style.background = isError ? '#DC2626' : '#2F855A';
      if (toastIcon) toastIcon.textContent = isError ? '✕' : '✓';
      
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 3000);
    }
  }

  // ========== UPDATE CART DISPLAY ==========
  function updateCartDisplay() {
    const cartDot = document.getElementById('cart-dot');
    if (cartDot) {
      cartDot.classList.toggle('show', cart.length > 0);
    }

    if (cartItems) {
      cartItems.innerHTML = "";
      cart.forEach(function(item) {
        const li = document.createElement('li');
        li.classList.add("cart-item");
        li.innerHTML = `
          <span>${item.quantityText}</span>
          <span class="item-price">$${item.price.toFixed(2)}</span>
          <button class="remove-btn" data-id="${item.id}" aria-label="Remove item">×</button>
        `;
        cartItems.appendChild(li);
      });
    }

    // Show/hide empty message
    if (cartEmptyMsg) {
      cartEmptyMsg.style.display = cart.length === 0 ? "block" : "none";
    }

    // Show/hide cart footer (only when items exist AND payment section is hidden)
    if (cartFooter) {
      const paymentVisible = paymentSection && paymentSection.classList.contains('active');
      cartFooter.style.display = (cart.length > 0 && !paymentVisible) ? "block" : "none";
    }

    // Update totals
    if (cartTotal) cartTotal.textContent = total.toFixed(2);
    
    const paymentTotal = document.getElementById('payment-total');
    if (paymentTotal) paymentTotal.textContent = total.toFixed(2);

    // Enable/disable checkout button
    if (checkoutBtn) {
      checkoutBtn.disabled = cart.length === 0 || isProcessingPayment;
    }
  }

  // ========== CART OPEN/CLOSE ==========
  function openCart() {
    if (miniCart) miniCart.classList.add("show");
    if (cartOverlay) cartOverlay.classList.add("show");
    document.body.classList.add("cart-open");
  }

  function closeCart() {
    if (miniCart) miniCart.classList.remove("show");
    if (cartOverlay) cartOverlay.classList.remove("show");
    document.body.classList.remove("cart-open");
    
    // Also close payment section when cart closes
    if (paymentSection) {
      paymentSection.classList.remove('active');
    }
    if (cartFooter && cart.length > 0) {
      cartFooter.style.display = 'block';
    }
  }

  // ========== ADD TO CART ==========
  if (addToCartBtn && quantitySelect) {
    addToCartBtn.addEventListener('click', function() {
      const quantityText = quantitySelect.options[quantitySelect.selectedIndex].text;
      const price = parseFloat(quantitySelect.value);

      cart.push({ 
        id: Date.now(), 
        quantityText: quantityText, 
        price: price 
      });
      total += price;
      updateCartDisplay();

      // Button feedback
      addToCartBtn.classList.add('added');
      const btnText = addToCartBtn.querySelector('.btn-text');
      const originalText = btnText ? btnText.textContent : 'Add to Order';
      if (btnText) btnText.textContent = 'Added!';
      
      showToast('Added to cart!');
      
      setTimeout(function() {
        addToCartBtn.classList.remove('added');
        if (btnText) btnText.textContent = originalText;
      }, 1500);

      setTimeout(openCart, 300);
    });
  }

  // ========== REMOVE FROM CART ==========
  if (cartItems) {
    cartItems.addEventListener("click", function(e) {
      if (e.target.classList.contains("remove-btn")) {
        const id = Number(e.target.dataset.id);
        const item = cart.find(i => i.id === id);
        
        if (item) {
          e.target.parentElement.classList.add('removing');
          setTimeout(function() {
            total -= item.price;
            cart = cart.filter(i => i.id !== id);
            updateCartDisplay();
          }, 300);
        }
      }
    });
  }

  // ========== PRICE DISPLAY UPDATE ==========
  if (quantitySelect && selectedPriceDisplay) {
    quantitySelect.addEventListener('change', function() {
      selectedPriceDisplay.textContent = parseFloat(quantitySelect.value).toFixed(2);
    });
  }

  // ========== CART TOGGLE ==========
  if (cartToggle) {
    cartToggle.addEventListener("click", function() {
      miniCart && miniCart.classList.contains("show") ? closeCart() : openCart();
    });
  }

  if (cartClose) cartClose.addEventListener("click", closeCart);
  if (cartOverlay) cartOverlay.addEventListener("click", closeCart);

  // ========== PLACE ORDER BUTTON ==========
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", function() {
      if (cart.length === 0) return;
      
      // Hide footer, show payment section
      if (cartFooter) cartFooter.style.display = 'none';
      if (paymentSection) {
        paymentSection.classList.add('active');
        paymentSection.style.display = 'block';
      }
      
      // Update payment total
      const paymentTotal = document.getElementById('payment-total');
      if (paymentTotal) paymentTotal.textContent = total.toFixed(2);
    });
  }
  
  // ========== CANCEL / BACK BUTTON ==========
  window.cancelPayment = function() {
    if (paymentSection) {
      paymentSection.classList.remove('active');
      paymentSection.style.display = 'none';
    }
    if (cartFooter && cart.length > 0) {
      cartFooter.style.display = 'block';
    }
  };
  
  // ========== SUBMIT ORDER ==========
  const paymentForm = document.getElementById('payment-form');
  if (paymentForm) {
    paymentForm.addEventListener('submit', function(e) {
      e.preventDefault();
      
      if (isProcessingPayment || cart.length === 0) return;
      
      const submitBtn = document.getElementById('submit-payment');
      const customerName = document.getElementById('customer-name').value.trim();
      const customerPhone = document.getElementById('customer-phone').value.trim();
      const customerEmail = document.getElementById('customer-email').value.trim();
      
      if (!customerName) {
        showToast('Please enter your name', true);
        return;
      }
      
      if (!customerPhone) {
        showToast('Please enter your phone number', true);
        return;
      }
      
      // Start processing
      isProcessingPayment = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner"></span> Processing...';
      }
      
      // Simulate processing (replace with actual API call later)
      setTimeout(function() {
        const orderTotal = total.toFixed(2);
        const orderItems = cart.map(item => item.quantityText).join(', ');
        
        console.log('📦 New Order:', { name: customerName, phone: customerPhone, email: customerEmail, items: orderItems, total: orderTotal });
        
        // Reset cart
        cart = [];
        total = 0;
        
        // Show success
        if (paymentSection) {
          paymentSection.innerHTML = `
            <div class="payment-success">
              <div class="success-icon">✓</div>
              <h4>Order Received!</h4>
              <p>Thank you, ${customerName}!</p>
              <p class="success-details">We'll call <strong>${customerPhone}</strong> to confirm your order and arrange pickup.</p>
              <p class="success-details" style="font-size: 0.85rem; margin-top: 12px;">Order Total: <strong>$${orderTotal}</strong></p>
              <button class="close-success-btn" onclick="location.reload()">Done</button>
            </div>
          `;
        }
        
        showToast('Order received!');
        updateCartDisplay();
        isProcessingPayment = false;
      }, 1500);
    });
  }

  // Initialize cart display
  updateCartDisplay();

  // ========== SMOOTH SCROLLING ==========
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        const navHeight = navbar ? navbar.offsetHeight : 80;
        window.scrollTo({
          top: target.getBoundingClientRect().top + window.pageYOffset - navHeight,
          behavior: 'smooth'
        });
      }
    });
  });

  // ========== FADE IN ANIMATIONS ==========
  const fadeObserver = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        fadeObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.fade-in').forEach(el => fadeObserver.observe(el));

  // ========== FAQ ACCORDION ==========
  document.querySelectorAll('.faq-item').forEach(function(detail) {
    detail.addEventListener('toggle', function() {
      if (this.open) {
        document.querySelectorAll('.faq-item').forEach(function(other) {
          if (other !== detail && other.open) other.open = false;
        });
      }
    });
  });

  // ========== GALLERY ==========
  document.querySelectorAll('.gallery-item').forEach(function(item) {
    item.addEventListener('click', function() {
      this.classList.toggle('expanded');
    });
  });

  // ========== KEYBOARD ==========
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      closeCart();
      if (hamburger) hamburger.classList.remove("active");
      if (navLinks) navLinks.classList.remove("active");
    }
  });

});