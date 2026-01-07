/**
 * LogoShirt Studio - Main Application
 * Handles state, navigation, and cart management
 */

// ============================================
// App State
// ============================================
const AppState = {
    // Design state
    selectedColor: '#ffffff',
    selectedColorName: 'ขาว',
    selectedSize: 'L',
    quantity: 1,
    logoUploaded: false,
    logoDataUrl: null,
    logoPosition: { x: 50, y: 50 },
    logoSize: 100,
    logoRotation: 0,
    
    // Cart state
    cart: [],
    
    // Pricing
    basePrice: 299,
    printPrice: 50,
    
    // Color map
    colorNames: {
        '#ffffff': 'ขาว',
        '#1a1a2e': 'กรมท่า',
        '#16213e': 'น้ำเงินเข้ม',
        '#0f3460': 'น้ำเงิน',
        '#e94560': 'แดง',
        '#f39c12': 'เหลือง',
        '#27ae60': 'เขียว',
        '#8e44ad': 'ม่วง',
        '#2c3e50': 'เทาเข้ม',
        '#f8b739': 'Gradient'
    }
};

// ============================================
// DOM Elements
// ============================================
const Elements = {
    // Navigation
    cartBtn: document.getElementById('cartBtn'),
    cartCount: document.getElementById('cartCount'),
    
    // Design Controls
    colorOptions: document.querySelectorAll('.color-option'),
    sizeOptions: document.querySelectorAll('.size-option'),
    quantityInput: document.getElementById('quantity'),
    qtyMinus: document.getElementById('qtyMinus'),
    qtyPlus: document.getElementById('qtyPlus'),
    
    // Logo Controls
    logoSize: document.getElementById('logoSize'),
    logoSizeValue: document.getElementById('logoSizeValue'),
    logoRotation: document.getElementById('logoRotation'),
    logoRotationValue: document.getElementById('logoRotationValue'),
    logoControls: document.getElementById('logoControls'),
    
    // Order Panel
    selectedColor: document.getElementById('selectedColor'),
    selectedSize: document.getElementById('selectedSize'),
    logoStatus: document.getElementById('logoStatus'),
    totalPrice: document.getElementById('totalPrice'),
    printPrice: document.getElementById('printPrice'),
    
    // Canvas
    tshirtBody: document.getElementById('tshirtBody'),
    placedLogo: document.getElementById('placedLogo'),
    logoPlaceholder: document.getElementById('logoPlaceholder'),
    canvasLogo: document.getElementById('canvasLogo'),
    tabBtns: document.querySelectorAll('.tab-btn'),
    
    // Actions
    resetBtn: document.getElementById('resetBtn'),
    addToCartBtn: document.getElementById('addToCartBtn'),
    
    // Cart
    cartSidebar: document.getElementById('cartSidebar'),
    cartOverlay: document.getElementById('cartOverlay'),
    closeCart: document.getElementById('closeCart'),
    cartItems: document.getElementById('cartItems'),
    cartTotalPrice: document.getElementById('cartTotalPrice'),
    checkoutBtn: document.getElementById('checkoutBtn'),
    
    // Modals
    checkoutModal: document.getElementById('checkoutModal'),
    closeModal: document.getElementById('closeModal'),
    successModal: document.getElementById('successModal'),
    successCloseBtn: document.getElementById('successCloseBtn'),
    orderNumber: document.getElementById('orderNumber')
};

// ============================================
// Initialization
// ============================================
function init() {
    setupColorPicker();
    setupSizeSelector();
    setupQuantityControls();
    setupLogoControls();
    setupCanvasTabs();
    setupCartControls();
    setupModalControls();
    setupActionButtons();
    setupMobileMenu();
    setupSizeGuide();
    updateOrderSummary();
    loadCartFromStorage();

    console.log('🎨 LogoShirt Studio initialized!');
}

// ============================================
// Color Picker
// ============================================
function setupColorPicker() {
    Elements.colorOptions.forEach(option => {
        option.addEventListener('click', () => {
            // Remove active from all
            Elements.colorOptions.forEach(o => o.classList.remove('active'));
            // Add active to clicked
            option.classList.add('active');
            
            // Update state
            const color = option.dataset.color;
            AppState.selectedColor = color;
            AppState.selectedColorName = AppState.colorNames[color] || color;
            
            // Update t-shirt color
            updateTshirtColor(color);
            
            // Update order summary
            updateOrderSummary();
            
            // Add animation
            option.style.transform = 'scale(1.2)';
            setTimeout(() => {
                option.style.transform = '';
            }, 200);
        });
    });
}

function updateTshirtColor(color) {
    const tshirtBody = Elements.tshirtBody;
    if (color === '#f8b739') {
        // Gradient color
        tshirtBody.style.fill = 'url(#gradient)';
        // Add gradient definition if not exists
        if (!document.getElementById('tshirt-gradient')) {
            const svg = document.getElementById('tshirtSvg');
            const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
            defs.innerHTML = `
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style="stop-color:#f8b739"/>
                    <stop offset="100%" style="stop-color:#ff6b6b"/>
                </linearGradient>
            `;
            defs.id = 'tshirt-gradient';
            svg.insertBefore(defs, svg.firstChild);
        }
    } else {
        tshirtBody.style.fill = color;
    }
    
    // Update collar color based on shirt color
    const collar = document.querySelector('.tshirt-collar');
    if (collar) {
        const brightness = getColorBrightness(color);
        collar.style.stroke = brightness > 128 ? '#ccc' : '#444';
    }
}

function getColorBrightness(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return (r * 299 + g * 587 + b * 114) / 1000;
}

// ============================================
// Size Selector
// ============================================
function setupSizeSelector() {
    Elements.sizeOptions.forEach(option => {
        option.addEventListener('click', () => {
            // Remove active from all
            Elements.sizeOptions.forEach(o => o.classList.remove('active'));
            // Add active to clicked
            option.classList.add('active');
            
            // Update state
            AppState.selectedSize = option.dataset.size;
            
            // Update order summary
            updateOrderSummary();
        });
    });
}

// ============================================
// Quantity Controls
// ============================================
function setupQuantityControls() {
    Elements.qtyMinus.addEventListener('click', () => {
        if (AppState.quantity > 1) {
            AppState.quantity--;
            Elements.quantityInput.value = AppState.quantity;
            updateOrderSummary();
        }
    });
    
    Elements.qtyPlus.addEventListener('click', () => {
        if (AppState.quantity < 100) {
            AppState.quantity++;
            Elements.quantityInput.value = AppState.quantity;
            updateOrderSummary();
        }
    });
    
    Elements.quantityInput.addEventListener('change', (e) => {
        let value = parseInt(e.target.value);
        if (isNaN(value) || value < 1) value = 1;
        if (value > 100) value = 100;
        AppState.quantity = value;
        Elements.quantityInput.value = value;
        updateOrderSummary();
    });
}

// ============================================
// Logo Controls
// ============================================
function setupLogoControls() {
    if (Elements.logoSize) {
        Elements.logoSize.addEventListener('input', (e) => {
            AppState.logoSize = parseInt(e.target.value);
            Elements.logoSizeValue.textContent = `${AppState.logoSize}%`;
            updateLogoTransform();
        });
    }
    
    if (Elements.logoRotation) {
        Elements.logoRotation.addEventListener('input', (e) => {
            AppState.logoRotation = parseInt(e.target.value);
            Elements.logoRotationValue.textContent = `${AppState.logoRotation}°`;
            updateLogoTransform();
        });
    }
}

function showLogoControls() {
    if (Elements.logoControls) {
        Elements.logoControls.style.display = 'block';
    }
}

function hideLogoControls() {
    if (Elements.logoControls) {
        Elements.logoControls.style.display = 'none';
    }
}

function updateLogoTransform() {
    if (Elements.placedLogo && AppState.logoUploaded) {
        const scale = AppState.logoSize / 100;
        Elements.placedLogo.style.transform = `scale(${scale}) rotate(${AppState.logoRotation}deg)`;
    }
}

// ============================================
// Canvas Tabs (Front/Back View)
// ============================================
function setupCanvasTabs() {
    const canvas = document.getElementById('tshirtCanvas');
    Elements.tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            Elements.tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const view = btn.dataset.view;
            if (canvas) {
                canvas.dataset.view = view;
            }

            // Update logo drop zone text
            const placeholder = document.getElementById('logoPlaceholder');
            if (placeholder) {
                const span = placeholder.querySelector('span');
                if (span) {
                    span.textContent = view === 'back' ? 'วางโลโก้ด้านหลัง' : 'วางโลโก้ที่นี่';
                }
            }
        });
    });
}

// ============================================
// Mobile Menu
// ============================================
function setupMobileMenu() {
    const menuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');

    if (!menuBtn || !mobileMenu) return;

    menuBtn.addEventListener('click', () => {
        menuBtn.classList.toggle('active');
        mobileMenu.classList.toggle('open');
    });

    // Close menu when clicking a link
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            menuBtn.classList.remove('active');
            mobileMenu.classList.remove('open');
        });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!menuBtn.contains(e.target) && !mobileMenu.contains(e.target)) {
            menuBtn.classList.remove('active');
            mobileMenu.classList.remove('open');
        }
    });
}

// ============================================
// Size Guide Modal
// ============================================
function setupSizeGuide() {
    const sizeGuideBtn = document.querySelector('.size-guide-btn');
    const sizeGuideModal = document.getElementById('sizeGuideModal');
    const closeSizeGuide = document.getElementById('closeSizeGuide');

    if (!sizeGuideBtn || !sizeGuideModal) return;

    sizeGuideBtn.addEventListener('click', () => {
        sizeGuideModal.classList.add('open');
        document.body.style.overflow = 'hidden';
    });

    if (closeSizeGuide) {
        closeSizeGuide.addEventListener('click', () => {
            sizeGuideModal.classList.remove('open');
            document.body.style.overflow = '';
        });
    }

    // Close on backdrop click
    sizeGuideModal.addEventListener('click', (e) => {
        if (e.target === sizeGuideModal) {
            sizeGuideModal.classList.remove('open');
            document.body.style.overflow = '';
        }
    });
}

// ============================================
// Order Summary
// ============================================
function updateOrderSummary() {
    // Update color display
    if (Elements.selectedColor) {
        Elements.selectedColor.textContent = AppState.selectedColorName;
    }
    
    // Update size display
    if (Elements.selectedSize) {
        Elements.selectedSize.textContent = AppState.selectedSize;
    }
    
    // Update logo status
    if (Elements.logoStatus) {
        Elements.logoStatus.textContent = AppState.logoUploaded ? 'อัพโหลดแล้ว ✓' : 'ยังไม่ได้อัพโหลด';
        Elements.logoStatus.style.color = AppState.logoUploaded ? '#22c55e' : '';
    }
    
    // Calculate and update price
    const printCost = AppState.logoUploaded ? AppState.printPrice : 0;
    const unitPrice = AppState.basePrice + printCost;
    const total = unitPrice * AppState.quantity;
    
    if (Elements.printPrice) {
        Elements.printPrice.textContent = AppState.logoUploaded ? `฿${AppState.printPrice}` : '฿0';
    }
    
    if (Elements.totalPrice) {
        Elements.totalPrice.textContent = `฿${total.toLocaleString()}`;
    }
}

// ============================================
// Cart Management
// ============================================
function setupCartControls() {
    // Open cart
    Elements.cartBtn.addEventListener('click', openCart);
    
    // Close cart
    Elements.closeCart.addEventListener('click', closeCart);
    Elements.cartOverlay.addEventListener('click', closeCart);
    
    // Checkout button
    Elements.checkoutBtn.addEventListener('click', () => {
        if (AppState.cart.length > 0) {
            closeCart();
            openCheckoutModal();
        }
    });
}

function openCart() {
    Elements.cartSidebar.classList.add('open');
    Elements.cartOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeCart() {
    Elements.cartSidebar.classList.remove('open');
    Elements.cartOverlay.classList.remove('open');
    document.body.style.overflow = '';
}

function addToCart() {
    const item = {
        id: Date.now(),
        color: AppState.selectedColor,
        colorName: AppState.selectedColorName,
        size: AppState.selectedSize,
        quantity: AppState.quantity,
        hasLogo: AppState.logoUploaded,
        logoDataUrl: AppState.logoDataUrl,
        unitPrice: AppState.basePrice + (AppState.logoUploaded ? AppState.printPrice : 0),
        totalPrice: (AppState.basePrice + (AppState.logoUploaded ? AppState.printPrice : 0)) * AppState.quantity
    };
    
    AppState.cart.push(item);
    updateCartUI();
    saveCartToStorage();
    
    // Show notification
    showNotification('เพิ่มลงตะกร้าแล้ว! 🛒');
    
    // Open cart
    openCart();
}

function removeFromCart(itemId) {
    AppState.cart = AppState.cart.filter(item => item.id !== itemId);
    updateCartUI();
    saveCartToStorage();
}

function updateCartUI() {
    // Update cart count
    const totalItems = AppState.cart.reduce((sum, item) => sum + item.quantity, 0);
    Elements.cartCount.textContent = totalItems;
    
    // Update cart items
    if (AppState.cart.length === 0) {
        Elements.cartItems.innerHTML = `
            <div class="empty-cart">
                <span class="empty-icon">🛒</span>
                <p>ตะกร้าว่างเปล่า</p>
            </div>
        `;
    } else {
        Elements.cartItems.innerHTML = AppState.cart.map(item => `
            <div class="cart-item" data-id="${item.id}">
                <div class="cart-item-image" style="background-color: ${item.color}">
                    ${item.hasLogo ? '✨' : '👕'}
                </div>
                <div class="cart-item-details">
                    <div class="cart-item-name">เสื้อยืด ${item.colorName}</div>
                    <div class="cart-item-info">
                        ไซส์: ${item.size} | จำนวน: ${item.quantity} ตัว
                        ${item.hasLogo ? ' | มีโลโก้' : ''}
                    </div>
                    <div class="cart-item-price">฿${item.totalPrice.toLocaleString()}</div>
                </div>
                <button class="cart-item-remove" onclick="removeFromCart(${item.id})">×</button>
            </div>
        `).join('');
    }
    
    // Update cart total
    const total = AppState.cart.reduce((sum, item) => sum + item.totalPrice, 0);
    Elements.cartTotalPrice.textContent = `฿${total.toLocaleString()}`;
}

function saveCartToStorage() {
    try {
        localStorage.setItem('logoshirt_cart', JSON.stringify(AppState.cart));
    } catch (e) {
        console.warn('Could not save cart to localStorage');
    }
}

function loadCartFromStorage() {
    try {
        const saved = localStorage.getItem('logoshirt_cart');
        if (saved) {
            AppState.cart = JSON.parse(saved);
            updateCartUI();
        }
    } catch (e) {
        console.warn('Could not load cart from localStorage');
    }
}

// ============================================
// Modal Controls
// ============================================
function setupModalControls() {
    // Close checkout modal
    Elements.closeModal.addEventListener('click', closeCheckoutModal);
    
    // Close success modal
    Elements.successCloseBtn.addEventListener('click', closeSuccessModal);
    
    // Close modals on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeCheckoutModal();
            closeSuccessModal();
            closeCart();
        }
    });
}

function openCheckoutModal() {
    Elements.checkoutModal.classList.add('open');
    document.body.style.overflow = 'hidden';
    updateCheckoutSummary();
}

function closeCheckoutModal() {
    Elements.checkoutModal.classList.remove('open');
    document.body.style.overflow = '';
}

function openSuccessModal(orderNumber) {
    Elements.orderNumber.textContent = orderNumber;
    Elements.successModal.classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeSuccessModal() {
    Elements.successModal.classList.remove('open');
    document.body.style.overflow = '';
}

function updateCheckoutSummary() {
    const summaryContainer = document.getElementById('checkoutOrderSummary');
    if (summaryContainer) {
        summaryContainer.innerHTML = AppState.cart.map(item => `
            <div class="checkout-item" style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid rgba(255,255,255,0.05);">
                <span>เสื้อ ${item.colorName} (${item.size}) x${item.quantity}</span>
                <span>฿${item.totalPrice.toLocaleString()}</span>
            </div>
        `).join('');
    }
    
    const total = AppState.cart.reduce((sum, item) => sum + item.totalPrice, 0);
    const checkoutTotal = document.getElementById('checkoutTotal');
    if (checkoutTotal) {
        checkoutTotal.textContent = `฿${total.toLocaleString()}`;
    }
}

// ============================================
// Action Buttons
// ============================================
function setupActionButtons() {
    // Reset button
    Elements.resetBtn.addEventListener('click', resetDesign);
    
    // Add to cart button
    Elements.addToCartBtn.addEventListener('click', addToCart);
}

function resetDesign() {
    // Reset state
    AppState.logoUploaded = false;
    AppState.logoDataUrl = null;
    AppState.logoPosition = { x: 50, y: 50 };
    AppState.logoSize = 100;
    AppState.logoRotation = 0;
    AppState.quantity = 1;
    
    // Reset UI
    if (Elements.placedLogo) {
        Elements.placedLogo.style.display = 'none';
    }
    if (Elements.logoPlaceholder) {
        Elements.logoPlaceholder.style.display = 'flex';
    }
    
    const logoPreview = document.getElementById('logoPreview');
    const uploadZone = document.getElementById('uploadZone');
    if (logoPreview) logoPreview.style.display = 'none';
    if (uploadZone) uploadZone.style.display = 'block';
    
    hideLogoControls();
    
    // Reset sliders
    if (Elements.logoSize) {
        Elements.logoSize.value = 100;
        Elements.logoSizeValue.textContent = '100%';
    }
    if (Elements.logoRotation) {
        Elements.logoRotation.value = 0;
        Elements.logoRotationValue.textContent = '0°';
    }
    
    // Reset quantity
    Elements.quantityInput.value = 1;
    
    updateOrderSummary();
    showNotification('รีเซ็ตการออกแบบแล้ว');
}

// ============================================
// Notifications
// ============================================
function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = message;
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%) translateY(100px);
        padding: 12px 24px;
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
        color: white;
        border-radius: 50px;
        font-weight: 500;
        z-index: 9999;
        box-shadow: 0 4px 20px rgba(99, 102, 241, 0.4);
        transition: transform 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    requestAnimationFrame(() => {
        notification.style.transform = 'translateX(-50%) translateY(0)';
    });
    
    // Remove after delay
    setTimeout(() => {
        notification.style.transform = 'translateX(-50%) translateY(100px)';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 2500);
}

// ============================================
// Smooth Scroll
// ============================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// ============================================
// Initialize App
// ============================================
document.addEventListener('DOMContentLoaded', init);

// Make functions globally accessible
window.removeFromCart = removeFromCart;
window.AppState = AppState;
window.updateOrderSummary = updateOrderSummary;
window.showLogoControls = showLogoControls;
window.showNotification = showNotification;
