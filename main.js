// Main Application Script for R&V Outfit Studio

document.addEventListener('DOMContentLoaded', () => {
  
  // 1. Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // State Management
  const state = {
    filters: {
      search: '',
      fabric: 'all',
      pattern: 'all'
    },
    sort: 'default',
    quizAnswers: {
      fabric: '',
      pattern: ''
    },
    currentSlide: 0,
    lookbookPosition: 0
  };

  // DOM Elements
  const navbar = document.querySelector('.navbar');
  const mobileToggle = document.querySelector('.mobile-menu-toggle');
  const mobileClose = document.querySelector('.mobile-menu-close');
  const mobileOverlay = document.querySelector('.mobile-nav-overlay');
  
  const heroSlides = document.querySelectorAll('.showcase-slide');
  const heroDots = document.querySelectorAll('.slider-dot');
  const prevSlideBtn = document.querySelector('.prev-slide');
  const nextSlideBtn = document.querySelector('.next-slide');

  const catalogGrid = document.getElementById('catalog-grid');
  const catalogEmpty = document.getElementById('catalog-empty');
  const searchInput = document.getElementById('catalog-search');
  const searchClear = document.getElementById('search-clear-btn');
  const fabricPills = document.getElementById('fabric-pills');
  const patternPills = document.getElementById('pattern-pills');
  const sortSelect = document.getElementById('catalog-sort-select');
  const resultsCount = document.getElementById('catalog-results-count');
  const activeFiltersRow = document.querySelector('.active-filters-row');
  const activePillsList = document.getElementById('active-pills-list');
  const clearFiltersBtn = document.getElementById('btn-clear-filters');
  const resetEmptyBtn = document.getElementById('btn-reset-empty-filters');

  const modal = document.getElementById('product-modal');
  const modalClose = document.querySelector('.modal-close');
  const modalBody = document.getElementById('modal-product-details');

  // ==========================================
  // STICKY NAVBAR
  // ==========================================
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // ==========================================
  // MOBILE NAVIGATION
  // ==========================================
  const toggleMobileMenu = (open) => {
    if (open) {
      mobileOverlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    } else {
      mobileOverlay.classList.remove('open');
      document.body.style.overflow = '';
    }
  };

  mobileToggle.addEventListener('click', () => toggleMobileMenu(true));
  mobileClose.addEventListener('click', () => toggleMobileMenu(false));
  mobileOverlay.addEventListener('click', (e) => {
    if (e.target === mobileOverlay) toggleMobileMenu(false);
  });
  
  // Close mobile nav when clicking a link
  document.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', () => toggleMobileMenu(false));
  });


  // ==========================================
  // HERO SLIDER
  // ==========================================
  const updateHeroSlider = (index) => {
    heroSlides.forEach(slide => slide.classList.remove('active'));
    heroDots.forEach(dot => dot.classList.remove('active'));
    
    // Wrap around logic
    let targetIndex = index;
    if (index >= heroSlides.length) targetIndex = 0;
    if (index < 0) targetIndex = heroSlides.length - 1;
    
    state.currentSlide = targetIndex;
    heroSlides[targetIndex].classList.add('active');
    heroDots[targetIndex].classList.add('active');
  };

  if (prevSlideBtn && nextSlideBtn) {
    prevSlideBtn.addEventListener('click', () => updateHeroSlider(state.currentSlide - 1));
    nextSlideBtn.addEventListener('click', () => updateHeroSlider(state.currentSlide + 1));
    
    heroDots.forEach((dot, index) => {
      dot.addEventListener('click', () => updateHeroSlider(index));
    });
    
    // Auto-rotate hero slider
    setInterval(() => {
      updateHeroSlider(state.currentSlide + 1);
    }, 6000);
  }


  // ==========================================
  // DYNAMIC LOOKBOOK SHOWCASE
  // ==========================================
  const initLookbook = () => {
    const lookbookTrack = document.querySelector('.lookbook-track');
    if (!lookbookTrack) return;

    // Pick 5 visually distinct items for lookbook
    const lookbookIds = [452897295, 475442776, 452897881, 475452087, 464161282];
    const lookbookItems = CATALOG.filter(item => lookbookIds.includes(item.id));

    lookbookTrack.innerHTML = lookbookItems.map((item, index) => `
      <div class="lookbook-card" data-product-id="${item.id}">
        <img src="${item.image_url}" alt="${item.name}">
        <div class="lookbook-overlay">
          <span class="lookbook-tag">${item.fabric_type} • ${item.pattern}</span>
          <h3>${item.name}</h3>
          <span class="lookbook-price">₹${item.price}</span>
        </div>
      </div>
    `).join('');

    // Lookbook Interaction - Drag & Scroll
    const prevLookbookBtn = document.querySelector('.prev-lookbook');
    const nextLookbookBtn = document.querySelector('.next-lookbook');
    let scrollAmount = 0;

    const slideLookbook = (direction) => {
      const cardWidth = 320 + 24; // Width + Gap
      const containerWidth = lookbookTrack.parentElement.clientWidth;
      const maxScroll = lookbookTrack.scrollWidth - containerWidth;
      
      if (direction === 'next') {
        scrollAmount = Math.min(scrollAmount + cardWidth, maxScroll);
      } else {
        scrollAmount = Math.max(scrollAmount - cardWidth, 0);
      }
      
      lookbookTrack.style.transform = `translateX(-${scrollAmount}px)`;
    };

    if (prevLookbookBtn && nextLookbookBtn) {
      prevLookbookBtn.addEventListener('click', () => slideLookbook('prev'));
      nextLookbookBtn.addEventListener('click', () => slideLookbook('next'));
    }

    // Modal quickview link for lookbook cards
    lookbookTrack.addEventListener('click', (e) => {
      const card = e.target.closest('.lookbook-card');
      if (card) {
        const id = parseInt(card.getAttribute('data-product-id'));
        openProductModal(id);
      }
    });
  };

  initLookbook();


  // ==========================================
  // STYLING FINDER (QUIZ)
  // ==========================================
  const quizSteps = document.querySelectorAll('.quiz-step');
  const quizIndicators = document.querySelectorAll('.quiz-step-dot');
  
  const setQuizStep = (stepNumber) => {
    quizSteps.forEach(step => step.classList.remove('active'));
    quizIndicators.forEach(ind => ind.classList.remove('active'));
    
    document.getElementById(`quiz-step-${stepNumber}`).classList.add('active');
    for (let i = 0; i < stepNumber; i++) {
      if (quizIndicators[i]) quizIndicators[i].classList.add('active');
    }
  };

  // Option selection
  document.querySelectorAll('.quiz-option-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-key');
      const val = btn.getAttribute('data-value');
      
      // Clear previous selection in the same step
      btn.parentElement.querySelectorAll('.quiz-option-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      
      state.quizAnswers[key] = val;
      
      // Go to next step after brief delay for animation feel
      setTimeout(() => {
        const currentStep = parseInt(btn.closest('.quiz-step').id.split('-').pop());
        if (currentStep === 1) {
          setQuizStep(2);
        } else if (currentStep === 2) {
          renderQuizResults();
          setQuizStep(3);
        }
      }, 350);
    });
  });

  // Quiz Results Logic
  const renderQuizResults = () => {
    const resultsContainer = document.getElementById('quiz-recommended-items');
    if (!resultsContainer) return;

    const { fabric, pattern } = state.quizAnswers;
    
    // Find closest matches
    // Priority 1: matches both fabric type and pattern
    // Priority 2: matches fabric type
    // Priority 3: matches pattern
    let matches = CATALOG.filter(item => item.fabric_type === fabric && item.pattern === pattern);
    
    if (matches.length === 0) {
      matches = CATALOG.filter(item => item.fabric_type === fabric);
    }
    if (matches.length === 0) {
      matches = CATALOG.filter(item => item.pattern === pattern);
    }
    if (matches.length === 0) {
      matches = CATALOG.slice(0, 2); // Default fallback
    }

    // Limit to 2 matches for lookbook aesthetic
    const selectedMatches = matches.slice(0, 2);

    resultsContainer.innerHTML = selectedMatches.map(item => `
      <div class="recommended-card" data-product-id="${item.id}">
        <img src="${item.image_url}" alt="${item.name}">
        <h4>${item.name}</h4>
        <div class="recommended-price-row">
          <span class="recommended-price">₹${item.price}</span>
          <button class="btn btn-primary" style="padding: 6px 12px; font-size: 0.75rem;">View</button>
        </div>
      </div>
    `).join('');

    // Attach click listeners to recommendations
    resultsContainer.querySelectorAll('.recommended-card').forEach(card => {
      card.addEventListener('click', () => {
        const id = parseInt(card.getAttribute('data-product-id'));
        openProductModal(id);
      });
    });
  };

  // Restart Quiz
  const restartQuizBtn = document.querySelector('.btn-restart-quiz');
  if (restartQuizBtn) {
    restartQuizBtn.addEventListener('click', () => {
      state.quizAnswers = { fabric: '', pattern: '' };
      document.querySelectorAll('.quiz-option-btn').forEach(btn => btn.classList.remove('selected'));
      setQuizStep(1);
    });
  }


  // ==========================================
  // CATALOG RENDERING, SEARCH & FILTERS
  // ==========================================
  
  // Render products grid
  const renderCatalogGrid = (items) => {
    if (!catalogGrid) return;
    
    if (items.length === 0) {
      catalogGrid.style.display = 'none';
      catalogEmpty.style.display = 'block';
      resultsCount.textContent = '0 products';
      return;
    }

    catalogGrid.style.display = 'grid';
    catalogEmpty.style.display = 'none';
    resultsCount.textContent = `Showing ${items.length} product${items.length > 1 ? 's' : ''}`;

    catalogGrid.innerHTML = items.map(item => {
      // Badges
      const fabricBadge = item.fabric_type;
      const discountBadge = item.discount ? `<div class="discount-badge">${item.discount}% OFF</div>` : '';
      
      // Star Rating HTML
      const starRating = item.rating 
        ? `<div class="product-rating">
             <i data-lucide="star" style="fill: #C5A880; width:14px; height:14px;"></i>
             <span>${item.rating}</span>
             <span class="product-rating-count">(${item.rating_count})</span>
           </div>`
        : `<div class="product-rating"><span class="product-rating-count">New Arrival</span></div>`;

      // Price Formatting
      const origPriceHtml = item.original_price ? `<span class="original-price">₹${item.original_price}</span>` : '';

      return `
        <div class="product-card reveal-on-scroll" data-product-id="${item.id}">
          <div class="product-image-wrapper">
            <span class="product-tag-badge">${fabricBadge}</span>
            ${discountBadge}
            <img src="${item.image_url}" alt="${item.name}" loading="lazy">
            <div class="product-overlay-actions">
              <button class="btn btn-quick-view">
                <i data-lucide="eye" style="width:16px; height:16px;"></i>
                <span>Quick View</span>
              </button>
            </div>
          </div>
          <div class="product-info-wrapper">
            <div class="product-meta-row">
              <span class="product-category-text">${item.pattern}</span>
              ${starRating}
            </div>
            <h3 class="product-title">${item.name}</h3>
            <div class="product-price-row">
              <span class="current-price">₹${item.price}</span>
              ${origPriceHtml}
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Re-initialize icons inside dynamic elements
    if (typeof lucide !== 'undefined') {
      lucide.createIcons({
        attrs: {
          style: 'stroke-width: 2px;'
        }
      });
    }

    // Attach Click Event listeners to the product cards
    catalogGrid.querySelectorAll('.product-card').forEach(card => {
      card.addEventListener('click', (e) => {
        // Quick view or clicking anywhere on card opens modal
        const id = parseInt(card.getAttribute('data-product-id'));
        openProductModal(id);
      });
    });

    // Scroll reveal binding for new cards
    handleScrollReveal();
  };

  // Search Logic
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.filters.search = e.target.value.toLowerCase().trim();
      
      // Toggle clear button
      if (state.filters.search) {
        searchClear.style.display = 'block';
      } else {
        searchClear.style.display = 'none';
      }
      
      applyCatalogFilters();
    });

    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      state.filters.search = '';
      searchClear.style.display = 'none';
      applyCatalogFilters();
    });
  }

  // Filter Pills Logic
  const handlePillClick = (pillsContainer, filterKey) => {
    pillsContainer.addEventListener('click', (e) => {
      const pill = e.target.closest('.pill');
      if (!pill) return;

      pillsContainer.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');

      state.filters[filterKey] = pill.getAttribute('data-filter');
      applyCatalogFilters();
    });
  };

  if (fabricPills) handlePillClick(fabricPills, 'fabric');
  if (patternPills) handlePillClick(patternPills, 'pattern');

  // Apply Search, Filters, and Sorting to Catalog
  const applyCatalogFilters = () => {
    let filtered = [...CATALOG];

    // 1. Search Query
    if (state.filters.search) {
      const q = state.filters.search;
      filtered = filtered.filter(item => 
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.fabric_type.toLowerCase().includes(q) ||
        item.pattern.toLowerCase().includes(q)
      );
    }

    // 2. Fabric Filter
    if (state.filters.fabric !== 'all') {
      filtered = filtered.filter(item => item.fabric_type === state.filters.fabric);
    }

    // 3. Pattern Filter
    if (state.filters.pattern !== 'all') {
      filtered = filtered.filter(item => item.pattern === state.filters.pattern);
    }

    // 4. Sort
    if (state.sort === 'price-low') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (state.sort === 'price-high') {
      filtered.sort((a, b) => b.price - a.price);
    } else if (state.sort === 'rating') {
      filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }

    // Render Grid
    renderCatalogGrid(filtered);
    updateActiveFiltersDisplay();
  };

  // Update Active Filters Row
  const updateActiveFiltersDisplay = () => {
    if (!activeFiltersRow) return;

    const { fabric, pattern, search } = state.filters;
    const activeFilters = [];

    if (fabric !== 'all') activeFilters.push({ key: 'fabric', label: `Fabric: ${fabric}` });
    if (pattern !== 'all') activeFilters.push({ key: 'pattern', label: `Style: ${pattern}` });
    if (search) activeFilters.push({ key: 'search', label: `Search: "${search}"` });

    if (activeFilters.length > 0) {
      activeFiltersRow.style.display = 'flex';
      activePillsList.innerHTML = activeFilters.map(filter => `
        <div class="active-pill">
          <span>${filter.label}</span>
          <button class="remove-filter-pill" data-key="${filter.key}"><i data-lucide="x" style="width:12px; height:12px; stroke: #FFFFFF;"></i></button>
        </div>
      `).join('');
      
      // Re-create icons for active tags
      if (typeof lucide !== 'undefined') {
        lucide.createIcons();
      }

      // Attach remove events
      activePillsList.querySelectorAll('.remove-filter-pill').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const key = btn.getAttribute('data-key');
          resetFilter(key);
        });
      });
    } else {
      activeFiltersRow.style.display = 'none';
    }
  };

  // Reset a specific filter
  const resetFilter = (key) => {
    if (key === 'search') {
      searchInput.value = '';
      state.filters.search = '';
      searchClear.style.display = 'none';
    } else if (key === 'fabric') {
      state.filters.fabric = 'all';
      fabricPills.querySelectorAll('.pill').forEach(p => {
        p.classList.remove('active');
        if (p.getAttribute('data-filter') === 'all') p.classList.add('active');
      });
    } else if (key === 'pattern') {
      state.filters.pattern = 'all';
      patternPills.querySelectorAll('.pill').forEach(p => {
        p.classList.remove('active');
        if (p.getAttribute('data-filter') === 'all') p.classList.add('active');
      });
    }
    applyCatalogFilters();
  };

  // Reset all filters
  const resetAllFilters = () => {
    searchInput.value = '';
    state.filters = { search: '', fabric: 'all', pattern: 'all' };
    searchClear.style.display = 'none';
    
    fabricPills.querySelectorAll('.pill').forEach(p => {
      p.classList.remove('active');
      if (p.getAttribute('data-filter') === 'all') p.classList.add('active');
    });

    patternPills.querySelectorAll('.pill').forEach(p => {
      p.classList.remove('active');
      if (p.getAttribute('data-filter') === 'all') p.classList.add('active');
    });

    applyCatalogFilters();
  };

  if (clearFiltersBtn) clearFiltersBtn.addEventListener('click', resetAllFilters);
  if (resetEmptyBtn) resetEmptyBtn.addEventListener('click', resetAllFilters);

  // Sort Selection
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      state.sort = e.target.value;
      applyCatalogFilters();
    });
  }

  // Footer / Navbar quick filter link hooks
  document.querySelectorAll('.catalog-filter-link').forEach(link => {
    link.addEventListener('click', (e) => {
      const type = link.getAttribute('data-type'); // 'fabric' or 'pattern'
      const val = link.getAttribute('data-val');
      
      resetAllFilters();
      
      state.filters[type] = val;
      
      // Update pills active classes
      const container = type === 'fabric' ? fabricPills : patternPills;
      container.querySelectorAll('.pill').forEach(p => {
        p.classList.remove('active');
        if (p.getAttribute('data-filter') === val) p.classList.add('active');
      });
      
      applyCatalogFilters();
    });
  });

  // Render initial list
  renderCatalogGrid(CATALOG);


  // ==========================================
  // DETAIL VIEW MODAL
  // ==========================================
  const openProductModal = (id) => {
    const product = CATALOG.find(item => item.id === id);
    if (!product) return;

    const discountHtml = product.discount ? `<span class="modal-discount">${product.discount}% OFF</span>` : '';
    const originalPriceHtml = product.original_price ? `<span class="modal-price-original">₹${product.original_price}</span>` : '';
    
    // Ratings stars creation
    let starsHtml = '';
    const rating = product.rating || 4.2;
    const roundedRating = Math.round(rating);
    for (let i = 1; i <= 5; i++) {
      starsHtml += `<i data-lucide="star" style="width: 16px; height: 16px; ${i <= roundedRating ? 'fill: #C5A880; stroke: #C5A880;' : 'color: #D3D3D3;'}"></i>`;
    }

    modalBody.innerHTML = `
      <div class="modal-visual-pane">
        <img src="${product.image_url}" alt="${product.name}">
      </div>
      <div class="modal-info-pane">
        <span class="modal-category">${product.fabric_type} • ${product.pattern}</span>
        <h2 class="modal-title">${product.name}</h2>
        
        <div class="modal-review-bar">
          <div class="modal-rating-stars">${starsHtml}</div>
          <span class="modal-rating-num">${rating}</span>
          <span class="modal-review-count">(${product.rating_count || 120} Verified Reviews)</span>
        </div>

        <div class="modal-price-card">
          <span class="modal-price-current">₹${product.price}</span>
          ${originalPriceHtml}
          ${discountHtml}
        </div>

        <p class="modal-description">${product.description}</p>

        <div class="modal-specs-list">
          <div class="spec-row">
            <span class="spec-name">Fabric Type</span>
            <span class="spec-val">${product.fabric_type} Spec</span>
          </div>
          <div class="spec-row">
            <span class="spec-name">Sleeve</span>
            <span class="spec-val">${product.sleeve}</span>
          </div>
          <div class="spec-row">
            <span class="spec-name">Pattern Style</span>
            <span class="spec-val">${product.pattern} design</span>
          </div>
          <div class="spec-row">
            <span class="spec-name">Care</span>
            <span class="spec-val">Gentle Machine Wash, Cold water</span>
          </div>
        </div>

        <div class="modal-sizes-box">
          <span class="sizes-label">Available Sizes</span>
          <div class="sizes-grid">
            <div class="size-circle">M</div>
            <div class="size-circle selected">L</div>
            <div class="size-circle">XL</div>
          </div>
        </div>

        <a href="${product.product_url}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-modal-checkout">
          <i data-lucide="shopping-bag" style="width:20px; height:20px;"></i>
          <span>Secure Checkout on Meesho</span>
          <i data-lucide="chevron-right" style="width:16px; height:16px;"></i>
        </a>
      </div>
    `;

    // Initialize lucide inside modal
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }

    // Modal size selectors click handler
    modalBody.querySelectorAll('.size-circle').forEach(circle => {
      circle.addEventListener('click', () => {
        modalBody.querySelectorAll('.size-circle').forEach(c => c.classList.remove('selected'));
        circle.classList.add('selected');
      });
    });

    // Open Modal
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeProductModal = () => {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  };

  if (modalClose) {
    modalClose.addEventListener('click', closeProductModal);
  }
  
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeProductModal();
  });

  // ESC key to close modal
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeProductModal();
      toggleMobileMenu(false);
    }
  });


  // ==========================================
  // FAQ ACCORDION
  // ==========================================
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const trigger = item.querySelector('.faq-trigger');
    const content = item.querySelector('.faq-content');
    
    trigger.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      
      // Close all other items
      faqItems.forEach(otherItem => {
        otherItem.classList.remove('active');
        otherItem.querySelector('.faq-content').style.maxHeight = null;
      });
      
      if (!isActive) {
        item.classList.add('active');
        content.style.maxHeight = content.scrollHeight + 'px';
      }
    });
  });


  // ==========================================
  // SCROLL REVEAL ANIMATIONS
  // ==========================================
  function handleScrollReveal() {
    const revealElements = document.querySelectorAll('.reveal-on-scroll');
    const windowHeight = window.innerHeight;
    
    revealElements.forEach(el => {
      const elementTop = el.getBoundingClientRect().top;
      const elementVisibleThreshold = 100;
      
      if (elementTop < windowHeight - elementVisibleThreshold) {
        el.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', handleScrollReveal);
  // Trigger once initially
  setTimeout(handleScrollReveal, 300);

});
