/**
 * Main JavaScript - Cassava Hub
 * Handles animations, interactions, and general functionality
 */

// Initialize AOS on page load
document.addEventListener('DOMContentLoaded', function() {
    AOS.init({
        duration: 800,
        easing: 'ease-in-out',
        once: true,
        offset: 100
    });

    // Remove loading animation after 2 seconds
    setTimeout(function() {
        const loadingAnimation = document.getElementById('loadingAnimation');
        if (loadingAnimation) {
            loadingAnimation.style.animation = 'fadeOut 0.5s ease-in-out forwards';
            setTimeout(() => loadingAnimation.remove(), 500);
        }
    }, 2000);

    // Smooth scroll to sections
    setupSmoothScroll();

    // Initialize tooltips if Bootstrap is available
    if (typeof bootstrap !== 'undefined') {
        const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
        tooltipTriggerList.map(function(tooltipTriggerEl) {
            return new bootstrap.Tooltip(tooltipTriggerEl);
        });
    }
});

/**
 * Setup smooth scrolling for anchor links
 */
function setupSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href !== '#' && document.querySelector(href)) {
                e.preventDefault();
                const target = document.querySelector(href);
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

/**
 * Show Toast Notification
 */
function showToast(message, type = 'info', duration = 3000) {
    const toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-animate`;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');

    const bgClass = type === 'success' ? 'bg-success' : 
                    type === 'error' ? 'bg-danger' : 
                    type === 'warning' ? 'bg-warning' : 'bg-info';

    const textColor = type === 'warning' ? 'text-dark' : 'text-white';

    toast.innerHTML = `
        <div class="toast-header ${bgClass} ${textColor}">
            <strong class="me-auto">
                ${type.charAt(0).toUpperCase() + type.slice(1)}
            </strong>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast"></button>
        </div>
        <div class="toast-body ${type === 'warning' ? 'text-dark' : ''}">
            ${message}
        </div>
    `;

    toastContainer.appendChild(toast);

    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();

    setTimeout(() => {
        toast.remove();
    }, duration);
}

/**
 * Add animation to elements on scroll
 */
function observeElements() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in-up');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('[data-animate]').forEach(el => {
        observer.observe(el);
    });
}

/**
 * GSAP Animations
 */
if (typeof gsap !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    // Animate hero section on load
    window.addEventListener('load', () => {
        gsap.timeline()
            .from('.hero-title', { duration: 1, opacity: 0, y: 30, ease: 'power2.out' })
            .from('.hero-subtitle', { duration: 0.8, opacity: 0, y: 20, ease: 'power2.out' }, '-=0.5')
            .from('.btn', { duration: 0.8, opacity: 0, scale: 0.9, ease: 'back.out' }, '-=0.5');
    });

    // Animate cards on scroll
    gsap.utils.toArray('.cassava-card, .step-card, .testimonial-card').forEach(card => {
        gsap.to(card, {
            scrollTrigger: {
                trigger: card,
                start: 'top 80%',
                markers: false
            },
            opacity: 1,
            y: 0,
            duration: 0.8
        });
    });
}

/**
 * Initialize hover effects
 */
function initializeHoverEffects() {
    // Button hover animations
    const buttons = document.querySelectorAll('.btn, .smooth-hover-btn');
    buttons.forEach(btn => {
        btn.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-2px)';
        });
        btn.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });

    // Card hover effects
    const cards = document.querySelectorAll('.cassava-card, .testimonial-card, .contact-card');
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px)';
        });
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
}

// Initialize hover effects
document.addEventListener('DOMContentLoaded', initializeHoverEffects);

/**
 * Responsive Navigation
 */
document.addEventListener('DOMContentLoaded', function() {
    const navToggle = document.querySelector('.navbar-toggler');
    const navCollapse = document.querySelector('.navbar-collapse');

    if (navToggle && navCollapse) {
        const navLinks = navCollapse.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                const bsCollapse = new bootstrap.Collapse(navCollapse, {
                    toggle: false
                });
                bsCollapse.hide();
            });
        });
    }
});

/**
 * Intersection Observer for animations
 */
function setupIntersectionObserver() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.animation = 'fadeInUp 0.6s ease forwards';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('[data-aos]').forEach(element => {
        observer.observe(element);
    });
}

document.addEventListener('DOMContentLoaded', setupIntersectionObserver);
document.addEventListener('DOMContentLoaded', initializeCassavaWheel);
document.addEventListener('DOMContentLoaded', initializePriceOrdering);

/**
 * Price-based order selection on homepage
 */
function initializePriceOrdering() {
    const packageButtons = document.querySelectorAll('.price-package-card');
    const selectedPriceLabel = document.getElementById('selectedPriceLabel');
    const selectedQuantityLabel = document.getElementById('selectedQuantityLabel');
    const quickOrderBtn = document.getElementById('quickOrderBtn');
    let selectedAmount = null;

    packageButtons.forEach(button => {
        button.addEventListener('click', () => {
            packageButtons.forEach(btn => btn.classList.remove('selected'));
            button.classList.add('selected');

            selectedAmount = button.dataset.amount;
            if (selectedPriceLabel) {
                selectedPriceLabel.textContent = `${selectedAmount} TSH`;
            }
            if (selectedQuantityLabel) {
                selectedQuantityLabel.textContent = '';
            }
            if (quickOrderBtn) {
                quickOrderBtn.disabled = false;
            }
        });
    });

    if (quickOrderBtn) {
        quickOrderBtn.addEventListener('click', () => {
            if (!selectedAmount) return;
            window.location.href = `order.html?amount=${selectedAmount}`;
        });
    }
}

/**
 * Cassava food wheel interaction
 */
function initializeCassavaWheel() {
    const spinBtn = document.getElementById('spinWheelBtn');
    const foodWheel = document.getElementById('foodWheel');
    const wheelResult = document.getElementById('wheelResult');

    if (!spinBtn || !foodWheel || !wheelResult) return;

    const wheelItems = Array.from(foodWheel.querySelectorAll('.wheel-item'));
    let rotation = 0;
    let isSpinning = false;

    const favoriteBtn = document.getElementById('favoriteBtn');
    const favoriteLabel = document.getElementById('favoriteLabel');
    let currentSelection = null;

    if (favoriteBtn) {
        favoriteBtn.addEventListener('click', function() {
            if (!currentSelection) return;
            localStorage.setItem('cassavaWheelFavorite', currentSelection);
            if (favoriteLabel) {
                favoriteLabel.textContent = currentSelection;
            }
            showToast(`${currentSelection} has been saved as your favorite!`, 'success');
        });
    }

    const savedFavorite = localStorage.getItem('cassavaWheelFavorite');
    if (savedFavorite && favoriteLabel) {
        favoriteLabel.textContent = savedFavorite;
    }

    spinBtn.addEventListener('click', function() {
        if (isSpinning) return;
        isSpinning = true;
        spinBtn.disabled = true;

        const selectedIndex = Math.floor(Math.random() * wheelItems.length);
        const segmentAngle = 360 / wheelItems.length;
        const spins = 5 + Math.floor(Math.random() * 3);
        const targetRotation = spins * 360 + selectedIndex * segmentAngle + (segmentAngle / 2);

        rotation += targetRotation;
        foodWheel.style.transition = 'transform 4s cubic-bezier(0.25, 0.1, 0.25, 1)';
        foodWheel.style.transform = `rotate(${rotation}deg)`;

        const selectedOption = wheelItems[selectedIndex].dataset.label || 'Cassava Crisp';
        currentSelection = selectedOption;

        setTimeout(() => {
            wheelResult.innerHTML = `<strong>🎉 You got: ${selectedOption}!</strong><br><small>Perfect choice for your order</small>`;
            if (favoriteBtn) {
                favoriteBtn.disabled = false;
            }
            showToast(`🎉 Enjoy your ${selectedOption}!`, 'success');
            spinBtn.disabled = false;
            isSpinning = false;
        }, 4200);
    });
}

/**
 * Add active class to nav based on scroll position
 */
window.addEventListener('scroll', function() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.navbar-nav .nav-link');

    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').includes(current)) {
            link.classList.add('active');
        }
    });
});

// Export functions for use in other scripts
window.showToast = showToast;
window.setupSmoothScroll = setupSmoothScroll;

/* ============================================
   CASSAVA PRODUCTS SLIDESHOW
   ============================================ */

let slideShowState = {
    currentSlide: 1,
    autoplayInterval: null,
    isAutoplay: true,
    slideShowActive: false
};

/**
 * Initialize the product slideshow
 */
function initializeProductSlideshow() {
    slideShowState.slideShowActive = true;
    
    // Set up event listeners
    const prevBtn = document.getElementById('prevSlide');
    const nextBtn = document.getElementById('nextSlide');
    const autoplayToggle = document.getElementById('autoplayToggle');

    if (prevBtn) {
        prevBtn.addEventListener('click', () => changeSlide(-1));
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => changeSlide(1));
    }

    if (autoplayToggle) {
        autoplayToggle.addEventListener('click', toggleAutoplay);
    }

    // Start autoplay
    startAutoplay();

    // Handle keyboard navigation
    document.addEventListener('keydown', handleKeyboardNavigation);
}

/**
 * Display a specific slide
 */
function showSlide(n) {
    const slides = document.querySelectorAll('.slide');
    const indicators = document.querySelectorAll('.indicator');

    if (!slides.length) return;

    // Wrap around
    if (n > slides.length) slideShowState.currentSlide = 1;
    if (n < 1) slideShowState.currentSlide = slides.length;

    // Hide all slides
    slides.forEach(slide => {
        slide.style.display = 'none';
    });

    // Remove active class from all indicators
    indicators.forEach(indicator => {
        indicator.classList.remove('active');
    });

    // Show current slide
    if (slides[slideShowState.currentSlide - 1]) {
        slides[slideShowState.currentSlide - 1].style.display = 'block';
        slides[slideShowState.currentSlide - 1].classList.add('fade-slide');
    }

    // Highlight current indicator
    if (indicators[slideShowState.currentSlide - 1]) {
        indicators[slideShowState.currentSlide - 1].classList.add('active');
    }
}

/**
 * Change slide (next or previous)
 */
function changeSlide(n) {
    // Reset autoplay timer when user manually changes slide
    if (slideShowState.isAutoplay) {
        clearInterval(slideShowState.autoplayInterval);
        startAutoplay();
    }

    slideShowState.currentSlide += n;
    showSlide(slideShowState.currentSlide);
}

/**
 * Go to specific slide via indicator click
 */
function currentSlide(n) {
    // Reset autoplay timer when user manually changes slide
    if (slideShowState.isAutoplay) {
        clearInterval(slideShowState.autoplayInterval);
        startAutoplay();
    }

    slideShowState.currentSlide = n;
    showSlide(slideShowState.currentSlide);
}

/**
 * Auto-advance slides
 */
function autoplaySlides() {
    slideShowState.currentSlide++;
    showSlide(slideShowState.currentSlide);
}

/**
 * Start autoplay
 */
function startAutoplay() {
    if (!slideShowState.isAutoplay || !slideShowState.slideShowActive) return;

    slideShowState.autoplayInterval = setInterval(() => {
        autoplaySlides();
    }, 5000); // Change slide every 5 seconds
}

/**
 * Stop autoplay
 */
function stopAutoplay() {
    if (slideShowState.autoplayInterval) {
        clearInterval(slideShowState.autoplayInterval);
        slideShowState.autoplayInterval = null;
    }
}

/**
 * Toggle autoplay
 */
function toggleAutoplay() {
    const autoplayToggle = document.getElementById('autoplayToggle');
    
    slideShowState.isAutoplay = !slideShowState.isAutoplay;

    if (slideShowState.isAutoplay) {
        startAutoplay();
        if (autoplayToggle) {
            autoplayToggle.innerHTML = '<i class="fas fa-pause me-2"></i> Pause Auto-play';
            autoplayToggle.classList.remove('btn-warning');
            autoplayToggle.classList.add('btn-outline-secondary');
        }
    } else {
        stopAutoplay();
        if (autoplayToggle) {
            autoplayToggle.innerHTML = '<i class="fas fa-play me-2"></i> Resume Auto-play';
            autoplayToggle.classList.add('btn-warning');
            autoplayToggle.classList.remove('btn-outline-secondary');
        }
    }
}

/**
 * Handle keyboard navigation
 */
function handleKeyboardNavigation(e) {
    if (!slideShowState.slideShowActive) return;

    if (e.key === 'ArrowLeft') {
        changeSlide(-1);
    } else if (e.key === 'ArrowRight') {
        changeSlide(1);
    }
}

/**
 * Pause autoplay on mouse enter, resume on mouse leave
 */
function setupSlideshowHoverPause() {
    const slideshowContainer = document.querySelector('.slideshow-container');
    
    if (slideshowContainer) {
        slideshowContainer.addEventListener('mouseenter', () => {
            if (slideShowState.isAutoplay) {
                stopAutoplay();
            }
        });

        slideshowContainer.addEventListener('mouseleave', () => {
            if (slideShowState.isAutoplay) {
                startAutoplay();
            }
        });
    }
}

// Initialize slideshow when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    initializeProductSlideshow();
    setupSlideshowHoverPause();
    
    // Show first slide
    showSlide(slideShowState.currentSlide);
});

// Make functions globally accessible
window.changeSlide = changeSlide;
window.currentSlide = currentSlide;
window.toggleAutoplay = toggleAutoplay;
