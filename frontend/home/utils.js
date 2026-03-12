/**
 * Sakha Platform - Shared Utilities
 * Provides common functionality across all pages
 * Includes page memory, navigation, and UI interactions
 */

// ============ PAGE MEMORY FEATURE ============
class PageMemory {
    constructor() {
        this.pageKey = 'sakha_current_page';
    }

    /**
     * Save current page to localStorage
     */
    savePage() {
        try {
            const currentUrl = window.location.pathname.split('/').pop() || 'index.html';
            localStorage.setItem(this.pageKey, currentUrl);
        } catch (e) {
            console.warn('Failed to save page:', e);
        }
    }

    /**
     * Get last visited page
     */
    getLastPage() {
        try {
            return localStorage.getItem(this.pageKey) || 'index.html';
        } catch (e) {
            console.warn('Failed to get last page:', e);
            return 'index.html';
        }
    }

    /**
     * Track page visit on page load
     */
    trackPageVisit() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.savePage());
        } else {
            this.savePage();
        }
    }
}

// ============ INITIALIZATION ============
let pageMemory = null;

document.addEventListener('DOMContentLoaded', function() {
    // Initialize page memory
    pageMemory = new PageMemory();
    pageMemory.trackPageVisit();

    // Mobile Menu Toggle
    initMobileMenu();

    // Smooth Scrolling
    initSmoothScrolling();

    // Scroll animations
    initScrollAnimations();

    // Navbar scroll effect
    initNavbarScrollEffect();

    // Button ripple effect
    initButtonRipple();

    // Modal functionality
    initModals();
});

// ============ MOBILE MENU ============
function initMobileMenu() {
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const navActions = document.querySelector('.nav-actions');
    
    if (!mobileMenuToggle) return;

    mobileMenuToggle.addEventListener('click', function() {
        navMenu?.classList.toggle('active');
        navActions?.classList.toggle('active');
        this.classList.toggle('active');
    });

    // Close menu when a link is clicked
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function() {
            navMenu?.classList.remove('active');
            navActions?.classList.remove('active');
            mobileMenuToggle?.classList.remove('active');
        });
    });
}

// ============ SMOOTH SCROLLING ============
function initSmoothScrolling() {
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
}

// ============ SCROLL ANIMATIONS ============
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe all animated elements
    const animateSelectors = [
        '.feature-card',
        '.problem-card',
        '.pricing-card',
        '.game-card',
        '.space-card',
        '.level-card',
        '.resource-card'
    ];

    animateSelectors.forEach(selector => {
        document.querySelectorAll(selector).forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            el.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
            observer.observe(el);
        });
    });
}

// ============ NAVBAR SCROLL EFFECT ============
function initNavbarScrollEffect() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(255, 248, 243, 0.98)';
            navbar.style.boxShadow = '0 2px 20px rgba(45, 49, 66, 0.1)';
        } else {
            navbar.style.background = 'rgba(255, 248, 243, 0.95)';
            navbar.style.boxShadow = 'none';
        }
    });
}

// ============ BUTTON RIPPLE EFFECT ============
function initButtonRipple() {
    // Add ripple effect styles
    const style = document.createElement('style');
    style.textContent = `
        .btn {
            position: relative;
            overflow: hidden;
        }
        .ripple {
            position: absolute;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.6);
            transform: scale(0);
            animation: ripple-animation 0.6s ease-out;
            pointer-events: none;
        }
        @keyframes ripple-animation {
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);

    // Apply ripple to all buttons
    document.querySelectorAll('.btn').forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;

            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.classList.add('ripple');

            this.appendChild(ripple);

            setTimeout(() => ripple.remove(), 600);
        });
    });
}

// ============ FORM VALIDATION ============
function validateForm(formId) {
    const form = document.getElementById(formId);
    if (!form) return false;
    
    const inputs = form.querySelectorAll('input[required], textarea[required]');
    let isValid = true;

    inputs.forEach(input => {
        if (!input.value.trim()) {
            input.style.borderColor = '#DC2626';
            isValid = false;
        } else {
            input.style.borderColor = '';
        }
    });

    return isValid;
}

// ============ MODAL FUNCTIONALITY ============
function initModals() {
    // Click outside modal to close
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            closeModal(e.target.id);
        }
    });
}

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = '';
    }
}

// ============ UTILITY FUNCTIONS ============

/**
 * Format currency in INR
 */
function formatINR(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(amount);
}

/**
 * Get current user session
 */
function getUserSession() {
    try {
        return JSON.parse(localStorage.getItem('sakha_user_session'));
    } catch (e) {
        return null;
    }
}

/**
 * Set user session
 */
function setUserSession(userData) {
    try {
        localStorage.setItem('sakha_user_session', JSON.stringify(userData));
    } catch (e) {
        console.warn('Failed to save user session:', e);
    }
}

/**
 * Clear user session
 */
function clearUserSession() {
    try {
        localStorage.removeItem('sakha_user_session');
    } catch (e) {
        console.warn('Failed to clear user session:', e);
    }
}

/**
 * Check if user is logged in
 */
function isUserLoggedIn() {
    return getUserSession() !== null;
}

/**
 * Navigate to page with page memory
 */
function navigateToPage(pageUrl) {
    pageMemory?.savePage();
    window.location.href = pageUrl;
}

/**
 * Log analytics event (for future integration)
 */
function logEvent(eventName, eventData = {}) {
    console.log('Event:', eventName, eventData);
    // Can be integrated with analytics service later
}

/**
 * Debounce function for performance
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
 * Show notification/toast
 */
function showNotification(message, type = 'info', duration = 3000) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px 24px;
        background: ${type === 'success' ? '#10B981' : type === 'error' ? '#EF4444' : '#3B82F6'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    if (duration > 0) {
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }, duration);
    }
}

// Export functions for use in other files
window.Utils = {
    pageMemory,
    validateForm,
    openModal,
    closeModal,
    formatINR,
    getUserSession,
    setUserSession,
    clearUserSession,
    isUserLoggedIn,
    navigateToPage,
    logEvent,
    debounce,
    showNotification
};
