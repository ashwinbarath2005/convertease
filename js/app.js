/**
 * ConvertEase - Main Application
 * Handles routing, navigation, and tool initialization
 */

// Application state
const App = {
    currentRoute: 'home',
    routes: {
        'home': {
            section: 'home',
            title: 'ConvertEase - Free Online Multi-Tool Utility Website',
            category: null,
            tool: null
        },
        'image-tools': {
            section: 'image-tools',
            title: 'Image Tools - ConvertEase',
            category: 'Image Tools',
            tool: null
        },
        'image-tools/compressor': {
            section: 'image-tools',
            title: 'Image Compressor - ConvertEase',
            category: 'Image Tools',
            tool: 'compressor'
        },
        'image-tools/jpg-to-png': {
            section: 'image-tools',
            title: 'JPG to PNG Converter - ConvertEase',
            category: 'Image Tools',
            tool: 'jpg-to-png'
        },
        'image-tools/png-to-jpg': {
            section: 'image-tools',
            title: 'PNG to JPG Converter - ConvertEase',
            category: 'Image Tools',
            tool: 'png-to-jpg'
        },
        'image-tools/webp-converter': {
            section: 'image-tools',
            title: 'WEBP Converter - ConvertEase',
            category: 'Image Tools',
            tool: 'webp-converter'
        },
        'pdf-tools': {
            section: 'pdf-tools',
            title: 'PDF Tools - ConvertEase',
            category: 'PDF Tools',
            tool: null
        },
        'pdf-tools/pdf-to-image': {
            section: 'pdf-tools',
            title: 'PDF to Image - ConvertEase',
            category: 'PDF Tools',
            tool: 'pdf-to-image'
        },
        'pdf-tools/merge-pdf': {
            section: 'pdf-tools',
            title: 'Merge PDF - ConvertEase',
            category: 'PDF Tools',
            tool: 'merge-pdf'
        },
        'text-tools': {
            section: 'text-tools',
            title: 'Text Tools - ConvertEase',
            category: 'Text Tools',
            tool: null
        },
        'text-tools/word-counter': {
            section: 'text-tools',
            title: 'Word Counter - ConvertEase',
            category: 'Text Tools',
            tool: 'word-counter'
        },
        'text-tools/character-counter': {
            section: 'text-tools',
            title: 'Character Counter - ConvertEase',
            category: 'Text Tools',
            tool: 'character-counter'
        },
        'text-tools/case-converter': {
            section: 'text-tools',
            title: 'Case Converter - ConvertEase',
            category: 'Text Tools',
            tool: 'case-converter'
        },
        'utility-tools': {
            section: 'utility-tools',
            title: 'Utility Tools - ConvertEase',
            category: 'Utility Tools',
            tool: null
        },
        'utility-tools/password-generator': {
            section: 'utility-tools',
            title: 'Password Generator - ConvertEase',
            category: 'Utility Tools',
            tool: 'password-generator'
        },
        'utility-tools/bmi-calculator': {
            section: 'utility-tools',
            title: 'BMI Calculator - ConvertEase',
            category: 'Utility Tools',
            tool: 'bmi-calculator'
        },
        'utility-tools/age-calculator': {
            section: 'utility-tools',
            title: 'Age Calculator - ConvertEase',
            category: 'Utility Tools',
            tool: 'age-calculator'
        }
    }
};

/**
 * Initialize the application
 */
function initApp() {
    // Set up event listeners
    setupNavigation();
    setupMobileMenu();
    setupRouting();
    
    // Load initial route
    handleRoute();
    
    // Show cookie consent if needed
    checkCookieConsent();
}

/**
 * Set up navigation event listeners
 */
function setupNavigation() {
    // Handle all navigation links
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const href = link.getAttribute('href');
            if (href && href !== '#') {
                navigate(href.substring(1));
            }
        });
    });
}

/**
 * Set up mobile menu toggle
 */
function setupMobileMenu() {
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const navMenu = document.getElementById('navMenu');
    
    if (mobileMenuToggle && navMenu) {
        mobileMenuToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            mobileMenuToggle.classList.toggle('active');
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!navMenu.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
                navMenu.classList.remove('active');
                mobileMenuToggle.classList.remove('active');
            }
        });
    }
}

/**
 * Set up hash-based routing
 */
function setupRouting() {
    // Handle initial hash
    window.addEventListener('load', () => {
        handleRoute();
    });
    
    // Handle hash changes
    window.addEventListener('hashchange', () => {
        handleRoute();
    });
}

/**
 * Navigate to a route
 * @param {string} route - Route path
 */
function navigate(route) {
    if (route === 'home' || route === '') {
        window.location.hash = '';
    } else {
        window.location.hash = route;
    }
    handleRoute();
}

/**
 * Handle route changes
 */
function handleRoute() {
    // Get route from hash
    const hash = window.location.hash.substring(1) || 'home';
    const route = App.routes[hash] || App.routes['home'];
    
    // Update current route
    App.currentRoute = hash;
    
    // Update page title
    document.title = route.title;
    
    // Hide all sections
    document.querySelectorAll('.page-section').forEach(section => {
        section.classList.remove('active');
        section.innerHTML = '';
    });
    
    // Show active section
    const activeSection = document.getElementById(route.section);
    if (activeSection) {
        activeSection.classList.add('active');
        
        // Load tool content
        if (route.tool) {
            loadTool(route.section, route.tool);
        } else if (hash !== 'home') {
            loadCategoryPage(route.section, route.category);
        }
    }
    
    // Update breadcrumb
    updateBreadcrumb(route);
    
    // Update active nav link
    updateActiveNavLink(hash);
    
    // Close mobile menu
    const navMenu = document.getElementById('navMenu');
    if (navMenu) {
        navMenu.classList.remove('active');
    }
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Update breadcrumb navigation
 * @param {Object} route - Current route object
 */
function updateBreadcrumb(route) {
    const breadcrumb = document.getElementById('breadcrumb');
    const breadcrumbCurrent = document.getElementById('breadcrumbCurrent');
    
    if (route.tool || (route.category && route.section !== 'home')) {
        breadcrumb.style.display = 'block';
        let breadcrumbText = route.category || 'Home';
        if (route.tool) {
            breadcrumbText = route.tool.split('-').map(word => 
                word.charAt(0).toUpperCase() + word.slice(1)
            ).join(' ');
        }
        breadcrumbCurrent.textContent = breadcrumbText;
    } else {
        breadcrumb.style.display = 'none';
    }
}

/**
 * Update active navigation link
 * @param {string} route - Current route
 */
function updateActiveNavLink(route) {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // Find and activate matching link
    const links = document.querySelectorAll('.nav-link, .dropdown-menu a');
    links.forEach(link => {
        const href = link.getAttribute('href');
        if (href) {
            const linkRoute = href.substring(1);
            if (linkRoute === route || (route.startsWith(linkRoute) && linkRoute !== '')) {
                link.classList.add('active');
            }
        }
    });
}

/**
 * Load category page (list of tools in category)
 * @param {string} sectionId - Section ID
 * @param {string} categoryName - Category name
 */
function loadCategoryPage(sectionId, categoryName) {
    const section = document.getElementById(sectionId);
    if (!section) return;
    
    const tools = getToolsForCategory(sectionId);
    
    section.innerHTML = `
        <div class="container">
            <div class="tool-header">
                <h1>${categoryName}</h1>
                <p>Choose a tool from the list below</p>
            </div>
            <div class="tool-categories">
                ${tools.map(tool => `
                    <div class="tool-category-card">
                        <div class="tool-icon">${tool.icon}</div>
                        <h2>${tool.name}</h2>
                        <p>${tool.description}</p>
                        <a href="#${tool.route}" class="btn btn-primary">Use Tool</a>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    
    // Re-attach navigation listeners
    setupNavigation();
}

/**
 * Get tools for a category
 * @param {string} categoryId - Category ID
 * @returns {Array} - Array of tool objects
 */
function getToolsForCategory(categoryId) {
    const toolsMap = {
        'image-tools': [
            { icon: '📸', name: 'Image Compressor', description: 'Compress images to reduce file size', route: 'image-tools/compressor' },
            { icon: '🔄', name: 'JPG to PNG', description: 'Convert JPG images to PNG format', route: 'image-tools/jpg-to-png' },
            { icon: '🔄', name: 'PNG to JPG', description: 'Convert PNG images to JPG format', route: 'image-tools/png-to-jpg' },
            { icon: '🔄', name: 'WEBP Converter', description: 'Convert images to WEBP format', route: 'image-tools/webp-converter' }
        ],
        'pdf-tools': [
            { icon: '📄', name: 'PDF to Image', description: 'Convert PDF pages to images', route: 'pdf-tools/pdf-to-image' },
            { icon: '📑', name: 'Merge PDF', description: 'Combine multiple PDF files into one', route: 'pdf-tools/merge-pdf' }
        ],
        'text-tools': [
            { icon: '📝', name: 'Word Counter', description: 'Count words in your text', route: 'text-tools/word-counter' },
            { icon: '🔤', name: 'Character Counter', description: 'Count characters in your text', route: 'text-tools/character-counter' },
            { icon: '🔄', name: 'Case Converter', description: 'Convert text to different cases', route: 'text-tools/case-converter' }
        ],
        'utility-tools': [
            { icon: '🔐', name: 'Password Generator', description: 'Generate secure passwords', route: 'utility-tools/password-generator' },
            { icon: '⚖️', name: 'BMI Calculator', description: 'Calculate your Body Mass Index', route: 'utility-tools/bmi-calculator' },
            { icon: '🎂', name: 'Age Calculator', description: 'Calculate your age in years, months, and days', route: 'utility-tools/age-calculator' }
        ]
    };
    
    return toolsMap[categoryId] || [];
}

/**
 * Load tool content
 * @param {string} sectionId - Section ID
 * @param {string} toolName - Tool name
 */
function loadTool(sectionId, toolName) {
    const section = document.getElementById(sectionId);
    if (!section) return;
    
    // Clear section
    section.innerHTML = '';
    
    // Load tool based on section
    switch (sectionId) {
        case 'image-tools':
            if (typeof ImageTools !== 'undefined' && ImageTools[toolName]) {
                ImageTools[toolName](section);
            }
            break;
        case 'pdf-tools':
            if (typeof PDFTools !== 'undefined' && PDFTools[toolName]) {
                PDFTools[toolName](section);
            }
            break;
        case 'text-tools':
            if (typeof TextTools !== 'undefined' && TextTools[toolName]) {
                TextTools[toolName](section);
            }
            break;
        case 'utility-tools':
            if (typeof UtilityTools !== 'undefined' && UtilityTools[toolName]) {
                UtilityTools[toolName](section);
            }
            break;
    }
    
    // Re-attach navigation listeners
    setupNavigation();
}

/**
 * Check and show cookie consent
 */
function checkCookieConsent() {
    const consent = localStorage.getItem('cookieConsent');
    const cookieConsent = document.getElementById('cookieConsent');
    
    if (!consent && cookieConsent) {
        cookieConsent.style.display = 'block';
        
        const acceptBtn = document.getElementById('cookieAccept');
        if (acceptBtn) {
            acceptBtn.addEventListener('click', () => {
                localStorage.setItem('cookieConsent', 'accepted');
                cookieConsent.style.display = 'none';
            });
        }
    }
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

