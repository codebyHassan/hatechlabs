(() => {
  if (!window.THREE) return;
  const hero = document.querySelector('.hero');
  const stage = document.querySelector('.stage');
  if (!hero || !stage) return;
  const copy = hero.firstElementChild;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    return; // Graceful CSS laptop fallback
  }

  const T = THREE;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desk = matchMedia('(min-width:801px)').matches;
  const host = desk ? hero : stage;
  const cv = renderer.domElement;

  cv.className = 'gl';
  cv.setAttribute('aria-hidden', 'true');
  host.appendChild(cv);
  hero.classList.add('has3d');

  renderer.setPixelRatio(Math.min(devicePixelRatio, desk ? 2 : 1.5));
  if ('outputEncoding' in renderer) renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(32, 1, 0.1, 100);

  // Procedural studio environment map so anodized Space Black aluminum catches silky highlights
  try {
    const envCanvas = document.createElement('canvas');
    envCanvas.width = 512;
    envCanvas.height = 256;
    const ec = envCanvas.getContext('2d');
    const grad = ec.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#1e2422');
    grad.addColorStop(0.45, '#0b0e0d');
    grad.addColorStop(1, '#050606');
    ec.fillStyle = grad;
    ec.fillRect(0, 0, 512, 256);
    // Soft overhead & side studio softboxes
    ec.fillStyle = 'rgba(255,255,255,0.9)';
    ec.fillRect(90, 22, 140, 26);
    ec.fillStyle = 'rgba(220,245,235,0.65)';
    ec.fillRect(300, 48, 120, 20);
    // Subtle emerald rim reflection
    const gGlow = ec.createRadialGradient(410, 120, 8, 410, 120, 95);
    gGlow.addColorStop(0, 'rgba(0,214,160,0.85)');
    gGlow.addColorStop(1, 'rgba(0,214,160,0)');
    ec.fillStyle = gGlow;
    ec.fillRect(280, 20, 232, 200);

    const envTex = new T.CanvasTexture(envCanvas);
    envTex.mapping = T.EquirectangularReflectionMapping;
    if ('encoding' in envTex) envTex.encoding = T.sRGBEncoding;
    const pmrem = new T.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(envTex).texture;
    envTex.dispose();
    pmrem.dispose();
  } catch (e) {}

  // Studio 3-point lighting
  scene.add(new T.AmbientLight(0xdce6e2, 0.45));
  const key = new T.DirectionalLight(0xffffff, 1.35);
  key.position.set(-4, 6, 5);
  scene.add(key);

  const fill = new T.DirectionalLight(0xcfe8df, 0.55);
  fill.position.set(5, 2, 3);
  scene.add(fill);

  const rim = new T.PointLight(0x00d6a0, 2.4, 16);
  rim.position.set(3.2, 2.6, -2.5);
  scene.add(rim);

  const rimLeft = new T.PointLight(0x88b8ff, 0.9, 14);
  rimLeft.position.set(-3.8, 1.5, -2.0);
  scene.add(rimLeft);

  // Authentic Space Black MacBook Pro materials
  const spaceBlack = new T.MeshStandardMaterial({ color: 0x26292d, metalness: 0.86, roughness: 0.28 });
  const spaceBlackDark = new T.MeshStandardMaterial({ color: 0x16181a, metalness: 0.72, roughness: 0.36 });
  const wellMat = new T.MeshStandardMaterial({ color: 0x0b0c0e, metalness: 0.25, roughness: 0.72 });
  const keyCapMat = new T.MeshStandardMaterial({ color: 0x141618, metalness: 0.15, roughness: 0.58 });
  const trackpadMat = new T.MeshStandardMaterial({ color: 0x1d2024, metalness: 0.65, roughness: 0.18 });
  const bezelGlass = new T.MeshStandardMaterial({ color: 0x050606, metalness: 0.4, roughness: 0.08 });
  const portDark = new T.MeshStandardMaterial({ color: 0x040505, roughness: 0.9 });
  const logoMat = new T.MeshStandardMaterial({ color: 0x121417, metalness: 0.95, roughness: 0.12 });

  const add = (p, geo, mat, x = 0, y = 0, z = 0) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    p.add(m);
    return m;
  };

  function roundedShape(w, h, r) {
    const s = new T.Shape();
    const x = -w / 2;
    const y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(-x - r, y);
    s.quadraticCurveTo(-x, y, -x, y + r);
    s.lineTo(-x, -y - r);
    s.quadraticCurveTo(-x, -y, -x - r, -y);
    s.lineTo(x + r, -y);
    s.quadraticCurveTo(x, -y, x, -y - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  function beveledSlab(w, h, d, r, bevel = 0.014) {
    const g = new T.ExtrudeGeometry(roundedShape(w, h, r), {
      depth: d,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: bevel,
      bevelThickness: bevel
    });
    g.translate(0, 0, -d / 2);
    return g;
  }

  // MacBook Pro 16" proportions (W: 3.55, D: 2.48, H: 0.115)
  const W = 3.55;
  const D = 2.48;
  const laptop = new T.Group();
  scene.add(laptop);

  // Subtle ambient contact shadow underneath the floating MacBook
  const shCanvas = document.createElement('canvas');
  shCanvas.width = 256;
  shCanvas.height = 256;
  const shg = shCanvas.getContext('2d');
  const sg = shg.createRadialGradient(128, 128, 10, 128, 128, 122);
  sg.addColorStop(0, 'rgba(0,0,0,0.65)');
  sg.addColorStop(0.55, 'rgba(0,0,0,0.22)');
  sg.addColorStop(1, 'rgba(0,0,0,0)');
  shg.fillStyle = sg;
  shg.fillRect(0, 0, 256, 256);
  const shadowPlane = add(laptop, new T.PlaneGeometry(5.2, 3.8), new T.MeshBasicMaterial({
    map: new T.CanvasTexture(shCanvas),
    transparent: true,
    depthWrite: false,
    opacity: 0.7
  }), 0, -0.55, 0.1);
  shadowPlane.rotation.x = -Math.PI / 2;

  // Base unibody chassis
  const baseMesh = add(laptop, beveledSlab(W, D, 0.088, 0.16, 0.018), spaceBlack, 0, 0, 0);
  baseMesh.rotation.x = -Math.PI / 2;

  // Front thumb cutout scoop
  add(laptop, new T.BoxGeometry(0.42, 0.022, 0.03), spaceBlackDark, 0, 0.052, D / 2 + 0.004);

  // Hinge cylinder (rear)
  const hinge = add(laptop, new T.CylinderGeometry(0.038, 0.038, 2.38, 20), spaceBlackDark, 0, 0.056, -D / 2 + 0.05);
  hinge.rotation.z = Math.PI / 2;

  // Authentic side ports (left: MagSafe + 2x USB-C + audio jack; right: HDMI + USB-C + SDXC)
  const leftX = -W / 2 - 0.018;
  add(laptop, new T.BoxGeometry(0.012, 0.024, 0.13), portDark, leftX, 0.004, -0.82); // MagSafe 3
  add(laptop, new T.BoxGeometry(0.012, 0.016, 0.075), portDark, leftX, 0.004, -0.58); // Thunderbolt
  add(laptop, new T.BoxGeometry(0.012, 0.016, 0.075), portDark, leftX, 0.004, -0.43); // Thunderbolt
  add(laptop, new T.CylinderGeometry(0.012, 0.012, 0.014, 12), portDark, leftX, 0.004, -0.24).rotation.z = Math.PI / 2; // 3.5mm

  const rightX = W / 2 + 0.018;
  add(laptop, new T.BoxGeometry(0.012, 0.026, 0.13), portDark, rightX, 0.004, -0.78); // HDMI
  add(laptop, new T.BoxGeometry(0.012, 0.016, 0.075), portDark, rightX, 0.004, -0.55); // Thunderbolt
  add(laptop, new T.BoxGeometry(0.012, 0.014, 0.22), portDark, rightX, 0.004, -0.32); // SDXC slot

  // Speaker grille textures on left & right of keyboard
  const spCanvas = document.createElement('canvas');
  spCanvas.width = 96;
  spCanvas.height = 384;
  const spg = spCanvas.getContext('2d');
  spg.fillStyle = '#26292d';
  spg.fillRect(0, 0, 96, 384);
  spg.fillStyle = '#080909';
  for (let y = 12; y < 372; y += 8) {
    for (let x = 14; x < 84; x += 8) {
      spg.beginPath();
      spg.arc(x, y, 1.5, 0, Math.PI * 2);
      spg.fill();
    }
  }
  const spTex = new T.CanvasTexture(spCanvas);
  const spMat = new T.MeshStandardMaterial({ map: spTex, metalness: 0.7, roughness: 0.38 });
  [-1.53, 1.53].forEach(x => {
    const sp = add(laptop, new T.PlaneGeometry(0.28, 1.12), spMat, x, 0.063, -0.38);
    sp.rotation.x = -Math.PI / 2;
  });

  // Recessed black anodized keyboard well
  const well = add(laptop, new T.Mesh(
    new T.ShapeGeometry(roundedShape(2.68, 1.12, 0.06)),
    wellMat
  ).geometry, wellMat, 0, 0.063, -0.38);
  well.rotation.x = -Math.PI / 2;

  // Authentic MacBook Pro keyboard rows (using InstancedMesh-style thin keycaps)
  const keyGeo = new T.BoxGeometry(0.155, 0.018, 0.145);
  const rowZ = [-0.82, -0.65, -0.47, -0.29, -0.11, 0.07];
  // Top function row (14 smaller keys + Touch ID)
  const fnGeo = new T.BoxGeometry(0.152, 0.016, 0.095);
  for (let c = 0; c < 14; c++) {
    const isTouchId = c === 13;
    const g = isTouchId ? new T.CylinderGeometry(0.048, 0.048, 0.017, 20) : fnGeo;
    add(laptop, g, keyCapMat, -1.16 + c * 0.178, 0.07, rowZ[0]);
  }
  // Standard alpha rows
  for (let r = 1; r <= 4; r++) {
    const count = 14;
    for (let c = 0; c < count; c++) {
      add(laptop, keyGeo, keyCapMat, -1.16 + c * 0.178, 0.07, rowZ[r]);
    }
  }
  // Bottom modifier row + wide Spacebar
  const modPositions = [
    [-1.16, 0.155], [-0.97, 0.155], [-0.78, 0.155], [-0.56, 0.21],
    [0, 0.82], // Spacebar
    [0.56, 0.21], [0.78, 0.155], [0.97, 0.155], [1.16, 0.155]
  ];
  modPositions.forEach(([x, w]) => {
    add(laptop, new T.BoxGeometry(w, 0.018, 0.145), keyCapMat, x, 0.07, rowZ[5]);
  });

  // Large Force Touch glass trackpad (recessed with hairline border)
  const tpBorder = add(laptop, new T.Mesh(
    new T.ShapeGeometry(roundedShape(1.36, 0.84, 0.055)),
    portDark
  ).geometry, portDark, 0, 0.0625, 0.72);
  tpBorder.rotation.x = -Math.PI / 2;
  const tp = add(laptop, new T.Mesh(
    new T.ShapeGeometry(roundedShape(1.34, 0.82, 0.05)),
    trackpadMat
  ).geometry, trackpadMat, 0, 0.0638, 0.72);
  tp.rotation.x = -Math.PI / 2;

  // Screen Lid Assembly (pivots from rear hinge)
  const lidH = 2.3;
  const lid = new T.Group();
  lid.position.set(0, 0.062, -D / 2 + 0.055);
  laptop.add(lid);

  // Outer anodized Space Black lid
  add(lid, beveledSlab(W, lidH, 0.036, 0.16, 0.014), spaceBlack, 0, lidH / 2, -0.015);

  // Glossy back emblem hint (subtle dark mirror circle)
  const backEmblem = add(lid, new T.CircleGeometry(0.19, 32), logoMat, 0, lidH / 2 + 0.04, -0.048);
  backEmblem.rotation.y = Math.PI;

  // Black edge-to-edge Liquid Retina glass bezel
  add(lid, new T.Mesh(
    new T.ShapeGeometry(roundedShape(W - 0.07, lidH - 0.07, 0.13)),
    bezelGlass
  ).geometry, bezelGlass, 0, lidH / 2, 0.018);

  // Crisp High-DPI Screen Canvas UI
  const ui = document.createElement('canvas');
  ui.width = 1280;
  ui.height = 820;
  const g = ui.getContext('2d');
  const tex = new T.CanvasTexture(ui);
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  if ('encoding' in tex) tex.encoding = T.sRGBEncoding;

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  let lastDraw = -1;
  let lastWhite = -1;
  function drawScreen(t, white) {
    // Background
    g.fillStyle = '#080a09';
    g.fillRect(0, 0, 1280, 820);

    // Subtle emerald top glow
    const bgGlow = g.createRadialGradient(980, 120, 40, 980, 120, 620);
    bgGlow.addColorStop(0, 'rgba(0,214,160,0.16)');
    bgGlow.addColorStop(1, 'rgba(0,214,160,0)');
    g.fillStyle = bgGlow;
    g.fillRect(0, 0, 1280, 820);

    // macOS Menu Bar
    g.fillStyle = 'rgba(20,24,22,0.85)';
    g.fillRect(0, 0, 1280, 42);
    g.fillStyle = '#00D6A0';
    g.font = '700 18px system-ui, -apple-system, sans-serif';
    g.fillText('HA Tech Labs', 28, 27);
    g.fillStyle = '#929A96';
    g.font = '500 16px system-ui, -apple-system, sans-serif';
    g.fillText('Overview   Systems   Deployments   Analytics', 190, 27);
    g.fillText('● Live', 1190, 27);

    // Sidebar
    g.fillStyle = '#111413';
    roundRect(g, 24, 64, 210, 730, 18);
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.06)';
    g.lineWidth = 1.5;
    g.stroke();

    const navItems = ['Dashboard', 'Django APIs', '.NET Services', 'ERP Modules', 'CRM Sync', 'Cloud Infra'];
    navItems.forEach((item, i) => {
      const y = 104 + i * 54;
      if (i === 0) {
        g.fillStyle = 'rgba(0,214,160,0.14)';
        roundRect(g, 40, y - 24, 178, 42, 10);
        g.fill();
        g.fillStyle = '#00D6A0';
      } else {
        g.fillStyle = '#929A96';
      }
      g.font = i === 0 ? '600 19px system-ui, sans-serif' : '500 18px system-ui, sans-serif';
      g.fillText(item, 58, y + 3);
    });

    // Main heading
    g.fillStyle = '#F5F5F2';
    g.font = '800 42px system-ui, -apple-system, sans-serif';
    g.fillText('Operations overview', 268, 122);
    g.fillStyle = '#929A96';
    g.font = '500 20px system-ui, sans-serif';
    g.fillText('Real-time systems health across production clusters', 268, 158);

    // 3 KPI Cards
    const kpis = [
      ['Active Users', '40.2M', '+18.4%'],
      ['API Latency', '34 ms', '-12.1%'],
      ['Uptime SLA', '99.98%', 'Healthy']
    ];
    kpis.forEach(([label, val, delta], i) => {
      const x = 268 + i * 334;
      g.fillStyle = '#131716';
      roundRect(g, x, 190, 312, 148, 20);
      g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.07)';
      g.stroke();

      g.fillStyle = '#929A96';
      g.font = '600 18px system-ui, sans-serif';
      g.fillText(label, x + 26, 232);
      g.fillStyle = '#F5F5F2';
      g.font = '800 42px system-ui, sans-serif';
      g.fillText(val, x + 26, 290);
      g.fillStyle = '#00D6A0';
      g.font = '700 17px system-ui, sans-serif';
      g.fillText(delta, x + 220, 232);

      // Animated mini progress bar
      g.fillStyle = 'rgba(255,255,255,0.08)';
      roundRect(g, x + 26, 312, 260, 8, 4);
      g.fill();
      g.fillStyle = '#00D6A0';
      const w = 130 + 60 * (0.5 + 0.5 * Math.sin(t * 0.9 + i * 1.4));
      roundRect(g, x + 26, 312, w, 8, 4);
      g.fill();
    });

    // Main Analytics Chart Card
    g.fillStyle = '#131716';
    roundRect(g, 268, 366, 980, 428, 22);
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.07)';
    g.stroke();

    g.fillStyle = '#F5F5F2';
    g.font = '700 24px system-ui, sans-serif';
    g.fillText('Throughput & request volume', 302, 414);

    // Subtle grid lines
    g.strokeStyle = 'rgba(255,255,255,0.05)';
    g.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) {
      const gy = 480 + i * 74;
      g.beginPath();
      g.moveTo(302, gy);
      g.lineTo(1214, gy);
      g.stroke();
    }

    // Smooth emerald bar series
    const bars = 18;
    for (let i = 0; i < bars; i++) {
      const wave = 0.5 + 0.5 * Math.sin(t * 1.1 + i * 0.55);
      const bh = 95 + i * 9 + wave * 65;
      const bx = 308 + i * 50;
      const by = 740 - bh;
      const bGrad = g.createLinearGradient(0, by, 0, 740);
      if (i > 13) {
        bGrad.addColorStop(0, '#00D6A0');
        bGrad.addColorStop(1, 'rgba(0,214,160,0.22)');
      } else {
        bGrad.addColorStop(0, '#46524d');
        bGrad.addColorStop(1, 'rgba(40,48,45,0.22)');
      }
      g.fillStyle = bGrad;
      roundRect(g, bx, by, 34, bh, 8);
      g.fill();
    }

    // Smooth white transition fade at end of hero scroll
    if (white > 0.001) {
      g.globalAlpha = white;
      g.fillStyle = '#F5F5F2';
      g.fillRect(0, 0, 1280, 820);
      g.globalAlpha = 1;
    }

    tex.needsUpdate = true;
    lastDraw = t;
    lastWhite = white;
  }

  // Screen plane inside ultra-thin bezel
  const screenW = W - 0.16;
  const screenH = lidH - 0.19;
  add(lid, new T.PlaneGeometry(screenW, screenH), new T.MeshBasicMaterial({ map: tex }), 0, lidH / 2 + 0.025, 0.022);

  // Iconic MacBook Pro display notch (top center) + tiny webcam lens
  const notch = add(lid, new T.Mesh(
    new T.ShapeGeometry(roundedShape(0.46, 0.11, 0.028)),
    bezelGlass
  ).geometry, bezelGlass, 0, lidH - 0.1, 0.024);
  notch.rotation.z = 0;
  add(lid, new T.CircleGeometry(0.016, 16), new T.MeshBasicMaterial({ color: 0x1d3b32 }), 0, lidH - 0.105, 0.025);

  // Crisp rounded floating status pills
  const cards = [
    ['API connected', -2.05, 1.88, 0.65],
    ['Orders synced', 2.0, 0.62, 1.25]
  ].map(([label, x, y, z]) => {
    const c = document.createElement('canvas');
    c.width = 420;
    c.height = 120;
    const q = c.getContext('2d');
    q.clearRect(0, 0, 420, 120);
    q.fillStyle = 'rgba(245,245,242,0.96)';
    roundRect(q, 10, 12, 400, 96, 48);
    q.fill();
    q.fillStyle = '#00D6A0';
    q.beginPath();
    q.arc(62, 60, 14, 0, Math.PI * 2);
    q.fill();
    q.fillStyle = '#080909';
    q.font = '700 32px system-ui, -apple-system, sans-serif';
    q.fillText(label, 96, 71);
    const m = add(
      laptop,
      new T.PlaneGeometry(1.22, 0.35),
      new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }),
      x, y, z
    );
    m.userData = { x, y };
    return m;
  });

  // Initial draw
  drawScreen(0, 0);

  // State with smooth damped interpolation
  let targetP = 0, smoothP = 0;
  let targetMx = 0, targetMy = 0, smoothMx = 0, smoothMy = 0;
  let seen = true;
  const start = performance.now();
  let lastNow = start;

  const resize = () => {
    const w = host.clientWidth || innerWidth;
    const h = host.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  };
  resize();
  addEventListener('resize', resize, { passive: true });
  addEventListener('pointermove', e => {
    targetMx = e.clientX / innerWidth - 0.5;
    targetMy = e.clientY / innerHeight - 0.5;
  }, { passive: true });

  new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(hero);

  const mix = T.MathUtils.lerp;
  const ease = x => x * x * (3 - 2 * x);
  const clamp = x => Math.min(1, Math.max(0, x));

  function frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;

    // Frame-rate-independent exponential damping for crisp, snappy feel
    const dampFast = 1 - Math.exp(-16 * dt);
    const dampScroll = 1 - Math.exp(-18 * dt);
    smoothMx = mix(smoothMx, targetMx, dampFast);
    smoothMy = mix(smoothMy, targetMy, dampFast);
    smoothP = mix(smoothP, targetP, dampScroll);

    const t = calm ? 10 : (now - start) / 1000;
    const q = ease(smoothP);
    const open = calm ? 1 : 1 - Math.pow(1 - clamp((t - 0.2) / 0.85), 3);

    const tan = Math.tan(cam.fov * Math.PI / 360);
    const halfW = 9.6 * tan * cam.aspect;
    const s = desk ? Math.min(0.88, (halfW * 0.46) / 1.85) : 0.86;

    laptop.scale.setScalar(s);
    laptop.position.set(
      desk ? mix(halfW * 0.4, 0, q) : 0,
      (desk ? mix(-0.34, 0, q) : mix(-0.22, 0, q)) + (calm ? 0 : Math.sin(t * 0.85) * 0.045 * (1 - q)),
      0
    );
    laptop.rotation.set(
      (0.14 + smoothMy * 0.14) * (1 - q),
      (-0.46 + smoothMx * 0.38 + (1 - open) * -0.6) * (1 - q),
      (smoothMx * -0.035) * (1 - q)
    );

    // Smooth MacBook Pro clamshell opening angle
    lid.rotation.x = mix(Math.PI / 2, mix(-0.16, 0, q), open);

    // Smooth camera zoom into screen on scroll (clear space below navbar when idle)
    const sy = (lidH / 2 + 0.085) * s;
    const sz = (-D / 2 + 0.075) * s;
    const d = Math.min(0.88, 1.48 / cam.aspect) * s / tan * 0.88;
    cam.position.set(0, mix(2.55, sy, q), mix(9.6, sz + d, q));
    cam.lookAt(0, mix(1.08, sy, q), mix(0, sz, q));

    if (!desk) {
      const dist = Math.max(8.6, 2.75 / (tan * Math.max(0.65, cam.aspect)));
      cam.position.set(0, mix(dist * 0.25, sy, q), mix(dist, sz + d * 1.1, q));
      cam.lookAt(0, mix(1.02, sy, q), mix(0, sz, q));
      laptop.rotation.y = (-0.4 + q * 0.4 + (1 - open) * -0.55);
      laptop.rotation.x = 0.14 * (1 - q);
    }

    cards.forEach((c, i) => {
      const u = c.userData;
      const out = 1 + q * 2.8;
      c.position.x = u.x * out * (desk ? 1 : 0.62);
      c.position.y = u.y + Math.sin(t * 1.15 + i * 2.6) * 0.08;
      c.material.opacity = clamp((t - 0.9) / 0.38) * clamp(1 - q * 2.6);
    });

    // Fade screen smoothly right before entering the light .statement section (no empty white pause)
    const white = clamp((smoothP - 0.8) / 0.2);
    if (t - lastDraw > 0.042 || Math.abs(white - lastWhite) > 0.01) {
      drawScreen(t, white);
    }

    renderer.render(scene, cam);
  }

  if (calm) {
    frame(start);
    addEventListener('resize', () => frame(start));
    return;
  }

  (function loop(now) {
    requestAnimationFrame(loop);
    if (seen) frame(now || start);
  })();

  if (window.ScrollTrigger) {
    ScrollTrigger.create({
      trigger: hero,
      start: 'top top',
      end: desk ? '+=105%' : '+=85%',
      pin: desk,
      scrub: 0.25,
      refreshPriority: 1,
      onUpdate: s => {
        targetP = s.progress;
        if (desk) {
          copy.style.opacity = clamp(1 - targetP * 3);
          copy.style.transform = `translateY(${-targetP * 140}px)`;
          copy.style.visibility = targetP > 0.36 ? 'hidden' : '';
        }
      }
    });
  }

  if (window.gsap && window.ScrollTrigger && desk) {
    gsap.fromTo(
      '.screen',
      { rotationY: 14, rotationX: 4, transformPerspective: 1200 },
      { rotationY: -14, rotationX: -3, ease: 'none', scrollTrigger: { trigger: '.work', start: 'top bottom', end: 'bottom top', scrub: 0.25 } }
    );
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  }
})();
