/**
 * ConvertEase - Utility Functions
 * Shared helper functions for file handling, validation, and common operations
 */

/**
 * File validation utilities
 */
const FileUtils = {
    /**
     * Validate if file is an image
     * @param {File} file - File object to validate
     * @returns {boolean} - True if valid image
     */
    isValidImage(file) {
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
        return validTypes.includes(file.type);
    },

    /**
     * Validate if file is a PDF
     * @param {File} file - File object to validate
     * @returns {boolean} - True if valid PDF
     */
    isValidPDF(file) {
        return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    },

    /**
     * Get file size in human-readable format
     * @param {number} bytes - File size in bytes
     * @returns {string} - Formatted file size
     */
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    },

    /**
     * Get file extension from filename
     * @param {string} filename - File name
     * @returns {string} - File extension (without dot)
     */
    getFileExtension(filename) {
        return filename.split('.').pop().toLowerCase();
    },

    /**
     * Validate file size (max size in MB)
     * @param {File} file - File object to validate
     * @param {number} maxSizeMB - Maximum size in MB
     * @returns {boolean} - True if file size is valid
     */
    isValidFileSize(file, maxSizeMB = 10) {
        const maxSizeBytes = maxSizeMB * 1024 * 1024;
        return file.size <= maxSizeBytes;
    }
};

/**
 * Image processing utilities using Canvas API
 */
const ImageUtils = {
    /**
     * Load image from file
     * @param {File} file - Image file
     * @returns {Promise<HTMLImageElement>} - Loaded image element
     */
    loadImage(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => resolve(img);
                img.onerror = reject;
                img.src = e.target.result;
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    },

    /**
     * Compress image using Canvas API
     * @param {HTMLImageElement} img - Image element
     * @param {number} quality - Compression quality (0-1)
     * @param {string} outputFormat - Output format (image/jpeg, image/png, image/webp)
     * @returns {Promise<Blob>} - Compressed image blob
     */
    compressImage(img, quality = 0.8, outputFormat = 'image/jpeg') {
        return new Promise((resolve, reject) => {
            try {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                
                // Fill white background for JPEG conversion
                if (outputFormat === 'image/jpeg') {
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                }
                
                ctx.drawImage(img, 0, 0);
                
                canvas.toBlob(
                    (blob) => {
                        if (blob) {
                            resolve(blob);
                        } else {
                            reject(new Error('Failed to compress image'));
                        }
                    },
                    outputFormat,
                    quality
                );
            } catch (error) {
                reject(error);
            }
        });
    },

    /**
     * Convert image to different format
     * @param {HTMLImageElement} img - Image element
     * @param {string} outputFormat - Target format
     * @param {number} quality - Quality for lossy formats (0-1)
     * @returns {Promise<Blob>} - Converted image blob
     */
    convertImageFormat(img, outputFormat, quality = 0.9) {
        return this.compressImage(img, quality, outputFormat);
    },

    /**
     * Resize image while maintaining aspect ratio
     * @param {HTMLImageElement} img - Image element
     * @param {number} maxWidth - Maximum width
     * @param {number} maxHeight - Maximum height
     * @returns {Object} - New dimensions {width, height}
     */
    calculateDimensions(img, maxWidth, maxHeight) {
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
        }

        if (height > maxHeight) {
            width = (width * maxHeight) / height;
            height = maxHeight;
        }

        return { width: Math.round(width), height: Math.round(height) };
    }
};

/**
 * Download utilities
 */
const DownloadUtils = {
    /**
     * Download blob as file
     * @param {Blob} blob - Blob to download
     * @param {string} filename - Name for downloaded file
     */
    downloadBlob(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        // Clean up the object URL after a delay
        setTimeout(() => URL.revokeObjectURL(url), 100);
    },

    /**
     * Download text as file
     * @param {string} text - Text content
     * @param {string} filename - Name for downloaded file
     * @param {string} mimeType - MIME type (default: text/plain)
     */
    downloadText(text, filename, mimeType = 'text/plain') {
        const blob = new Blob([text], { type: mimeType });
        this.downloadBlob(blob, filename);
    }
};

/**
 * Input validation and sanitization
 */
const ValidationUtils = {
    /**
     * Sanitize string input
     * @param {string} input - Input string
     * @returns {string} - Sanitized string
     */
    sanitizeString(input) {
        if (typeof input !== 'string') return '';
        return input.trim();
    },

    /**
     * Validate email format
     * @param {string} email - Email address
     * @returns {boolean} - True if valid email
     */
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },

    /**
     * Validate number range
     * @param {number} value - Number to validate
     * @param {number} min - Minimum value
     * @param {number} max - Maximum value
     * @returns {boolean} - True if in range
     */
    isInRange(value, min, max) {
        const num = Number(value);
        return !isNaN(num) && num >= min && num <= max;
    },

    /**
     * Validate date
     * @param {string|Date} date - Date to validate
     * @returns {boolean} - True if valid date
     */
    isValidDate(date) {
        const d = new Date(date);
        return d instanceof Date && !isNaN(d);
    }
};

/**
 * Text processing utilities
 */
const TextUtils = {
    /**
     * Count words in text
     * @param {string} text - Text to count
     * @returns {number} - Word count
     */
    countWords(text) {
        if (!text || typeof text !== 'string') return 0;
        const words = text.trim().split(/\s+/).filter(word => word.length > 0);
        return words.length;
    },

    /**
     * Count characters in text
     * @param {string} text - Text to count
     * @param {boolean} includeSpaces - Include spaces in count
     * @returns {number} - Character count
     */
    countCharacters(text, includeSpaces = true) {
        if (!text || typeof text !== 'string') return 0;
        return includeSpaces ? text.length : text.replace(/\s/g, '').length;
    },

    /**
     * Convert text to different cases
     * @param {string} text - Text to convert
     * @param {string} caseType - Case type (uppercase, lowercase, title, sentence, camel, kebab, snake)
     * @returns {string} - Converted text
     */
    convertCase(text, caseType) {
        if (!text || typeof text !== 'string') return '';

        switch (caseType) {
            case 'uppercase':
                return text.toUpperCase();
            case 'lowercase':
                return text.toLowerCase();
            case 'title':
                return text.replace(/\w\S*/g, (txt) => 
                    txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
                );
            case 'sentence':
                return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
            case 'camel':
                return text.replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) => 
                    index === 0 ? word.toLowerCase() : word.toUpperCase()
                ).replace(/\s+/g, '');
            case 'kebab':
                return text.toLowerCase().replace(/\s+/g, '-').replace(/[^\w\-]+/g, '');
            case 'snake':
                return text.toLowerCase().replace(/\s+/g, '_').replace(/[^\w\_]+/g, '');
            default:
                return text;
        }
    }
};

/**
 * Debounce function for performance optimization
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} - Debounced function
 */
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

/**
 * Show message to user
 * @param {string} message - Message text
 * @param {string} type - Message type (success, error, info)
 * @param {HTMLElement} container - Container element to append message
 * @param {number} duration - Auto-hide duration in ms (0 = no auto-hide)
 */
function showMessage(message, type = 'info', container = document.body, duration = 5000) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message message-${type}`;
    messageDiv.textContent = message;
    
    // Insert at the beginning of container
    if (container.firstChild) {
        container.insertBefore(messageDiv, container.firstChild);
    } else {
        container.appendChild(messageDiv);
    }

    // Auto-hide after duration
    if (duration > 0) {
        setTimeout(() => {
            messageDiv.style.opacity = '0';
            messageDiv.style.transition = 'opacity 0.3s';
            setTimeout(() => messageDiv.remove(), 300);
        }, duration);
    }

    return messageDiv;
}

/**
 * Format number with commas
 * @param {number} num - Number to format
 * @returns {string} - Formatted number
 */
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * Generate random string
 * @param {number} length - Length of string
 * @param {string} charset - Character set to use
 * @returns {string} - Random string
 */
function generateRandomString(length, charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789') {
    let result = '';
    for (let i = 0; i < length; i++) {
        result += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    return result;
}

// Export utilities (for use in other modules)
if (typeof window !== 'undefined') {
    window.FileUtils = FileUtils;
    window.ImageUtils = ImageUtils;
    window.DownloadUtils = DownloadUtils;
    window.ValidationUtils = ValidationUtils;
    window.TextUtils = TextUtils;
    window.debounce = debounce;
    window.showMessage = showMessage;
    window.formatNumber = formatNumber;
    window.generateRandomString = generateRandomString;
}

