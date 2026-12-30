const $ = (s, c = document) => [...c.querySelectorAll(s)];
const nav = document.querySelector('.nav');
const burger = document.querySelector('.burger');

const setMenu = o => {
  if (!nav || !burger) return;
  nav.classList.toggle('open', o);
  document.body.classList.toggle('menu-open', o);
  burger.setAttribute('aria-expanded', o);
  burger.textContent = o ? 'Close' : 'Menu';
  if (typeof lenis !== 'undefined' && lenis) {
    if (o) lenis.stop();
    else lenis.start();
  }
};

if (burger) burger.onclick = () => setMenu(!nav.classList.contains('open'));
addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));
if (nav) addEventListener('scroll', () => nav.classList.toggle('solid', scrollY > 40), { passive: true });

// Remember intro curtain played once per session
if (!sessionStorage.getItem('hatechlabs_loaded')) {
  setTimeout(() => sessionStorage.setItem('hatechlabs_loaded', 'true'), 850);
}

// Inject crisp SVG icons for services list items
$('.services li[data-d]').forEach(li => {
  li.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 80 60" aria-hidden="true"><path pathLength="1" d="${li.dataset.d}"/></svg>`);
});

// Sticky work/cases chapters + process step highlight
const work = document.querySelector('.work');
const shots = $('.shot');
const steps = $('.process li');
const chapters = $('.chapters article');

const watch = (els, fn) => {
  if (!els.length) return;
  const o = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && fn(e.target)), { rootMargin: '-35% 0px -35%' });
  els.forEach(el => o.observe(el));
};

if (work && chapters.length) {
  watch(chapters, el => {
    const i = chapters.indexOf(el);
    shots.forEach((s, n) => s.classList.toggle('on', n === i));
    work.classList.toggle('dark', i > 1);
  });
}
if (steps.length) {
  watch(steps, el => steps.forEach(s => s.classList.toggle('active', s === el)));
}

// Smooth scroll for anchor links
let lenis;
$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href');
  if (!id || id === '#') return;
  setMenu(false);
  const target = document.querySelector(id);
  if (!target) return;
  if (lenis) {
    e.preventDefault();
    lenis.scrollTo(id);
    history.pushState(null, '', id);
  }
}));

// GSAP + ScrollTrigger + Lenis animations
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (window.gsap && window.ScrollTrigger && !calm) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.config({ nullTargetWarn: false });
  ScrollTrigger.config({ ignoreMobileResize: true });

  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.14 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  $('[data-split]').forEach(el => {
    const text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.innerHTML = text.split(/\s+/).map(w =>
      `<span class="word" aria-hidden="true">${[...w].map(c => `<span class="ch">${c}</span>`).join('')}</span>`
    ).join(' ');
    const delay = el.tagName === 'H1' && !document.documentElement.classList.contains('already-loaded') ? 0.45 : 0;
    gsap.from($('.ch', el), {
      yPercent: 60,
      opacity: 0,
      stagger: 0.01,
      duration: 0.36,
      ease: 'power3.out',
      delay,
      scrollTrigger: { trigger: el, start: 'top 90%' }
    });
  });

  if (document.querySelector('.process ol .line')) {
    gsap.from('.line', {
      scaleY: 0,
      ease: 'none',
      scrollTrigger: { trigger: '.process ol', start: 'top 60%', end: 'bottom 60%', scrub: true }
    });
  }

  $('.services path').forEach(p => {
    gsap.from(p, {
      strokeDashoffset: 1,
      duration: 0.55,
      scrollTrigger: { trigger: p.closest('li'), start: 'top 88%' }
    });
  });

  const mm = gsap.matchMedia();
  mm.add('(min-width:801px) and (pointer:fine)', () => {
    const laptop = document.querySelector('.laptop');
    const rx = laptop ? gsap.quickTo(laptop, 'rotationX', { duration: 0.35 }) : () => { };
    const ry = laptop ? gsap.quickTo(laptop, 'rotationY', { duration: 0.35 }) : () => { };
    const cursorEl = document.querySelector('.cursor');
    const cx = cursorEl ? gsap.quickTo(cursorEl, 'x', { duration: 0.1 }) : () => { };
    const cy = cursorEl ? gsap.quickTo(cursorEl, 'y', { duration: 0.1 }) : () => { };

    if (laptop) gsap.set(laptop, { rotationX: 6, rotationY: -18 });
    const move = e => {
      cx(e.clientX);
      cy(e.clientY);
      ry(-18 + (e.clientX / innerWidth - 0.5) * 16);
      rx(6 - (e.clientY / innerHeight - 0.5) * 10);
    };
    addEventListener('pointermove', move);

    $('.btn').forEach(b => {
      b.onpointermove = e => {
        const r = b.getBoundingClientRect();
        gsap.to(b, { x: (e.clientX - r.x - r.width / 2) * 0.2, y: (e.clientY - r.y - r.height / 2) * 0.3 });
      };
      b.onpointerleave = () => gsap.to(b, { x: 0, y: 0 });
    });

    return () => removeEventListener('pointermove', move);
  });
}

// Formspree Contact Form Handler (preserved from original hatechlabs)
document.querySelectorAll('form[action*="formspree.io"]').forEach(form => {
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const submitBtn = form.querySelector('button[type="submit"]');
    const statusEl = form.querySelector('.form-status');
    const originalText = submitBtn ? submitBtn.textContent : 'Send Inquiry';

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
    }
    if (statusEl) {
      statusEl.textContent = '';
      statusEl.classList.remove('error');
    }

    try {
      const res = await fetch(form.action, {
        method: form.method || 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      });

      if (res.ok) {
        form.reset();
        if (submitBtn) submitBtn.textContent = 'Inquiry Sent!';
        if (statusEl) statusEl.textContent = 'Thanks! We received your message and will reply shortly.';
      } else {
        throw new Error('Submission failed');
      }
    } catch {
      if (submitBtn) submitBtn.textContent = 'Retry Sending';
      if (statusEl) {
        statusEl.textContent = 'Could not send right now. Please email us directly at info@hatechlabs.me.';
        statusEl.classList.add('error');
      }
    } finally {
      setTimeout(() => {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        }
      }, 4000);
    }
  });
});

// Case Study Filters (cases.html)
const filterBtns = $('.filter-btn');
const caseTiles = $('.tile[data-category]');
if (filterBtns.length && caseTiles.length) {
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      caseTiles.forEach(tile => {
        const cats = (tile.dataset.category || '').split(/\s+/);
        const show = f === 'all' || cats.includes(f);
        tile.style.display = show ? '' : 'none';
        if (show && window.gsap && !calm) {
          gsap.fromTo(tile, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.22 });
        }
      });
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
  });
}

// Legal Page Sidebar Active Section Tracking
const legalLinks = $('.legal-nav-link');
const legalSections = $('.legal-section');
if (legalLinks.length && legalSections.length) {
  const trackLegal = () => {
    let activeId = '';
    const pos = scrollY + 180;
    legalSections.forEach(sec => {
      if (pos >= sec.offsetTop && pos < sec.offsetTop + sec.offsetHeight) {
        activeId = sec.id;
      }
    });
    if (activeId) {
      legalLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${activeId}`));
    }
  };
  addEventListener('scroll', trackLegal, { passive: true });
  trackLegal();
}

// Smooth Count-Up Animation for Stat Numbers (respects reduced motion)
const counters = $('.stat-num[data-count]');
if (counters.length) {
  const formatVal = (el, val) => {
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const num = decimals > 0 ? val.toFixed(decimals) : Math.round(val).toString();
    el.textContent = `${prefix}${num}${suffix}`;
  };

  const animateCounter = el => {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    const target = parseFloat(el.dataset.count);
    if (Number.isNaN(target)) return;
    if (calm) {
      formatVal(el, target);
      return;
    }
    const duration = 650;
    const start = performance.now();
    const tick = now => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      formatVal(el, target * eased);
      if (progress < 1) requestAnimationFrame(tick);
      else formatVal(el, target);
    };
    requestAnimationFrame(tick);
  };

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });
    counters.forEach(el => obs.observe(el));
  } else {
    counters.forEach(animateCounter);
  }
}
