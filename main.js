/* ==========================================
   FUMANCE MEDIA - INTERACTIVE SCRIPT
   Core JavaScript, Three.js, GSAP & Widgets
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {
    initCursor();
    initMobileNav();
    initThreeJS();
    initGSAPAnimations();
    initInteractiveWidget();
    initCreatorFilters();
    initCaseStudiesSlider();
    initContactForm();
});

/* ==========================================
   1. CUSTOM CURSOR
   ========================================== */
function initCursor() {
    const cursor = document.querySelector('.custom-cursor');
    const dot = document.querySelector('.custom-cursor-dot');
    
    if (!cursor || !dot) return;

    let mouseX = 0, mouseY = 0;
    let cursorX = 0, cursorY = 0;
    let dotX = 0, dotY = 0;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    // Easing loop using requestAnimationFrame
    function animateCursor() {
        // Smooth interpolation
        cursorX += (mouseX - cursorX) * 0.12;
        cursorY += (mouseY - cursorY) * 0.12;
        
        dotX += (mouseX - dotX) * 0.35;
        dotY += (mouseY - dotY) * 0.35;

        cursor.style.left = `${cursorX}px`;
        cursor.style.top = `${cursorY}px`;
        
        dot.style.left = `${dotX}px`;
        dot.style.top = `${dotY}px`;

        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Hover elements
    const hoverElements = document.querySelectorAll('a, button, select, input, textarea, .cursor-hover, .filter-tab');
    hoverElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.classList.add('hovered');
            gsap.to(cursor, { scale: 1.2, duration: 0.2 });
        });
        el.addEventListener('mouseleave', () => {
            cursor.classList.remove('hovered');
            gsap.to(cursor, { scale: 1, duration: 0.2 });
        });
    });
}

/* ==========================================
   2. MOBILE NAVIGATION
   ========================================== */
function initMobileNav() {
    const burger = document.querySelector('.burger-menu');
    const overlay = document.querySelector('.mobile-nav-overlay');
    const links = document.querySelectorAll('.mobile-nav-link');

    if (!burger || !overlay) return;

    function toggleMenu() {
        burger.classList.toggle('open');
        overlay.classList.toggle('open');
        document.body.style.overflow = overlay.classList.contains('open') ? 'hidden' : '';
    }

    burger.addEventListener('click', toggleMenu);

    links.forEach(link => {
        link.addEventListener('click', () => {
            toggleMenu();
            // Optional smooth navigation
        });
    });
}

/* ==========================================
   3. THREE.JS HERO BACKGROUND
   ========================================== */
function initThreeJS() {
    const container = document.getElementById('three-canvas-container');
    if (!container) return;

    let scene, camera, renderer, particles;
    let particleCount = 280;
    let positions = new Float32Array(particleCount * 3);
    let velocities = [];
    
    // Mouse interaction tracking
    let mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

    function init() {
        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 1, 1000);
        camera.position.z = 400;

        // Custom BufferGeometry
        const geometry = new THREE.BufferGeometry();
        
        // Spawn points in a wide spatial distribution
        for (let i = 0; i < particleCount; i++) {
            const x = (Math.random() - 0.5) * 800;
            const y = (Math.random() - 0.5) * 800;
            const z = (Math.random() - 0.5) * 800;

            positions[i * 3] = x;
            positions[i * 3 + 1] = y;
            positions[i * 3 + 2] = z;

            velocities.push({
                x: (Math.random() - 0.5) * 0.4,
                y: (Math.random() - 0.5) * 0.4,
                z: (Math.random() - 0.5) * 0.4
            });
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        // Premium glowing canvas particle style
        const material = new THREE.PointsMaterial({
            color: 0x8b5cf6,
            size: 2.8,
            transparent: true,
            opacity: 0.75,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        particles = new THREE.Points(geometry, material);
        scene.add(particles);

        // Renderer
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(window.innerWidth, window.innerHeight);
        container.appendChild(renderer.domElement);

        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('resize', onWindowResize);

        animate();
    }

    function onMouseMove(event) {
        // Normalize mouse positions
        mouse.targetX = (event.clientX - window.innerWidth / 2) * 0.12;
        mouse.targetY = (event.clientY - window.innerHeight / 2) * 0.12;
    }

    function onWindowResize() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }

    function animate() {
        requestAnimationFrame(animate);

        // Interpolate camera movement based on mouse
        mouse.x += (mouse.targetX - mouse.x) * 0.05;
        mouse.y += (mouse.targetY - mouse.y) * 0.05;

        particles.rotation.y += 0.001;
        particles.rotation.x = mouse.y * 0.001;
        particles.rotation.z = mouse.x * 0.001;

        // Animate particles position coords
        const posAttr = particles.geometry.attributes.position;
        for (let i = 0; i < particleCount; i++) {
            let x = posAttr.getX(i) + velocities[i].x;
            let y = posAttr.getY(i) + velocities[i].y;
            let z = posAttr.getZ(i) + velocities[i].z;

            // Boundaries bounce
            if (x < -400 || x > 400) velocities[i].x *= -1;
            if (y < -400 || y > 400) velocities[i].y *= -1;
            if (z < -400 || z > 400) velocities[i].z *= -1;

            posAttr.setXYZ(i, x, y, z);
        }
        posAttr.needsUpdate = true;

        renderer.render(scene, camera);
    }

    init();
}

/* ==========================================
   4. GSAP SCROLL & VIEW TRIGGERS
   ========================================== */
function initGSAPAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // Initial fade in header
    gsap.from('.header', {
        y: -100,
        opacity: 0,
        duration: 1.2,
        ease: 'power4.out'
    });

    // Hero content fades
    gsap.from('.hero-content .fade-up', {
        y: 50,
        opacity: 0,
        duration: 1.2,
        stagger: 0.15,
        ease: 'power3.out',
        delay: 0.4
    });

    // Hero dashboard reveal
    gsap.from('.hero-dashboard', {
        scale: 0.95,
        opacity: 0,
        duration: 1.5,
        ease: 'power2.out',
        delay: 0.7
    });

    // Trigger chart drawing path
    const chartPath = document.querySelector('.chart-path');
    const chartLine = document.querySelector('.chart-line');
    if (chartLine) {
        const pathLength = chartLine.getTotalLength();
        gsap.set(chartLine, { strokeDasharray: pathLength, strokeDashoffset: pathLength });
        gsap.to(chartLine, {
            strokeDashoffset: 0,
            duration: 2.5,
            ease: 'power2.inOut',
            delay: 1.2
        });
    }

    // Scroll active navigation handler
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');
    
    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (pageYOffset >= (sectionTop - sectionHeight / 3)) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('data-sec') === current) {
                link.classList.add('active');
            }
        });

        // Sticky nav compression
        const header = document.querySelector('.header');
        if (pageYOffset > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Stats Counters triggering on scroll
    const stats = document.querySelectorAll('.count-up');
    stats.forEach(stat => {
        const target = parseInt(stat.getAttribute('data-target'));
        gsap.fromTo(stat, 
            { innerHTML: 0 },
            {
                innerHTML: target,
                duration: 2.2,
                snap: { innerHTML: 1 },
                scrollTrigger: {
                    trigger: stat,
                    start: 'top 85%',
                    toggleActions: 'play none none none'
                }
            }
        );
    });

    // Stats Views Counter (Special millions view count up)
    const viewsStat = document.querySelector('.count-up-views');
    if (viewsStat) {
        const target = parseInt(viewsStat.getAttribute('data-target'));
        gsap.fromTo(viewsStat,
            { innerHTML: 0 },
            {
                innerHTML: target,
                duration: 2.5,
                snap: { innerHTML: 1 },
                scrollTrigger: {
                    trigger: viewsStat,
                    start: 'top 85%',
                    toggleActions: 'play none none none'
                }
            }
        );
    }

    // Service cards hover cursor coordinates (creates localized light spot movement)
    const cards = document.querySelectorAll('.service-card');
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--x', `${x}px`);
            card.style.setProperty('--y', `${y}px`);
        });
    });

    // Reveal animations on sections scroll
    gsap.utils.toArray('.services-grid .service-card').forEach((card, i) => {
        gsap.from(card, {
            y: 60,
            opacity: 0,
            duration: 0.8,
            delay: i * 0.1,
            scrollTrigger: {
                trigger: '.services-grid',
                start: 'top 80%',
                toggleActions: 'play none none none'
            }
        });
    });

    // Widget visual fade-in
    gsap.from('.widget-glass', {
        y: 80,
        opacity: 0,
        duration: 1.2,
        scrollTrigger: {
            trigger: '.widget-glass',
            start: 'top 75%'
        }
    });

    // Creator cards stagger reveal
    gsap.from('.creators-grid .creator-card', {
        y: 60,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        scrollTrigger: {
            trigger: '.creators-grid',
            start: 'top 80%'
        }
    });

    // Case studies section trigger animation
    gsap.from('.case-studies-section', {
        opacity: 0.8,
        scrollTrigger: {
            trigger: '.case-studies-section',
            start: 'top 80%'
        }
    });
}

/* ==========================================
   5. BRANDS INTERACTIVE WIDGET (BUDGET SIMULATOR)
   ========================================== */
function initInteractiveWidget() {
    const nicheSelect = document.getElementById('niche-select');
    const budgetRange = document.getElementById('budget-range');
    const budgetDisplay = document.getElementById('range-val-display');
    const campaignTypes = document.getElementsByName('campaign-type');
    
    // Stats elements to update
    const simViews = document.getElementById('sim-views');
    const simConverts = document.getElementById('sim-converts');
    const simCac = document.getElementById('sim-cac');
    const nodesContainer = document.getElementById('visualizer-nodes');

    if (!budgetRange || !nodesContainer) return;

    // Niche math coefficients
    const nicheConfig = {
        tech: { cpm: 28, cvr: 0.0055, baseCac: 12 },
        finance: { cpm: 38, cvr: 0.0040, baseCac: 18 },
        productivity: { cpm: 22, cvr: 0.0065, baseCac: 7.5 },
        lifestyle: { cpm: 18, cvr: 0.0035, baseCac: 10 }
    };

    function updateWidget() {
        const budget = parseInt(budgetRange.value);
        const niche = nicheSelect.value;
        const config = nicheConfig[niche];
        
        let typeVal = 'integrated';
        campaignTypes.forEach(r => {
            if (r.checked) typeVal = r.value;
        });

        // Dedicated vs Integrated multiplier adjustment
        const cpmMultiplier = typeVal === 'dedicated' ? 1.6 : 1.0;
        const cvrMultiplier = typeVal === 'dedicated' ? 1.45 : 1.0;

        // Display formatting
        budgetDisplay.textContent = `$${budget.toLocaleString()}`;

        // Metric Math
        const calculatedCpm = config.cpm * cpmMultiplier;
        const estViews = Math.round((budget / calculatedCpm) * 1000);
        const calculatedCvr = config.cvr * cvrMultiplier;
        const estConverts = Math.round(estViews * calculatedCvr);
        const estCacVal = (budget / estConverts).toFixed(2);

        // Animation update using GSAP to scroll numbers smoothly
        gsap.to(simViews, {
            innerHTML: estViews,
            snap: { innerHTML: 1 },
            duration: 0.5,
            onUpdate: function() {
                simViews.textContent = Math.round(this.targets()[0].innerHTML).toLocaleString();
            }
        });

        gsap.to(simConverts, {
            innerHTML: estConverts,
            snap: { innerHTML: 1 },
            duration: 0.5,
            onUpdate: function() {
                simConverts.textContent = Math.round(this.targets()[0].innerHTML).toLocaleString();
            }
        });

        gsap.to(simCac, {
            innerHTML: estCacVal,
            duration: 0.5,
            onUpdate: function() {
                simCac.textContent = `$${parseFloat(this.targets()[0].innerHTML).toFixed(2)}`;
            }
        });

        updateVisualizerNodes(budget);
    }

    // Dynamic Visualizer Nodes Grid
    function updateVisualizerNodes(budget) {
        nodesContainer.innerHTML = '';
        const nodeDensity = Math.min(Math.floor(budget / 3500), 50); // Cap nodes count
        
        for (let i = 0; i < nodeDensity; i++) {
            const node = document.createElement('div');
            node.classList.add('visualizer-node');
            
            const randomX = Math.random() * 95;
            const randomY = Math.random() * 80;
            
            node.style.left = `${randomX}%`;
            node.style.top = `${randomY}%`;
            
            nodesContainer.appendChild(node);

            // Animate node micro fluctuation
            gsap.to(node, {
                x: (Math.random() - 0.5) * 20,
                y: (Math.random() - 0.5) * 20,
                duration: 2 + Math.random() * 3,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut'
            });
        }
    }

    // Attach listeners
    budgetRange.addEventListener('input', updateWidget);
    nicheSelect.addEventListener('change', updateWidget);
    campaignTypes.forEach(radio => radio.addEventListener('change', updateWidget));

    // First paint
    updateWidget();
}

/* ==========================================
   6. CREATORS NETWORK CATEGORY FILTERS
   ========================================== */
function initCreatorFilters() {
    const tabs = document.querySelectorAll('.filter-tab');
    const cards = document.querySelectorAll('.creator-card');

    if (tabs.length === 0 || cards.length === 0) return;

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Toggle active state
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const filter = tab.getAttribute('data-filter');

            cards.forEach(card => {
                const category = card.getAttribute('data-category');
                
                if (filter === 'all' || category === filter) {
                    gsap.to(card, {
                        scale: 1,
                        opacity: 1,
                        duration: 0.4,
                        display: 'flex',
                        ease: 'power2.out'
                    });
                } else {
                    gsap.to(card, {
                        scale: 0.9,
                        opacity: 0,
                        duration: 0.3,
                        display: 'none',
                        ease: 'power2.in'
                    });
                }
            });
        });
    });
}

/* ==========================================
   7. CASE STUDIES SLIDER SYSTEM
   ========================================== */
function initCaseStudiesSlider() {
    const cards = document.querySelectorAll('.case-card');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');
    
    if (cards.length === 0 || !prevBtn || !nextBtn) return;

    let currentIndex = 0;

    function showSlide(index) {
        cards.forEach((card, i) => {
            card.classList.remove('active');
            
            if (i === index) {
                card.classList.add('active');
                
                // Animate child elements (metrics & bars) when card goes active
                const fills = card.querySelectorAll('.v-bar-fill');
                fills.forEach((fill, idx) => {
                    const targetWidths = ['102%', '128%', '145%'];
                    gsap.fromTo(fill, 
                        { width: '0%' },
                        { width: targetWidths[idx] || '100%', duration: 1.5, ease: 'power3.out', delay: 0.3 }
                    );
                });

                // Quantum graph animation if present
                const bars = card.querySelectorAll('.g-bar');
                bars.forEach((bar, idx) => {
                    const targetHeights = ['20%', '40%', '55%', '75%', '100%'];
                    bar.style.height = '0';
                    setTimeout(() => {
                        bar.style.height = targetHeights[idx] || '50%';
                    }, 200 + idx * 100);
                });
            }
        });
    }

    prevBtn.addEventListener('click', () => {
        currentIndex = (currentIndex === 0) ? cards.length - 1 : currentIndex - 1;
        showSlide(currentIndex);
    });

    nextBtn.addEventListener('click', () => {
        currentIndex = (currentIndex === cards.length - 1) ? 0 : currentIndex + 1;
        showSlide(currentIndex);
    });

    // Run first animation parameters
    showSlide(0);
}

/* ==========================================
   8. SECURE CONTACT FORM SUBMIT & MODAL
   ========================================== */
function initContactForm() {
    const form = document.getElementById('campaign-intake-form');
    const modal = document.getElementById('success-modal');
    const closeBtn = document.querySelector('.modal-close');

    if (!form || !modal || !closeBtn) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Button state load effect
        const submitBtn = form.querySelector('.btn-submit');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = 'Securing Allocation...';
        submitBtn.disabled = true;

        // Emulate API Call
        setTimeout(() => {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            
            // Toggle Modal
            modal.classList.add('open');
            form.reset();
        }, 1500);
    });

    closeBtn.addEventListener('click', () => {
        modal.classList.remove('open');
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('open');
        }
    });
}
