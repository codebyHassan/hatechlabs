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

  // --- 1. HERO ENTRANCE ANIMATIONS ---
  // Fade up the hero titles and texts
  gsap.from('.hero-title', {
    y: 60,
    opacity: 0,
    duration: 1.2,
    ease: 'power4.out',
    delay: 0.2
  });

  gsap.from('.hero-desc-container', {
    y: 40,
    opacity: 0,
    duration: 1.2,
    ease: 'power4.out',
    delay: 0.4
  });

  // Animate the hero technical blueprint drawing on load
  gsap.from('.blueprint-svg rect, .blueprint-svg circle, .blueprint-svg line', {
    drawSVG: 0, // Fallback to opacity if DrawSVG plugin is not loaded
    opacity: 0,
    scale: 0.95,
    duration: 1.5,
    stagger: 0.05,
    ease: 'power2.out',
    delay: 0.6
  });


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


  // --- 6. GENERAL ENTRANCE TRANSITIONS FOR CARDS ---
  // Apply a smooth fade up to team cards and other content blocks
  const fadeUpElements = document.querySelectorAll('.team-card, .service-item');
  if (fadeUpElements.length > 0) {
    fadeUpElements.forEach(element => {
      gsap.from(element, {
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: element,
          start: 'top 90%',
          toggleActions: 'play none none none'
        }
      });
    });
  }

});
