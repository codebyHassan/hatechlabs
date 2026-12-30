(() => {
  const all = s => document.querySelectorAll(s);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const bar = document.body.appendChild(document.createElement('i'));
  bar.className = 'prog';
  addEventListener('scroll', () => {
    bar.style.transform = `scaleX(${scrollY / (document.body.scrollHeight - innerHeight || 1)})`;
  }, { passive: true });

  // Roll hover animation on nav links & non-submit buttons/links
  all('.nav nav a, a.btn').forEach(a => {
    if (a.querySelector('.roll')) return;
    const t = a.textContent.trim();
    if (!t) return;
    a.setAttribute('aria-label', t);
    a.innerHTML = `<span class="roll" aria-hidden="true"><span>${t}</span></span>`;
  });

  const c = document.querySelector('.cursor');
  if (c) {
    all('a, button, summary, .tile, .filter-btn').forEach(e => {
      e.addEventListener('pointerenter', () => c.classList.add('big'));
      e.addEventListener('pointerleave', () => c.classList.remove('big'));
    });
  }

  all('.tile').forEach(t => {
    t.onpointermove = e => {
      const r = t.getBoundingClientRect();
      t.style.transform = `perspective(900px) rotateY(${((e.clientX - r.x) / r.width - 0.5) * 6}deg) rotateX(${(0.5 - (e.clientY - r.y) / r.height) * 6}deg)`;
    };
    t.onpointerleave = () => { t.style.transform = ''; };
  });

  if (!window.gsap || !window.ScrollTrigger || calm) return;
  const scrub = (t, a, b, o = {}) => gsap.fromTo(t, a, {
    ...b,
    ease: 'none',
    scrollTrigger: { trigger: o.trigger || t, start: 'top 95%', end: 'top 50%', scrub: 0.25, ...o }
  });

  all('.panel').forEach(p => scrub(p, { scale: 0.9, borderRadius: 64 }, { scale: 1, borderRadius: 24 }, { start: 'top 90%', end: 'top 15%' }));
  all('.row').forEach(r => {
    const h2 = r.querySelector('h2');
    const lis = r.querySelectorAll('li');
    if (h2) scrub(h2, { xPercent: -10, opacity: 0.15 }, { xPercent: 0, opacity: 1 }, { trigger: r });
    if (lis.length) scrub(lis, { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.12 }, { trigger: r });
  });
  all('.tile').forEach(t => {
    const media = t.querySelector('.tile-media');
    if (media) scrub(media, { clipPath: 'inset(18% 10% round 32px)' }, { clipPath: 'inset(0% 0% round 16px)' }, { trigger: t });
  });
  all('.next i').forEach(i => scrub(i, { scaleX: 0 }, { scaleX: 1 }, { trigger: i.parentNode, start: 'top bottom', end: 'bottom bottom' }));

  const hz = document.querySelector('.hz>div');
  if (hz) {
    gsap.to(hz, {
      x: () => -(hz.scrollWidth - innerWidth),
      ease: 'none',
      scrollTrigger: { trigger: '.hz', start: 'top top', end: () => '+=' + hz.scrollWidth, pin: true, scrub: 0.25, invalidateOnRefresh: true, refreshPriority: 1 }
    });
  }

  ScrollTrigger.sort();
  ScrollTrigger.refresh();
})();

document.querySelector('.up')?.addEventListener('click', () => {
  if (typeof lenis !== 'undefined' && lenis) {
    lenis.scrollTo(0);
  } else {
    scrollTo({ top: 0, behavior: 'smooth' });
  }
});

// Continuous Subtle Micro-Interaction Layer (runs on every page)
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm) return;

  // 1. Pointer-tracking radial spotlight glow on cards
  document.querySelectorAll('.info-card, .team-card, .form-card').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
      card.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
    }, { passive: true });
  });

  // 2. Subtle magnetic pull on pills & back-to-top button
  if (window.gsap && matchMedia('(pointer:fine)').matches) {
    document.querySelectorAll('.filter-btn, .anchor-pills a, .up').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        gsap.to(el, {
          x: (e.clientX - r.left - r.width / 2) * 0.18,
          y: (e.clientY - r.top - r.height / 2) * 0.22,
          duration: 0.18,
          ease: 'power2.out'
        });
      }, { passive: true });
      el.addEventListener('pointerleave', () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.28, ease: 'elastic.out(1, 0.5)' });
      });
    });
  }

  // 3. Footer giant wordmark gentle scroll scrub drift
  const mark = document.querySelector('.site .mark');
  if (mark && window.gsap && window.ScrollTrigger) {
    gsap.fromTo(mark,
      { xPercent: -4, opacity: 0.75 },
      { xPercent: 4, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.site', start: 'top bottom', end: 'bottom bottom', scrub: 0.25 } }
    );
  }

  // 4. Staggered reveal on info cards, team cards, and stat items
  if (window.gsap && window.ScrollTrigger) {
    document.querySelectorAll('.info-grid, .team-grid, .stats-grid').forEach(grid => {
      const items = grid.children;
      if (!items.length) return;
      gsap.from(items, {
        y: 22,
        opacity: 0,
        stagger: 0.04,
        duration: 0.34,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: grid, start: 'top 90%', once: true }
      });
    });
  }

  // 5. Ultra-lightweight ambient drifting micro-particles canvas (60fps GPU-friendly)
  const cv = document.createElement('canvas');
  cv.className = 'ambient-dots';
  cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const ctx = cv.getContext('2d');
  if (!ctx) return;

  const isLight = document.body.classList.contains('alt');
  const count = innerWidth < 800 ? 18 : 34;
  let w = 0, h = 0;
  const resize = () => {
    w = cv.width = innerWidth;
    h = cv.height = innerHeight;
  };
  resize();
  addEventListener('resize', resize, { passive: true });

  const pts = Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 0.8 + Math.random() * 1.4,
    vx: (Math.random() - 0.5) * 0.4,
    vy: -0.16 - Math.random() * 0.36,
    a: 0.18 + Math.random() * 0.35
  }));

  let mouseX = -999, mouseY = -999;
  addEventListener('pointermove', e => { mouseX = e.clientX; mouseY = e.clientY; }, { passive: true });

  const rgb = isLight ? '0,168,126' : '0,214,160';
  function tick() {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
      if (p.x < -10) p.x = w + 10;
      if (p.x > w + 10) p.x = -10;

      // Subtle pointer repulsion micro-reaction
      const dx = p.x - mouseX;
      const dy = p.y - mouseY;
      const d2 = dx * dx + dy * dy;
      if (d2 < 14000 && d2 > 1) {
        const d = Math.sqrt(d2);
        p.x += (dx / d) * 0.65;
        p.y += (dy / d) * 0.65;
      }

      ctx.fillStyle = `rgba(${rgb},${p.a})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
