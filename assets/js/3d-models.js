// ==========================================================================
// ARUNA ULTRA-REALISTIC 3D WEBGL ENGINE (THREE.JS PBR SHADERS)
// v700 - TRUE-TO-REFERENCE geometry matching the actual food photos
// ==========================================================================

const THREE = window.THREE;
const textureLoader = new THREE.TextureLoader();

// ── Textures ──────────────────────────────────────────────────────────────
const textures = {
  dosaCrust:      textureLoader.load('assets/textures/dosa_thin_crust.jpg?v=700'),
  masala:         textureLoader.load('assets/textures/masala_filling.jpg?v=700'),
  coconutChutney: textureLoader.load('assets/textures/coconut_chutney.jpg?v=700'),
  tomatoChutney:  textureLoader.load('assets/textures/tomato_chutney.jpg?v=700'),
  brassTexture:   textureLoader.load('assets/textures/brass_texture.jpg?v=700'),
  coffeeCrema:    textureLoader.load('assets/textures/coffee_crema.jpg?v=700')
};

// Seamless tiling
textures.dosaCrust.wrapS = textures.dosaCrust.wrapT = THREE.RepeatWrapping;
textures.dosaCrust.repeat.set(3.0, 2.0);

textures.masala.wrapS = textures.masala.wrapT = THREE.ClampToEdgeWrapping;
textures.coconutChutney.wrapS = textures.coconutChutney.wrapT = THREE.ClampToEdgeWrapping;
textures.tomatoChutney.wrapS = textures.tomatoChutney.wrapT = THREE.ClampToEdgeWrapping;

textures.brassTexture.wrapS = textures.brassTexture.wrapT = THREE.RepeatWrapping;
textures.brassTexture.repeat.set(2.5, 2.5);

textures.coffeeCrema.wrapS = textures.coffeeCrema.wrapT = THREE.ClampToEdgeWrapping;

// ── Shared Dosa Crust Material ─────────────────────────────────────────────
function makeCrustMat(bumpScale = 0.06) {
  return new THREE.MeshPhysicalMaterial({
    map: textures.dosaCrust,
    color: 0xd4880a,       // rich amber-gold tint matching real dosa color
    roughness: 0.64,
    metalness: 0.01,
    clearcoat: 0.12,
    clearcoatRoughness: 0.45,
    bumpMap: textures.dosaCrust,
    bumpScale,
    side: THREE.DoubleSide  // thin crepe is two-sided
  });
}

// ── Helper: thin flat quad shape with organic edge undulation ──────────────
function makeThinCrepeGeometry(w, d, thickness, xSegs = 32, zSegs = 16) {
  const geo = new THREE.BoxGeometry(w, thickness, d, xSegs, 2, zSegs);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // Only the top face gets the undulation
    if (y > 0) {
      const wave = Math.sin(x * 2.8 + z * 1.6) * 0.018
                 + Math.sin(x * 5.5 - z * 3.0) * 0.009;
      pos.setY(i, y + wave);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * ============================================================
 * DOSA PLATTER — matte-black slate with crispy dosas (final)
 *  • Large matte-black circular plate (premium dark slate)
 *  • Two dark golden-brown deeply roasted crispy rolled dosas side-by-side centre
 *  • Two distinct metal katoris behind-right, flat on plate, zero clipping
 *  • Highly polished golden-copper tumbler front-left, frothy coffee
 *  • Sparse garnishes on black plate
 *  • 5 tan '+' markers: 1 tumbler, 3 dosas, 1 chutney
 * ============================================================
 */
function createRealisticDosaModel() {
  const group = new THREE.Group();

  // ── Matte-black plate — premium dark slate, smooth non-reflective ────────
  const plateRadius = 2.72;
  const plateHeight = 0.18;
  const plateY = -0.36;
  const plateGeo = new THREE.CylinderGeometry(plateRadius, plateRadius, plateHeight, 64);
  const plateMat = new THREE.MeshStandardMaterial({
    color: 0x0a0a0a,
    roughness: 0.92,
    metalness: 0.04
  });
  const plateMesh = new THREE.Mesh(plateGeo, plateMat);
  plateMesh.position.y = plateY;
  plateMesh.receiveShadow = true;
  group.add(plateMesh);
  // Subtle edge bevel
  const plateRim = new THREE.Mesh(
    new THREE.TorusGeometry(plateRadius, 0.022, 10, 64),
    new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.88 })
  );
  plateRim.rotation.x = Math.PI / 2;
  plateRim.position.y = plateY + plateHeight * 0.5;
  group.add(plateRim);
  // Dark mottled chocolate-brown surrounding ground (isometric backdrop)
  const groundGeo = new THREE.CylinderGeometry(6.4, 6.4, 0.04, 64);
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x0e0703, roughness: 0.97 });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.position.y = plateY - plateHeight * 0.5 - 0.06;
  group.add(ground);

  const surfaceY = plateY + plateHeight * 0.5 + 0.003;

  // ── Two crispy dosas — dark golden-brown, porous, oily sheen ────────────
  function makeCrispyDosa(length, radius) {
    const g = new THREE.Group();
    // Photoreal dosa texture matching reference: dark golden-brown, porous, caramel ridges, oily sheen
    const cvs = document.createElement('canvas');
    cvs.width = 512; cvs.height = 256;
    const ctx = cvs.getContext('2d');
    // Deep roasted base
    ctx.fillStyle = '#7a3a14';
    ctx.fillRect(0, 0, 512, 256);
    // Golden-brown mottled variation (as in image 1 & 3)
    for (let i = 0; i < 85; i++) {
      const x = Math.random()*512, y = Math.random()*256, r = 10 + Math.random()*32;
      const warm = 135 + Math.random()*55 |0;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, `rgba(${warm+32},${warm-8},${warm-68},${0.13 + Math.random()*0.16})`);
      grad.addColorStop(1, `rgba(${warm+32},${warm-8},${warm-68},0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(x-r, y-r, r*2, r*2);
    }
    // Dark caramelized ridges and charred edges (image 1,3)
    for (let i = 0; i < 42; i++) {
      const x = Math.random()*512, y = Math.random()*256, r = 6 + Math.random()*18;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, `rgba(38,16,6,${0.34 + Math.random()*0.32})`);
      grad.addColorStop(0.5, `rgba(54,24,10,${0.18 + Math.random()*0.16})`);
      grad.addColorStop(1, `rgba(54,24,10,0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(x-r, y-r, r*2, r*2);
    }
    // Porous batter pattern — light air pockets + dark pores (image 2 & 3 lacy interior)
    // Light porous holes (beige air pockets)
    for (let i = 0; i < 220; i++) {
      const x = Math.random()*512, y = Math.random()*256, r = 0.8 + Math.random()*1.9;
      ctx.fillStyle = `rgba(210,180,140,${0.18 + Math.random()*0.22})`;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2); ctx.fill();
      // Dark rim around pore
      ctx.fillStyle = `rgba(42,20,8,${0.10 + Math.random()*0.14})`;
      ctx.beginPath(); ctx.arc(x+0.3, y+0.3, r*0.45, 0, Math.PI*2); ctx.fill();
    }
    // Fine dark speckles (roasted urad dal skin / pepper — image 3)
    for (let i = 0; i < 280; i++) {
      ctx.fillStyle = `rgba(28,14,6,${0.14 + Math.random()*0.20})`;
      ctx.beginPath();
      ctx.arc(Math.random()*512, Math.random()*256, 0.4 + Math.random()*1.0, 0, Math.PI*2);
      ctx.fill();
    }
    // Elongated caramel streaks and lacy cracks
    ctx.strokeStyle = 'rgba(68,32,10,0.11)';
    ctx.lineWidth = 0.9;
    for (let i = 0; i < 22; i++) {
      const y = Math.random()*256, x1 = Math.random()*280, len = 60 + Math.random()*150;
      ctx.beginPath(); ctx.moveTo(x1, y); ctx.bezierCurveTo(x1+len*0.33, y+(Math.random()-0.5)*3, x1+len*0.66, y+(Math.random()-0.5)*3, x1+len, y); ctx.stroke();
    }
    // Subtle oily sheen highlights (image 1 oily glint)
    for (let i = 0; i < 28; i++) {
      const x = Math.random()*512, y = Math.random()*256, r = 8 + Math.random()*22;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, `rgba(255,235,180,${0.06 + Math.random()*0.07})`);
      grad.addColorStop(1, 'rgba(255,235,180,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(x-r, y-r, r*2, r*2);
    }
    const tex = new THREE.CanvasTexture(cvs);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.9, 1.0);
    const mat = new THREE.MeshPhysicalMaterial({
      map: tex,
      color: 0xffffff,
      roughness: 0.52,
      metalness: 0.02,
      bumpMap: tex,
      bumpScale: 0.028,
      clearcoat: 0.22,
      clearcoatRoughness: 0.38
    });
    const cyl = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius*0.93, length, 28, 3, true),
      mat
    );
    cyl.rotation.z = Math.PI / 2;
    cyl.castShadow = true;
    cyl.receiveShadow = true;
    // Slight flatten bottom for grounded shadow
    cyl.scale.y = 0.86;
    g.add(cyl);
    // Inner hollow removed — solid roll, no visible gap
    // (previously hollow BackSide cylinder caused visible dark gap at ends)
    // Masala at open ends
    const masalaMat = new THREE.MeshStandardMaterial({ map: textures.masala, color: 0xffe9a0, roughness: 0.82, side: THREE.DoubleSide });
    // masala plug — single solid volume filling the opening, zero gap, connected
    const plugGeo = new THREE.CylinderGeometry(radius*0.99, radius*0.99, 0.14, 20);
    [-1,1].forEach(side => {
      const plug = new THREE.Mesh(plugGeo, masalaMat);
      plug.rotation.z = Math.PI/2;
      plug.scale.y = 0.86;
      plug.position.x = side * (length*0.5 - 0.06);
      g.add(plug);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(radius*0.99, 14, 10, 0, Math.PI*2, 0, Math.PI*0.48), masalaMat);
      dome.scale.set(0.46, 0.86, 0.86);
      dome.rotation.z = side * Math.PI/2 * -1;
      if (side === -1) dome.rotation.z = Math.PI/2;
      else dome.rotation.z = -Math.PI/2;
      dome.position.x = side * (length*0.5 + 0.010);
      g.add(dome);
    });
    return g;
  }

  // Stacked side-by-side centre — no overlap clipping
  const dosaA = makeCrispyDosa(2.08, 0.27);
  dosaA.position.set(-0.06, surfaceY + 0.22, 0.18);
  dosaA.rotation.y = 0.14;
  group.add(dosaA);

  const dosaB = makeCrispyDosa(2.06, 0.27);
  dosaB.position.set(0.30, surfaceY + 0.22, -0.18);
  dosaB.rotation.y = 0.12;
  group.add(dosaB);

  // ── Two distinct metal katoris — behind-right, flat on plate, zero clipping ─
  function makeKatori() {
    const prof = [
      new THREE.Vector2(0, 0.00),
      new THREE.Vector2(0.30, 0.00),
      new THREE.Vector2(0.38, 0.10),
      new THREE.Vector2(0.40, 0.18),
      new THREE.Vector2(0.37, 0.18),
      new THREE.Vector2(0.28, 0.02),
      new THREE.Vector2(0, 0.02)
    ];
    const geo = new THREE.LatheGeometry(prof, 28);
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xd8dde3,
      metalness: 0.86,
      roughness: 0.22,
      clearcoat: 0.72,
      clearcoatRoughness: 0.18
    });
    return new THREE.Mesh(geo, mat);
  }
  // Katori 1 — coconut (white) — behind-right
  const katoriCoco = makeKatori();
  katoriCoco.position.set(0.82, surfaceY, 0.72);
  katoriCoco.castShadow = true;
  group.add(katoriCoco);
  // Coconut chutney — photoreal creamy white with fine grain (image 4)
  const cocoCanvas = document.createElement('canvas');
  cocoCanvas.width = 256; cocoCanvas.height = 256;
  const cocoCtx = cocoCanvas.getContext('2d');
  cocoCtx.fillStyle = '#fdfaf5';
  cocoCtx.fillRect(0,0,256,256);
  for (let i=0;i<600;i++){ cocoCtx.fillStyle=`rgba(220,210,190,${0.08+Math.random()*0.10})`; cocoCtx.fillRect(Math.random()*256,Math.random()*256,1,1); }
  for (let i=0;i<18;i++){ const x=Math.random()*256,y=Math.random()*256,r=6+Math.random()*14; const g=cocoCtx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,`rgba(235,230,210,${0.12+Math.random()*0.10})`); g.addColorStop(1,'rgba(235,230,210,0)'); cocoCtx.fillStyle=g; cocoCtx.fillRect(x-r,y-r,r*2,r*2); }
  const cocoTex = new THREE.CanvasTexture(cocoCanvas);
  const cocoDisk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.32, 0.032, 24),
    new THREE.MeshPhysicalMaterial({ map: cocoTex, color: 0xffffff, roughness: 0.42, metalness: 0.01, clearcoat: 0.28, bumpMap: cocoTex, bumpScale: 0.008 })
  );
  cocoDisk.position.set(0.82, surfaceY + 0.105, 0.72);
  group.add(cocoDisk);
  // Coconut tarka
  const chiliMat = new THREE.MeshStandardMaterial({ color: 0x9a0a06, roughness: 0.32 });
  const chiliA = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 7), chiliMat);
  chiliA.rotation.z = Math.PI/2; chiliA.rotation.y = 0.6;
  chiliA.position.set(0.83, surfaceY + 0.125, 0.73);
  group.add(chiliA);
  const cocoLeafMat = new THREE.MeshStandardMaterial({ color: 0x1e7a2e, side: THREE.DoubleSide });
  for (let i=0;i<2;i++) {
    const lf = new THREE.Mesh(new THREE.PlaneGeometry(0.07,0.04), cocoLeafMat);
    lf.rotation.x = -Math.PI/2; lf.rotation.z = (i-0.5)*1.0;
    lf.position.set(0.82 + (Math.random()-0.5)*0.14, surfaceY+0.128, 0.72 + (Math.random()-0.5)*0.10);
    group.add(lf);
  }
  for (let i=0;i<7;i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.010,5,4), new THREE.MeshStandardMaterial({color:0x11100a, roughness:0.92}));
    const a=Math.random()*Math.PI*2, r=Math.random()*0.16;
    s.position.set(0.82+Math.cos(a)*r, surfaceY+0.124, 0.72+Math.sin(a)*r);
    group.add(s);
  }

  // Katori 2 — tomato (red) — further behind-right, distinct
  const katoriTom = makeKatori();
  katoriTom.position.set(1.58, surfaceY, 0.50);
  katoriTom.castShadow = true;
  group.add(katoriTom);
  // Tomato chutney — rich textured red-orange with oil sheen (image 5)
  const tomCanvas = document.createElement('canvas');
  tomCanvas.width = 256; tomCanvas.height = 256;
  const tomCtx = tomCanvas.getContext('2d');
  tomCtx.fillStyle = '#c73a18';
  tomCtx.fillRect(0,0,256,256);
  for (let i=0;i<90;i++){ const x=Math.random()*256,y=Math.random()*256,r=8+Math.random()*22; const g=tomCtx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,`rgba(225,90,40,${0.14+Math.random()*0.16})`); g.addColorStop(1,'rgba(225,90,40,0)'); tomCtx.fillStyle=g; tomCtx.fillRect(x-r,y-r,r*2,r*2); }
  for (let i=0;i<70;i++){ const x=Math.random()*256,y=Math.random()*256,r=3+Math.random()*9; const g=tomCtx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,`rgba(90,18,8,${0.18+Math.random()*0.18})`); g.addColorStop(1,'rgba(90,18,8,0)'); tomCtx.fillStyle=g; tomCtx.fillRect(x-r,y-r,r*2,r*2); }
  for (let i=0;i<35;i++){ const x=Math.random()*256,y=Math.random()*256,r=10+Math.random()*18; const g=tomCtx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,`rgba(255,180,120,${0.07+Math.random()*0.08})`); g.addColorStop(1,'rgba(255,180,120,0)'); tomCtx.fillStyle=g; tomCtx.fillRect(x-r,y-r,r*2,r*2); }
  const tomTex = new THREE.CanvasTexture(tomCanvas);
  const tomDisk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.32, 0.032, 24),
    new THREE.MeshPhysicalMaterial({ map: tomTex, color: 0xffffff, roughness: 0.38, metalness: 0.04, clearcoat: 0.52, clearcoatRoughness: 0.28, bumpMap: tomTex, bumpScale: 0.012 })
  );
  tomDisk.position.set(1.58, surfaceY + 0.105, 0.50);
  group.add(tomDisk);
  const chiliB = new THREE.Mesh(new THREE.CylinderGeometry(0.011,0.011,0.10,7), chiliMat);
  chiliB.rotation.z = Math.PI/2; chiliB.rotation.y = -0.4;
  chiliB.position.set(1.59, surfaceY+0.125, 0.51);
  group.add(chiliB);
  for (let i=0;i<2;i++) {
    const lf = new THREE.Mesh(new THREE.PlaneGeometry(0.07,0.04), cocoLeafMat);
    lf.rotation.x = -Math.PI/2; lf.rotation.z = (i-0.5)*0.9+0.3;
    lf.position.set(1.58 + (Math.random()-0.5)*0.14, surfaceY+0.128, 0.50 + (Math.random()-0.5)*0.10);
    group.add(lf);
  }
  for (let i=0;i<6;i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.010,5,4), new THREE.MeshStandardMaterial({color:0x11100a, roughness:0.92}));
    const a=Math.random()*Math.PI*2, r=Math.random()*0.15;
    s.position.set(1.58+Math.cos(a)*r, surfaceY+0.124, 0.50+Math.sin(a)*r);
    group.add(s);
  }

  // ── Highly polished golden-copper tumbler — front-left foreground ───────
  const tumblerMat = new THREE.MeshPhysicalMaterial({
    color: 0xc47a2a,
    metalness: 0.90,
    roughness: 0.16,
    clearcoat: 0.62,
    clearcoatRoughness: 0.18,
    envMapIntensity: 1.25
  });
  const tumblerProf = [
    new THREE.Vector2(0, 0.00),
    new THREE.Vector2(0.28, 0.00),
    new THREE.Vector2(0.31, 0.06),
    new THREE.Vector2(0.32, 0.48),
    new THREE.Vector2(0.34, 0.54),
    new THREE.Vector2(0.33, 0.54),
    new THREE.Vector2(0.29, 0.05),
    new THREE.Vector2(0, 0.05)
  ];
  const tumblerGeo = new THREE.LatheGeometry(tumblerProf, 32);
  const tumbler = new THREE.Mesh(tumblerGeo, tumblerMat);
  tumbler.position.set(-1.22, surfaceY, 0.82);
  tumbler.castShadow = true;
  group.add(tumbler);
  // Frothy coffee fill
  const frothMat = new THREE.MeshStandardMaterial({ color: 0xd9b98a, roughness: 0.72 });
  const frothDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.28, 0.018, 20), frothMat);
  frothDisk.position.set(-1.22, surfaceY + 0.505, 0.82);
  group.add(frothDisk);
  // Subtle foam dome
  const frothDome = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 10, 0, Math.PI*2, 0, Math.PI*0.38), frothMat);
  frothDome.position.set(-1.22, surfaceY + 0.514, 0.82);
  frothDome.scale.y = 0.42;
  group.add(frothDome);
  // Copper highlight rim
  const tumRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.335, 0.016, 10, 28),
    new THREE.MeshStandardMaterial({ color: 0xe8a86a, metalness: 0.72, roughness: 0.28 })
  );
  tumRim.rotation.x = Math.PI/2;
  tumRim.position.set(-1.22, surfaceY + 0.54, 0.82);
  group.add(tumRim);

  // ── Sparse garnishes on black plate — grounded, no floating ────────────
  const chanaMat = new THREE.MeshStandardMaterial({ color: 0xe8c96a, roughness: 0.75 });
  const mustardMat = new THREE.MeshStandardMaterial({ color: 0x141209, roughness: 0.92 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x1e8030, side: THREE.DoubleSide });
  const scatter = [
    [0.78, 0.62], [1.42, -0.62], [-0.62, -0.48], [1.18, 0.42], [-0.42, 0.82],
    [0.02, -0.72], [0.92, 0.08], [-1.08, 0.18], [1.55, -0.88], [-0.28, -0.88]
  ];
  scatter.forEach(([dx, dz], i) => {
    const y = surfaceY + 0.010;
    if (i % 2 === 0) {
      const g = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 5), chanaMat);
      g.scale.set(1.28, 0.58, 0.92);
      g.position.set(dx, y, dz);
      g.castShadow = true;
      group.add(g);
    }
    if (i % 3 === 0) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.010, 5, 4), mustardMat);
      m.position.set(dx+0.05, y-0.002, dz+0.03);
      group.add(m);
    }
  });
  // Whole curry leaves — flat on plate
  [[-0.62, -0.62], [0.62, 0.68], [1.28, -0.18], [-0.88, 0.52], [0.42, -0.62]] .forEach(([lx, lz]) => {
    const lf = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.08), leafMat);
    lf.rotation.x = -Math.PI/2;
    lf.rotation.z = Math.random()*0.9;
    lf.position.set(lx, surfaceY+0.012, lz);
    lf.receiveShadow = true;
    group.add(lf);
  });

  return { mesh: group };
}

/**
 * ============================================================
 * FILTER COFFEE — EXACT replica of second image (aged brass)
 *  • Deep brass davarah (tall walls, flared lip) — not shallow saucer
 *  • Tall tumbler with hammered aged golden-copper, Tamil engravings
 *  • Large distinct tan speckled crema dome filling to flared lip
 *  • Deep bowl sits with tumbler nestled centrally, gap around
 * ============================================================
 */
function createRealisticCoffeeModel() {
  const group = new THREE.Group();
  group.position.y = 0.22; // floating elevated (image_22)

  // ── Helpers ──────────────────────────────────────────────────────────────
  function noise2D(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function smoothNoise(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = noise2D(ix, iy), b = noise2D(ix + 1, iy);
    const c = noise2D(ix, iy + 1), d = noise2D(ix + 1, iy + 1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  }
  function fbm(x, y, octaves = 4) {
    let v = 0, amp = 0.5, freq = 1;
    for (let i = 0; i < octaves; i++) {
      v += amp * smoothNoise(x * freq, y * freq);
      amp *= 0.5; freq *= 2.1;
    }
    return v;
  }
  function applyBeatenDisplacement(geo, strength = 0.012, freq = 6.0) {
    const pos = geo.attributes.position;
    const origX = new Float32Array(pos.count);
    const origY = new Float32Array(pos.count);
    const origZ = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      origX[i] = pos.getX(i);
      origY[i] = pos.getY(i);
      origZ[i] = pos.getZ(i);
    }
    for (let i = 0; i < pos.count; i++) {
      const x = origX[i], y = origY[i], z = origZ[i];
      const r = Math.sqrt(x * x + z * z);
      if (r < 0.01) continue;
      const angle = Math.atan2(z, x);
      const n = fbm(angle * freq, y * freq * 1.5, 4);
      const disp = (n - 0.5) * 2 * strength;
      const nx = x / r, nz = z / r;
      pos.setXYZ(i, x + nx * disp, y + (n - 0.5) * strength * 0.3, z + nz * disp);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }

  // ── Devanagari engraving for tumbler (front center + lower right) ─────
  const tumbEngraveCanvas = document.createElement('canvas');
  tumbEngraveCanvas.width = 1024; tumbEngraveCanvas.height = 512;
  const ex = tumbEngraveCanvas.getContext('2d');
  ex.fillStyle = '#808080';
  ex.fillRect(0, 0, 1024, 512);
  // Main rectangular stamp at front centre (u≈0.25 → x=256)
  ex.save();
  ex.translate(256, 225);
  ex.textAlign = 'center'; ex.textBaseline = 'middle';
  ex.font = '700 34px "Noto Sans Devanagari", "Mangal", "Kokila", sans-serif';
  ex.fillStyle = '#4a4a4a';
  ex.fillText('\u092E\u0932\u093E\u092C\u093E\u0930', 0, -16);
  ex.font = '500 18px "Noto Sans Devanagari", "Mangal", sans-serif';
  ex.fillStyle = '#545454';
  ex.fillText('\u0936\u0941\u0926\u094D\u0927 \u0915\u0949\u092B\u0940', 0, 14);
  ex.font = '400 12px "Noto Sans Devanagari", sans-serif';
  ex.fillStyle = '#5a5a5a';
  ex.fillText('\u092A\u094D\u092F\u094B\u0930 \u092C\u094D\u0930\u093E\u0902\u0921', 0, 36);
  ex.strokeStyle = '#5e5e5e'; ex.lineWidth = 0.9;
  ex.strokeRect(-78, -38, 156, 74);
  ex.restore();
  // Lower-right small script with diamond
  ex.save();
  ex.translate(390, 335);
  ex.textAlign = 'center';
  ex.font = '400 13px "Noto Sans Devanagari", sans-serif';
  ex.fillStyle = '#555555';
  ex.fillText('\u0915\u0941\u092E\u094D\u092D\u0915\u094B\u0923\u092E\u094D', 0, 0);
  ex.font = '400 10px sans-serif';
  ex.fillText('\u25C6  HAND MADE 1952', 0, 15);
  ex.restore();
  ex.save();
  ex.translate(768, 225); ex.globalAlpha = 0.30;
  ex.textAlign = 'center'; ex.font = '700 18px "Noto Sans Devanagari", sans-serif';
  ex.fillStyle = '#666666'; ex.fillText('\u092E\u0932\u093E\u092C\u093E\u0930', 0, 0);
  ex.restore();
  const tumbEngraveTex = new THREE.CanvasTexture(tumbEngraveCanvas);
  tumbEngraveTex.colorSpace = THREE.NoColorSpace;

  // Davarah front lower mark — Devanagari
  const davEngraveCanvas = document.createElement('canvas');
  davEngraveCanvas.width = 1024; davEngraveCanvas.height = 512;
  const dx = davEngraveCanvas.getContext('2d');
  dx.fillStyle = '#808080';
  dx.fillRect(0, 0, 1024, 512);
  dx.save();
  dx.translate(256, 380);
  dx.textAlign = 'center'; dx.textBaseline = 'middle';
  dx.font = '600 16px "Noto Sans Devanagari", "Mangal", sans-serif';
  dx.fillStyle = '#4e4e4e';
  dx.fillText('\u25C6  \u092E\u0932\u093E\u092C\u093E\u0930', 0, 0);
  dx.font = '400 11px sans-serif';
  dx.fillStyle = '#585858';
  dx.fillText('SHUDDH  HAND BEATEN', 0, 18);
  dx.restore();
  const davEngraveTex = new THREE.CanvasTexture(davEngraveCanvas);
  davEngraveTex.colorSpace = THREE.NoColorSpace;

  // ── Procedural aged brass colour + wear ────────────────────────────────
  const tarnishCanvas = document.createElement('canvas');
  tarnishCanvas.width = 512; tarnishCanvas.height = 512;
  const tx = tarnishCanvas.getContext('2d');
  tx.fillStyle = '#c99a2a';
  tx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 5) {
    const a = 0.035 + Math.random() * 0.045;
    tx.fillStyle = `rgba(185,132,32,${a})`;
    tx.fillRect(0, y, 512, 1.5 + Math.random());
  }
  for (let i = 0; i < 30; i++) {
    const x = Math.random()*512, y = 270 + Math.random()*242, r = 22 + Math.random()*68;
    const g = tx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(28,14,6,${0.26 + Math.random()*0.30})`);
    g.addColorStop(0.5, `rgba(28,14,6,${0.10 + Math.random()*0.12})`);
    g.addColorStop(1, 'rgba(28,14,6,0)');
    tx.fillStyle = g; tx.fillRect(x-r, y-r, r*2, r*2);
  }
  for (let i = 0; i < 9; i++) {
    const x = Math.random()*512, y = Math.random()*200, r = 16 + Math.random()*36;
    const g = tx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(38,22,10,${0.13 + Math.random()*0.14})`);
    g.addColorStop(1, 'rgba(38,22,10,0)');
    tx.fillStyle = g; tx.fillRect(x-r, y-r, r*2, r*2);
  }
  // Vertical streaks (brushed wear)
  tx.strokeStyle = 'rgba(190,155,68,0.055)';
  for (let i = 0; i < 40; i++) {
    const x = Math.random()*512;
    tx.beginPath(); tx.moveTo(x, 0); tx.lineTo(x + (Math.random()-0.5)*6, 512); tx.stroke();
  }
  const botGrad = tx.createLinearGradient(0, 340, 0, 512);
  botGrad.addColorStop(0, 'rgba(28,14,6,0)');
  botGrad.addColorStop(0.6, 'rgba(44,22,8,0.16)');
  botGrad.addColorStop(1, 'rgba(58,28,10,0.34)');
  tx.fillStyle = botGrad; tx.fillRect(0, 340, 512, 172);
  for (let i = 0; i < 11; i++) {
    const x = Math.random()*512, y = Math.random()*512, r = 13 + Math.random()*30;
    const g = tx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,226,128,${0.05 + Math.random()*0.08})`);
    g.addColorStop(1, 'rgba(255,226,128,0)');
    tx.fillStyle = g; tx.fillRect(x-r, y-r, r*2, r*2);
  }
  const tarnishTex = new THREE.CanvasTexture(tarnishCanvas);
  tarnishTex.wrapS = tarnishTex.wrapT = THREE.RepeatWrapping;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 512; roughCanvas.height = 512;
  const rx = roughCanvas.getContext('2d');
  rx.fillStyle = '#3d3d3d';
  rx.fillRect(0, 0, 512, 512);
  rx.strokeStyle = 'rgba(186,186,186,0.14)';
  rx.lineWidth = 0.55;
  for (let i = 0; i < 240; i++) {
    const x1 = Math.random()*512, y1 = Math.random()*512, len = 16 + Math.random()*88;
    const ang = (Math.random()-0.5)*0.50;
    rx.beginPath(); rx.moveTo(x1, y1); rx.lineTo(x1 + Math.cos(ang)*len, y1 + Math.sin(ang)*len); rx.stroke();
  }
  rx.strokeStyle = 'rgba(168,168,168,0.06)';
  rx.lineWidth = 0.42;
  for (let i = 0; i < 70; i++) {
    const x1 = Math.random()*512, y1 = Math.random()*512, len = 12+Math.random()*48, ang=Math.random()*Math.PI;
    rx.beginPath(); rx.moveTo(x1,y1); rx.lineTo(x1+Math.cos(ang)*len, y1+Math.sin(ang)*len); rx.stroke();
  }
  for (let i = 0; i < 16; i++) {
    const x = Math.random()*512, y = Math.random()*512, r = 13+Math.random()*38;
    const g = rx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(222,222,222,${0.13 + Math.random()*0.20})`);
    g.addColorStop(1, 'rgba(222,222,222,0)');
    rx.fillStyle = g; rx.fillRect(x-r, y-r, r*2, r*2);
  }
  const roughTex = new THREE.CanvasTexture(roughCanvas);
  roughTex.wrapS = roughTex.wrapT = THREE.RepeatWrapping;

  const normalCanvas = document.createElement('canvas');
  normalCanvas.width = 512; normalCanvas.height = 512;
  const nx = normalCanvas.getContext('2d');
  nx.fillStyle = '#8080ff';
  nx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 58; i++) {
    const cx = Math.random()*512, cy = Math.random()*512, r = 5+Math.random()*19;
    const ang = Math.random()*Math.PI*2, str = 26+Math.random()*36;
    const offX = Math.cos(ang)*str, offY = Math.sin(ang)*str;
    const g = nx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, `rgba(${128-offX},${128-offY},255,0.50)`);
    g.addColorStop(1, 'rgba(128,128,255,0)');
    nx.fillStyle = g; nx.fillRect(cx-r, cy-r, r*2, r*2);
  }
  nx.strokeStyle = 'rgba(150,150,255,0.20)';
  for (let i = 0; i < 68; i++) {
    const y = Math.random()*512, x1 = Math.random()*180, len = 65+Math.random()*175;
    nx.lineWidth = 0.65+Math.random()*1.35;
    nx.beginPath(); nx.moveTo(x1, y);
    nx.bezierCurveTo(x1+len*0.33, y+(Math.random()-0.5)*2.2, x1+len*0.66, y+(Math.random()-0.5)*2.2, x1+len, y);
    nx.stroke();
  }
  const normalTex = new THREE.CanvasTexture(normalCanvas);
  normalTex.wrapS = normalTex.wrapT = THREE.RepeatWrapping;

  function makeDavarahMat() {
    return new THREE.MeshPhysicalMaterial({
      color: 0xc99a2a,
      map: tarnishTex,
      roughness: 0.32,
      roughnessMap: roughTex,
      metalness: 0.91,
      normalMap: normalTex,
      normalScale: new THREE.Vector2(0.44, 0.44),
      bumpMap: davEngraveTex,
      bumpScale: -0.007,
      clearcoat: 0.48,
      clearcoatRoughness: 0.24,
      envMapIntensity: 1.22
    });
  }
  function makeTumblerMat() {
    return new THREE.MeshPhysicalMaterial({
      color: 0xc99a2a,
      map: tarnishTex,
      roughness: 0.30,
      roughnessMap: roughTex,
      metalness: 0.92,
      normalMap: normalTex,
      normalScale: new THREE.Vector2(0.48, 0.48),
      bumpMap: tumbEngraveTex,
      bumpScale: -0.010,
      clearcoat: 0.56,
      clearcoatRoughness: 0.20,
      envMapIntensity: 1.32
    });
  }

  // ── 1. Deep Davarah (tall bowl, exactly like second image) ───────────────
  // Height ~0.72, bottom at -0.62, lip at +0.12
  const davarahPts = [
    new THREE.Vector2(0,     -0.62),
    new THREE.Vector2(0.72,  -0.62),
    new THREE.Vector2(1.08,  -0.60),
    new THREE.Vector2(1.34,  -0.50),
    new THREE.Vector2(1.50,  -0.32),
    new THREE.Vector2(1.58,  -0.10),
    new THREE.Vector2(1.63,   0.06),
    new THREE.Vector2(1.70,   0.11),  // outer flare peak
    new THREE.Vector2(1.68,   0.14),  // rolled over
    new THREE.Vector2(1.60,   0.11),
    new THREE.Vector2(1.54,   0.05),
    new THREE.Vector2(1.46,  -0.14),
    new THREE.Vector2(1.32,  -0.34),
    new THREE.Vector2(1.08,  -0.52),
    new THREE.Vector2(0.72,  -0.58),
    new THREE.Vector2(0,     -0.58)
  ];
  const davarahGeo = new THREE.LatheGeometry(davarahPts, 96);
  applyBeatenDisplacement(davarahGeo, 0.011, 5.2);
  group.add(new THREE.Mesh(davarahGeo, makeDavarahMat()));

  // ── 2. Tumbler — tall, slight taper, sits deep inside davarah ────────────
  // Bottom at -0.54 (nestled), top flared lip at 1.34
  const tumblerPts = [
    new THREE.Vector2(0,     -0.54),
    new THREE.Vector2(0.58,  -0.54),
    new THREE.Vector2(0.60,  -0.32),
    new THREE.Vector2(0.62,   0.00),
    new THREE.Vector2(0.65,   0.28),
    new THREE.Vector2(0.69,   0.56),
    new THREE.Vector2(0.73,   0.84),
    new THREE.Vector2(0.78,   1.08),
    new THREE.Vector2(0.82,   1.24),
    new THREE.Vector2(0.85,   1.31),
    new THREE.Vector2(0.88,   1.34),  // mouth inner edge
    new THREE.Vector2(0.94,   1.38),  // flared lip outer
    new THREE.Vector2(0.95,   1.40),
    new THREE.Vector2(0.93,   1.42),
    new THREE.Vector2(0.88,   1.41),
    new THREE.Vector2(0.85,   1.36),
    new THREE.Vector2(0.82,   1.28),
    new THREE.Vector2(0.76,   0.98),
    new THREE.Vector2(0.68,   0.48),
    new THREE.Vector2(0.60,   0.00),
    new THREE.Vector2(0.56,  -0.44),
    new THREE.Vector2(0,     -0.44)
  ];
  const tumblerGeo = new THREE.LatheGeometry(tumblerPts, 96);
  applyBeatenDisplacement(tumblerGeo, 0.013, 6.8);
  group.add(new THREE.Mesh(tumblerGeo, makeTumblerMat()));

  // ── 3 & 4. Unified dense crema — single continuous volume, flush to cup ──
  // Zero gap: foam sits heavy and dense exactly on liquid line, bulging slightly over lip
  const foamCanvas = document.createElement('canvas');
  foamCanvas.width = 512; foamCanvas.height = 512;
  const fx = foamCanvas.getContext('2d');
  fx.fillStyle = '#d9bc8e';
  fx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 7; i++) {
    const cx = 256 + (Math.random()-0.5)*80, cy = 256 + (Math.random()-0.5)*80;
    const r = 70 + Math.random()*90;
    const grad = fx.createRadialGradient(cx, cy, r*0.18, cx, cy, r);
    grad.addColorStop(0, `rgba(197,158,92,${0.22 + Math.random()*0.12})`);
    grad.addColorStop(0.5, `rgba(212,174,108,${0.12 + Math.random()*0.08})`);
    grad.addColorStop(1, 'rgba(212,174,108,0)');
    fx.fillStyle = grad;
    fx.beginPath(); fx.arc(cx, cy, r, 0, Math.PI*2); fx.fill();
  }
  fx.strokeStyle = 'rgba(118,82,38,0.14)';
  fx.lineWidth = 1.2;
  for (let i = 0; i < 9; i++) {
    const cx = 256 + (Math.random()-0.5)*60, cy = 256 + (Math.random()-0.5)*60;
    const r = 42 + Math.random()*68;
    const start = Math.random()*Math.PI*2, sweep = 0.9 + Math.random()*1.6;
    fx.beginPath();
    fx.arc(cx, cy, r, start, start + sweep);
    fx.stroke();
    fx.beginPath();
    fx.arc(cx + (Math.random()-0.5)*22, cy + (Math.random()-0.5)*22, r*0.72, start+0.4, start + sweep -0.3);
    fx.strokeStyle = 'rgba(235,216,166,0.11)';
    fx.stroke();
    fx.strokeStyle = 'rgba(118,82,38,0.14)';
  }
  for (let i = 0; i < 480; i++) {
    const bx = Math.random()*512, by = Math.random()*512, br = 0.55 + Math.random()*2.4;
    fx.beginPath(); fx.arc(bx, by, br, 0, Math.PI*2);
    fx.fillStyle = `rgba(88,58,26,${0.20 + Math.random()*0.28})`;
    fx.fill();
  }
  for (let i = 0; i < 140; i++) {
    const bx = Math.random()*512, by = Math.random()*512, br = 1.0 + Math.random()*1.6;
    fx.beginPath(); fx.arc(bx, by, br, 0, Math.PI*2);
    fx.fillStyle = `rgba(150,112,64,${0.09 + Math.random()*0.16})`;
    fx.fill();
    fx.beginPath(); fx.arc(bx - br*0.28, by - br*0.28, br*0.32, 0, Math.PI*2);
    fx.fillStyle = `rgba(244,230,184,${0.12 + Math.random()*0.14})`;
    fx.fill();
  }
  const foamTex = new THREE.CanvasTexture(foamCanvas);
  const foamMat = new THREE.MeshPhysicalMaterial({
    map: foamTex, color: 0xf0d8a8,
    roughness: 0.95, metalness: 0.0,
    clearcoat: 0.02, clearcoatRoughness: 0.92,
    bumpMap: foamTex, bumpScale: 0.048
  });
  // Single continuous lathe — dense liquid volume flush with inner wall, dome bulging over lip
  // Absolute zero gap: bottom sits exactly on liquid line, sides press against brass inner edge
  const cremaProfile = [
    new THREE.Vector2(0,     1.312),
    new THREE.Vector2(0.84,  1.312),
    new THREE.Vector2(0.84,  1.340),
    new THREE.Vector2(0.86,  1.368),
    new THREE.Vector2(0.95,  1.400), // bulges slightly over lip (lip outer 0.94)
    new THREE.Vector2(0.82,  1.447),
    new THREE.Vector2(0.60,  1.490),
    new THREE.Vector2(0.30,  1.512),
    new THREE.Vector2(0,     1.517)
  ];
  const cremaGeo = new THREE.LatheGeometry(cremaProfile, 56);
  const cremaMesh = new THREE.Mesh(cremaGeo, foamMat);
  group.add(cremaMesh);
  // Dark liquid base just below — top exactly at crema bottom (1.312) so no separation
  const liquidBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.835, 0.835, 0.012, 48),
    new THREE.MeshStandardMaterial({ color: 0x1e0c04, roughness: 0.06, metalness: 0.02 })
  );
  liquidBase.position.y = 1.306;
  group.add(liquidBase);

  // ── 5. Steam (subtle, as second image has no visible steam) ──────────────
  const PARTICLES = 36;
  const steamGeo = new THREE.BufferGeometry();
  const steamPos = new Float32Array(PARTICLES * 3);
  for (let i = 0; i < PARTICLES; i++) {
    steamPos[i*3+0] = (Math.random()-0.5)*0.38;
    steamPos[i*3+1] = 1.70 + Math.random()*1.20;
    steamPos[i*3+2] = (Math.random()-0.5)*0.38;
  }
  steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPos, 3));
  const steamMesh = new THREE.Points(steamGeo, new THREE.PointsMaterial({
    color: 0xfff0e0, size: 0.14, transparent: true, opacity: 0.18,
    blending: THREE.AdditiveBlending, depthWrite: false
  }));
  group.add(steamMesh);

  return {
    mesh: group,
    updateSteam: (delta) => {
      const pos = steamGeo.attributes.position.array;
      for (let i = 0; i < PARTICLES; i++) {
        pos[i*3+1] += delta * 0.70;
        pos[i*3+0] += Math.sin(pos[i*3+1]*2.6 + i)*0.0025;
        if (pos[i*3+1] > 3.30) {
          pos[i*3+1] = 1.62;
          pos[i*3+0] = (Math.random()-0.5)*0.34;
          pos[i*3+2] = (Math.random()-0.5)*0.34;
        }
      }
      steamGeo.attributes.position.needsUpdate = true;
    }
  };
}

// ── Main Showcase Controller ──────────────────────────────────────────────────
export function initSpinningShowcase(containerId, modelType, options = {}) {
  const container = typeof containerId === 'string'
    ? document.getElementById(containerId) : containerId;
  if (!container) return null;

  container.innerHTML = '';
  container.style.position = 'relative';
  container.style.overflow = 'visible';

  const W = container.clientWidth  || 640;
  const H = container.clientHeight || 640;

  const scene    = new THREE.Scene();
  const camera   = new THREE.PerspectiveCamera(36, W / H, 0.1, 100);
  const isMobile = W < 768;
  if (isMobile && modelType === 'dosa') {
    camera.position.set(0, 4.9, 7.4);
    camera.lookAt(0, -0.12, 0);
  } else if (isMobile) {
    camera.position.set(0, 3.6, 5.9);
    camera.lookAt(0, 0.18, 0);
  } else {
    camera.position.set(0, 3.5, 5.6);
    camera.lookAt(0, 0.15, 0);
  }

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setSize(W, H);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.48;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.cssText = 'width:100%;height:100%;cursor:grab;touch-action:none;';
  container.appendChild(renderer.domElement);

  // Studio lighting — clean directional, sharp grounded shadows
  scene.add(new THREE.AmbientLight(0xffedd7, 1.18));

  const top = new THREE.DirectionalLight(0xfffcee, 2.4);
  top.position.set(3, 9, 4);
  top.castShadow = true;
  top.shadow.mapSize.width = 2048;
  top.shadow.mapSize.height = 2048;
  top.shadow.camera.near = 0.5;
  top.shadow.camera.far = 22;
  top.shadow.camera.left = -4;
  top.shadow.camera.right = 4;
  top.shadow.camera.top = 4;
  top.shadow.camera.bottom = -4;
  top.shadow.bias = -0.0006;
  scene.add(top);

  const key = new THREE.DirectionalLight(0xfffaea, 1.85);
  key.position.set(5, 8, 6);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0xff6820, 1.35);
  rim.position.set(-5, 3, -4);
  scene.add(rim);

  const fill = new THREE.DirectionalLight(0xdc5000, 0.72);
  fill.position.set(0, -3, 4);
  scene.add(fill);

  // Back-fill for bottom (so underside of dosa also lit)
  const bottom = new THREE.DirectionalLight(0x8888aa, 0.45);
  bottom.position.set(0, -8, -2);
  scene.add(bottom);

  // Build model
  const modelData = modelType === 'coffee'
    ? createRealisticCoffeeModel() : createRealisticDosaModel();
  const rootGroup = modelData.mesh;
  scene.add(rootGroup);

  // Drag controls
  let spinVel = 0.007;
  let autoSpin = options.autoSpin !== undefined ? options.autoSpin : true;
  let dragging = false, lastX = 0, lastY = 0;
  let registeredHotspots = [];
  const canvas = renderer.domElement;

  canvas.addEventListener('pointerdown', e => {
    dragging = true; lastX = e.clientX; lastY = e.clientY;
    spinVel = 0; canvas.style.cursor = 'grabbing';
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    spinVel = dx * 0.006;
    rootGroup.rotation.y += spinVel;
    camera.position.y = Math.max(2.2, Math.min(4.8, camera.position.y - dy * 0.003));
    if (isMobile && modelType === 'dosa') camera.lookAt(0, -0.12, 0); else if (isMobile) camera.lookAt(0, 0.18, 0); else camera.lookAt(0, 0.15, 0);
    lastX = e.clientX; lastY = e.clientY;
  });
  const stopDrag = () => { dragging = false; canvas.style.cursor = 'grab'; };
  canvas.addEventListener('pointerup', stopDrag);
  canvas.addEventListener('pointercancel', stopDrag);

  const onResize = () => {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', onResize);

  let animId;
  let lastTime = performance.now();

  function animate(now) {
    const delta = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    if (!dragging) {
      spinVel += (autoSpin ? 0.007 : 0) * 0.05 - spinVel * (autoSpin ? 0.05 : 0.06);
      rootGroup.rotation.y += spinVel;
    }

    if (modelData.updateSteam) modelData.updateSteam(delta);
    renderer.render(scene, camera);

    if (registeredHotspots.length > 0) {
      const rect = container.getBoundingClientRect();
      const rotY = rootGroup.rotation.y;
      registeredHotspots.forEach(hs => {
        if (!hs.domEl || !hs.orbit) return;
        const { baseAngle, radiusX, centerY } = hs.orbit;
        const rad = rotY + baseAngle;
        const wp = new THREE.Vector3(
          Math.sin(rad) * radiusX * 4.6,
          (centerY - 0.5) * 3.2,
          Math.cos(rad) * radiusX * 4.6
        );
        wp.project(camera);
        hs.domEl.style.left = ((wp.x * 0.5 + 0.5) * rect.width).toFixed(1) + 'px';
        hs.domEl.style.top  = ((-(wp.y * 0.5) + 0.5) * rect.height).toFixed(1) + 'px';
        const front = wp.z < 0.99 && Math.cos(rad) > -0.4;
        hs.domEl.style.opacity = front ? '1' : '0.25';
        hs.domEl.style.pointerEvents = front ? 'auto' : 'none';
      });
    }
    animId = requestAnimationFrame(animate);
  }
  animId = requestAnimationFrame(animate);

  return {
    setAutoSpin: s => { autoSpin = s; },
    toggleAutoSpin: () => { autoSpin = !autoSpin; return autoSpin; },
    resetView: () => {
      rootGroup.rotation.y = 0; spinVel = 0.007;
      if (window.innerWidth < 768 && modelType === 'dosa') { camera.position.set(0, 4.9, 7.4); camera.lookAt(0, -0.12, 0); } else if (window.innerWidth < 768) { camera.position.set(0, 3.6, 5.9); camera.lookAt(0, 0.18, 0); } else { camera.position.set(0, 3.5, 5.6); camera.lookAt(0, 0.15, 0); }
    },
    setHotspots: spots => { registeredHotspots = spots; },
    destroy: () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      renderer.dispose(); container.innerHTML = '';
    }
  };
}
