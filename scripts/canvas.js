/**
 * LogoShirt Studio - Canvas Controller
 * Handles t-shirt canvas, logo placement, drag & drop, resize
 */

// ============================================
// Canvas State
// ============================================
const CanvasState = {
    isDragging: false,
    isResizing: false,
    currentHandle: null,
    startX: 0,
    startY: 0,
    startWidth: 0,
    startHeight: 0,
    startLeft: 0,
    startTop: 0
};

// ============================================
// DOM Elements
// ============================================
const CanvasElements = {
    canvas: document.getElementById('tshirtCanvas'),
    dropZone: document.getElementById('logoDropZone'),
    placeholder: document.getElementById('logoPlaceholder'),
    placedLogo: document.getElementById('placedLogo'),
    canvasLogo: document.getElementById('canvasLogo'),
    resizeHandles: document.querySelectorAll('.resize-handle')
};

// ============================================
// Initialization
// ============================================
function initCanvas() {
    setupDragDrop();
    setupLogoInteraction();
    setupResizeHandles();

    console.log('📐 Canvas initialized!');
}

// ============================================
// Drag & Drop from Upload
// ============================================
function setupDragDrop() {
    const dropZone = CanvasElements.dropZone;

    if (!dropZone) return;

    // Prevent default drag behaviors
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });

    // Highlight drop zone
    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => {
            dropZone.classList.add('dragover');
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => {
            dropZone.classList.remove('dragover');
        }, false);
    });

    // Handle drop
    dropZone.addEventListener('drop', handleCanvasDrop, false);
}

function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
}

function handleCanvasDrop(e) {
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        // Let upload.js handle the file
        if (window.handleFiles) {
            window.handleFiles(files);
        }
    }
}

// ============================================
// Logo Placement
// ============================================
function placeLogoOnCanvas(dataUrl) {
    if (!CanvasElements.canvasLogo || !CanvasElements.placedLogo) return;

    // Set the image
    CanvasElements.canvasLogo.src = dataUrl;

    // Show placed logo, hide placeholder
    CanvasElements.placedLogo.style.display = 'block';
    CanvasElements.placeholder.style.display = 'none';

    // Set initial position (center)
    CanvasElements.placedLogo.style.left = '50%';
    CanvasElements.placedLogo.style.top = '50%';
    CanvasElements.placedLogo.style.transform = 'translate(-50%, -50%)';
    CanvasElements.placedLogo.style.width = '120px';
    CanvasElements.placedLogo.style.height = 'auto';

    // Make it selected
    CanvasElements.placedLogo.classList.add('selected');

    // Update app state
    if (window.AppState) {
        window.AppState.logoUploaded = true;
        window.AppState.logoDataUrl = dataUrl;
    }

    // Show logo controls
    if (window.showLogoControls) {
        window.showLogoControls();
    }

    // Update order summary
    if (window.updateOrderSummary) {
        window.updateOrderSummary();
    }
}

// ============================================
// Logo Interaction (Drag to Reposition)
// ============================================
function setupLogoInteraction() {
    const logo = CanvasElements.placedLogo;
    if (!logo) return;

    // Mouse events
    logo.addEventListener('mousedown', startDrag);
    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', stopDrag);

    // Touch events
    logo.addEventListener('touchstart', startDragTouch, { passive: false });
    document.addEventListener('touchmove', dragTouch, { passive: false });
    document.addEventListener('touchend', stopDrag);

    // Click to select/deselect
    logo.addEventListener('click', (e) => {
        e.stopPropagation();
        logo.classList.add('selected');
    });

    // Click outside to deselect
    document.addEventListener('click', (e) => {
        if (!logo.contains(e.target)) {
            logo.classList.remove('selected');
        }
    });
}

function startDrag(e) {
    if (CanvasState.isResizing) return;
    if (e.target.classList.contains('resize-handle')) return;

    CanvasState.isDragging = true;
    CanvasElements.placedLogo.classList.add('selected');

    const rect = CanvasElements.placedLogo.getBoundingClientRect();
    CanvasState.startX = e.clientX - rect.left;
    CanvasState.startY = e.clientY - rect.top;

    CanvasElements.placedLogo.style.cursor = 'grabbing';
}

function startDragTouch(e) {
    if (CanvasState.isResizing) return;
    if (e.target.classList.contains('resize-handle')) return;

    e.preventDefault();
    const touch = e.touches[0];

    CanvasState.isDragging = true;
    CanvasElements.placedLogo.classList.add('selected');

    const rect = CanvasElements.placedLogo.getBoundingClientRect();
    CanvasState.startX = touch.clientX - rect.left;
    CanvasState.startY = touch.clientY - rect.top;
}

function drag(e) {
    if (!CanvasState.isDragging) return;

    e.preventDefault();

    const dropZone = CanvasElements.dropZone;
    const logo = CanvasElements.placedLogo;

    if (!dropZone || !logo) return;

    const zoneRect = dropZone.getBoundingClientRect();
    const logoRect = logo.getBoundingClientRect();

    let newX = e.clientX - zoneRect.left - CanvasState.startX;
    let newY = e.clientY - zoneRect.top - CanvasState.startY;

    // Constrain within drop zone
    const maxX = zoneRect.width - logoRect.width;
    const maxY = zoneRect.height - logoRect.height;

    newX = Math.max(0, Math.min(newX, maxX));
    newY = Math.max(0, Math.min(newY, maxY));

    // Update position
    logo.style.left = `${newX}px`;
    logo.style.top = `${newY}px`;
    logo.style.transform = 'none';
}

function dragTouch(e) {
    if (!CanvasState.isDragging) return;

    e.preventDefault();
    const touch = e.touches[0];

    const dropZone = CanvasElements.dropZone;
    const logo = CanvasElements.placedLogo;

    if (!dropZone || !logo) return;

    const zoneRect = dropZone.getBoundingClientRect();
    const logoRect = logo.getBoundingClientRect();

    let newX = touch.clientX - zoneRect.left - CanvasState.startX;
    let newY = touch.clientY - zoneRect.top - CanvasState.startY;

    // Constrain within drop zone
    const maxX = zoneRect.width - logoRect.width;
    const maxY = zoneRect.height - logoRect.height;

    newX = Math.max(0, Math.min(newX, maxX));
    newY = Math.max(0, Math.min(newY, maxY));

    // Update position
    logo.style.left = `${newX}px`;
    logo.style.top = `${newY}px`;
    logo.style.transform = 'none';
}

function stopDrag() {
    if (CanvasState.isDragging) {
        CanvasState.isDragging = false;
        if (CanvasElements.placedLogo) {
            CanvasElements.placedLogo.style.cursor = 'move';
        }
    }
    if (CanvasState.isResizing) {
        CanvasState.isResizing = false;
        CanvasState.currentHandle = null;
    }
}

// ============================================
// Resize Handles
// ============================================
function setupResizeHandles() {
    CanvasElements.resizeHandles.forEach(handle => {
        handle.addEventListener('mousedown', startResize);
        handle.addEventListener('touchstart', startResizeTouch, { passive: false });
    });

    document.addEventListener('mousemove', resize);
    document.addEventListener('touchmove', resizeTouch, { passive: false });
}

function startResize(e) {
    e.stopPropagation();

    CanvasState.isResizing = true;
    CanvasState.currentHandle = e.target;

    const logo = CanvasElements.placedLogo;
    const rect = logo.getBoundingClientRect();

    CanvasState.startX = e.clientX;
    CanvasState.startY = e.clientY;
    CanvasState.startWidth = rect.width;
    CanvasState.startHeight = rect.height;
}

function startResizeTouch(e) {
    e.stopPropagation();
    e.preventDefault();

    const touch = e.touches[0];

    CanvasState.isResizing = true;
    CanvasState.currentHandle = e.target;

    const logo = CanvasElements.placedLogo;
    const rect = logo.getBoundingClientRect();

    CanvasState.startX = touch.clientX;
    CanvasState.startY = touch.clientY;
    CanvasState.startWidth = rect.width;
    CanvasState.startHeight = rect.height;
}

function resize(e) {
    if (!CanvasState.isResizing) return;

    const logo = CanvasElements.placedLogo;
    const handle = CanvasState.currentHandle;

    if (!logo || !handle) return;

    const deltaX = e.clientX - CanvasState.startX;
    const deltaY = e.clientY - CanvasState.startY;

    let newWidth = CanvasState.startWidth;
    let newHeight = CanvasState.startHeight;

    // Calculate new size based on handle position
    if (handle.classList.contains('se') || handle.classList.contains('ne')) {
        newWidth = CanvasState.startWidth + deltaX;
    }
    if (handle.classList.contains('sw') || handle.classList.contains('nw')) {
        newWidth = CanvasState.startWidth - deltaX;
    }

    // Maintain aspect ratio
    const aspectRatio = CanvasState.startWidth / CanvasState.startHeight;
    newHeight = newWidth / aspectRatio;

    // Minimum size
    newWidth = Math.max(40, newWidth);
    newHeight = Math.max(40, newHeight);

    // Maximum size
    newWidth = Math.min(250, newWidth);
    newHeight = Math.min(250, newHeight);

    logo.style.width = `${newWidth}px`;
    logo.style.height = `${newHeight}px`;
}

function resizeTouch(e) {
    if (!CanvasState.isResizing) return;

    e.preventDefault();
    const touch = e.touches[0];

    const logo = CanvasElements.placedLogo;
    const handle = CanvasState.currentHandle;

    if (!logo || !handle) return;

    const deltaX = touch.clientX - CanvasState.startX;

    let newWidth = CanvasState.startWidth;

    if (handle.classList.contains('se') || handle.classList.contains('ne')) {
        newWidth = CanvasState.startWidth + deltaX;
    }
    if (handle.classList.contains('sw') || handle.classList.contains('nw')) {
        newWidth = CanvasState.startWidth - deltaX;
    }

    const aspectRatio = CanvasState.startWidth / CanvasState.startHeight;
    let newHeight = newWidth / aspectRatio;

    newWidth = Math.max(40, Math.min(250, newWidth));
    newHeight = Math.max(40, Math.min(250, newHeight));

    logo.style.width = `${newWidth}px`;
    logo.style.height = `${newHeight}px`;
}

// ============================================
// Remove Logo from Canvas
// ============================================
function removeLogoFromCanvas() {
    if (CanvasElements.placedLogo) {
        CanvasElements.placedLogo.style.display = 'none';
        CanvasElements.placedLogo.classList.remove('selected');
    }
    if (CanvasElements.placeholder) {
        CanvasElements.placeholder.style.display = 'flex';
    }
    if (CanvasElements.canvasLogo) {
        CanvasElements.canvasLogo.src = '';
    }
}

// ============================================
// Initialize on DOM Ready
// ============================================
document.addEventListener('DOMContentLoaded', initCanvas);

// Make functions globally accessible
window.placeLogoOnCanvas = placeLogoOnCanvas;
window.removeLogoFromCanvas = removeLogoFromCanvas;
