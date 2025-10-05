// DOM Elements
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const browseBtn = document.getElementById('browseBtn');
const progressSection = document.getElementById('progressSection');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const progressPercentage = document.getElementById('progressPercentage');
const resultsSection = document.getElementById('resultsSection');
const originalImage = document.getElementById('originalImage');
const processedImage = document.getElementById('processedImage');
const originalSize = document.getElementById('originalSize');
const processedSize = document.getElementById('processedSize');
const processingTime = document.getElementById('processingTime');
const downloadBtn = document.getElementById('downloadBtn');
const shareBtn = document.getElementById('shareBtn');
const newImageBtn = document.getElementById('newImageBtn');
const viewFullscreenBtn = document.getElementById('viewFullscreenBtn');
const downloadOriginalBtn = document.getElementById('downloadOriginalBtn');
const errorSection = document.getElementById('errorSection');
const errorText = document.getElementById('errorText');
const tryAgainBtn = document.getElementById('tryAgainBtn');

// Zoom modal elements
const zoomModal = document.getElementById('zoomModal');
const zoomedImage = document.getElementById('zoomedImage');
const zoomClose = document.getElementById('zoomClose');
const zoomBtns = document.querySelectorAll('.zoom-btn');
const zoomControls = document.querySelectorAll('.zoom-control');

// Processing steps
const step1 = document.getElementById('step1');
const step2 = document.getElementById('step2');
const step3 = document.getElementById('step3');

// Global variables
let currentProcessedFile = null;
let currentUniqueId = null;
let currentOriginalFile = null;
let currentZoomLevel = 1;
let startTime = null;

// File size formatter
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Show/hide sections
function showSection(section) {
    section.style.display = 'block';
}

function hideSection(section) {
    section.style.display = 'none';
}

function hideAllSections() {
    hideSection(progressSection);
    hideSection(resultsSection);
    hideSection(errorSection);
}

// Show error
function showError(message) {
    hideAllSections();
    errorText.textContent = message;
    showSection(errorSection);
}

// Reset to initial state
function resetToInitialState() {
    hideAllSections();
    uploadArea.classList.remove('dragover');
    fileInput.value = '';
    currentProcessedFile = null;
    currentOriginalFile = null;
    currentUniqueId = null;
    currentZoomLevel = 1;
    startTime = null;
    
    // Reset processing steps
    [step1, step2, step3].forEach(step => {
        if (step) step.classList.remove('active');
    });
}

// Update progress with enhanced visual feedback
function updateProgress(percentage, text, step = 1) {
    progressFill.style.width = percentage + '%';
    progressText.textContent = text;
    
    if (progressPercentage) {
        progressPercentage.textContent = Math.round(percentage) + '%';
    }
    
    // Update processing steps
    updateProcessingSteps(step);
    
    // Add visual feedback based on percentage
    if (percentage >= 100) {
        progressFill.style.background = 'var(--success-gradient)';
        setTimeout(() => {
            progressFill.style.background = 'var(--primary-gradient)';
        }, 1000);
    }
}

// Update processing steps visual state
function updateProcessingSteps(activeStep) {
    [step1, step2, step3].forEach((step, index) => {
        if (step) {
            if (index + 1 <= activeStep) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        }
    });
}

// Handle file selection
function handleFileSelect(file) {
    if (!file) return;
    
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp'];
    
    const isValidType = allowedTypes.includes(file.type);
    const isValidExtension = allowedExtensions.some(ext => 
        file.name.toLowerCase().endsWith(ext)
    );
    
    if (!isValidType && !isValidExtension) {
        showError('Please select a valid image file (JPG, PNG, or WEBP).');
        return;
    }
    
    // Validate file size (16MB limit)
    const maxSize = 16 * 1024 * 1024; // 16MB
    if (file.size > maxSize) {
        showError('File size too large. Please select an image smaller than 16MB.');
        return;
    }
    
    // Validate minimum file size for better results
    const minSize = 1024; // 1KB minimum
    if (file.size < minSize) {
        showError('File is too small. Please select a larger image file.');
        return;
    }
    
    // Start upload process
    uploadFile(file);
}

// Upload and process file
function uploadFile(file) {
    hideAllSections();
    showSection(progressSection);
    
    // Record start time for processing duration
    startTime = Date.now();
    
    updateProgress(0, 'Preparing upload...', 1);
    
    const formData = new FormData();
    formData.append('file', file);
    
    const xhr = new XMLHttpRequest();
    
    // Track upload progress
    xhr.upload.addEventListener('progress', function(e) {
        if (e.lengthComputable) {
            const percentComplete = (e.loaded / e.total) * 30; // Upload is 30% of total
            updateProgress(percentComplete, 'Uploading image...', 1);
        }
    });
    
    // Handle response
    xhr.addEventListener('load', function() {
        if (xhr.status === 200) {
            try {
                const response = JSON.parse(xhr.responseText);
                if (response.success) {
                    // Upload completed, now processing
                    updateProgress(35, 'AI analyzing image...', 2);
                    
                    // Enhanced progress simulation with more realistic steps
                    let progress = 35;
                    const progressSteps = [
                        { progress: 45, text: 'Detecting subject boundaries...', step: 2 },
                        { progress: 60, text: 'Applying AI background removal...', step: 2 },
                        { progress: 75, text: 'Refining edges...', step: 2 },
                        { progress: 85, text: 'Optimizing transparency...', step: 2 },
                        { progress: 95, text: 'Finalizing image...', step: 2 },
                        { progress: 100, text: 'Complete! ✨', step: 3 }
                    ];
                    
                    let stepIndex = 0;
                    const progressInterval = setInterval(() => {
                        if (stepIndex < progressSteps.length) {
                            const step = progressSteps[stepIndex];
                            updateProgress(step.progress, step.text, step.step);
                            stepIndex++;
                        } else {
                            clearInterval(progressInterval);
                            // Calculate actual processing time
                            const processingDuration = ((Date.now() - startTime) / 1000).toFixed(1);
                            
                            setTimeout(() => {
                                showResults(response, processingDuration);
                            }, 800);
                        }
                    }, 400);
                    
                } else {
                    showError(response.error || 'Unknown error occurred during processing.');
                }
            } catch (e) {
                showError('Error parsing server response: ' + e.message);
            }
        } else {
            try {
                const response = JSON.parse(xhr.responseText);
                showError(response.error || `Server error: ${xhr.status}`);
            } catch (e) {
                showError(`Network error occurred (${xhr.status}). Please try again.`);
            }
        }
    });
    
    // Handle network errors
    xhr.addEventListener('error', function() {
        showError('Network connection failed. Please check your internet connection and try again.');
    });
    
    // Handle timeout
    xhr.timeout = 60000; // 60 second timeout
    xhr.addEventListener('timeout', function() {
        showError('Upload timed out. The image might be too large or your connection is slow.');
    });
    
    // Send request
    xhr.open('POST', '/upload');
    xhr.send(formData);
}

// Show results
function showResults(response, duration = null) {
    hideAllSections();
    
    // Set global variables for cleanup later
    currentProcessedFile = response.processed_file;
    currentOriginalFile = response.original_file;
    currentUniqueId = response.unique_id;
    
    // Set image sources with loading states
    setImageWithFallback(originalImage, '/preview/' + response.original_file);
    setImageWithFallback(processedImage, '/preview/' + response.processed_file);
    
    // Set file sizes
    originalSize.textContent = formatFileSize(response.original_size);
    processedSize.textContent = formatFileSize(response.processed_size);
    
    // Set processing time
    if (duration && processingTime) {
        processingTime.textContent = `${duration}s`;
    }
    
    // Set download functionality
    setupDownloadButtons(response);
    
    // Animate results section in
    resultsSection.style.animation = 'slideInUp 0.6s ease';
    showSection(resultsSection);
}

// Set image with fallback for loading errors
function setImageWithFallback(imgElement, src) {
    imgElement.style.opacity = '0';
    imgElement.onload = function() {
        imgElement.style.transition = 'opacity 0.3s ease';
        imgElement.style.opacity = '1';
    };
    imgElement.onerror = function() {
        showError('Failed to load processed image. Please try again.');
    };
    imgElement.src = src;
}

// Setup download button functionality
function setupDownloadButtons(response) {
    // Main download button
    downloadBtn.onclick = function() {
        downloadFile(response.processed_file, 'processed_image.png');
    };
    
    // Download original button
    if (downloadOriginalBtn) {
        downloadOriginalBtn.onclick = function() {
            downloadFile(response.original_file, 'original_image');
        };
    }
    
    // Share button (if supported)
    if (shareBtn && navigator.share) {
        shareBtn.onclick = async function() {
            try {
                const imageBlob = await fetch('/preview/' + response.processed_file).then(r => r.blob());
                const file = new File([imageBlob], 'background_removed.png', { type: 'image/png' });
                
                await navigator.share({
                    title: 'Background Removed Image',
                    text: 'Check out this background-removed image!',
                    files: [file]
                });
            } catch (error) {
                // Fallback to copy link
                copyToClipboard(window.location.origin + '/preview/' + response.processed_file);
                showNotification('Image link copied to clipboard!');
            }
        };
    } else if (shareBtn) {
        // Hide share button if not supported
        shareBtn.style.display = 'none';
    }
}

// Download file helper
function downloadFile(filename, downloadName) {
    const link = document.createElement('a');
    link.href = '/download/' + filename;
    link.download = downloadName || filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Show download feedback
    showNotification('Download started! 🎉');
}

// Copy to clipboard helper
function copyToClipboard(text) {
    if (navigator.clipboard) {
        navigator.clipboard.writeText(text);
    } else {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
    }
}

// Show notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--success-gradient);
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        z-index: 10000;
        opacity: 0;
        transform: translateX(100px);
        transition: all 0.3s ease;
        box-shadow: var(--shadow-strong);
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100px)';
        setTimeout(() => document.body.removeChild(notification), 300);
    }, 3000);
}

// Drag and drop functionality
uploadArea.addEventListener('dragover', function(e) {
    e.preventDefault();
    uploadArea.classList.add('dragover');
});

uploadArea.addEventListener('dragleave', function(e) {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
});

uploadArea.addEventListener('drop', function(e) {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFileSelect(files[0]);
    }
});

// Click to browse functionality
browseBtn.addEventListener('click', function() {
    fileInput.click();
});

uploadArea.addEventListener('click', function() {
    fileInput.click();
});

// File input change event
fileInput.addEventListener('change', function() {
    if (this.files && this.files[0]) {
        handleFileSelect(this.files[0]);
    }
});

// New image button
newImageBtn.addEventListener('click', function() {
    // Cleanup current files if any
    if (currentUniqueId) {
        fetch('/cleanup/' + currentUniqueId)
            .catch(error => console.error('Cleanup error:', error));
    }
    
    resetToInitialState();
});

// Try again button
tryAgainBtn.addEventListener('click', function() {
    resetToInitialState();
});

// Zoom functionality
zoomBtns.forEach(btn => {
    btn.addEventListener('click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('data-target');
        const targetImg = document.getElementById(targetId);
        
        if (targetImg && targetImg.src) {
            openZoomModal(targetImg.src);
        }
    });
});

// Zoom modal controls
if (zoomClose) {
    zoomClose.addEventListener('click', closeZoomModal);
}

if (zoomModal) {
    zoomModal.addEventListener('click', function(e) {
        if (e.target === zoomModal) {
            closeZoomModal();
        }
    });
}

zoomControls.forEach(control => {
    control.addEventListener('click', function() {
        const action = this.getAttribute('data-action');
        handleZoomControl(action);
    });
});

// Fullscreen view button
if (viewFullscreenBtn) {
    viewFullscreenBtn.addEventListener('click', function() {
        if (processedImage && processedImage.src) {
            openZoomModal(processedImage.src);
        }
    });
}

// Open zoom modal
function openZoomModal(imageSrc) {
    if (zoomedImage && zoomModal) {
        zoomedImage.src = imageSrc;
        currentZoomLevel = 1;
        zoomedImage.style.transform = `scale(${currentZoomLevel})`;
        zoomModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        
        // Animate modal in
        setTimeout(() => {
            zoomModal.style.opacity = '1';
        }, 10);
    }
}

// Close zoom modal
function closeZoomModal() {
    if (zoomModal) {
        zoomModal.style.opacity = '0';
        setTimeout(() => {
            zoomModal.style.display = 'none';
            document.body.style.overflow = '';
        }, 200);
    }
}

// Handle zoom controls
function handleZoomControl(action) {
    if (!zoomedImage) return;
    
    switch (action) {
        case 'zoom-in':
            currentZoomLevel = Math.min(currentZoomLevel * 1.2, 3);
            break;
        case 'zoom-out':
            currentZoomLevel = Math.max(currentZoomLevel / 1.2, 0.5);
            break;
        case 'reset':
            currentZoomLevel = 1;
            break;
    }
    
    zoomedImage.style.transform = `scale(${currentZoomLevel})`;
}

// Keyboard shortcuts for zoom modal
document.addEventListener('keydown', function(e) {
    if (zoomModal && zoomModal.style.display === 'flex') {
        switch (e.key) {
            case 'Escape':
                closeZoomModal();
                break;
            case '+':
            case '=':
                handleZoomControl('zoom-in');
                break;
            case '-':
                handleZoomControl('zoom-out');
                break;
            case '0':
                handleZoomControl('reset');
                break;
        }
    }
});

// Enhanced drag and drop with visual feedback
let dragCounter = 0;

document.addEventListener('dragenter', function(e) {
    e.preventDefault();
    dragCounter++;
    if (e.dataTransfer.types.includes('Files')) {
        uploadArea.classList.add('dragover');
    }
});

document.addEventListener('dragleave', function(e) {
    e.preventDefault();
    dragCounter--;
    if (dragCounter === 0) {
        uploadArea.classList.remove('dragover');
    }
});

// Window beforeunload event for cleanup
window.addEventListener('beforeunload', function() {
    if (currentUniqueId) {
        navigator.sendBeacon('/cleanup/' + currentUniqueId);
    }
});

// Page load event
document.addEventListener('DOMContentLoaded', function() {
    console.log('🎯 Background Remover App loaded successfully!');
    console.log('✨ Enhanced UI with zoom, animations, and better UX');
    console.log('🚀 Ready to process images...');
    
    // Add loading animation to initial page load
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
});

// Error handling for images with retry functionality
originalImage.addEventListener('error', function() {
    console.error('Error loading original image');
    this.style.opacity = '0.5';
});

processedImage.addEventListener('error', function() {
    console.error('Error loading processed image');
    this.style.opacity = '0.5';
});

// Image load events for better UX
originalImage.addEventListener('load', function() {
    console.log('✓ Original image loaded successfully');
});

processedImage.addEventListener('load', function() {
    console.log('✓ Processed image loaded successfully');
});

// Prevent default drag behaviors on the document
document.addEventListener('dragover', function(e) {
    e.preventDefault();
});

document.addEventListener('drop', function(e) {
    e.preventDefault();
    dragCounter = 0;
    uploadArea.classList.remove('dragover');
});
