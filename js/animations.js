// Register GSAP plugins
if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

document.addEventListener('DOMContentLoaded', () => {

  // Check if GSAP is available
  if (typeof gsap === 'undefined') {
    console.warn('GSAP is not loaded. Skipping animations.');
    return;
  }

  // --- STAGGERED ENTRANCE ANIMATION FOR STICKY SOCIAL BUTTONS ---
  if (document.querySelectorAll('.social-stick-btn').length > 0) {
    gsap.fromTo('.social-stick-btn', 
      {
        opacity: 0,
        x: 45,
        scale: 0.8
      },
      {
        opacity: 1,
        x: 0,
        scale: 1,
        duration: 0.6,
        stagger: 0.08,
        ease: 'back.out(1.7)',
        delay: 0.3
      }
    );
  }

  // --- 1. HERO ENTRANCE: CINEMATIC 3D CARDS EXPLOSION & REASSEMBLY ---
  initHeroCardExplosion();

  function initHeroCardExplosion() {
    const deck = document.getElementById('heroCardsDeck');
    if (!deck) return;

    const blastFlare = document.getElementById('heroBlastFlare');
    const replayBtn = document.getElementById('heroReplayBtn');

    let heroTl;
    let isParallaxActive = false;

    function buildTimeline() {
      const w = window.innerWidth;
      const isMobile = w < 768;
      const isTablet = w >= 768 && w < 1024;
      const mult = isMobile ? 0.42 : (isTablet ? 0.72 : 1.0);
      const finalXMult = isMobile ? 0.45 : (isTablet ? 0.75 : 1.0);
      const finalYMult = isMobile ? 0.55 : (isTablet ? 0.8 : 1.0);

      if (heroTl) {
        heroTl.kill();
      }

      heroTl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete: () => {
          if (!isParallaxActive) {
            setupParallaxAndHover();
            isParallaxActive = true;
          }
        }
      });

      // 1. Initial State (Collapsed Stack)
      heroTl.set(deck, { transformStyle: 'preserve-3d', perspective: 1400 });
      
      heroTl.set('#cardBrand', {
        x: 0, y: 0, z: 0,
        rotateX: 0, rotateY: 0, rotateZ: 0,
        scale: 1, opacity: 1, filter: 'brightness(1)'
      });
      heroTl.set('#cardBuild', {
        x: 2 * mult, y: 3 * mult, z: -15,
        rotateX: 0, rotateY: 0, rotateZ: 0,
        scale: 0.98, opacity: 0.92, filter: 'brightness(0.92)'
      });
      heroTl.set('#cardInnovate', {
        x: 4 * mult, y: 6 * mult, z: -30,
        rotateX: 0, rotateY: 0, rotateZ: 0,
        scale: 0.96, opacity: 0.85, filter: 'brightness(0.85)'
      });
      heroTl.set('#cardGrowth', {
        x: 6 * mult, y: 9 * mult, z: -45,
        rotateX: 0, rotateY: 0, rotateZ: 0,
        scale: 0.94, opacity: 0.8, filter: 'brightness(0.8)'
      });
      heroTl.set('#cardVisual', {
        x: 8 * mult, y: 12 * mult, z: -60,
        rotateX: 0, rotateY: 0, rotateZ: 0,
        scale: 0.92, opacity: 0.75, filter: 'brightness(0.75)'
      });

      heroTl.set('.hero-spark', { x: 0, y: 0, z: 0, scale: 0, opacity: 0 });
      heroTl.set(blastFlare, { scale: 0.1, opacity: 0 });
      heroTl.set('.hero-badge-pill, .hero-title-line, .hero-cinematic-desc, .hero-actions-group', {
        opacity: 0, y: 35
      });

      // Phase 1: Rapid Anticipation / Charge-up (0.0s - 0.22s)
      heroTl.to(deck, {
        y: -10,
        duration: 0.22,
        ease: 'power2.inOut'
      })
      .to(blastFlare, {
        scale: 0.8,
        opacity: 0.45,
        duration: 0.22,
        ease: 'power2.in'
      }, '<');

      // Phase 2: High-Velocity Card Explosion (0.22s - 0.77s)
      heroTl.to(blastFlare, {
        scale: 2.8,
        opacity: 0.95,
        duration: 0.2,
        ease: 'expo.out'
      })
      .to(blastFlare, {
        opacity: 0.12,
        scale: 2.2,
        duration: 0.45,
        ease: 'power2.out'
      }, '-=0.08');

      heroTl.to('#cardBrand', {
        x: -15 * mult,
        y: -20 * mult,
        z: 140,
        rotateX: 8,
        rotateY: 6,
        rotateZ: -4,
        scale: 1.08,
        filter: 'brightness(1.05)',
        duration: 0.55,
        ease: 'expo.out'
      }, '<')
      .to('#cardBuild', {
        x: -330 * mult,
        y: -170 * mult,
        z: 90,
        rotateX: 14,
        rotateY: 20,
        rotateZ: -16,
        scale: 0.96,
        opacity: 1,
        filter: 'brightness(1)',
        duration: 0.55,
        ease: 'expo.out'
      }, '<0.015')
      .to('#cardInnovate', {
        x: -290 * mult,
        y: 160 * mult,
        z: 70,
        rotateX: -12,
        rotateY: -16,
        rotateZ: 14,
        scale: 0.93,
        opacity: 1,
        filter: 'brightness(1)',
        duration: 0.58,
        ease: 'expo.out'
      }, '<0.015')
      .to('#cardGrowth', {
        x: 350 * mult,
        y: -160 * mult,
        z: 100,
        rotateX: 12,
        rotateY: -22,
        rotateZ: 18,
        scale: 0.95,
        opacity: 1,
        filter: 'brightness(1)',
        duration: 0.56,
        ease: 'expo.out'
      }, '<0.01')
      .to('#cardVisual', {
        x: 320 * mult,
        y: 175 * mult,
        z: 60,
        rotateX: -14,
        rotateY: 18,
        rotateZ: -12,
        scale: 0.94,
        opacity: 1,
        filter: 'brightness(1)',
        duration: 0.58,
        ease: 'expo.out'
      }, '<0.01');

      // Sparks Scatter
      heroTl.to('.spark-1', { x: -420 * mult, y: -240 * mult, scale: 1.3, opacity: 0.9, duration: 0.55, ease: 'expo.out' }, '<')
      .to('.spark-2', { x: 440 * mult, y: -220 * mult, scale: 1.2, opacity: 0.85, duration: 0.55, ease: 'expo.out' }, '<')
      .to('.spark-3', { x: -380 * mult, y: 230 * mult, scale: 1.1, opacity: 0.8, duration: 0.56, ease: 'expo.out' }, '<')
      .to('.spark-4', { x: 410 * mult, y: 240 * mult, scale: 1.2, opacity: 0.85, duration: 0.56, ease: 'expo.out' }, '<')
      .to('.spark-5', { x: 10 * mult, y: -280 * mult, scale: 0.9, opacity: 0.7, duration: 0.55, ease: 'expo.out' }, '<')
      .to('.spark-6', { x: -10 * mult, y: 280 * mult, scale: 0.9, opacity: 0.7, duration: 0.55, ease: 'expo.out' }, '<');

      // Phase 3: Scattered State (Brief Weightless Drift)
      heroTl.to('.hero-card', {
        y: '+=8',
        rotateZ: '+=1',
        duration: 0.28,
        ease: 'sine.inOut'
      }, '-=0.05');

      // Phase 4: Card Collapse (Snappy Return with High Momentum)
      heroTl.to('.hero-card', {
        x: 0,
        y: 0,
        z: 0,
        rotateX: 0,
        rotateY: 0,
        rotateZ: 0,
        scale: 0.95,
        duration: 0.35,
        stagger: 0.01,
        ease: 'expo.in'
      })
      .to('.hero-spark', {
        x: 0,
        y: 0,
        scale: 0,
        opacity: 0,
        duration: 0.25,
        ease: 'power3.in'
      }, '<')
      .to(blastFlare, {
        scale: 0.25,
        opacity: 0.85,
        duration: 0.25,
        ease: 'power3.in'
      }, '<');

      // Phase 5 & 6: Fast Assemble (Settle into Composition)
      heroTl.to(blastFlare, {
        scale: 1.7,
        opacity: 0.28,
        duration: 0.5,
        ease: 'power2.out'
      })
      .to('#cardBrand', {
        x: 0,
        y: 10 * finalYMult,
        z: 45,
        rotateX: 4,
        rotateY: -3,
        rotateZ: 2,
        scale: 1,
        opacity: 1,
        filter: 'brightness(1)',
        duration: 0.55,
        ease: 'power3.out'
      }, '<')
      .to('#cardBuild', {
        x: -140 * finalXMult,
        y: -95 * finalYMult,
        z: 22,
        rotateX: 6,
        rotateY: 8,
        rotateZ: -10,
        scale: 0.91,
        opacity: 1,
        filter: 'brightness(0.96)',
        duration: 0.55,
        ease: 'power3.out'
      }, '<0.02')
      .to('#cardInnovate', {
        x: -130 * finalXMult,
        y: 105 * finalYMult,
        z: 16,
        rotateX: -6,
        rotateY: 6,
        rotateZ: 8,
        scale: 0.88,
        opacity: 1,
        filter: 'brightness(0.92)',
        duration: 0.55,
        ease: 'power3.out'
      }, '<0.02')
      .to('#cardGrowth', {
        x: 145 * finalXMult,
        y: -85 * finalYMult,
        z: 32,
        rotateX: 8,
        rotateY: -10,
        rotateZ: 12,
        scale: 0.91,
        opacity: 1,
        filter: 'brightness(0.96)',
        duration: 0.55,
        ease: 'power3.out'
      }, '<0.02')
      .to('#cardVisual', {
        x: 135 * finalXMult,
        y: 110 * finalYMult,
        z: 24,
        rotateX: -8,
        rotateY: -8,
        rotateZ: -8,
        scale: 0.93,
        opacity: 1,
        filter: 'brightness(0.98)',
        duration: 0.55,
        ease: 'power3.out'
      }, '<0.02');

      // Sparks settle into ambient positions
      heroTl.to('.spark-1', { x: -210 * finalXMult, y: -160 * finalYMult, scale: 0.9, opacity: 0.65, duration: 0.45 }, '<')
      .to('.spark-2', { x: 215 * finalXMult, y: -150 * finalYMult, scale: 0.85, opacity: 0.6, duration: 0.45 }, '<')
      .to('.spark-3', { x: -200 * finalXMult, y: 160 * finalYMult, scale: 0.8, opacity: 0.55, duration: 0.45 }, '<')
      .to('.spark-4', { x: 210 * finalXMult, y: 170 * finalYMult, scale: 0.85, opacity: 0.6, duration: 0.45 }, '<');

      // Text Column Reveals (Fast, Crisp Editorial)
      heroTl.to('.hero-badge-pill', {
        opacity: 1,
        y: 0,
        duration: 0.4,
        ease: 'power2.out'
      }, '-=0.45')
      .to('.hero-title-line', {
        opacity: 1,
        y: 0,
        duration: 0.45,
        stagger: 0.08,
        ease: 'power3.out'
      }, '<0.05')
      .to('.hero-cinematic-desc', {
        opacity: 1,
        y: 0,
        duration: 0.4,
        ease: 'power2.out'
      }, '<0.08')
      .to('.hero-actions-group', {
        opacity: 1,
        y: 0,
        duration: 0.4,
        ease: 'power2.out'
      }, '<0.08');
    }

    function setupParallaxAndHover() {
      const arena = document.getElementById('heroCardsArena');
      if (!arena) return;

      // 3D Mouse Parallax
      const handleMouseMove = (e) => {
        const rect = arena.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;

        gsap.to(deck, {
          rotateY: x * 15,
          rotateX: -y * 15,
          duration: 0.7,
          ease: 'power1.out',
          overwrite: 'auto'
        });
      };

      const handleMouseLeave = () => {
        gsap.to(deck, {
          rotateY: 0,
          rotateX: 0,
          duration: 1.0,
          ease: 'power2.out',
          overwrite: 'auto'
        });
      };

      arena.addEventListener('mousemove', handleMouseMove);
      arena.addEventListener('mouseleave', handleMouseLeave);

      // Card hover interaction: brings card forward with z elevation
      const cards = deck.querySelectorAll('.hero-card');
      cards.forEach(card => {
        card.addEventListener('mouseenter', () => {
          gsap.to(card, {
            z: '+=35',
            scale: '+=0.04',
            duration: 0.35,
            ease: 'power2.out',
            overwrite: 'auto'
          });
        });
        card.addEventListener('mouseleave', () => {
          gsap.to(card, {
            z: '-=35',
            scale: '-=0.04',
            duration: 0.45,
            ease: 'power2.out',
            overwrite: 'auto'
          });
        });
      });
    }

    buildTimeline();

    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        buildTimeline();
      });
    }

    // Only adjust final card layout if viewport WIDTH genuinely changes (prevents mobile address-bar scroll from replaying animation)
    let lastWidth = window.innerWidth;
    let resizeTimeout;
    window.addEventListener('resize', () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        const w = window.innerWidth;
        const isMobile = w < 768;
        const isTablet = w >= 768 && w < 1024;
        const finalXMult = isMobile ? 0.45 : (isTablet ? 0.75 : 1.0);
        const finalYMult = isMobile ? 0.55 : (isTablet ? 0.8 : 1.0);

        gsap.to('#cardBrand', { x: 0, y: 10 * finalYMult, duration: 0.3, overwrite: 'auto' });
        gsap.to('#cardBuild', { x: -140 * finalXMult, y: -95 * finalYMult, duration: 0.3, overwrite: 'auto' });
        gsap.to('#cardInnovate', { x: -130 * finalXMult, y: 105 * finalYMult, duration: 0.3, overwrite: 'auto' });
        gsap.to('#cardGrowth', { x: 145 * finalXMult, y: -85 * finalYMult, duration: 0.3, overwrite: 'auto' });
        gsap.to('#cardVisual', { x: 135 * finalXMult, y: 110 * finalYMult, duration: 0.3, overwrite: 'auto' });
      }, 250);
    });
  }


  // --- 2. ABOUT SECTION BACKGROUND TEXT SCROLL ---
  // Moves the massive background outline text horizontally as you scroll
  if (document.getElementById('bg-scroll-text')) {
    gsap.to('#bg-scroll-text', {
      xPercent: -30,
      ease: 'none',
      scrollTrigger: {
        trigger: '#about-section',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1.5
      }
    });
  }


  // --- 3. IMMERSIVE TEXT ZOOM SECTION (PINNING) ---
  // Pins the section in place while the text scales up to fill the viewport
  if (document.getElementById('zoom-section') && document.getElementById('zoom-text')) {
    gsap.fromTo('#zoom-text', 
      { 
        scale: 0.6,
        opacity: 0.1 
      },
      {
        scale: 8,
        opacity: 1,
        ease: 'power2.inOut',
        scrollTrigger: {
          trigger: '#zoom-section',
          start: 'top top',
          end: '+=100% +=100%', // Scroll for 1 full viewport height
          scrub: 1,
          pin: true,
          anticipatePin: 1
        }
      }
    );
  }


  // --- 4. STACKED CASES ANIMATION (Parallax card overlay) ---
  const cards = document.querySelectorAll('.case-card');
  if (cards.length > 0) {
    cards.forEach((card, index) => {
      // We don't want the last card to scale down, just stack
      if (index < cards.length - 1) {
        gsap.to(card, {
          scale: 0.95 - (cards.length - index) * 0.01,
          opacity: 0.9,
          scrollTrigger: {
            trigger: card,
            start: 'top 120px',
            end: 'bottom 120px',
            scrub: true,
            invalidateOnRefresh: true
          }
        });
      }
    });
  }


  // --- 5. FOOTER SVG ARROW DRAWING ---
  // Draws the curvy line as it enters the viewport
  const footerArrow = document.getElementById('footer-arrow-path');
  if (footerArrow) {
    // Reset offset to start
    footerArrow.style.strokeDashoffset = '1000';
    
    gsap.to(footerArrow, {
      strokeDashoffset: 0,
      ease: 'power1.out',
      scrollTrigger: {
        trigger: '#contact',
        start: 'top 80%',
        end: 'top 20%',
        scrub: 1
      }
    });
  }

  const contactArrow = document.getElementById('contact-arrow-path');
  if (contactArrow) {
    contactArrow.style.strokeDashoffset = '1000';
    
    gsap.to(contactArrow, {
      strokeDashoffset: 0,
      ease: 'power1.out',
      scrollTrigger: {
        trigger: '#contact',
        start: 'top 80%',
        end: 'top 20%',
        scrub: 1
      }
    });
  }


  // --- 6. SITE-WIDE GSAP + SCROLLTRIGGER EXPLODED UI REVEAL ---
  initSubpageHeroEntrance();
  initExplodedUIReveal();

  function initSubpageHeroEntrance() {
    const subHero = document.querySelector('.subpage-hero');
    if (!subHero) return;

    const animEls = subHero.querySelectorAll('.hero-badge-pill, .hero-title, .hero-desc, .subpage-hero-pills, .footer-left, .footer-right');
    if (animEls.length > 0) {
      gsap.fromTo(animEls,
        { opacity: 0, y: 30, scale: 0.98 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          delay: 0.1
        }
      );
    }
  }

  function initExplodedUIReveal() {
    // 1. Exploded UI Reveal on Grid Clusters
    const gridSelectors = [
      { container: '.services-grid', items: '.service-item' },
      { container: '.service-detail-grid', items: '.service-detail-left, .service-visual-card' },
      { container: '.cases-grid', items: '.case-card, .grid-card' },
      { container: '.stats-grid', items: '.stat-item' },
      { container: '.team-grid', items: '.team-card' },
      { container: '.tech-grid', items: '.tech-card' },
      { container: '.process-grid', items: '.process-step' },
      { container: '.faq-grid', items: '.faq-item' },
      { container: '.manifesto-grid', items: '.manifesto-card, .manifesto-item' },
      { container: '.footer-top-grid', items: '.footer-top-col' }
    ];

    gridSelectors.forEach(group => {
      const containers = document.querySelectorAll(group.container);
      containers.forEach(container => {
        const items = container.querySelectorAll(group.items);
        if (!items || items.length === 0) return;

        // Set container perspective for 3D explosion
        gsap.set(container, { perspective: 1200, transformStyle: 'preserve-3d' });

        // Exploded initial state for items
        items.forEach((item, i) => {
          const isEven = i % 2 === 0;
          const xOffset = isEven ? -40 : 40;
          const rotZ = isEven ? -5 : 5;
          const rotY = isEven ? 8 : -8;

          gsap.fromTo(item, 
            {
              opacity: 0,
              y: 50,
              x: xOffset,
              z: 35,
              rotateZ: rotZ,
              rotateY: rotY,
              scale: 0.92
            },
            {
              opacity: 1,
              y: 0,
              x: 0,
              z: 0,
              rotateZ: 0,
              rotateY: 0,
              scale: 1,
              duration: 0.85,
              delay: i * 0.08,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: container,
                start: 'top 85%',
                toggleActions: 'play none none none'
              }
            }
          );

          // Interactive 3D tilt on mouse hover
          setupCard3DTilt(item);
        });
      });
    });

    // 2. Exploded Reveal on Section Titles & Headers
    const sectionHeaders = document.querySelectorAll('.section-header, .about-intro-header, .services-header, .cases-header');
    sectionHeaders.forEach(hdr => {
      const children = hdr.children;
      if (children.length > 0) {
        gsap.fromTo(children, 
          {
            opacity: 0,
            y: 35,
            rotateX: 12,
            scale: 0.96
          },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            scale: 1,
            duration: 0.75,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: hdr,
              start: 'top 88%',
              toggleActions: 'play none none none'
            }
          }
        );
      }
    });

    // 3. Animated Number Counters on Stats Explode
    const statNumbers = document.querySelectorAll('.stat-number');
    statNumbers.forEach(stat => {
      const rawText = stat.textContent.trim();
      const numMatch = rawText.match(/[\d\.]+/);
      if (!numMatch) return;
      const targetVal = parseFloat(numMatch[0]);
      const prefix = rawText.slice(0, numMatch.index);
      const suffix = rawText.slice(numMatch.index + numMatch[0].length);
      const isDecimal = numMatch[0].includes('.');

      const counterObj = { val: 0 };
      gsap.to(counterObj, {
        val: targetVal,
        duration: 1.6,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: stat,
          start: 'top 90%',
          toggleActions: 'play none none none'
        },
        onUpdate: () => {
          stat.textContent = prefix + (isDecimal ? counterObj.val.toFixed(1) : Math.round(counterObj.val)) + suffix;
        }
      });
    });

    // 4. Subtle 3D Card Tilt Function
    function setupCard3DTilt(el) {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;

        gsap.to(el, {
          rotateY: x * 10,
          rotateX: -y * 10,
          z: 15,
          duration: 0.4,
          ease: 'power1.out',
          overwrite: 'auto'
        });
      });

      el.addEventListener('mouseleave', () => {
        gsap.to(el, {
          rotateY: 0,
          rotateX: 0,
          z: 0,
          duration: 0.6,
          ease: 'power2.out',
          overwrite: 'auto'
        });
      });
    }
  }

});
