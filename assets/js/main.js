/**
 * ARTOOLS.PRO — Main Interactive Controller
 * Controla scrubbing da Hero, transições ScrollTrigger, pills tecnológicas,
 * telemetria de leitura, menu mobile e modais glassmorphic.
 */
(function () {
    'use strict';

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const TECH_PILLARS = {
        aluminio: {
            quote: 'Chassi monobloco em liga 6061-T6 usinada em CNC de 5 eixos — apenas 14g com rigidez estrutural de nível aeronáutico.',
            specs: [
                { label: 'Liga', value: '6061-T6' },
                { label: 'Usinagem', value: 'CNC 5-Eixos' },
                { label: 'Massa', value: '14g Equilibrado' }
            ]
        },
        suica: {
            quote: 'Ponteira micro-calibrada de 0.1 mm com engenharia suíça e grip texturizado a laser Ra 0.8µm para controle absoluto.',
            specs: [
                { label: 'Tolerância', value: 'Suíça ±2µm' },
                { label: 'Superfície', value: 'Laser Ra 0.8µm' },
                { label: 'Ponteira', value: 'Aço 0.1 mm' }
            ]
        },
        tinta: {
            quote: 'Polímero micro-pigmentado com válvula barométrica e capilaridade ativa — traço contínuo sem falhas até 15°.',
            specs: [
                { label: 'Secagem', value: 'Instantânea 0.4s' },
                { label: 'Sistema', value: 'Capilaridade Ativa' },
                { label: 'Estabilidade', value: 'Proteção UV & Água' }
            ]
        }
    };

    const LEGAL_INFO = {
        privacy: {
            eyebrow: 'ARTOOLS • Privacidade',
            title: 'Política de Privacidade',
            body: 'Os dados informados no formulário de reserva (nome e e-mail) são utilizados exclusivamente para registrar interesse na série Signature 2026 da ARTOOLS.PRO, sem compartilhamento com terceiros.'
        },
        terms: {
            eyebrow: 'ARTOOLS • Termos',
            title: 'Termos de Uso',
            body: 'As especificações apresentadas nesta página pertencem à linha ARTOOLS Precision Series. Disponibilidade de lotes, acabamentos e prazos de envio são confirmados no momento da reserva.'
        },
        support: {
            eyebrow: 'ARTOOLS • Atendimento',
            title: 'Suporte Especializado',
            body: 'Para dúvidas técnicas sobre pontas de precisão, refis micro-pigmentados ou assistência da linha Precision Series, utilize o formulário de contato ou solicite atendimento via reserva.'
        }
    };

    /**
     * Efeito flashlight radial nos cards.
     */
    window.updateFlashlight = function (e, card) {
        if (!card) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
        card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    };

    /**
     * Inicializa o canvas da Hero com pré-carregamento seguro e fallback para último quadro válido.
     */
    function initHeroCanvasScrub() {
        const canvas = document.getElementById('hero-canvas');
        if (!canvas) return;
        const context = canvas.getContext('2d');
        if (!context) return;

        const frameCount = 192;
        const currentFrame = { index: 0 };
        const images = [];
        let lastDrawnIndex = -1;
        let lastValidImg = null;
        let rafScheduled = false;

        const drawFrame = () => {
            rafScheduled = false;
            const targetIdx = Math.max(0, Math.min(frameCount - 1, Math.round(currentFrame.index)));
            if (targetIdx === lastDrawnIndex && lastValidImg) return;

            const candidate = images[targetIdx];
            const imgToDraw = (candidate && candidate.complete && candidate.naturalWidth > 0)
                ? candidate
                : lastValidImg;

            if (imgToDraw) {
                if (candidate && candidate.complete && candidate.naturalWidth > 0) {
                    lastValidImg = candidate;
                    lastDrawnIndex = targetIdx;
                }
                context.clearRect(0, 0, canvas.width, canvas.height);
                context.drawImage(imgToDraw, 0, 0, canvas.width, canvas.height);
            }
        };

        const scheduleRender = () => {
            if (!rafScheduled) {
                rafScheduled = true;
                requestAnimationFrame(drawFrame);
            }
        };

        for (let i = 1; i <= frameCount; i += 1) {
            const img = new Image();
            const frameNumber = i.toString().padStart(4, '0');
            img.src = `assets/video_frames/frame_${frameNumber}.jpg`;
            if (i === 1) {
                if (img.complete && img.naturalWidth > 0) {
                    lastValidImg = img;
                    scheduleRender();
                } else {
                    img.addEventListener('load', () => {
                        lastValidImg = img;
                        scheduleRender();
                    }, { once: true });
                }
            }
            images.push(img);
        }

        if (prefersReducedMotion || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
            return;
        }

        gsap.fromTo(
            canvas,
            { opacity: 0, scale: 1.08 },
            { opacity: 1, scale: 1, duration: 1.35, ease: 'power3.out' }
        );

        gsap.to(currentFrame, {
            index: frameCount - 1,
            ease: 'none',
            scrollTrigger: {
                trigger: '.hero-scrub-container',
                start: 'top top',
                end: 'bottom bottom',
                scrub: 0,
                onUpdate: scheduleRender
            }
        });
    }

    /**
     * Inicializa animações de entrada, saída e parallax com GSAP + ScrollTrigger.
     */
    function initScrollAnimations() {
        const heroReveals = document.querySelectorAll('.hero-scrub-container .reveal-up');

        if (prefersReducedMotion || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
            heroReveals.forEach((el) => el.classList.add('active'));
            document.querySelectorAll('section .reveal-up, section .reveal-zoom').forEach((el) => el.classList.add('active'));
            return;
        }

        heroReveals.forEach((el, index) => {
            window.setTimeout(() => {
                el.classList.add('active');
            }, 90 * index);
        });

        // Saída escalonada no wrapper dedicado (evita conflito com transition CSS de .reveal-up)
        gsap.to('.hero-scrub-container .hero-exit-wrap', {
            y: -52,
            opacity: 0,
            filter: 'blur(14px)',
            stagger: 0.05,
            ease: 'none',
            scrollTrigger: {
                trigger: '.hero-scrub-container',
                start: 'top top',
                end: '16% top',
                scrub: true
            }
        });

        // Reveal bidirecional para seções abaixo da Hero
        gsap.utils.toArray('section .reveal-up, section .reveal-zoom').forEach((elem) => {
            ScrollTrigger.create({
                trigger: elem,
                start: 'top 88%',
                end: 'bottom 10%',
                onEnter: () => elem.classList.add('active'),
                onLeave: () => elem.classList.remove('active'),
                onEnterBack: () => elem.classList.add('active'),
                onLeaveBack: () => elem.classList.remove('active')
            });
        });

        // Parallax e saída suave da segunda dobra (#tech-specs)
        const techSection = document.getElementById('tech-specs');
        const techImg = document.getElementById('tech-editorial-img');
        const techContent = document.getElementById('tech-editorial-content');

        if (techImg && techSection) {
            gsap.fromTo(
                techImg,
                { yPercent: -1.5, scale: 1.02 },
                {
                    yPercent: 1.5,
                    scale: 1,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: techSection,
                        start: 'top bottom',
                        end: 'bottom top',
                        scrub: true
                    }
                }
            );
        }

        if (techContent && techSection) {
            gsap.to(techContent, {
                y: -36,
                opacity: 0,
                filter: 'blur(12px)',
                ease: 'power2.in',
                scrollTrigger: {
                    trigger: techSection,
                    start: 'bottom 55%',
                    end: 'bottom 10%',
                    scrub: true
                }
            });
        }
    }

    /**
     * Inicializa as 3 pills interativas da segunda dobra.
     */
    function initTechPills() {
        const techTabs = document.querySelectorAll('[data-tech-tab]');
        const copyStage = document.getElementById('tech-copy-stage');
        const quoteEl = document.getElementById('tech-dynamic-quote');
        const chipsEl = document.getElementById('tech-spec-chips');
        let swapTimer = null;

        techTabs.forEach((tab) => {
            tab.addEventListener('click', () => {
                const key = tab.dataset.techTab;
                const data = TECH_PILLARS[key];
                if (!data || tab.classList.contains('is-active')) return;

                techTabs.forEach((btn) => {
                    const isTarget = btn === tab;
                    btn.classList.toggle('is-active', isTarget);
                    btn.setAttribute('aria-selected', String(isTarget));
                    if (isTarget) {
                        btn.classList.remove('bg-white/70', 'text-stone-700', 'border-stone-300');
                        btn.classList.add('border-stone-900');
                    } else {
                        btn.classList.add('bg-white/70', 'text-stone-700', 'border-stone-300');
                        btn.classList.remove('border-stone-900');
                    }
                });

                if (copyStage) {
                    window.clearTimeout(swapTimer);
                    copyStage.classList.add('is-swapping');
                    swapTimer = window.setTimeout(() => {
                        if (quoteEl) quoteEl.textContent = data.quote;
                        if (chipsEl) {
                            chipsEl.innerHTML = data.specs.map((spec) => `
                                <div>
                                    <span class="block text-stone-400 mb-0.5">${spec.label}</span>
                                    <strong class="text-xs text-stone-900 font-medium">${spec.value}</strong>
                                </div>
                            `).join('');
                        }
                        copyStage.classList.remove('is-swapping');
                    }, 210);
                }
            });
        });
    }

    /**
     * Barra de progresso superior, indicador lateral de seção e elevação do header.
     */
    function initTelemetryAndNavigation() {
        const scrollProgressEl = document.getElementById('scroll-progress');
        const navbarEl = document.getElementById('navbar');
        const sectionLabelEl = document.getElementById('section-index-label');
        const sectionBarEl = document.getElementById('section-index-bar');

        const trackedSections = [
            { el: document.getElementById('hero'), code: '01', pct: '25%' },
            { el: document.getElementById('tech-specs'), code: '02', pct: '50%' },
            { el: document.getElementById('experience'), code: '03', pct: '75%' },
            { el: document.getElementById('showcase-final'), code: '04', pct: '100%' }
        ];

        const updateTelemetry = () => {
            const scrollY = window.scrollY;
            const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

            if (scrollProgressEl) {
                scrollProgressEl.style.width = `${Math.min(100, (scrollY / maxScroll) * 100).toFixed(2)}%`;
            }
            if (navbarEl) {
                navbarEl.classList.toggle('shadow-sm', scrollY > 40);
            }

            const probeY = scrollY + window.innerHeight * 0.45;
            let current = trackedSections[0];
            for (const item of trackedSections) {
                if (item.el && probeY >= item.el.offsetTop) {
                    current = item;
                }
            }
            if (sectionLabelEl && current) sectionLabelEl.textContent = current.code;
            if (sectionBarEl && current) sectionBarEl.style.height = current.pct;
        };

        window.addEventListener('scroll', updateTelemetry, { passive: true });
        updateTelemetry();

        document.getElementById('hero-explore-btn')?.addEventListener('click', () => {
            document.getElementById('tech-specs')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });

        // Menu Mobile Drawer
        const mobileBtn = document.getElementById('mobile-menu-btn');
        const mobileDrawer = document.getElementById('mobile-menu');
        if (mobileBtn && mobileDrawer) {
            const toggleMenu = (forceClose) => {
                const shouldOpen = forceClose === true ? false : !mobileDrawer.classList.contains('is-open');
                mobileDrawer.classList.toggle('is-open', shouldOpen);
                mobileDrawer.setAttribute('aria-hidden', String(!shouldOpen));
                mobileBtn.setAttribute('aria-expanded', String(shouldOpen));
            };

            mobileBtn.addEventListener('click', () => toggleMenu());
            mobileDrawer.querySelectorAll('a, button').forEach((item) => {
                item.addEventListener('click', () => toggleMenu(true));
            });
            window.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
                    toggleMenu(true);
                }
            });
        }
    }

    /**
     * Tilt 3D no card final + Modais de reserva e informações legais.
     */
    function initShowcaseAndModals() {
        const showcaseVideo = document.getElementById('showcase-video');
        if (showcaseVideo) {
            showcaseVideo.muted = true;
            showcaseVideo.defaultMuted = true;
            showcaseVideo.playsInline = true;

            const tryPlayShowcase = () => {
                if (showcaseVideo.paused) {
                    showcaseVideo.play().catch(() => {});
                }
            };

            showcaseVideo.addEventListener('canplay', tryPlayShowcase, { once: true });
            if (showcaseVideo.readyState >= 2) {
                tryPlayShowcase();
            }

            const videoObserver = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        tryPlayShowcase();
                    }
                });
            }, { threshold: 0.15 });
            videoObserver.observe(showcaseVideo);
        }

        const tiltCard = document.getElementById('showcase-tilt-card');
        if (tiltCard && !prefersReducedMotion) {
            tiltCard.addEventListener('pointermove', (event) => {
                if (event.pointerType !== 'mouse') return;
                const rect = tiltCard.getBoundingClientRect();
                const nx = (event.clientX - rect.left) / rect.width - 0.5;
                const ny = (event.clientY - rect.top) / rect.height - 0.5;
                tiltCard.style.transform = `perspective(1000px) rotateX(${(-ny * 9).toFixed(2)}deg) rotateY(${(nx * 9).toFixed(2)}deg)`;
            });
            tiltCard.addEventListener('pointerleave', () => {
                tiltCard.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
            });
        }

        // Modal de Reserva
        const resModal = document.getElementById('reservation-modal');
        const closeResBtn = document.getElementById('close-modal-btn');
        const resForm = document.getElementById('reservation-form');
        const resFeedback = document.getElementById('reservation-feedback');

        const toggleModal = (modal, open, focusTarget) => {
            if (!modal) return;
            modal.classList.toggle('is-open', open);
            modal.setAttribute('aria-hidden', String(!open));
            if (open && focusTarget) focusTarget.focus();
        };

        document.querySelectorAll('[data-open-modal]').forEach((btn) => {
            btn.addEventListener('click', () => {
                resFeedback?.classList.add('hidden');
                toggleModal(resModal, true, document.getElementById('res-name'));
            });
        });

        closeResBtn?.addEventListener('click', () => toggleModal(resModal, false));
        resModal?.addEventListener('click', (e) => {
            if (e.target === resModal) toggleModal(resModal, false);
        });
        resForm?.addEventListener('submit', (e) => {
            e.preventDefault();
            resFeedback?.classList.remove('hidden');
            resForm.reset();
        });

        // Modal Legal / Suporte do Rodapé
        const infoModal = document.getElementById('info-modal');
        const closeInfoBtn = document.getElementById('close-info-modal');
        const infoEyebrow = document.getElementById('info-modal-eyebrow');
        const infoTitle = document.getElementById('info-modal-title');
        const infoBody = document.getElementById('info-modal-body');

        document.querySelectorAll('[data-info-modal]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const payload = LEGAL_INFO[btn.dataset.infoModal];
                if (!payload) return;
                if (infoEyebrow) infoEyebrow.textContent = payload.eyebrow;
                if (infoTitle) infoTitle.textContent = payload.title;
                if (infoBody) infoBody.textContent = payload.body;
                toggleModal(infoModal, true, closeInfoBtn);
            });
        });

        closeInfoBtn?.addEventListener('click', () => toggleModal(infoModal, false));
        infoModal?.addEventListener('click', (e) => {
            if (e.target === infoModal) toggleModal(infoModal, false);
        });

        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (resModal?.classList.contains('is-open')) toggleModal(resModal, false);
                if (infoModal?.classList.contains('is-open')) toggleModal(infoModal, false);
            }
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
            gsap.registerPlugin(ScrollTrigger);
        }

        initHeroCanvasScrub();
        initScrollAnimations();
        initTechPills();
        initTelemetryAndNavigation();
        initShowcaseAndModals();
    });
})();
