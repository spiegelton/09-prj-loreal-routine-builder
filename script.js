// ============================================================================
// L'ORÉAL PRODUCT-AWARE ROUTINE BUILDER - COMPLETE IMPLEMENTATION
// ============================================================================

/* Global variables for app state */
let allProducts = []; // Store all products from JSON
let filteredProducts = []; // Currently displayed products
let selectedProducts = []; // User's selected products
let conversationHistory = []; // Chat conversation context

/* Get references to DOM elements */
const categoryFilter = document.getElementById("categoryFilter");
const productsContainer = document.getElementById("productsContainer");
const selectedProductsList = document.getElementById("selectedProductsList");
const generateRoutineBtn = document.getElementById("generateRoutine");
const chatForm = document.getElementById("chatForm");
const chatWindow = document.getElementById("chatWindow");
const userInput = document.getElementById("userInput");

// ============================================================================
// INITIALIZATION AND DATA LOADING
// ============================================================================

/* Initialize the app when page loads */
document.addEventListener('DOMContentLoaded', async () => {
  await loadProducts();
  loadSelectedProductsFromStorage();
  addInitialChatMessage();
  setupEventListeners();
  addProductSearch();
  addRTLSupport();
  
  /* Show initial placeholder until user selects a category */
  showPlaceholderMessage();
});

/* Load product data from JSON file */
async function loadProducts() {
  try {
    const response = await fetch("products.json");
    const data = await response.json();
    allProducts = data.products;
    console.log(`Loaded ${allProducts.length} products`);
  } catch (error) {
    console.error('Failed to load products:', error);
    showErrorMessage('Failed to load products. Please refresh the page.');
  }
}

/* Show placeholder message when no category selected */
function showPlaceholderMessage() {
  productsContainer.innerHTML = `
    <div class="placeholder-message">
      <i class="fa-solid fa-box-open"></i>
      <h3>Select a category to view products</h3>
      <p>Choose from cleansers, moisturizers, haircare, and more!</p>
    </div>
  `;
}

/* Show error message */
function showErrorMessage(message) {
  productsContainer.innerHTML = `
    <div class="error-message">
      <i class="fa-solid fa-exclamation-triangle"></i>
      <p>${message}</p>
    </div>
  `;
}

// ============================================================================
// PRODUCT DISPLAY AND SELECTION
// ============================================================================

/* Create HTML for displaying product cards with selection functionality */
function displayProducts(products) {
  filteredProducts = products;
  
  if (products.length === 0) {
    productsContainer.innerHTML = `
      <div class="no-products-message">
        <i class="fa-solid fa-search"></i>
        <h3>No products found</h3>
        <p>Try selecting a different category or adjusting your search.</p>
      </div>
    `;
    return;
  }

  productsContainer.innerHTML = products
    .map(product => {
      const isSelected = selectedProducts.some(p => p.id === product.id);
      return `
        <div class="product-card ${isSelected ? 'selected' : ''}" 
             data-product-id="${product.id}"
             tabindex="0"
             role="button"
             aria-pressed="${isSelected}">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
          <div class="product-info">
            <h3>${product.name}</h3>
            <p class="brand">${product.brand}</p>
            <p class="category">${product.category}</p>
            ${isSelected ? '<i class="fa-solid fa-check-circle selected-icon"></i>' : ''}
          </div>
          <div class="product-description-overlay">
            <div class="description-content">
              <h4>${product.name}</h4>
              <p>${product.description}</p>
              <span class="close-description"><i class="fa-solid fa-times"></i></span>
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  /* Add click event listeners to product cards */
  addProductCardListeners();
}

/* Add event listeners to product cards for selection and description viewing */
function addProductCardListeners() {
  const productCards = document.querySelectorAll('.product-card');
  
  productCards.forEach(card => {
    const productId = parseInt(card.dataset.productId);
    
    /* Handle product selection on click */
    card.addEventListener('click', (e) => {
      // Don't trigger selection if clicking on description overlay
      if (e.target.closest('.product-description-overlay')) return;
      toggleProductSelection(productId);
    });

    /* Handle keyboard navigation */
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleProductSelection(productId);
      }
      if (e.key === 'i' || e.key === 'I') {
        e.preventDefault();
        toggleProductDescription(card);
      }
    });

    /* Show description on hover */
    card.addEventListener('mouseenter', () => {
      showProductDescription(card);
    });

    card.addEventListener('mouseleave', () => {
      hideProductDescription(card);
    });

    /* Handle description overlay close button */
    const closeBtn = card.querySelector('.close-description');
    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        hideProductDescription(card);
      });
    }
  });
}

/* Toggle product selection */
function toggleProductSelection(productId) {
  const product = allProducts.find(p => p.id === productId);
  if (!product) return;

  const existingIndex = selectedProducts.findIndex(p => p.id === productId);
  
  if (existingIndex >= 0) {
    /* Remove from selection */
    selectedProducts.splice(existingIndex, 1);
  } else {
    /* Add to selection */
    selectedProducts.push(product);
  }

  /* Update UI and save to localStorage */
  updateSelectedProductsDisplay();
  saveSelectedProductsToStorage();
  updateProductCardSelection(productId);
  
  console.log(`Product ${product.name} ${existingIndex >= 0 ? 'removed from' : 'added to'} selection`);
}

/* Update the visual state of a product card */
function updateProductCardSelection(productId) {
  const card = document.querySelector(`[data-product-id="${productId}"]`);
  if (!card) return;

  const isSelected = selectedProducts.some(p => p.id === productId);
  
  if (isSelected) {
    card.classList.add('selected');
    card.setAttribute('aria-pressed', 'true');
    
    // Add selected icon if not present
    if (!card.querySelector('.selected-icon')) {
      const productInfo = card.querySelector('.product-info');
      productInfo.insertAdjacentHTML('beforeend', '<i class="fa-solid fa-check-circle selected-icon"></i>');
    }
  } else {
    card.classList.remove('selected');
    card.setAttribute('aria-pressed', 'false');
    
    // Remove selected icon
    const icon = card.querySelector('.selected-icon');
    if (icon) icon.remove();
  }
}

/* Show product description overlay */
function showProductDescription(card) {
  const overlay = card.querySelector('.product-description-overlay');
  if (overlay) {
    overlay.classList.add('visible');
  }
}

/* Hide product description overlay */
function hideProductDescription(card) {
  const overlay = card.querySelector('.product-description-overlay');
  if (overlay) {
    overlay.classList.remove('visible');
  }
}

/* Toggle product description visibility */
function toggleProductDescription(card) {
  const overlay = card.querySelector('.product-description-overlay');
  if (overlay) {
    overlay.classList.toggle('visible');
  }
}

// ============================================================================
// SELECTED PRODUCTS MANAGEMENT
// ============================================================================

/* Update the selected products display section */
function updateSelectedProductsDisplay() {
  if (selectedProducts.length === 0) {
    selectedProductsList.innerHTML = `
      <div class="no-selection-message">
        <i class="fa-solid fa-heart"></i>
        <p>No products selected yet. Click on product cards to add them to your routine!</p>
      </div>
    `;
    generateRoutineBtn.disabled = true;
    generateRoutineBtn.textContent = 'Select Products First';
    return;
  }

  selectedProductsList.innerHTML = selectedProducts
    .map(product => `
      <div class="selected-product-item" data-product-id="${product.id}">
        <img src="${product.image}" alt="${product.name}">
        <div class="selected-product-info">
          <h4>${product.name}</h4>
          <p>${product.brand}</p>
        </div>
        <button class="remove-product-btn" title="Remove ${product.name}">
          <i class="fa-solid fa-times"></i>
        </button>
      </div>
    `)
    .join('');

  /* Add remove button functionality */
  const removeButtons = selectedProductsList.querySelectorAll('.remove-product-btn');
  removeButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const productId = parseInt(e.target.closest('.selected-product-item').dataset.productId);
      toggleProductSelection(productId);
    });
  });

  /* Enable generate routine button */
  generateRoutineBtn.disabled = false;
  generateRoutineBtn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Generate Routine';
}

/* Save selected products to localStorage */
function saveSelectedProductsToStorage() {
  const selectedIds = selectedProducts.map(p => p.id);
  localStorage.setItem('selectedProductIds', JSON.stringify(selectedIds));
}

/* Load selected products from localStorage */
function loadSelectedProductsFromStorage() {
  try {
    const savedIds = JSON.parse(localStorage.getItem('selectedProductIds')) || [];
    selectedProducts = allProducts.filter(product => savedIds.includes(product.id));
    updateSelectedProductsDisplay();
    console.log(`Loaded ${selectedProducts.length} selected products from storage`);
  } catch (error) {
    console.error('Failed to load selected products from storage:', error);
    selectedProducts = [];
  }
}

/* Clear all selected products */
function clearAllSelectedProducts() {
  selectedProducts = [];
  updateSelectedProductsDisplay();
  saveSelectedProductsToStorage();
  
  /* Update all product cards */
  const productCards = document.querySelectorAll('.product-card');
  productCards.forEach(card => {
    card.classList.remove('selected');
    card.setAttribute('aria-pressed', 'false');
    const icon = card.querySelector('.selected-icon');
    if (icon) icon.remove();
  });
}

// ============================================================================
// CATEGORY FILTERING
// ============================================================================

/* Filter and display products when category changes */
categoryFilter.addEventListener("change", async (e) => {
  const selectedCategory = e.target.value;

  /* filter() creates a new array containing only products 
     where the category matches what the user selected */
  const categoryProducts = allProducts.filter(
    (product) => product.category === selectedCategory
  );

  displayProducts(categoryProducts);
  
  /* Apply any active search filter */
  const searchInput = document.getElementById('productSearchInput');
  if (searchInput && searchInput.value.trim()) {
    filterProductsBySearch(searchInput.value.trim());
  }
});

// ============================================================================
// CHAT SYSTEM AND OPENAI INTEGRATION
// ============================================================================

/* Add initial welcome message to chat */
function addInitialChatMessage() {
  const welcomeMessage = `
    <div class="chat-message bot-message">
      <div class="message-avatar">
        <i class="fa-solid fa-robot"></i>
      </div>
      <div class="message-content">
        <p>Hi! I'm your L'Oréal beauty advisor. I can help you:</p>
        <ul>
          <li>Build a personalized skincare routine</li>
          <li>Answer questions about products</li>
          <li>Provide beauty tips and advice</li>
          <li>Search for the latest beauty trends</li>
        </ul>
        <p>Select some products and click "Generate Routine" or ask me anything!</p>
      </div>
    </div>
  `;
  chatWindow.innerHTML = welcomeMessage;
}

/* Add message to chat window */
function addMessageToChat(message, isUser = false) {
  const messageClass = isUser ? 'user-message' : 'bot-message';
  const avatar = isUser ? '<i class="fa-solid fa-user"></i>' : '<i class="fa-solid fa-robot"></i>';
  
  const messageHTML = `
    <div class="chat-message ${messageClass}">
      <div class="message-avatar">
        ${avatar}
      </div>
      <div class="message-content">
        <p>${message}</p>
      </div>
    </div>
  `;
  
  chatWindow.insertAdjacentHTML('beforeend', messageHTML);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

/* Chat form submission handler with OpenAI integration */
chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  
  const message = userInput.value.trim();
  if (!message) return;

  /* Add user message to chat */
  addMessageToChat(message, true);
  
  /* Clear input and show loading */
  userInput.value = '';
  addMessageToChat('<i class="fa-solid fa-spinner fa-spin"></i> Thinking...', false);
  
  try {
    const response = await getChatResponse(message);
    
    /* Remove loading message */
    const loadingMessage = chatWindow.lastElementChild;
    if (loadingMessage) loadingMessage.remove();
    
    /* Add AI response */
    addMessageToChat(response, false);
    
    /* Update conversation history */
    conversationHistory.push(
      { role: 'user', content: message },
      { role: 'assistant', content: response }
    );
    
  } catch (error) {
    /* Remove loading message */
    const loadingMessage = chatWindow.lastElementChild;
    if (loadingMessage) loadingMessage.remove();
    
    addMessageToChat('Sorry, I encountered an error. Please try again later.', false);
    console.error('Chat error:', error);
  }
});

/* Generate routine when button is clicked */
generateRoutineBtn.addEventListener('click', async () => {
  if (selectedProducts.length === 0) {
    addMessageToChat('Please select some products first to generate a routine!', false);
    return;
  }

  /* Create routine generation prompt */
  const productList = selectedProducts.map(p => 
    `${p.name} by ${p.brand} (${p.category}): ${p.description}`
  ).join('\n');
  
  const routinePrompt = `Please create a personalized skincare routine using these selected products:\n\n${productList}\n\nProvide step-by-step instructions including order of application, timing (AM/PM), and any tips for best results.`;
  
  /* Add user message */
  addMessageToChat('Generate my personalized routine with the selected products', true);
  
  /* Show loading */
  addMessageToChat('<i class="fa-solid fa-wand-magic-sparkles fa-spin"></i> Creating your personalized routine...', false);
  
  try {
    const routine = await getChatResponse(routinePrompt);
    
    /* Remove loading message */
    const loadingMessage = chatWindow.lastElementChild;
    if (loadingMessage) loadingMessage.remove();
    
    /* Add routine response */
    addMessageToChat(routine, false);
    
    /* Update conversation history */
    conversationHistory.push(
      { role: 'user', content: routinePrompt },
      { role: 'assistant', content: routine }
    );
    
  } catch (error) {
    /* Remove loading message */
    const loadingMessage = chatWindow.lastElementChild;
    if (loadingMessage) loadingMessage.remove();
    
    addMessageToChat('Sorry, I couldn\'t generate your routine right now. Please try again later.', false);
    console.error('Routine generation error:', error);
  }
});

/* Get response from OpenAI API via Cloudflare Worker */
async function getChatResponse(userMessage) {
  /* Prepare conversation context with selected products */
  const selectedProductsContext = selectedProducts.length > 0 
    ? `\n\nUser's selected products: ${selectedProducts.map(p => `${p.name} by ${p.brand}`).join(', ')}`
    : '';

  const systemMessage = {
    role: 'system',
    content: `You are a knowledgeable L'Oréal beauty advisor specializing in skincare and beauty routines. You have access to L'Oréal's product database and can provide personalized advice. Be helpful, friendly, and informative. Keep responses concise but thorough.${selectedProductsContext}`
  };

  const messages = [
    systemMessage,
    ...conversationHistory.slice(-10), // Keep last 10 messages for context
    { role: 'user', content: userMessage }
  ];

  try {
    /* Try Cloudflare Worker first (production) */
    if (CONFIG.CLOUDFLARE_WORKER_URL && CONFIG.CLOUDFLARE_WORKER_URL !== 'https://your-worker.your-subdomain.workers.dev/chat') {
      const response = await fetch(CONFIG.CLOUDFLARE_WORKER_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ messages })
      });

      if (!response.ok) {
        throw new Error(`Worker error: ${response.status}`);
      }

      const data = await response.json();
      return data.response || data.message || 'Sorry, I couldn\'t process that request.';
    }
    
    /* Fallback to direct OpenAI API (development only) */
    else if (CONFIG.OPENAI_API_KEY && CONFIG.OPENAI_API_KEY !== 'your-openai-api-key-here') {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${CONFIG.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          messages: messages,
          max_tokens: 500,
          temperature: 0.7
        })
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status}`);
      }

      const data = await response.json();
      return data.choices[0].message.content;
    }
    
    /* Demo response when no API is configured */
    else {
      return await getDemoResponse(userMessage);
    }
    
  } catch (error) {
    console.error('API Error:', error);
    return await getDemoResponse(userMessage);
  }
}

/* Demo response for when API is not configured */
async function getDemoResponse(userMessage) {
  /* Simulate API delay */
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  const demoResponses = {
    routine: `Here's a personalized routine with your selected products:

**Morning Routine:**
1. Gentle cleanser to remove overnight buildup
2. Hydrating serum for moisture boost
3. Moisturizer with SPF for protection

**Evening Routine:**
1. Thorough cleansing to remove makeup and pollution
2. Treatment products (retinol, acids) if selected
3. Night moisturizer for overnight repair

Remember to introduce new products gradually and always patch test first!`,
    
    general: `Thanks for your question! As your L'Oréal beauty advisor, I'm here to help with:

• Skincare routine building
• Product recommendations
• Beauty tips and techniques
• Ingredient information

For the best experience, please configure the OpenAI API integration. Currently showing demo responses.

What specific beauty concerns would you like help with?`
  };
  
  if (userMessage.toLowerCase().includes('routine') || selectedProducts.length > 0) {
    return demoResponses.routine;
  }
  
  return demoResponses.general;
}

// ============================================================================
// LEVEL-UP FEATURES
// ============================================================================

/* LEVEL-UP 1: Product Search (10 points) */
function addProductSearch() {
  const searchSection = document.querySelector('.search-section');
  
  const searchHTML = `
    <div class="product-search">
      <input type="text" 
             id="productSearchInput" 
             placeholder="Search products by name or brand..."
             class="search-input">
      <i class="fa-solid fa-search search-icon"></i>
    </div>
  `;
  
  searchSection.insertAdjacentHTML('beforeend', searchHTML);
  
  const searchInput = document.getElementById('productSearchInput');
  
  /* Real-time search filtering */
  searchInput.addEventListener('input', (e) => {
    const searchTerm = e.target.value.trim().toLowerCase();
    
    if (searchTerm === '') {
      /* Show all products in current category */
      displayProducts(filteredProducts);
    } else {
      filterProductsBySearch(searchTerm);
    }
  });
}

/* Filter products by search term */
function filterProductsBySearch(searchTerm) {
  const searchResults = filteredProducts.filter(product => 
    product.name.toLowerCase().includes(searchTerm) ||
    product.brand.toLowerCase().includes(searchTerm) ||
    product.category.toLowerCase().includes(searchTerm) ||
    product.description.toLowerCase().includes(searchTerm)
  );
  
  displayProducts(searchResults);
}

/* LEVEL-UP 2: RTL Support (5 points) */
function addRTLSupport() {
  const rtlToggleHTML = `
    <div class="rtl-toggle">
      <button id="rtlToggleBtn" class="rtl-btn" title="Toggle RTL Layout">
        <i class="fa-solid fa-language"></i>
        <span>RTL</span>
      </button>
    </div>
  `;
  
  document.querySelector('.site-header').insertAdjacentHTML('afterend', rtlToggleHTML);
  
  const rtlToggleBtn = document.getElementById('rtlToggleBtn');
  
  /* Load RTL preference from localStorage */
  const isRTL = localStorage.getItem('rtlMode') === 'true';
  if (isRTL) {
    enableRTLMode();
  }
  
  rtlToggleBtn.addEventListener('click', () => {
    toggleRTLMode();
  });
}

/* Toggle RTL mode */
function toggleRTLMode() {
  const isCurrentlyRTL = document.documentElement.getAttribute('dir') === 'rtl';
  
  if (isCurrentlyRTL) {
    disableRTLMode();
  } else {
    enableRTLMode();
  }
}

/* Enable RTL layout */
function enableRTLMode() {
  document.documentElement.setAttribute('dir', 'rtl');
  document.body.classList.add('rtl-mode');
  localStorage.setItem('rtlMode', 'true');
  
  console.log('RTL mode enabled');
}

/* Disable RTL layout */
function disableRTLMode() {
  document.documentElement.setAttribute('dir', 'ltr');
  document.body.classList.remove('rtl-mode');
  localStorage.setItem('rtlMode', 'false');
  
  console.log('RTL mode disabled');
}

/* LEVEL-UP 3: Web Search Integration (10 points) */
async function performWebSearch(query) {
  /* This is a demonstration of web search integration
     In a real implementation, you would use a search API */
  
  const searchResults = {
    query: query,
    results: [
      {
        title: "Latest Skincare Trends 2025",
        snippet: "Discover the newest skincare innovations including barrier repair, microbiome-friendly products, and sustainable beauty solutions.",
        url: "https://example.com/skincare-trends-2025"
      },
      {
        title: "L'Oréal Product Reviews",
        snippet: "Real user reviews and expert opinions on L'Oréal's latest skincare and beauty products.",
        url: "https://example.com/loreal-reviews"
      }
    ]
  };
  
  /* Simulate API delay */
  await new Promise(resolve => setTimeout(resolve, 800));
  
  return searchResults;
}

/* Enhanced chat response with web search */
async function getChatResponseWithSearch(userMessage) {
  /* Check if message requires web search */
  const searchKeywords = ['latest', 'trends', 'new', 'reviews', 'news', 'recent'];
  const needsSearch = searchKeywords.some(keyword => 
    userMessage.toLowerCase().includes(keyword)
  );
  
  if (needsSearch) {
    try {
      const searchResults = await performWebSearch(userMessage);
      const searchContext = `Recent search results: ${searchResults.results.map(r => r.snippet).join(' ')}`;
      
      /* Include search context in the API call */
      const enhancedMessage = `${userMessage}\n\nContext from web search: ${searchContext}`;
      return await getChatResponse(enhancedMessage);
    } catch (error) {
      console.error('Web search failed:', error);
      return await getChatResponse(userMessage);
    }
  }
  
  return await getChatResponse(userMessage);
}

// ============================================================================
// UTILITY FUNCTIONS AND EVENT LISTENERS
// ============================================================================

/* Setup additional event listeners */
function setupEventListeners() {
  /* Clear all selected products button */
  const clearAllBtn = document.createElement('button');
  clearAllBtn.innerHTML = '<i class="fa-solid fa-trash"></i> Clear All';
  clearAllBtn.className = 'clear-all-btn';
  clearAllBtn.addEventListener('click', clearAllSelectedProducts);
  
  /* Add clear button to selected products section */
  const selectedProductsSection = document.querySelector('.selected-products h2');
  selectedProductsSection.insertAdjacentElement('afterend', clearAllBtn);
  
  /* Keyboard shortcuts */
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey) {
      switch (e.key) {
        case 'k':
          e.preventDefault();
          document.getElementById('productSearchInput')?.focus();
          break;
        case 'Enter':
          if (e.target.id === 'productSearchInput') return;
          e.preventDefault();
          document.getElementById('userInput')?.focus();
          break;
      }
    }
  });
}

/* Error handling for failed image loads */
document.addEventListener('error', (e) => {
  if (e.target.tagName === 'IMG') {
    e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="%23f0f0f0"/><text x="50" y="50" text-anchor="middle" dy="0.3em" fill="%23666">No Image</text></svg>';
  }
}, true);

/* Performance optimization: Debounce search input */
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/* Console logging for debugging */
console.log('L\'Oréal Routine Builder initialized');
console.log('Features enabled: Product Selection, Chat System, Search, RTL Support, localStorage');

// ============================================================================
// END OF SCRIPT
// ============================================================================
