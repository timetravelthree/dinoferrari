// ===== DOM Elements =====
const preloader = document.getElementById('preloader');
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('nav-menu');
const navLinks = document.querySelectorAll('.nav-link');
const reviewsTrack = document.getElementById('reviews-track');
const reviewPrev = document.getElementById('review-prev');
const reviewNext = document.getElementById('review-next');
const newsletterForm = document.getElementById('newsletter-form');
const bookingForm = document.getElementById('booking-form');

// ===== Preloader =====
window.addEventListener('load', () => {
    setTimeout(() => {
        preloader.classList.add('hidden');
    }, 1000);
});

// ===== Navbar Scroll Effect =====
window.addEventListener('scroll', () => {
    if (window.scrollY > 100) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
    updateActiveNavLink();
});

// ===== Mobile Navigation =====
hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
    document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
});

navLinks.forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
    });
});

// ===== Update Active Nav Link =====
function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const scrollPos = window.scrollY + 150;

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');

        if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}

// ===== Scroll Animations =====
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
};

const scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');

            // Trigger counter animation
            const counters = entry.target.querySelectorAll('.stat-number[data-count]');
            if (counters.length > 0) {
                animateCounters(counters);
            }
        }
    });
}, observerOptions);

document.querySelectorAll('.animate-on-scroll').forEach(el => {
    scrollObserver.observe(el);
});

// Also observe stat boxes for counter animation
document.querySelectorAll('.track-info').forEach(el => {
    scrollObserver.observe(el);
});

// ===== Counter Animation =====
function animateCounters(counters) {
    counters.forEach(counter => {
        if (counter.dataset.animated) return;
        counter.dataset.animated = 'true';

        const target = parseInt(counter.dataset.count);
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;

        const updateCounter = () => {
            current += step;
            if (current < target) {
                counter.textContent = Math.floor(current).toLocaleString('it-IT');
                requestAnimationFrame(updateCounter);
            } else {
                counter.textContent = target.toLocaleString('it-IT');
            }
        };

        updateCounter();
    });
}

// ===== Reviews Slider =====
let currentReview = 0;
const reviewCards = document.querySelectorAll('.review-card');
const totalReviews = reviewCards.length;

function getReviewsPerView() {
    if (window.innerWidth <= 992) return 1;
    return 3;
}

function updateReviewsSlider() {
    const reviewsPerView = getReviewsPerView();
    const maxIndex = Math.max(0, totalReviews - reviewsPerView);
    currentReview = Math.min(currentReview, maxIndex);

    const cardWidth = reviewCards[0].offsetWidth + 20;
    const translateX = -currentReview * cardWidth;
    reviewsTrack.style.transform = `translateX(${translateX}px)`;
}

function nextReview() {
    const reviewsPerView = getReviewsPerView();
    const maxIndex = totalReviews - reviewsPerView;
    currentReview = Math.min(currentReview + 1, maxIndex);
    updateReviewsSlider();
}

function prevReview() {
    currentReview = Math.max(currentReview - 1, 0);
    updateReviewsSlider();
}

if (reviewNext && reviewPrev) {
    reviewNext.addEventListener('click', nextReview);
    reviewPrev.addEventListener('click', prevReview);
}

window.addEventListener('resize', updateReviewsSlider);
updateReviewsSlider();

// ===== Smooth Scroll =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;

        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            const navHeight = navbar.offsetHeight;
            const targetPosition = targetElement.offsetTop - navHeight;

            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// ===== Newsletter Form =====
if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const emailInput = newsletterForm.querySelector('input[type="email"]');

        if (!emailInput.value) {
            showNotification('Inserisci la tua email', 'error');
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailInput.value)) {
            showNotification('Inserisci un\'email valida', 'error');
            return;
        }

        showNotification('Iscrizione completata! Controlla la tua email per il codice sconto.', 'success');
        emailInput.value = '';
    });
}

// ===== Booking Form =====
if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const formData = new FormData(bookingForm);
        const data = Object.fromEntries(formData);

        if (!data.name || !data.email || !data.activity) {
            showNotification('Compila tutti i campi obbligatori', 'error');
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(data.email)) {
            showNotification('Inserisci un\'email valida', 'error');
            return;
        }

        const submitBtn = bookingForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'INVIO IN CORSO...';
        submitBtn.disabled = true;

        setTimeout(() => {
            submitBtn.textContent = 'INVIATO!';
            showNotification('Richiesta inviata! Ti contatteremo entro 24 ore.', 'success');

            setTimeout(() => {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
                bookingForm.reset();
            }, 2000);
        }, 1500);
    });
}

// ===== Notification System =====
function showNotification(message, type = 'info') {
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;

    const bgColor = type === 'success' ? '#00FF00' : type === 'error' ? '#FF0000' : '#ffffff';
    const textColor = type === 'success' ? '#000000' : '#ffffff';

    notification.innerHTML = `
        <span>${message}</span>
        <button class="notification-close">&times;</button>
    `;

    Object.assign(notification.style, {
        position: 'fixed',
        bottom: '30px',
        right: '30px',
        padding: '20px 30px',
        background: bgColor,
        color: textColor,
        fontFamily: 'var(--font-display)',
        fontSize: '0.9rem',
        letterSpacing: '2px',
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
        zIndex: '9999',
        animation: 'slideIn 0.3s ease',
        maxWidth: '90vw',
        border: '3px solid ' + (type === 'success' ? '#00FF00' : type === 'error' ? '#FF0000' : '#ffffff')
    });

    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }

    const closeBtn = notification.querySelector('.notification-close');
    Object.assign(closeBtn.style, {
        background: 'none',
        border: 'none',
        color: 'inherit',
        fontSize: '24px',
        cursor: 'pointer',
        padding: '0',
        lineHeight: '1'
    });

    closeBtn.addEventListener('click', () => {
        notification.style.animation = 'slideOut 0.3s ease forwards';
        setTimeout(() => notification.remove(), 300);
    });

    document.body.appendChild(notification);

    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

// ===== Touch Swipe for Reviews =====
let touchStartX = 0;
let touchEndX = 0;

if (reviewsTrack) {
    reviewsTrack.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    reviewsTrack.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        const diff = touchStartX - touchEndX;

        if (Math.abs(diff) > 50) {
            if (diff > 0) {
                nextReview();
            } else {
                prevReview();
            }
        }
    }, { passive: true });
}

// ===== Video Fallback =====
const heroVideo = document.querySelector('.hero-video');
if (heroVideo) {
    heroVideo.addEventListener('error', () => {
        // If video fails to load, show poster image
        heroVideo.style.display = 'none';
    });
}

// ===== Keyboard Navigation =====
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('active')) {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
    }
});

// ===== Hero Counter Animation =====
function animateHeroCounters() {
    const heroCounters = document.querySelectorAll('.hero-counter');
    heroCounters.forEach(counter => {
        if (counter.dataset.animated) return;
        counter.dataset.animated = 'true';

        const target = parseInt(counter.dataset.count);
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;

        const updateCounter = () => {
            current += step;
            if (current < target) {
                counter.textContent = Math.floor(current).toLocaleString('it-IT');
                requestAnimationFrame(updateCounter);
            } else {
                counter.textContent = target.toLocaleString('it-IT');
            }
        };

        updateCounter();
    });
}

// ===== Opening Hours Detection =====
function highlightCurrentPeriod() {
    const now = new Date();
    const month = now.getMonth(); // 0-11
    const day = now.getDate();

    let currentPeriod;

    // Giugno (5) e Luglio (6)
    if (month === 5 || month === 6) {
        currentPeriod = 'june-july';
    }
    // Agosto (7) e primi 15 giorni di Settembre (8)
    else if (month === 7 || (month === 8 && day <= 15)) {
        currentPeriod = 'august';
    }
    // Resto dell'anno: su prenotazione
    else {
        currentPeriod = 'winter';
    }

    // Evidenzia il periodo corrente
    document.querySelectorAll('.hours-period').forEach(el => {
        el.classList.remove('active');
        const period = el.dataset.period;

        // Match diretto o match "summer" per giugno-luglio e agosto
        if (period === currentPeriod ||
            (period === 'summer' && (currentPeriod === 'june-july' || currentPeriod === 'august'))) {
            el.classList.add('active');
        }
    });
}

// ===== Initialize =====
document.addEventListener('DOMContentLoaded', () => {
    updateActiveNavLink();
    highlightCurrentPeriod();
    // Start hero counter animation after preloader
    setTimeout(() => {
        animateHeroCounters();
    }, 1200);
});

// ===== Console =====
console.log('%c🏎️ DINO FERRARI KARTODROMO', 'font-size: 24px; font-weight: bold; color: #FF0000; background: #000; padding: 10px;');
console.log('%c🎯 PAINTBALL ARENA', 'font-size: 18px; font-weight: bold; color: #00FF00; background: #000; padding: 10px;');
console.log('%cPronti a correre? Prenota ora!', 'font-size: 12px; color: #a0a0a0;');
