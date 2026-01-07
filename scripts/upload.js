/**
 * LogoShirt Studio - Upload Controller
 * Handles file upload, preview, and validation
 */

// ============================================
// Upload Configuration
// ============================================
const UploadConfig = {
    maxSize: 5 * 1024 * 1024, // 5MB
    allowedTypes: ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml', 'image/webp'],
    allowedExtensions: ['png', 'jpg', 'jpeg', 'svg', 'webp']
};

// ============================================
// DOM Elements
// ============================================
const UploadElements = {
    uploadZone: document.getElementById('uploadZone'),
    logoInput: document.getElementById('logoInput'),
    logoPreview: document.getElementById('logoPreview'),
    previewImg: document.getElementById('previewImg'),
    removeLogoBtn: document.getElementById('removeLogoBtn')
};

// ============================================
// Initialization
// ============================================
function initUpload() {
    if (!UploadElements.uploadZone) return;

    setupUploadZone();
    setupFileInput();
    setupRemoveButton();

    console.log('📤 Upload initialized!');
}

// ============================================
// Upload Zone Setup
// ============================================
function setupUploadZone() {
    const zone = UploadElements.uploadZone;
    const input = UploadElements.logoInput;

    // Click to upload
    zone.addEventListener('click', () => {
        input.click();
    });

    // Drag and drop
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        zone.addEventListener(eventName, preventDefaults, false);
    });

    ['dragenter', 'dragover'].forEach(eventName => {
        zone.addEventListener(eventName, () => {
            zone.classList.add('dragover');
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        zone.addEventListener(eventName, () => {
            zone.classList.remove('dragover');
        }, false);
    });

    zone.addEventListener('drop', handleDrop, false);
}

function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
}

function handleDrop(e) {
    const files = e.dataTransfer.files;
    handleFiles(files);
}

// ============================================
// File Input Setup
// ============================================
function setupFileInput() {
    const input = UploadElements.logoInput;

    input.addEventListener('change', (e) => {
        const files = e.target.files;
        handleFiles(files);
    });
}

// ============================================
// File Handling
// ============================================
function handleFiles(files) {
    if (files.length === 0) return;

    const file = files[0];

    // Validate file
    if (!validateFile(file)) return;

    // Read and process file
    readFile(file);
}

function validateFile(file) {
    // Check file type
    if (!UploadConfig.allowedTypes.includes(file.type)) {
        const ext = file.name.split('.').pop().toLowerCase();
        if (!UploadConfig.allowedExtensions.includes(ext)) {
            showError('ไฟล์ไม่รองรับ กรุณาอัพโหลด PNG, JPG, หรือ SVG');
            return false;
        }
    }

    // Check file size
    if (file.size > UploadConfig.maxSize) {
        showError('ไฟล์ใหญ่เกินไป กรุณาอัพโหลดไฟล์ไม่เกิน 5MB');
        return false;
    }

    return true;
}

function readFile(file) {
    const reader = new FileReader();

    // Show loading state
    showLoading();

    reader.onload = (e) => {
        const dataUrl = e.target.result;

        // Simulate processing time for better UX
        setTimeout(() => {
            // Hide loading
            hideLoading();

            // Show preview
            showPreview(dataUrl);

            // Place logo on canvas
            if (window.placeLogoOnCanvas) {
                window.placeLogoOnCanvas(dataUrl);
            }

            // Update app state
            if (window.AppState) {
                window.AppState.logoUploaded = true;
                window.AppState.logoDataUrl = dataUrl;
            }

            // Update order summary
            if (window.updateOrderSummary) {
                window.updateOrderSummary();
            }

            // Show notification
            if (window.showNotification) {
                window.showNotification('อัพโหลดโลโก้สำเร็จ! ✨');
            }
        }, 500);
    };

    reader.onerror = () => {
        hideLoading();
        showError('เกิดข้อผิดพลาดในการอ่านไฟล์');
    };

    reader.readAsDataURL(file);
}

// ============================================
// Loading State
// ============================================
function showLoading() {
    if (!UploadElements.uploadZone) return;

    // Create loading element
    const loading = document.createElement('div');
    loading.className = 'upload-loading';
    loading.id = 'uploadLoading';
    loading.innerHTML = `
        <div class="loading-spinner"></div>
        <span class="loading-text">กำลังอัพโหลด...</span>
    `;

    // Hide upload zone content and show loading
    UploadElements.uploadZone.style.display = 'none';

    // Insert loading after upload zone
    UploadElements.uploadZone.parentNode.insertBefore(loading, UploadElements.uploadZone.nextSibling);
}

function hideLoading() {
    const loading = document.getElementById('uploadLoading');
    if (loading) {
        loading.remove();
    }
}

// ============================================
// Preview
// ============================================
function showPreview(dataUrl) {
    if (!UploadElements.logoPreview || !UploadElements.previewImg) return;

    // Hide upload zone, show preview
    UploadElements.uploadZone.style.display = 'none';
    UploadElements.logoPreview.style.display = 'flex';

    // Set preview image
    UploadElements.previewImg.src = dataUrl;
}

function hidePreview() {
    if (!UploadElements.logoPreview || !UploadElements.uploadZone) return;

    // Show upload zone, hide preview
    UploadElements.uploadZone.style.display = 'block';
    UploadElements.logoPreview.style.display = 'none';

    // Clear preview image
    if (UploadElements.previewImg) {
        UploadElements.previewImg.src = '';
    }

    // Clear file input
    if (UploadElements.logoInput) {
        UploadElements.logoInput.value = '';
    }
}

// ============================================
// Remove Button
// ============================================
function setupRemoveButton() {
    const btn = UploadElements.removeLogoBtn;
    if (!btn) return;

    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        removeLogo();
    });
}

function removeLogo() {
    // Hide preview
    hidePreview();

    // Remove from canvas
    if (window.removeLogoFromCanvas) {
        window.removeLogoFromCanvas();
    }

    // Update app state
    if (window.AppState) {
        window.AppState.logoUploaded = false;
        window.AppState.logoDataUrl = null;
    }

    // Hide logo controls
    const logoControls = document.getElementById('logoControls');
    if (logoControls) {
        logoControls.style.display = 'none';
    }

    // Update order summary
    if (window.updateOrderSummary) {
        window.updateOrderSummary();
    }

    // Show notification
    if (window.showNotification) {
        window.showNotification('ลบโลโก้แล้ว');
    }
}

// ============================================
// Error Handling
// ============================================
function showError(message) {
    // Create error notification
    const error = document.createElement('div');
    error.className = 'upload-error';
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

    // Animate in
    requestAnimationFrame(() => {
        error.style.transform = 'translateX(-50%) translateY(0)';
    });

    // Remove after delay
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
document.addEventListener('DOMContentLoaded', initUpload);

// Make functions globally accessible
window.handleFiles = handleFiles;
window.removeLogo = removeLogo;
