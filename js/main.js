/**
 * EXCEED SOLAR - MAIN JAVASCRIPT (MERGED)
 * Handles all interactive functionality with fixes
 */

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

/**
 * Throttle function to limit function calls
 */
function throttle(func, wait) {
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
 * Debounce function for delayed execution
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}

/**
 * Check if element is in viewport
 */
function isInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}

// ==========================================
// MOBILE MENU FUNCTIONALITY
// ==========================================

function initMobileMenu() {
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const navMenu = document.getElementById('navMenu');
    const body = document.body;

    if (mobileMenuToggle && navMenu) {
        mobileMenuToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            mobileMenuToggle.classList.toggle('active');
            body.classList.toggle('menu-open');
        });

        // Close menu when clicking on a link
        const navLinks = navMenu.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                // If it's a dropdown parent, toggle dropdown on mobile
                const parent = link.closest('.dropdown');
                if (parent && window.innerWidth <= 767) {
                    e.preventDefault();
                    parent.classList.toggle('active');
                    return;
                }

                // Close menu on regular link click
                if (window.innerWidth <= 767) {
                    navMenu.classList.remove('active');
                    mobileMenuToggle.classList.remove('active');
                    body.classList.remove('menu-open');
                }
            });
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 767 &&
                navMenu.classList.contains('active') &&
                !navMenu.contains(e.target) &&
                !mobileMenuToggle.contains(e.target)) {
                navMenu.classList.remove('active');
                mobileMenuToggle.classList.remove('active');
                body.classList.remove('menu-open');
            }
        });
    }
}

// ==========================================
// DROPDOWN MENU - FIXED TIMEOUT ISSUE
// ==========================================

function initDropdownMenus() {
    const dropdowns = document.querySelectorAll('.dropdown');

    dropdowns.forEach(dropdown => {
        let closeTimeout;
        const dropdownMenu = dropdown.querySelector('.dropdown-menu');
        const parentLink = dropdown.querySelector('.nav-link');

        if (!dropdownMenu) return;

        if (parentLink) {
            parentLink.setAttribute('aria-haspopup', 'true');
            parentLink.setAttribute('aria-expanded', 'false');
        }

        const openDropdown = () => {
            clearTimeout(closeTimeout);
            dropdown.classList.add('is-open');
            parentLink?.setAttribute('aria-expanded', 'true');
        };

        const closeDropdown = () => {
            dropdown.classList.remove('is-open');
            parentLink?.setAttribute('aria-expanded', 'false');
        };

        const scheduleClose = () => {
            clearTimeout(closeTimeout);
            closeTimeout = setTimeout(closeDropdown, 250);
        };

        if (window.innerWidth > 767 && !dropdown.dataset.desktopBound) {
            dropdown.addEventListener('mouseenter', openDropdown);
            dropdown.addEventListener('mouseleave', scheduleClose);
            dropdownMenu.addEventListener('mouseenter', openDropdown);
            dropdownMenu.addEventListener('mouseleave', scheduleClose);
            dropdown.dataset.desktopBound = 'true';
        }

        if (parentLink && !dropdown.dataset.keyboardBound) {
            parentLink.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    dropdown.classList.toggle('is-open');
                    parentLink.setAttribute('aria-expanded', dropdown.classList.contains('is-open') ? 'true' : 'false');
                }
                if (e.key === 'Escape') {
                    closeDropdown();
                }
            });
            dropdown.dataset.keyboardBound = 'true';
        }
    });
}

// ==========================================
// STICKY HEADER
// ==========================================

function initStickyHeader() {
    const header = document.getElementById('header');

    if (header) {
        const handleScroll = throttle(() => {
            if (window.scrollY > 100) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }, 100);

        window.addEventListener('scroll', handleScroll);
    }
}

// ==========================================
// BACK TO TOP BUTTON
// ==========================================

function initBackToTop() {
    const backToTopBtn = document.getElementById('backToTop');

    if (backToTopBtn) {
        const handleScroll = throttle(() => {
            if (window.scrollY > 300) {
                backToTopBtn.classList.add('visible');
            } else {
                backToTopBtn.classList.remove('visible');
            }
        }, 100);

        window.addEventListener('scroll', handleScroll);

        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
}

// ==========================================
// SMOOTH SCROLL FOR ANCHOR LINKS
// ==========================================

function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href !== '#' && href.length > 1) {
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    const headerOffset = 80;
                    const elementPosition = target.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.scrollY - headerOffset;

                    window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
}

// ==========================================
// COUNTER ANIMATION
// ==========================================

function animateCounter(element, target, duration = 2000) {
    let current = 0;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = Math.floor(target).toLocaleString('en-IN');
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current).toLocaleString('en-IN');
        }
    }, 16);
}

function initCounters() {
    // Support both data-target and data-counter attributes
    const counters = document.querySelectorAll('.stat-number[data-target], [data-counter]');
    let animated = false;

    if (counters.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !animated) {
                counters.forEach(counter => {
                    const target = parseInt(counter.getAttribute('data-target') || counter.getAttribute('data-counter'));
                    if (target) {
                        animateCounter(counter, target);
                    }
                });
                animated = true;
            }
        });
    }, { threshold: 0.4 });

    // Observe the first counter or its parent section
    const firstCounter = counters[0];
    const parentSection = firstCounter.closest('section') || firstCounter.closest('.stats-section') || firstCounter;
    observer.observe(parentSection);
}

// ==========================================
// FORM VALIDATION & SUBMISSION
// ==========================================

function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePhone(phone) {
    const re = /^[0-9]{10}$/;
    return re.test(phone.replace(/\s/g, ''));
}

function initFormValidation() {
    const forms = document.querySelectorAll('form[data-form-type]');

    forms.forEach(form => {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();

            // Basic validation
            let isValid = true;
            const fields = form.querySelectorAll('input, select, textarea');
            fields.forEach(field => {
                if (!validateField(field)) {
                    isValid = false;
                }
            });

            if (isValid) {
                await handleFormSubmission(form);
            } else {
                showFormMessage(form, 'Please fill in all required fields correctly.', 'error');
            }
        });

        // Real-time validation on blur
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', function() {
                validateField(this);
            });

            input.addEventListener('input', function() {
                // Remove error state on input
                if (this.classList.contains('error')) {
                    validateField(this);
                }
            });
        });
    });
}

function validateField(field) {
    let isValid = true;

    if (field.type === 'checkbox') {
        isValid = !field.required || field.checked;
    } else if (field.hasAttribute('required') && !field.value.trim()) {
        isValid = false;
    }

    if (isValid && field.type === 'email' && field.value && !validateEmail(field.value)) {
        isValid = false;
    }

    if (isValid && field.type === 'tel' && field.value && !validatePhone(field.value)) {
        isValid = false;
    }

    if (isValid && typeof field.checkValidity === 'function' && !field.checkValidity()) {
        isValid = false;
    }

    if (isValid) {
        field.classList.remove('error');
        field.style.borderColor = '';
    } else {
        field.classList.add('error');
        field.style.borderColor = '#f44336';
    }

    return isValid;
}

function buildFormPayload(form) {
    const payload = {
        formType: form.dataset.formType || 'contact',
        sourcePage: window.location.pathname,
        submittedAt: new Date().toISOString()
    };
    const formData = new FormData(form);

    formData.forEach((value, key) => {
        payload[key] = typeof value === 'string' ? value.trim() : value;
    });

    form.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
        if (checkbox.name && checkbox.name !== 'website' && !(checkbox.name in payload)) {
            payload[checkbox.name] = 'No';
        }

        if (checkbox.name && checkbox.checked) {
            payload[checkbox.name] = 'Yes';
        }
    });

    return payload;
}

async function handleFormSubmission(form) {
    // Show loading state
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;
    showFormMessage(form, 'Submitting your details...', 'info');

    try {
        const payload = JSON.stringify(buildFormPayload(form));
        const endpoints = ['/.netlify/functions/submit-form', '/api/submit-form'];
        let lastError = new Error('Unable to send your request right now.');

        for (const endpoint of endpoints) {
            try {
                const response = await fetch(endpoint, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: payload
                });
                const result = await response.json().catch(() => ({}));

                if (!response.ok) {
                    throw new Error(result.error || 'Unable to send your request right now.');
                }

                const successMessage = form.dataset.successMessage || 'Thank you! Our team will contact you within 24 hours.';
                showFormMessage(form, successMessage, 'success');
                form.reset();
                lastError = null;
                break;
            } catch (error) {
                lastError = error;
            }
        }

        if (lastError) {
            throw lastError;
        }
    } catch (error) {
        showFormMessage(form, error.message || 'Something went wrong. Please try again.', 'error');
    } finally {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

function showFormMessage(form, message, type) {
    // Look for existing message element
    let messageElement = form.querySelector('.form-message, .form-response');

    if (!messageElement) {
        messageElement = document.createElement('p');
        messageElement.className = 'form-message';
        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.parentNode.insertBefore(messageElement, submitBtn.nextSibling);
        } else {
            form.appendChild(messageElement);
        }
    }

    messageElement.textContent = message;
    messageElement.className = `form-message ${type}`;
    messageElement.style.display = 'block';

    if (type === 'error' || type === 'info') {
        setTimeout(() => {
            messageElement.style.display = 'none';
        }, 5000);
    }
}

// ==========================================
// FAQ ACCORDION
// ==========================================

function initFaqAccordion() {
    // Support both class styles
    const faqItems = document.querySelectorAll('.faq-item, .accordion-item');

    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question, .accordion-header');
        const answer = item.querySelector('.faq-answer, .accordion-content');

        if (question && answer) {
            // Set initial state
            if (!item.classList.contains('active')) {
                answer.style.maxHeight = '0';
                answer.style.overflow = 'hidden';
                answer.style.transition = 'max-height 0.3s ease';
                answer.style.display = 'block';
            }

            question.addEventListener('click', () => {
                const isOpen = item.classList.contains('active');

                // Close all other FAQs
                faqItems.forEach(otherItem => {
                    if (otherItem !== item) {
                        otherItem.classList.remove('active');
                        const otherAnswer = otherItem.querySelector('.faq-answer, .accordion-content');
                        if (otherAnswer) {
                            otherAnswer.style.maxHeight = '0';
                        }
                    }
                });

                // Toggle current FAQ
                if (isOpen) {
                    item.classList.remove('active');
                    answer.style.maxHeight = '0';
                } else {
                    item.classList.add('active');
                    answer.style.maxHeight = answer.scrollHeight + 'px';
                }
            });
        }
    });
}

// ==========================================
// FAQ CATEGORY FILTER
// ==========================================

function initFaqFilter() {
    const filterBtns = document.querySelectorAll('.faq-cat-btn');
    const faqGroups = document.querySelectorAll('.faq-group');

    if (filterBtns.length > 0 && faqGroups.length > 0) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const category = btn.getAttribute('data-category');

                // Update active button
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                // Filter FAQ groups
                faqGroups.forEach(group => {
                    const groupCategory = group.getAttribute('data-category');
                    if (category === 'all' || groupCategory === category) {
                        group.style.display = 'block';
                    } else {
                        group.style.display = 'none';
                    }
                });
            });
        });
    }
}

// ==========================================
// PROJECT FILTER - FIXED SORTING
// ==========================================

function initProjectFilter() {
    const filterBtns = document.querySelectorAll('.filter-btn, .tag[data-filter]');
    const tagFilters = document.querySelectorAll('.tag-grid .tag');
    const projectCards = document.querySelectorAll('.project-card');
    const projectGrid = document.querySelector('.project-grid, .projects-grid');

    if (projectCards.length === 0) return;

    const normalizeFilter = (value) => (value || '').toLowerCase().replace(/\s+/g, '-');

    const setActive = (elements, activeEl) => {
        elements.forEach(el => {
            el.classList.toggle('active', el === activeEl);
            if (el.hasAttribute('aria-pressed')) {
                el.setAttribute('aria-pressed', el === activeEl ? 'true' : 'false');
            }
        });
    };

    const handleFilterClick = (el, filter) => {
        setActive(filterBtns, el);
        setActive(tagFilters, el);
        filterProjects(filter, projectCards, projectGrid);
    };

    filterBtns.forEach(btn => {
        const filter = normalizeFilter(btn.getAttribute('data-filter') || btn.textContent.trim());
        btn.setAttribute('aria-pressed', btn.classList.contains('active') ? 'true' : 'false');
        btn.addEventListener('click', () => handleFilterClick(btn, filter));
    });

    tagFilters.forEach((tag, index) => {
        const tagText = tag.getAttribute('data-filter') || tag.textContent.trim();
        const filter = normalizeFilter(tagText.includes('Solar Park') ? 'solar-parks' : tagText);
        if (index === 0 && !tag.classList.contains('active')) {
            tag.classList.add('active');
        }
        tag.addEventListener('click', () => handleFilterClick(tag, filter));
    });

    const initial = document.querySelector('.filter-btn.active, .tag-grid .tag.active');
    const initialFilter = normalizeFilter(initial?.getAttribute('data-filter') || initial?.textContent || 'all');
    filterProjects(initialFilter || 'all', projectCards, projectGrid);
}

function filterProjects(filter, projectCards, projectGrid) {
    let visibleCount = 0;

    projectCards.forEach(card => {
        const rawCategory = card.getAttribute('data-category') || '';
        const categories = rawCategory.split(',').map(item => item.trim().toLowerCase()).filter(Boolean);
        const cardText = card.textContent.toLowerCase();

        // Match filter
        let shouldShow = false;
        if (filter === 'all' || filter === 'all-projects') {
            shouldShow = true;
        } else if (categories.includes(filter.toLowerCase())) {
            shouldShow = true;
        } else if (cardText.includes(filter.replace(/-/g, ' '))) {
            shouldShow = true;
        }

        if (shouldShow) {
            card.style.display = 'block';
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';

            // Stagger animation
            setTimeout(() => {
                card.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, visibleCount * 50);

            visibleCount++;
        } else {
            card.style.display = 'none';
        }
    });

    // Show "no results" message if needed
    const noResultsMsg = projectGrid?.querySelector('.no-results');
    if (visibleCount === 0) {
        if (!noResultsMsg) {
            const msg = document.createElement('p');
            msg.className = 'no-results';
            msg.textContent = 'No projects found in this category.';
            msg.style.textAlign = 'center';
            msg.style.padding = '40px';
            msg.style.color = '#9E9E9E';
            projectGrid?.appendChild(msg);
        }
    } else {
        noResultsMsg?.remove();
    }
}

// ==========================================
// ROI CALCULATOR (Commercial Page)
// ==========================================

function initROICalculator() {
    const calcForm = document.getElementById('roiCalculatorForm');

    if (calcForm) {
        calcForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const monthlyBill = parseFloat(document.getElementById('monthlyBill')?.value) || 0;
            const unitRate = parseFloat(document.getElementById('unitRate')?.value) || 8;
            const systemCost = parseFloat(document.getElementById('systemCost')?.value) || 180000;

            // Validate inputs
            if (monthlyBill <= 0) {
                alert('Please enter a valid monthly bill amount');
                return;
            }

            // Calculations
            const monthlyUnits = monthlyBill / unitRate;
            const systemSize = Math.ceil(monthlyUnits / 120);
            const totalInvestment = systemSize * systemCost;
            const annualSavings = monthlyBill * 12 * 0.8;
            const paybackPeriod = (totalInvestment / annualSavings).toFixed(1);
            const roi25Years = ((annualSavings * 25) - totalInvestment).toFixed(0);

            // Display results
            const resultsDiv = document.getElementById('roiResults');
            if (resultsDiv) {
                document.getElementById('roiSystemSize').textContent = systemSize;
                document.getElementById('roiInvestment').textContent = totalInvestment.toLocaleString('en-IN');
                document.getElementById('roiAnnualSavings').textContent = parseInt(annualSavings).toLocaleString('en-IN');
                document.getElementById('roiPayback').textContent = paybackPeriod;
                document.getElementById('roi25Years').textContent = parseInt(roi25Years).toLocaleString('en-IN');
                resultsDiv.style.display = 'block';
            }
        });
    }
}

function initQuoteFormHelpers() {
    const quoteForm = document.getElementById('quoteForm');

    if (!quoteForm) return;

    const propertyTypeField = document.getElementById('propertyType');
    const roofTypeField = document.getElementById('roofType');
    const monthlyBillField = document.getElementById('monthlyBill');
    const tariffField = document.getElementById('tariffRate');

    propertyTypeField?.addEventListener('change', function() {
        if (this.value === 'farmland' && roofTypeField) {
            roofTypeField.value = 'ground';
        }
    });

    monthlyBillField?.addEventListener('input', function() {
        const bill = parseFloat(this.value);

        if (!tariffField?.value && bill > 0) {
            tariffField.value = '8';
        }
    });
}

// ==========================================
// SCROLL ANIMATIONS
// ==========================================

function initScrollAnimations() {
    const animatedElements = document.querySelectorAll(
        '.service-card, .feature-card, .feature-item, .testimonial-card, .process-step, .card, .project-card'
    );

    if (animatedElements.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    animatedElements.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(20px)';
        observer.observe(element);
    });
}

// ==========================================
// ACTIVE NAV LINK ON SCROLL
// ==========================================

function initActiveNavOnScroll() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    if (sections.length === 0 || navLinks.length === 0) return;

    const handleScroll = throttle(() => {
        let current = '';

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= (sectionTop - 200)) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    }, 100);

    window.addEventListener('scroll', handleScroll);
}

// ==========================================
// TESTIMONIALS CAROUSEL
// ==========================================

function initTestimonialsCarousel() {
    const track = document.getElementById('testimonialsTrack');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const dotsContainer = document.getElementById('carouselDots');

    if (!track || !prevBtn || !nextBtn) return;

    const cards = track.querySelectorAll('.testimonial-card');
    if (cards.length === 0) return;

    let currentIndex = 0;
    let cardsToShow = 3;
    let autoPlayInterval;

    // Determine cards to show based on viewport
    function updateCardsToShow() {
        if (window.innerWidth < 768) {
            cardsToShow = 1;
        } else if (window.innerWidth < 1024) {
            cardsToShow = 2;
        } else {
            cardsToShow = 3;
        }
    }

    // Calculate total slides
    function getTotalSlides() {
        return Math.ceil(cards.length / cardsToShow);
    }

    // Create dots
    function createDots() {
        if (!dotsContainer) return;
        dotsContainer.innerHTML = '';
        const totalSlides = getTotalSlides();
        for (let i = 0; i < totalSlides; i++) {
            const dot = document.createElement('button');
            dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
            dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
            dot.addEventListener('click', () => goToSlide(i));
            dotsContainer.appendChild(dot);
        }
    }

    // Update dots
    function updateDots() {
        if (!dotsContainer) return;
        const dots = dotsContainer.querySelectorAll('.carousel-dot');
        const slideIndex = Math.floor(currentIndex / cardsToShow);
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === slideIndex);
        });
    }

    // Go to specific slide
    function goToSlide(slideIndex) {
        currentIndex = slideIndex * cardsToShow;
        if (currentIndex >= cards.length) {
            currentIndex = 0;
        }
        updateCarousel();
    }

    // Update carousel position
    function updateCarousel() {
        const cardWidth = cards[0].offsetWidth;
        const gap = 24; // spacing-md
        const offset = currentIndex * (cardWidth + gap);
        track.style.transform = `translateX(-${offset}px)`;
        updateDots();
    }

    // Next slide
    function nextSlide() {
        currentIndex += cardsToShow;
        if (currentIndex >= cards.length) {
            currentIndex = 0;
        }
        updateCarousel();
    }

    // Previous slide
    function prevSlide() {
        currentIndex -= cardsToShow;
        if (currentIndex < 0) {
            currentIndex = Math.max(0, cards.length - cardsToShow);
        }
        updateCarousel();
    }

    // Auto play
    function startAutoPlay() {
        autoPlayInterval = setInterval(nextSlide, 5000);
    }

    function stopAutoPlay() {
        clearInterval(autoPlayInterval);
    }

    // Event listeners
    nextBtn.addEventListener('click', () => {
        stopAutoPlay();
        nextSlide();
        startAutoPlay();
    });

    prevBtn.addEventListener('click', () => {
        stopAutoPlay();
        prevSlide();
        startAutoPlay();
    });

    // Pause on hover
    track.addEventListener('mouseenter', stopAutoPlay);
    track.addEventListener('mouseleave', startAutoPlay);

    // Handle resize
    window.addEventListener('resize', debounce(() => {
        updateCardsToShow();
        createDots();
        updateCarousel();
    }, 250));

    // Initialize
    updateCardsToShow();
    createDots();
    updateCarousel();
    startAutoPlay();
}

// ==========================================
// INITIALIZE ALL FUNCTIONALITY
// ==========================================

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all modules
    initMobileMenu();
    initDropdownMenus();
    initStickyHeader();
    initBackToTop();
    initSmoothScroll();
    initCounters();
    initFormValidation();
    initFaqAccordion();
    initFaqFilter();
    initProjectFilter();
    initROICalculator();
    initQuoteFormHelpers();
    initScrollAnimations();
    initActiveNavOnScroll();
    initTestimonialsCarousel();

    console.log('Exceed Solar website initialized successfully!');
});

// ==========================================
// WINDOW RESIZE HANDLER
// ==========================================

let resizeTimer;
window.addEventListener('resize', debounce(function() {
    // Reinitialize dropdown menus on resize
    initDropdownMenus();

    // Reset mobile menu on desktop
    if (window.innerWidth > 767) {
        const navMenu = document.getElementById('navMenu');
        const mobileMenuToggle = document.getElementById('mobileMenuToggle');
        const body = document.body;

        if (navMenu && navMenu.classList.contains('active')) {
            navMenu.classList.remove('active');
            mobileMenuToggle?.classList.remove('active');
            body.classList.remove('menu-open');
        }

        // Close all mobile dropdowns
        document.querySelectorAll('.dropdown.active').forEach(dropdown => {
            dropdown.classList.remove('active');
        });
    }
}, 250));
