/* ================================================================
   PORTFOLIO — script.js
   Features:
   1. Hamburger menu
   2. Contact form validation
   3. Typing effect (hero role)
   4. Scroll-triggered section animations
   5. Animated skill bars on scroll
   6. Active nav link on scroll
   7. Scroll-to-top button
   8. Live textarea character counter
   9. Dark mode toggle
   ================================================================ */

/* ----------------------------------------------------------------
   1. HAMBURGER MENU
   ---------------------------------------------------------------- */
const hamburger = document.getElementById('hamburger');
const mainNav = document.getElementById('mainNav');
const backdrop = document.getElementById('navBackdrop');

function openMenu() {
    hamburger.classList.add('open');
    mainNav.classList.add('open');
    backdrop.style.display = 'block';
    requestAnimationFrame(() => backdrop.classList.add('open'));
    document.body.style.overflow = 'hidden';
}

function closeMenu() {
    hamburger.classList.remove('open');
    mainNav.classList.remove('open');
    backdrop.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => { backdrop.style.display = 'none'; }, 400);
}

hamburger.addEventListener('click', () => {
    mainNav.classList.contains('open') ? closeMenu() : openMenu();
});
backdrop.addEventListener('click', closeMenu);
mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));


/* ----------------------------------------------------------------
   2. CONTACT FORM VALIDATION
   ---------------------------------------------------------------- */
document.getElementById("contactForm").addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const message = document.getElementById("message").value.trim();
    const msg = document.getElementById("formMsg");

    if (name.length < 3) {
        showFormMsg(msg, "⚠ Name must be at least 3 characters.", "error");
        shake(document.getElementById("name"));
        return;
    }
    if (!email.includes("@") || !email.includes(".")) {
        showFormMsg(msg, "⚠ Enter a valid email address.", "error");
        shake(document.getElementById("email"));
        return;
    }
    if (message.length < 10) {
        showFormMsg(msg, "⚠ Message must be at least 10 characters.", "error");
        shake(document.getElementById("message"));
        return;
    }

    const btn = this.querySelector("button[type='submit']");
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';
    btn.disabled = true;

    setTimeout(() => {
        showFormMsg(msg, "✅ Message sent successfully! I'll get back to you soon.", "success");
        this.reset();
        updateCharCount(0);
        btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Send Message';
        btn.disabled = false;
    }, 1500);
});

function showFormMsg(el, text, type) {
    el.textContent = text;
    el.className = 'form-msg ' + type;
}

function shake(el) {
    el.classList.add('shake');
    el.addEventListener('animationend', () => el.classList.remove('shake'), { once: true });
}


/* ----------------------------------------------------------------
   3. TYPING EFFECT — hero role
   ---------------------------------------------------------------- */
const roles = ["Software Developer", "Web Developer", "MCA Student", "Problem Solver"];
let roleIndex = 0;
let charIndex = 0;
let isDeleting = false;
const roleEl = document.querySelector('.hero-role');

function typeRole() {
    if (!roleEl) return;
    const current = roles[roleIndex];

    if (isDeleting) {
        roleEl.textContent = current.substring(0, charIndex--);
    } else {
        roleEl.textContent = current.substring(0, charIndex++);
    }

    let delay = isDeleting ? 60 : 110;

    if (!isDeleting && charIndex === current.length + 1) {
        delay = 1800;
        isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        delay = 400;
    }

    setTimeout(typeRole, delay);
}

// Add blinking cursor via CSS class, then start
if (roleEl) {
    roleEl.classList.add('typing-cursor');
    setTimeout(typeRole, 800);
}


/* ----------------------------------------------------------------
   4. SCROLL-TRIGGERED SECTION ANIMATIONS
   ---------------------------------------------------------------- */
const animatedEls = document.querySelectorAll(
    '.feature-card, .edu-inner-box, .ex-info, .det, .skill-item, .contact-intro, .contact-form-wrapper'
);

animatedEls.forEach(el => el.classList.add('scroll-hidden'));

const scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('scroll-visible');
            entry.target.classList.remove('scroll-hidden');
            scrollObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.12 });

animatedEls.forEach(el => scrollObserver.observe(el));


/* ----------------------------------------------------------------
   5. ANIMATED SKILL BARS
   ---------------------------------------------------------------- */
const skillFills = document.querySelectorAll('.skill-fill');
const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const fill = entry.target;
            // Animate from 0 to the saved target width
            fill.style.width = '0%';
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    fill.style.width = fill.dataset.width;
                });
            });
            skillObserver.unobserve(fill);
        }
    });
}, { threshold: 0.2 });

// Save target widths from inline style BEFORE any CSS can override them
skillFills.forEach(fill => {
    // Read the inline width set in HTML (e.g. "90%")
    const inlineWidth = fill.getAttribute('style').match(/width\s*:\s*([^;]+)/);
    fill.dataset.width = inlineWidth ? inlineWidth[1].trim() : '0%';
    fill.style.width = '0%';
    skillObserver.observe(fill);
});


/* ----------------------------------------------------------------
   6. ACTIVE NAV LINK ON SCROLL
   ---------------------------------------------------------------- */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav a, .footer-nav a');

const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            navLinks.forEach(link => {
                link.classList.remove('nav-active');
                if (link.getAttribute('href') === '#' + entry.target.id) {
                    link.classList.add('nav-active');
                }
            });
        }
    });
}, { threshold: 0.35 });

sections.forEach(sec => navObserver.observe(sec));


/* ----------------------------------------------------------------
   7. SCROLL-TO-TOP BUTTON
   ---------------------------------------------------------------- */
const topBtn = document.createElement('button');
topBtn.id = 'scrollTopBtn';
topBtn.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
topBtn.title = 'Back to top';
document.body.appendChild(topBtn);

window.addEventListener('scroll', () => {
    topBtn.classList.toggle('visible', window.scrollY > 400);
});

topBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});


/* ----------------------------------------------------------------
   8. LIVE CHARACTER COUNTER (message textarea)
   ---------------------------------------------------------------- */
const textarea = document.getElementById('message');
const maxChars = 500;

if (textarea) {
    const counter = document.createElement('div');
    counter.id = 'charCounter';
    counter.textContent = `0 / ${maxChars}`;
    textarea.parentNode.appendChild(counter);

    textarea.addEventListener('input', () => {
        const len = textarea.value.length;
        if (len > maxChars) textarea.value = textarea.value.substring(0, maxChars);
        updateCharCount(Math.min(len, maxChars));
    });
}

function updateCharCount(len) {
    const counter = document.getElementById('charCounter');
    if (!counter) return;
    counter.textContent = `${len} / ${maxChars}`;
    counter.style.color = len >= maxChars ? 'var(--primary)' : 'var(--text-muted)';
}


/* ----------------------------------------------------------------
   9. DARK MODE TOGGLE
   ---------------------------------------------------------------- */
const darkBtn = document.createElement('button');
darkBtn.id = 'darkModeBtn';
darkBtn.title = 'Toggle dark mode';
darkBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
document.body.appendChild(darkBtn);

// Restore saved preference
if (localStorage.getItem('darkMode') === 'true') {
    document.body.classList.add('dark');
    darkBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
}

darkBtn.addEventListener('click', () => {
    const isDark = document.body.classList.toggle('dark');
    darkBtn.innerHTML = isDark
        ? '<i class="fa-solid fa-sun"></i>'
        : '<i class="fa-solid fa-moon"></i>';
    localStorage.setItem('darkMode', isDark);
});