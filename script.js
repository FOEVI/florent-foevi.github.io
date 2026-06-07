/* =============================================================
   script.js — Portfolio FOEVI Sassou Florent
   

'use strict';

/* ── Utilitaire debounce ─────────────────────────────────────── */
function debounce(fn, delay) {
    let timer;
    return function (...args) {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), delay);
    };
}

/* ── Utilitaire sanitisation (anti-XSS) ─────────────────────── */
function sanitize(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .trim();
}

/* ── Navigation mobile ───────────────────────────────────────── */
const navLinks = document.querySelector('.nav-links');
const burger   = document.querySelector('.burger');
const links    = document.querySelectorAll('.nav-links li a');

// [FIX #3] Guard : on vérifie que les éléments existent
if (burger && navLinks) {
    burger.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        burger.classList.toggle('active');
    });
}

links.forEach(link => {
    link.addEventListener('click', () => {
        if (navLinks) navLinks.classList.remove('active');
        if (burger)   burger.classList.remove('active');
    });
});

/* ── Navigation active au scroll (avec debounce) ─────────────── */
const sections = document.querySelectorAll('section[id]');

const handleNavScroll = debounce(() => {
    let current = '';
    sections.forEach(section => {
        if (window.scrollY >= section.offsetTop - 200) {
            current = section.getAttribute('id');
        }
    });

    links.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
}, 50);

window.addEventListener('scroll', handleNavScroll, { passive: true });

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

/* ── Animation des barres de compétences ─────────────────────── */
const skillBars     = document.querySelectorAll('.skill-progress');
const skillsSection = document.querySelector('#competences');

function animateSkills() {
    // [FIX #3] Guard
    if (!skillsSection) return;

    const sectionPos = skillsSection.getBoundingClientRect().top;
    const screenPos  = window.innerHeight / 1.3;

    if (sectionPos < screenPos) {
        skillBars.forEach(bar => {
            const width = bar.getAttribute('data-width');
            if (width) bar.style.width = width;
        });
        window.removeEventListener('scroll', onScrollSkills);
    }
}

// [FIX #2] On crée le listener une seule fois
const onScrollSkills = debounce(animateSkills, 30);

/* ── Animations au scroll (fade-in) ─────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
    const fadeElements = document.querySelectorAll(
        '.skill-card, .project-card, .stat-card, .timeline-item, .certification-card'
    );

    fadeElements.forEach(el => {
        el.style.opacity   = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    });

    const fadeInOnScroll = debounce(() => {
        fadeElements.forEach(el => {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight - 100 && rect.bottom > 0) {
                el.style.opacity   = '1';
                el.style.transform = 'translateY(0)';
            }
        });
    }, 30);

    window.addEventListener('scroll', fadeInOnScroll, { passive: true });
    window.addEventListener('scroll', onScrollSkills, { passive: true });

    // Déclencher une première fois sans scroll
    fadeInOnScroll();
    animateSkills();
});

/* ── Formulaire de contact sécurisé ─────────────────────────── */
const contactForm = document.getElementById('contactForm');

if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
        e.preventDefault();

        // [FIX #5] Sanitisation de chaque champ avant usage
        const name    = sanitize(document.getElementById('name')?.value    || '');
        const email   = sanitize(document.getElementById('email')?.value   || '');
        const subject = sanitize(document.getElementById('subject')?.value || '');
        const message = sanitize(document.getElementById('message')?.value || '');

        // Validation basique de l'email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (email && !emailRegex.test(email)) {
            alert('Veuillez entrer une adresse email valide.');
            return;
        }

        const safeSubject = subject || 'Nouveau message du portfolio';
        const safeBody    = `Nom: ${name}\nEmail: ${email}\n\nMessage:\n${message}`;

        const mailtoLink = `mailto:foeviflorent@gmail.com?subject=${encodeURIComponent(safeSubject)}&body=${encodeURIComponent(safeBody)}`;

        window.location.href = mailtoLink;

        alert('Votre client email va s\'ouvrir pour envoyer votre message.');
        contactForm.reset();
    });
}


window.addEventListener('load', () => {
    document.body.classList.add('loaded');
});