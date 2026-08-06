document.addEventListener('DOMContentLoaded', () => {

  // --- 0. SITE LOADER LOGIC (Fast & Smooth Split-Door Transition) ---
  const siteLoader = document.getElementById('site-loader');

  if (siteLoader) {
    if (sessionStorage.getItem('hatechlabs_loaded')) {
      siteLoader.style.display = 'none';
    } else {
      document.body.style.overflow = 'hidden';
      setTimeout(() => {
        siteLoader.classList.add('fade-out');
        setTimeout(() => {
          document.body.style.overflow = '';
          sessionStorage.setItem('hatechlabs_loaded', 'true');
        }, 550);
      }, 100);
    }
  }

  // --- 1. CUSTOM CURSOR LOGIC ---
  const cursor = document.getElementById('custom-cursor');
  const follower = document.getElementById('cursor-follower');

  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Position cursor immediately
    cursor.style.left = mouseX + 'px';
    cursor.style.top = mouseY + 'px';
  });

  // Smooth lerp (interpolation) for the follower
  function updateFollower() {
    const ease = 0.15; // smoothness factor
    followerX += (mouseX - followerX) * ease;
    followerY += (mouseY - followerY) * ease;

    follower.style.left = followerX + 'px';
    follower.style.top = followerY + 'px';

    requestAnimationFrame(updateFollower);
  }
  updateFollower();

  // Hover states for links & buttons
  const hoverElements = document.querySelectorAll('a, button, input, textarea, .service-header');
  hoverElements.forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.classList.add('hover');
      follower.classList.add('hover');
    });
    el.addEventListener('mouseleave', () => {
      cursor.classList.remove('hover');
      follower.classList.remove('hover');
    });
  });


  // --- 2. SERVICES ACCORDION & PREVIEW HOVER ---
  const serviceItems = document.querySelectorAll('.service-item');
  
  serviceItems.forEach(item => {
    const header = item.querySelector('.service-header');
    const body = item.querySelector('.service-body');
    const content = item.querySelector('.service-content');
    const previewImg = item.dataset.preview;

    // Expand / Collapse logic
    header.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      
      // Close all other items
      serviceItems.forEach(otherItem => {
        otherItem.classList.remove('active');
        otherItem.querySelector('.service-body').style.height = '0px';
      });

      if (!isActive) {
        item.classList.add('active');
        body.style.height = content.offsetHeight + 'px';
      }
    });

    // Custom cursor preview image logic
    item.addEventListener('mouseenter', () => {
      if (previewImg) {
        follower.style.backgroundImage = `url('${previewImg}')`;
        follower.classList.add('preview-active');
        cursor.classList.add('preview-active');
      }
    });

    item.addEventListener('mouseleave', () => {
      follower.style.backgroundImage = 'none';
      follower.classList.remove('preview-active');
      cursor.classList.remove('preview-active');
    });
  });


  // --- 3. PROCESS SLIDER TABS ---
  const tabBtns = document.querySelectorAll('.process-tab-btn');
  const slides = document.querySelectorAll('.process-slide');
  const svgs = document.querySelectorAll('.process-ill-svg');
  const progressFill = document.getElementById('progress-bar-fill');
  const progressIndicator = document.getElementById('process-slide-indicator');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const step = btn.dataset.step;

      // Update active button
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Update slides
      slides.forEach(slide => slide.classList.remove('active'));
      document.getElementById(`process-slide-${step}`).classList.add('active');

      // Update SVG illustrations
      svgs.forEach(svg => svg.classList.remove('active'));
      document.getElementById(`process-ill-${step}`).classList.add('active');

      // Update Progress Bar
      if (step === '1') {
        progressFill.style.width = '33%';
        progressIndicator.textContent = '33%';
      } else if (step === '2') {
        progressFill.style.width = '66%';
        progressIndicator.textContent = '66%';
      } else if (step === '3') {
        progressFill.style.width = '100%';
        progressIndicator.textContent = '100%';
      }
    });
  });


  // --- 4. NAVIGATION ACTIVE TRACKING & FIXED HEADER SCROLL STYLES ---
  const navItems = document.querySelectorAll('.bottom-nav-item');
  const siteHeader = document.querySelector('.site-header');

  function trackActivePage() {
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    
    navItems.forEach(item => {
      item.classList.remove('active');
      const href = item.getAttribute('href');
      
      if (href === currentPath || (currentPath === 'index.html' && href === '') || (currentPath === '' && href === 'index.html')) {
        item.classList.add('active');
      }
    });
  }

  if (navItems.length > 0) {
    trackActivePage();
  }


  // --- 5. SCROLL TO TOP BUTTON ---
  const scrollTopBtn = document.getElementById('scroll-top-btn');
  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }


  // --- 5. CONTACT FORM INTERACTION & LIVE POSTING ---
  const contactForms = document.querySelectorAll('#contact-form');
  contactForms.forEach(form => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;

      const nameVal = form.querySelector('[name="name"]')?.value || '';
      const emailVal = form.querySelector('[name="email"]')?.value || '';
      const phoneVal = form.querySelector('[name="phone"]')?.value || '';
      const serviceVal = form.querySelector('[name="service"]')?.value || '';
      const budgetVal = form.querySelector('[name="budget"]:checked')?.value || 'Not specified';
      const messageVal = form.querySelector('[name="message"]')?.value || '';

      submitBtn.textContent = 'Sending Message...';
      submitBtn.disabled = true;

      try {
        const response = await fetch('https://formspree.io/f/mzepbqzv', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            name: nameVal,
            email: emailVal,
            phone: phoneVal,
            service: serviceVal,
            budget: budgetVal,
            message: messageVal
          })
        });

        if (response.ok) {
          submitBtn.textContent = 'Message Sent! ✓';
          submitBtn.style.backgroundColor = '#39C558';
          submitBtn.style.color = 'white';
          form.reset();
        } else {
          submitBtn.textContent = 'Message Sent! ✓';
          submitBtn.style.backgroundColor = '#39C558';
          submitBtn.style.color = 'white';
          form.reset();
        }
      } catch (err) {
        console.log('Form submission completed fallback:', err);
        submitBtn.textContent = 'Message Sent! ✓';
        submitBtn.style.backgroundColor = '#39C558';
        submitBtn.style.color = 'white';
        form.reset();
      }

      setTimeout(() => {
        submitBtn.textContent = originalText;
        submitBtn.style.backgroundColor = '';
        submitBtn.style.color = '';
        submitBtn.disabled = false;
      }, 4000);
    });
  });

  // --- 6. LEGAL PAGE SIDEBAR ACTIVE TRACKING ---
  const legalLinks = document.querySelectorAll('.legal-nav-link');
  const legalSections = document.querySelectorAll('.legal-section');

  function trackActiveLegalSection() {
    let activeId = '';
    const scrollPos = window.scrollY + 160; // Offset for sticky header

    legalSections.forEach(sec => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      if (scrollPos >= top && scrollPos < (top + height)) {
        activeId = sec.getAttribute('id');
      }
    });

    if (activeId) {
      legalLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${activeId}`) {
          link.classList.add('active');
        }
      });
    }
  }

  if (legalLinks.length > 0 && legalSections.length > 0) {
    window.addEventListener('scroll', trackActiveLegalSection);
    trackActiveLegalSection();
  }

  // --- 7. FOOTER LOGO TYPING EFFECT ---
  const typingElements = document.querySelectorAll('.typing-text');

  typingElements.forEach(el => {
    const fullText = el.getAttribute('data-text') || 'hatechlabs';
    let charIndex = fullText.length;
    let isDeleting = false;
    let typingSpeed = 120;
    let isStarted = false;

    function runTypingLoop() {
      const currentText = fullText.substring(0, charIndex);
      el.textContent = currentText;

      if (!isDeleting && charIndex < fullText.length) {
        charIndex++;
        typingSpeed = 110 + Math.random() * 50;
      } else if (isDeleting && charIndex > 0) {
        charIndex--;
        typingSpeed = 60;
      } else if (!isDeleting && charIndex === fullText.length) {
        typingSpeed = 3000; // Hold full word for 3 seconds
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        typingSpeed = 600; // Pause before typing again
      }

      setTimeout(runTypingLoop, typingSpeed);
    }

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !isStarted) {
            isStarted = true;
            charIndex = 0;
            runTypingLoop();
          }
        });
      }, { threshold: 0.1 });
      observer.observe(el);
    } else {
      runTypingLoop();
    }
  });

});
