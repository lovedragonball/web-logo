/**
 * LogoShirt Studio - Checkout Controller
 * Handles form validation and order submission
 */

// ============================================
// DOM Elements
// ============================================
const CheckoutElements = {
    form: document.getElementById('checkoutForm'),
    fullName: document.getElementById('fullName'),
    phone: document.getElementById('phone'),
    email: document.getElementById('email'),
    address: document.getElementById('address'),
    district: document.getElementById('district'),
    subdistrict: document.getElementById('subdistrict'),
    province: document.getElementById('province'),
    zipcode: document.getElementById('zipcode'),
    notes: document.getElementById('notes')
};

// ============================================
// Initialization
// ============================================
function initCheckout() {
    if (!CheckoutElements.form) return;

    setupFormValidation();
    setupFormSubmission();

    console.log('📋 Checkout initialized!');
}

// ============================================
// Form Validation
// ============================================
function setupFormValidation() {
    // Real-time validation for phone
    if (CheckoutElements.phone) {
        CheckoutElements.phone.addEventListener('input', (e) => {
            // Allow only numbers
            e.target.value = e.target.value.replace(/[^0-9]/g, '');

            // Limit to 10 digits
            if (e.target.value.length > 10) {
                e.target.value = e.target.value.slice(0, 10);
            }
        });
    }

    // Real-time validation for zipcode
    if (CheckoutElements.zipcode) {
        CheckoutElements.zipcode.addEventListener('input', (e) => {
            // Allow only numbers
            e.target.value = e.target.value.replace(/[^0-9]/g, '');

            // Limit to 5 digits
            if (e.target.value.length > 5) {
                e.target.value = e.target.value.slice(0, 5);
            }
        });
    }

    // Email validation
    if (CheckoutElements.email) {
        CheckoutElements.email.addEventListener('blur', (e) => {
            const email = e.target.value;
            if (email && !isValidEmail(email)) {
                showFieldError(e.target, 'กรุณากรอกอีเมลที่ถูกต้อง');
            } else {
                clearFieldError(e.target);
            }
        });
    }
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showFieldError(field, message) {
    // Remove existing error
    clearFieldError(field);

    // Add error styling
    field.style.borderColor = '#ef4444';
    field.style.boxShadow = '0 0 0 3px rgba(239, 68, 68, 0.1)';

    // Add error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'field-error';
    errorDiv.textContent = message;
    errorDiv.style.cssText = `
        color: #ef4444;
        font-size: 0.75rem;
        margin-top: 4px;
    `;

    field.parentNode.appendChild(errorDiv);
}

function clearFieldError(field) {
    field.style.borderColor = '';
    field.style.boxShadow = '';

    const error = field.parentNode.querySelector('.field-error');
    if (error) {
        error.remove();
    }
}

// ============================================
// Form Submission
// ============================================
function setupFormSubmission() {
    CheckoutElements.form.addEventListener('submit', handleSubmit);
}

function handleSubmit(e) {
    e.preventDefault();

    // Validate form
    if (!validateForm()) return;

    // Get form data
    const formData = getFormData();

    // Get cart data
    const cartData = window.AppState?.cart || [];

    if (cartData.length === 0) {
        showError('ตะกร้าว่างเปล่า');
        return;
    }

    // Create order
    const order = createOrder(formData, cartData);

    // Process order (simulate)
    processOrder(order);
}

function validateForm() {
    let isValid = true;

    // Required fields
    const requiredFields = [
        { element: CheckoutElements.fullName, name: 'ชื่อ-นามสกุล' },
        { element: CheckoutElements.phone, name: 'เบอร์โทรศัพท์' },
        { element: CheckoutElements.address, name: 'ที่อยู่' },
        { element: CheckoutElements.district, name: 'แขวง/ตำบล' },
        { element: CheckoutElements.subdistrict, name: 'เขต/อำเภอ' },
        { element: CheckoutElements.province, name: 'จังหวัด' },
        { element: CheckoutElements.zipcode, name: 'รหัสไปรษณีย์' }
    ];

    requiredFields.forEach(field => {
        if (field.element && !field.element.value.trim()) {
            showFieldError(field.element, `กรุณากรอก${field.name}`);
            isValid = false;
        } else if (field.element) {
            clearFieldError(field.element);
        }
    });

    // Phone validation
    if (CheckoutElements.phone) {
        const phone = CheckoutElements.phone.value;
        if (phone && (phone.length < 9 || phone.length > 10)) {
            showFieldError(CheckoutElements.phone, 'เบอร์โทรศัพท์ไม่ถูกต้อง');
            isValid = false;
        }
    }

    // Zipcode validation
    if (CheckoutElements.zipcode) {
        const zipcode = CheckoutElements.zipcode.value;
        if (zipcode && zipcode.length !== 5) {
            showFieldError(CheckoutElements.zipcode, 'รหัสไปรษณีย์ต้องเป็น 5 หลัก');
            isValid = false;
        }
    }

    // Email validation (optional but must be valid if provided)
    if (CheckoutElements.email && CheckoutElements.email.value) {
        if (!isValidEmail(CheckoutElements.email.value)) {
            showFieldError(CheckoutElements.email, 'กรุณากรอกอีเมลที่ถูกต้อง');
            isValid = false;
        }
    }

    return isValid;
}

function getFormData() {
    return {
        fullName: CheckoutElements.fullName?.value.trim() || '',
        phone: CheckoutElements.phone?.value.trim() || '',
        email: CheckoutElements.email?.value.trim() || '',
        address: CheckoutElements.address?.value.trim() || '',
        district: CheckoutElements.district?.value.trim() || '',
        subdistrict: CheckoutElements.subdistrict?.value.trim() || '',
        province: CheckoutElements.province?.value.trim() || '',
        zipcode: CheckoutElements.zipcode?.value.trim() || '',
        notes: CheckoutElements.notes?.value.trim() || ''
    };
}

function createOrder(formData, cartData) {
    const total = cartData.reduce((sum, item) => sum + item.totalPrice, 0);
    const orderNumber = generateOrderNumber();

    return {
        orderNumber,
        createdAt: new Date().toISOString(),
        customer: formData,
        items: cartData,
        total,
        status: 'pending'
    };
}

function generateOrderNumber() {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `ORD-${timestamp}${random}`;
}

// ============================================
// Order Processing
// ============================================
function processOrder(order) {
    // Show loading state
    const submitBtn = CheckoutElements.form.querySelector('.submit-order-btn');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'กำลังดำเนินการ...';
    submitBtn.disabled = true;

    // Simulate API call
    setTimeout(() => {
        // Save order to localStorage (for demo)
        saveOrder(order);

        // Clear cart
        if (window.AppState) {
            window.AppState.cart = [];
        }
        localStorage.removeItem('logoshirt_cart');

        // Update cart UI
        const cartCount = document.getElementById('cartCount');
        if (cartCount) cartCount.textContent = '0';

        // Close checkout modal
        const checkoutModal = document.getElementById('checkoutModal');
        if (checkoutModal) checkoutModal.classList.remove('open');

        // Show success modal
        const successModal = document.getElementById('successModal');
        const orderNumberEl = document.getElementById('orderNumber');
        if (successModal && orderNumberEl) {
            orderNumberEl.textContent = order.orderNumber;
            successModal.classList.add('open');
        }

        // Reset form
        CheckoutElements.form.reset();

        // Reset button
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;

        console.log('✅ Order created:', order);
    }, 1500);
}

function saveOrder(order) {
    try {
        // Get existing orders
        const orders = JSON.parse(localStorage.getItem('logoshirt_orders') || '[]');

        // Add new order
        orders.push(order);

        // Save back
        localStorage.setItem('logoshirt_orders', JSON.stringify(orders));
    } catch (e) {
        console.warn('Could not save order to localStorage');
    }
}

// ============================================
// Error Display
// ============================================
function showError(message) {
    const error = document.createElement('div');
    error.className = 'checkout-error';
    error.innerHTML = `⚠️ ${message}`;
    error.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%) translateY(100px);
        padding: 12px 24px;
        background: linear-gradient(135deg, #ef4444, #dc2626);
        color: white;
        border-radius: 50px;
        font-weight: 500;
        z-index: 9999;
        box-shadow: 0 4px 20px rgba(239, 68, 68, 0.4);
        transition: transform 0.3s ease;
    `;

    document.body.appendChild(error);

    requestAnimationFrame(() => {
        error.style.transform = 'translateX(-50%) translateY(0)';
    });

    setTimeout(() => {
        error.style.transform = 'translateX(-50%) translateY(100px)';
        setTimeout(() => {
            error.remove();
        }, 300);
    }, 3000);
}

// ============================================
// Initialize on DOM Ready
// ============================================
document.addEventListener('DOMContentLoaded', initCheckout);
