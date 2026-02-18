
document.addEventListener('DOMContentLoaded', () => {

    // --- Cyber Network Background Animation ---
    const canvas = document.getElementById('cyber-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let width, height;
        let particles = [];

        // Configuration
        const particleCount = 60; // Number of nodes
        const connectionDistance = 150; // Distance to connect nodes
        const mouseDistance = 200; // Distance for mouse interaction

        // Resize function
        function resize() {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;
        }

        resize();
        window.addEventListener('resize', resize);

        // Particle Class
        class Particle {
            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.vx = (Math.random() - 0.5) * 0.5; // Velocity X
                this.vy = (Math.random() - 0.5) * 0.5; // Velocity Y
                this.size = Math.random() * 2 + 1;
                this.color = '#8b5cf6'; // Primary Violet
            }

            update() {
                this.x += this.vx;
                this.y += this.vy;

                // Bounce off edges
                if (this.x < 0 || this.x > width) this.vx *= -1;
                if (this.y < 0 || this.y > height) this.vy *= -1;

                // Mouse interaction
                const dx = mouseX - this.x;
                const dy = mouseY - this.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < mouseDistance) {
                    const forceDirectionX = dx / distance;
                    const forceDirectionY = dy / distance;
                    const force = (mouseDistance - distance) / mouseDistance;
                    const directionX = forceDirectionX * force * 0.5; // Pull strength
                    const directionY = forceDirectionY * force * 0.5;

                    this.vx += directionX;
                    this.vy += directionY;
                }
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = this.color;
                ctx.fill();
            }
        }

        // Initialize particles
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }

        let mouseX = 0;
        let mouseY = 0;

        window.addEventListener('mousemove', (e) => {
            mouseX = e.x;
            mouseY = e.y;
        });

        // Animation Loop
        function animateParticles() {
            ctx.clearRect(0, 0, width, height);

            // Update and draw particles
            for (let i = 0; i < particles.length; i++) {
                particles[i].update();
                particles[i].draw();

                // Draw connections
                for (let j = i; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < connectionDistance) {
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(139, 92, 246, ${1 - distance / connectionDistance})`; // Fade out
                        ctx.lineWidth = 1;
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.stroke();
                    }
                }
            }

            requestAnimationFrame(animateParticles);
        }

        animateParticles();
    }

    // --- Existing Logic Preserved Below ---

    // Custom Cursor Logic
    const cursor = document.querySelector('.cursor');
    const follower = document.querySelector('.cursor-follower');
    // ... rest of logic

    // Interaction with links and buttons
    const interactiveElements = document.querySelectorAll('a, button, .project-card, .glass-card');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            follower.style.width = '60px';
            follower.style.height = '60px';
            follower.style.borderColor = 'var(--primary)';
            follower.style.background = 'rgba(99, 102, 241, 0.1)';
            cursor.style.transform = 'scale(2)';
        });
        el.addEventListener('mouseleave', () => {
            follower.style.width = '30px';
            follower.style.height = '30px';
            follower.style.borderColor = 'var(--glass-border)';
            follower.style.background = 'transparent';
            cursor.style.transform = 'scale(1)';
        });
    });

    // Intersection Observer for scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    const sections = document.querySelectorAll('.section > div');
    sections.forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(30px)';
        section.style.transition = 'all 1s ease-out';
        observer.observe(section);
    });

    // Certificate Lightbox
    const certCards = document.querySelectorAll('.cert-card');
    const lightbox = document.getElementById('cert-lightbox');
    const lightboxImg = lightbox?.querySelector('.lightbox-img');
    const lightboxCaption = lightbox?.querySelector('.lightbox-caption');
    const lightboxClose = lightbox?.querySelector('.lightbox-close');

    certCards.forEach(card => {
        card.addEventListener('click', () => {
            const img = card.querySelector('.cert-image img');
            const title = card.querySelector('.cert-info h4')?.textContent;
            if (img && lightbox && lightboxImg) {
                lightboxImg.src = img.src;
                lightboxImg.alt = img.alt;
                if (lightboxCaption) lightboxCaption.textContent = title || '';
                lightbox.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });
    });

    if (lightboxClose) {
        lightboxClose.addEventListener('click', closeLightbox);
    }
    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox?.classList.contains('active')) closeLightbox();
    });

    function closeLightbox() {
        if (lightbox) {
            lightbox.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    // --- Project Image Carousels ---
    function initCarousels() {
        document.querySelectorAll('.project-carousel').forEach(carousel => {
            const track = carousel.querySelector('.carousel-track');
            const imgs = track ? Array.from(track.querySelectorAll('img')) : [];
            const dotsContainer = carousel.querySelector('.carousel-dots');
            if (!track || imgs.length === 0) return;

            // Set initial index and show first image
            carousel.dataset.index = '0';
            imgs[0].classList.add('active');

            // Create dots
            if (dotsContainer) {
                dotsContainer.innerHTML = '';
                imgs.forEach((_, i) => {
                    const dot = document.createElement('span');
                    dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
                    dot.addEventListener('click', () => goToSlide(carousel, i));
                    dotsContainer.appendChild(dot);
                });
            }

            // Hide arrows if only 1 image
            if (imgs.length <= 1) {
                carousel.querySelectorAll('.carousel-btn').forEach(btn => btn.style.display = 'none');
            }
        });
    }

    initCarousels();
});

// Global carousel move function (called from onclick in HTML)
function carouselMove(btn, direction) {
    const carousel = btn.closest('.project-carousel');
    if (!carousel) return;
    const track = carousel.querySelector('.carousel-track');
    const imgs = track ? Array.from(track.querySelectorAll('img')) : [];
    if (!imgs.length) return;

    let idx = parseInt(carousel.dataset.index || '0');
    idx = (idx + direction + imgs.length) % imgs.length;
    goToSlide(carousel, idx);
}

function goToSlide(carousel, idx) {
    const track = carousel.querySelector('.carousel-track');
    const imgs = track ? Array.from(track.querySelectorAll('img')) : [];
    if (!imgs.length) return;

    // Update active image
    imgs.forEach((img, i) => img.classList.toggle('active', i === idx));
    carousel.dataset.index = idx;

    // Update dots
    const dots = carousel.querySelectorAll('.carousel-dot');
    dots.forEach((d, i) => d.classList.toggle('active', i === idx));
}


// =============================================
// --- Language Toggle System ---
// =============================================

const translations = {
    ar: {
        nav_home: 'الرئيسية', nav_about: 'النبذة', nav_skills: 'المهارات',
        nav_projects: 'المشاريع المميزة', nav_education: 'التعليم', nav_contact: 'قنوات التواصل',
        nav_cv: 'CV', btn_contact: 'تواصل معي',
        about_p1: 'خريجة علوم الحاسب الآلي من <strong>جامعة طيبة</strong> بالعلا، شغوفة بتطوير التطبيقات والويب وتصميم تجارب المستخدم.',
        about_p2: 'أمتلك خبرة في بناء مشاريع متكاملة تجمع بين الواجهات الأمامية والخلفية، مع اهتمام خاص بالذكاء الاصطناعي وتطبيقاته.',
        skill_app: 'تطوير التطبيقات', skill_web: 'تطوير الويب', skill_db: 'قواعد البيانات',
        skill_design: 'تصميم UI/UX', skill_design_thinking: 'Design Thinking',
        skill_soft: 'المهارات الشخصية', soft_time: 'إدارة الوقت', soft_problem: 'حل المشكلات',
        soft_team: 'العمل الجماعي', soft_comm: 'التواصل الفعّال',
        proj_time_desc: 'متجر إلكتروني متكامل للعطور الفاخرة يتضمن نظام سلة مشتريات وقاعدة بيانات MySQL.',
        proj_naqsh_desc: 'تطبيق ذكاء اصطناعي لقراءة وتحليل النقوش اللحيانية والحجرية في مدينة العلا.',
        proj_erth_desc: 'مشروع لكشف المعالم السياحية والتراثية في السعودية باستخدام نموذج YOLO للذكاء الاصطناعي.',
        proj_chem_desc: 'مبادرة تقنية تعليمية لتزويد الكيميائيين بأدوات رقمية متقدمة لتسهيل التعامل مع البيانات.',
        proj_login_desc: 'تطبيق تسجيل دخول متكامل مع Firebase للتحقق من الهوية وإدارة المستخدمين.',
        proj_counter_desc: 'تطبيق خاتم تسبيح إلكتروني بسيط وفعال بتصميم مريح للمستخدم.',
        view_code: 'عرض الكود', view_design: 'عرض التصميم', view_details: 'التفاصيل',
        edu_date_1: '2021 - 2025', edu_degree_1: 'بكالوريوس علوم الحاسب الآلي',
        edu_uni_1: 'جامعة طيبة - كلية العلوم والآداب بالعلا',
        section_certs: 'الشهادات والمعسكرات', cert_hash: 'هاش بلس',
        cert_uiux: 'معسكر تصميم UI/UX', cert_uiux_date: 'نوفمبر 2025 • 30 ساعة',
        cert_ai: 'معسكر الذكاء الاصطناعي', cert_ai_date: 'أكتوبر 2025',
        cert_fullstack: 'معسكر تطوير Full-Stack', cert_fullstack_date: 'أكتوبر 2025 • 30 ساعة',
        cert_apps: 'معسكر تطوير التطبيقات', cert_apps_date: 'سبتمبر - أكتوبر 2025',
        cert_sdaia: 'SDAIA - الهيئة السعودية للذكاء الاصطناعي',
        cert_ai_principles: 'مبادئ الذكاء الاصطناعي', cert_sdaia_date: 'نوفمبر 2025',
        cert_ai_concepts: 'مفاهيم الذكاء الاصطناعي المتقدمة',
        footer_title: 'جاهزة للعمل والمساهمة في مشاريعكم القادمة',
        footer_subtitle: 'تطوير تطبيقات | تطوير ويب | تصميم UI/UX',
        footer_copy: '© 2026 سارة الغيثي. جميع الحقوق محفوظة.',
    },
    en: {
        nav_home: 'Home', nav_about: 'About', nav_skills: 'Skills',
        nav_projects: 'Featured Projects', nav_education: 'Education', nav_contact: 'Contact',
        nav_cv: 'CV', btn_contact: 'Contact Me',
        about_p1: 'Computer Science graduate from <strong>Taibah University</strong> in AlUla, passionate about app development, web development, and user experience design.',
        about_p2: 'I have experience building full-stack projects combining front-end and back-end, with a special interest in AI and its applications.',
        skill_app: 'App Development', skill_web: 'Web Development', skill_db: 'Databases',
        skill_design: 'UI/UX Design', skill_design_thinking: 'Design Thinking',
        skill_soft: 'Soft Skills', soft_time: 'Time Management', soft_problem: 'Problem Solving',
        soft_team: 'Teamwork', soft_comm: 'Effective Communication',
        proj_time_desc: 'A full e-commerce store for luxury perfumes with a shopping cart system and MySQL database.',
        proj_naqsh_desc: 'An AI application to read and analyze Lihyanite and stone inscriptions in AlUla.',
        proj_erth_desc: 'A project to detect tourist and heritage landmarks in Saudi Arabia using the YOLO AI model.',
        proj_chem_desc: 'An educational tech initiative to provide chemists with advanced digital tools for data handling.',
        proj_login_desc: 'A full login application integrated with Firebase for authentication and user management.',
        proj_counter_desc: 'A simple and effective digital Dhikr counter app with a user-friendly design.',
        view_code: 'View Code', view_design: 'View Design', view_details: 'Details',
        edu_date_1: '2021 - 2025', edu_degree_1: 'Bachelor of Computer Science',
        edu_uni_1: 'Taibah University - College of Sciences and Arts, AlUla',
        section_certs: 'Certificates & Bootcamps', cert_hash: 'Hash Plus',
        cert_uiux: 'UI/UX Design Bootcamp', cert_uiux_date: 'November 2025 • 30 Hours',
        cert_ai: 'AI Bootcamp', cert_ai_date: 'October 2025',
        cert_fullstack: 'Full-Stack Development Bootcamp', cert_fullstack_date: 'October 2025 • 30 Hours',
        cert_apps: 'App Development Bootcamp', cert_apps_date: 'September - October 2025',
        cert_sdaia: 'SDAIA - Saudi Data & AI Authority',
        cert_ai_principles: 'AI Principles', cert_sdaia_date: 'November 2025',
        cert_ai_concepts: 'Advanced AI Concepts',
        footer_title: 'Ready to work and contribute to your upcoming projects',
        footer_subtitle: 'App Development | Web Development | UI/UX Design',
        footer_copy: '© 2026 Sarah Al-Ghaithi. All rights reserved.',
    }
};

let currentLang = 'ar';

function updateLanguage(lang) {
    currentLang = lang;
    const t = translations[lang];
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) langBtn.textContent = lang === 'ar' ? 'EN' : 'عربي';
    document.querySelectorAll('[data-i18n]').forEach(function(el) {
        const key = el.getAttribute('data-i18n');
        if (t[key] !== undefined) {
            el.innerHTML = t[key];
        }
    });
    document.body.style.fontFamily = lang === 'ar'
        ? "'Cairo', 'Tajawal', sans-serif"
        : "'Inter', 'Outfit', sans-serif";
}

// Attach click event to lang toggle
document.addEventListener('DOMContentLoaded', function() {
    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
        langBtn.addEventListener('click', function() {
            updateLanguage(currentLang === 'ar' ? 'en' : 'ar');
        });
    }
    updateLanguage('ar');
});
