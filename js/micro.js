(() => {
  const all = s => document.querySelectorAll(s);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hairline reading progress bar
  const bar = document.body.appendChild(document.createElement('i'));
  bar.className = 'prog';
  addEventListener('scroll', () => {
    bar.style.transform = `scaleX(${scrollY / (document.body.scrollHeight - innerHeight || 1)})`;
  }, { passive: true });

  // Unobtrusive desktop cursor expansion on interactive elements
  const cursor = document.querySelector('.cursor');
  if (cursor && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    all('a, button, summary, .tile, .filter-btn, .ed-ledger-row').forEach(el => {
      el.addEventListener('pointerenter', () => cursor.classList.add('big'));
      el.addEventListener('pointerleave', () => cursor.classList.remove('big'));
    });
  }

  // Smooth back-to-top
  document.querySelector('.up')?.addEventListener('click', () => {
    if (typeof lenis !== 'undefined' && lenis) {
      lenis.scrollTo(0);
    } else {
      scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  if (!window.gsap || !window.ScrollTrigger || calm) return;

  // Controlled image curtain reveals for editorial project frames
  all('.ed-project-media, .tile > div.tile-media').forEach(el => {
    gsap.fromTo(
      el,
      { clipPath: 'inset(10% 0% 0% 0%)' },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 0.7,
        ease: 'power3.out',
        clearProps: 'clipPath',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      }
    );
  });

  // Statement word-by-word contrast reveal
  all('[data-words]').forEach(p => {
    const text = p.textContent.trim();
    p.innerHTML = text.split(/\s+/).map(w => `<span>${w}</span>`).join(' ');
    gsap.fromTo(
      p.children,
      { opacity: 0.22 },
      {
        opacity: 1,
        stagger: 0.04,
        ease: 'none',
        scrollTrigger: { trigger: p, start: 'top 82%', end: 'bottom 52%', scrub: 0.35 }
      }
    );
  });

  // Editorial ledger & process subtle stagger (once, no constant looping)
  all('.ed-ledger, .ed-process-grid, .ed-leaders-grid, .info-grid, .stats-grid').forEach(group => {
    const items = group.children;
    if (!items.length) return;
    gsap.from(items, {
      y: 20,
      opacity: 0,
      stagger: 0.06,
      duration: 0.55,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: group, start: 'top 88%', once: true }
    });
  });

  // Pinned horizontal scroll for About manifesto
  const hz = document.querySelector('.hz > div');
  if (hz) {
    gsap.to(hz, {
      x: () => -(hz.scrollWidth - innerWidth),
      ease: 'none',
      scrollTrigger: {
        trigger: '.hz',
        start: 'top top',
        end: () => '+=' + hz.scrollWidth,
        pin: true,
        scrub: 0.3,
        invalidateOnRefresh: true,
        refreshPriority: 1
      }
    });
  }

  // Next-page hairline progress draw
  all('.next i').forEach(i => {
    gsap.fromTo(
      i,
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { trigger: i.parentNode, start: 'top bottom', end: 'bottom bottom', scrub: 0.3 }
      }
    );
  });

  // Restrained horizontal drift on footer wordmark
  const mark = document.querySelector('.site .mark');
  if (mark) {
    gsap.fromTo(
      mark,
      { xPercent: -2 },
      { xPercent: 2, ease: 'none', scrollTrigger: { trigger: '.site', start: 'top bottom', end: 'bottom bottom', scrub: 0.3 } }
    );
  }

  ScrollTrigger.sort();
  ScrollTrigger.refresh();
})();
