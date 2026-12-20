import type * as ThreeNS from 'three';

/* Mockup 3D único e padronizado de iPhone Pro em Titânio Grafite:
   - Mesmo hardware em TODAS as cenas (sem iPhone azul!)
   - toneMapped: false nas telas + sem véu branco -> prints 100% nítidos com contraste real do Figma
   - Chassi em Titânio Escovado + botões físicos + traseira fosca + módulo de câmeras Pro triplo */

export const PHONE_DIMS = {
  W: 3.12,
  H: 6.42,
  D: 0.34,
  R: 0.52,
};

export interface IPhoneProRig {
  group: ThreeNS.Group;
  shadow: ThreeNS.Mesh;
  shadowMat: ThreeNS.MeshBasicMaterial;
  screens: {
    task: ThreeNS.MeshBasicMaterial;
    wire: ThreeNS.MeshBasicMaterial;
    proto: ThreeNS.MeshBasicMaterial;
    talk: ThreeNS.MeshBasicMaterial;
  };
  setOpacity: (opacity: number) => void;
  dispose: () => void;
}

function roundedRectShape(THREE: typeof ThreeNS, w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function createSoftShadowTexture(THREE: typeof ThreeNS) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.04, size / 2, size / 2, size * 0.5);
  grad.addColorStop(0, 'rgba(12, 16, 22, 0.52)');
  grad.addColorStop(0.42, 'rgba(12, 16, 22, 0.22)');
  grad.addColorStop(0.75, 'rgba(12, 16, 22, 0.05)');
  grad.addColorStop(1, 'rgba(12, 16, 22, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function createWireframeCanvas(): HTMLCanvasElement {
  const W = 750;
  const H = 1540;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const rr = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  };

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  // Cabeçalho
  ctx.strokeStyle = '#7b8792';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(76, 158);
  ctx.lineTo(56, 178);
  ctx.lineTo(76, 198);
  ctx.stroke();

  ctx.fillStyle = '#a2aeb8';
  rr(108, 164, 250, 26, 13);
  ctx.fill();

  ctx.strokeStyle = '#c5ced6';
  ctx.lineWidth = 4;
  rr(540, 154, 150, 46, 23);
  ctx.stroke();
  ctx.fillStyle = '#d4dbe1';
  rr(574, 170, 82, 14, 7);
  ctx.fill();

  // Seletor de meses
  const monthW = (W - 116 - 48) / 4;
  for (let i = 0; i < 4; i++) {
    const mx = 58 + i * (monthW + 16);
    rr(mx, 244, monthW, 62, 18);
    if (i === 1) {
      ctx.fillStyle = '#287a55';
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      rr(mx + 26, 267, monthW - 52, 16, 8);
      ctx.fill();
    } else {
      ctx.fillStyle = '#ebeff2';
      ctx.fill();
      ctx.fillStyle = '#bcc6ce';
      rr(mx + 26, 267, monthW - 52, 16, 8);
      ctx.fill();
    }
  }

  // Card de resumo do mês
  ctx.fillStyle = '#f8f9fa';
  rr(58, 344, W - 116, 220, 28);
  ctx.fill();
  ctx.strokeStyle = '#cfd7de';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#a2aeb8';
  rr(92, 382, 290, 24, 12);
  ctx.fill();

  ctx.fillStyle = '#dde3e8';
  rr(92, 436, W - 184, 22, 11);
  ctx.fill();
  ctx.fillStyle = '#287a55';
  rr(92, 436, (W - 184) * 0.62, 22, 11);
  ctx.fill();

  ctx.fillStyle = '#cfd7de';
  rr(92, 490, 380, 18, 9);
  ctx.fill();
  ctx.fillStyle = '#e5eaee';
  rr(92, 522, 230, 16, 8);
  ctx.fill();

  // Barra de busca
  ctx.fillStyle = '#ffffff';
  rr(58, 602, W - 116, 80, 24);
  ctx.fill();
  ctx.strokeStyle = '#d4dbe1';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = '#a2aeb8';
  ctx.beginPath();
  ctx.arc(104, 642, 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#d4dbe1';
  rr(140, 633, 210, 18, 9);
  ctx.fill();

  // 4 serviços em wireframe
  for (let i = 0; i < 4; i++) {
    const ry = 718 + i * 142;
    ctx.fillStyle = '#ffffff';
    rr(58, ry, W - 116, 116, 26);
    ctx.fill();
    ctx.strokeStyle = '#d4dbe1';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = i === 0 ? 'rgba(40, 122, 85, 0.16)' : '#eef2f5';
    rr(84, ry + 25, 66, 66, 18);
    ctx.fill();

    ctx.fillStyle = '#a2aeb8';
    rr(172, ry + 34, 250 - (i % 2) * 40, 22, 11);
    ctx.fill();
    ctx.fillStyle = '#dde3e8';
    rr(172, ry + 70, 170 + (i % 2) * 35, 16, 8);
    ctx.fill();

    ctx.fillStyle = i === 0 ? 'rgba(40, 122, 85, 0.22)' : '#e8edf1';
    rr(W - 180, ry + 41, 92, 34, 17);
    ctx.fill();
  }

  // FAB
  ctx.fillStyle = '#287a55';
  ctx.beginPath();
  ctx.arc(W - 116, H - 234, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(W - 134, H - 234);
  ctx.lineTo(W - 98, H - 234);
  ctx.moveTo(W - 116, H - 252);
  ctx.lineTo(W - 116, H - 216);
  ctx.stroke();

  // Bottom bar
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, H - 144, W, 144);
  ctx.strokeStyle = '#e2e7eb';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, H - 144);
  ctx.lineTo(W, H - 144);
  ctx.stroke();

  ctx.fillStyle = '#287a55';
  rr(140, H - 92, 170, 24, 12);
  ctx.fill();
  ctx.fillStyle = '#d4dbe1';
  rr(440, H - 92, 170, 24, 12);
  ctx.fill();

  return canvas;
}

export function buildIPhoneProRig(
  THREE: typeof ThreeNS,
  loader: ThreeNS.TextureLoader,
  sources: [HTMLImageElement, HTMLImageElement, HTMLImageElement]
): IPhoneProRig {
  const { W, H, D, R } = PHONE_DIMS;
  const group = new THREE.Group();
  const geometries: ThreeNS.BufferGeometry[] = [];
  const materials: ThreeNS.Material[] = [];
  const textures: ThreeNS.Texture[] = [];

  const trackGeo = <T extends ThreeNS.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends ThreeNS.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends ThreeNS.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  // 1. Chassi ÚNICO em Titânio Grafite Escovado (mesma cor em 100% das cenas!)
  const frameGeo = trackGeo(
    new THREE.ExtrudeGeometry(roundedRectShape(THREE, W, H, R), {
      depth: D,
      bevelEnabled: true,
      bevelThickness: 0.048,
      bevelSize: 0.042,
      bevelSegments: 5,
      curveSegments: 32,
    })
  );
  frameGeo.translate(0, 0, -D / 2);

  const frameMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x2e3239,
      metalness: 0.92,
      roughness: 0.24,
      clearcoat: 0.45,
      clearcoatRoughness: 0.18,
      reflectivity: 0.92,
      envMapIntensity: 1.55,
      transparent: true,
    })
  );
  group.add(new THREE.Mesh(frameGeo, frameMat));

  // 2. Moldura frontal preta ultrafina (bezel OLED)
  const bezelGeo = trackGeo(new THREE.ShapeGeometry(roundedRectShape(THREE, W - 0.05, H - 0.05, R - 0.03), 32));
  const bezelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x090b0e,
      roughness: 0.16,
      metalness: 0.15,
      envMapIntensity: 1.2,
      transparent: true,
    })
  );
  const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
  bezelMesh.position.z = D / 2 + 0.049;
  group.add(bezelMesh);

  // 3. Traseira em vidro fosco grafite
  const backGeo = trackGeo(new THREE.ShapeGeometry(roundedRectShape(THREE, W - 0.06, H - 0.06, R - 0.03), 32));
  const backGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x1f232a,
      metalness: 0.18,
      roughness: 0.44,
      clearcoat: 0.35,
      clearcoatRoughness: 0.32,
      envMapIntensity: 1.2,
      transparent: true,
    })
  );
  const backMesh = new THREE.Mesh(backGeo, backGlassMat);
  backMesh.rotation.y = Math.PI;
  backMesh.position.z = -D / 2 - 0.049;
  group.add(backMesh);

  // 4. Módulo de câmeras Pro traseiro (3 lentes + LiDAR + Flash)
  const camGroup = new THREE.Group();
  camGroup.position.set(0.68, H / 2 - 1.15, -D / 2 - 0.052);
  camGroup.rotation.y = Math.PI;

  const plateauGeo = trackGeo(
    new THREE.ExtrudeGeometry(roundedRectShape(THREE, 1.38, 1.44, 0.28), {
      depth: 0.075,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 3,
      curveSegments: 16,
    })
  );
  const plateauMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x262a32,
      metalness: 0.45,
      roughness: 0.22,
      clearcoat: 0.8,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.4,
      transparent: true,
    })
  );
  camGroup.add(new THREE.Mesh(plateauGeo, plateauMat));

  const ringGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.29, 0.085, 32));
  ringGeo.rotateX(Math.PI / 2);
  const ringMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x5c626d,
      metalness: 0.96,
      roughness: 0.16,
      clearcoat: 0.6,
      envMapIntensity: 1.7,
      transparent: true,
    })
  );

  const lensBarrelGeo = trackGeo(new THREE.CylinderGeometry(0.22, 0.22, 0.09, 28));
  lensBarrelGeo.rotateX(Math.PI / 2);
  const lensBarrelMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x05070b,
      metalness: 0.2,
      roughness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 2.2,
      transparent: true,
    })
  );

  const opticGeo = trackGeo(new THREE.CircleGeometry(0.11, 24));
  const opticMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x10253f,
      metalness: 0.4,
      roughness: 0.05,
      clearcoat: 1.0,
      envMapIntensity: 2.4,
      transparent: true,
    })
  );

  for (const [lx, ly] of [
    [-0.31, 0.34],
    [-0.31, -0.34],
    [0.31, 0.0],
  ] as Array<[number, number]>) {
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(lx, ly, 0.09);
    camGroup.add(ring);

    const barrel = new THREE.Mesh(lensBarrelGeo, lensBarrelMat);
    barrel.position.set(lx, ly, 0.098);
    camGroup.add(barrel);

    const optic = new THREE.Mesh(opticGeo, opticMat);
    optic.position.set(lx, ly, 0.145);
    camGroup.add(optic);
  }

  const flashMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf4ebd6, roughness: 0.25, metalness: 0.1, transparent: true })
  );
  const flash = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.1, 20)), flashMat);
  flash.position.set(0.31, 0.42, 0.1);
  camGroup.add(flash);

  const lidarMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0a0d12, roughness: 0.15, metalness: 0.4, transparent: true })
  );
  const lidar = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.095, 20)), lidarMat);
  lidar.position.set(0.31, -0.42, 0.1);
  camGroup.add(lidar);

  group.add(camGroup);

  // 5. Botões físicos laterais em Titânio
  const addSideButton = (x: number, y: number, h: number) => {
    const btnGeo = trackGeo(new THREE.BoxGeometry(0.065, h, 0.11));
    const btn = new THREE.Mesh(btnGeo, ringMat);
    btn.position.set(x, y, 0);
    group.add(btn);
  };
  addSideButton(W / 2 + 0.045, 0.65, 0.72);
  addSideButton(-W / 2 - 0.045, 1.52, 0.28);
  addSideButton(-W / 2 - 0.045, 0.92, 0.52);
  addSideButton(-W / 2 - 0.045, 0.26, 0.52);

  // 6. Telas OLED 100% NÍTIDAS (toneMapped: false e SEM véu branco!)
  const screenW = W - 0.22;
  const screenH = H - 0.22;
  const screenGeo = trackGeo(new THREE.ShapeGeometry(roundedRectShape(THREE, screenW, screenH, R - 0.1), 32));
  const pos = screenGeo.attributes.position;
  const uv = screenGeo.attributes.uv;
  for (let j = 0; j < pos.count; j++) {
    uv.setXY(j, (pos.getX(j) + screenW / 2) / screenW, (pos.getY(j) + screenH / 2) / screenH);
  }

  const screenAspect = screenW / screenH;
  const fitTexture = (t: ThreeNS.Texture) => {
    const imgAspect = t.image.width / t.image.height;
    if (imgAspect < screenAspect) {
      t.repeat.set(1, imgAspect / screenAspect);
      t.offset.set(0, 1 - t.repeat.y);
    } else {
      t.repeat.set(screenAspect / imgAspect, 1);
      t.offset.set((1 - t.repeat.x) / 2, 0);
    }
    t.needsUpdate = true;
  };

  const makeScreenMat = (tex: ThreeNS.Texture, zIndex: number, initialOpacity = 0) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    trackTex(tex);
    const mat = trackMat(
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: initialOpacity,
        toneMapped: false, // Cores e contraste 100% fiéis ao print original do Figma!
      })
    );
    const mesh = new THREE.Mesh(screenGeo, mat);
    mesh.position.z = D / 2 + 0.052 + zIndex * 0.0018;
    group.add(mesh);
    return mat;
  };

  const taskMat = makeScreenMat(loader.load(sources[0].currentSrc || sources[0].src, fitTexture), 0, 1);
  const wireMat = makeScreenMat(new THREE.CanvasTexture(createWireframeCanvas()), 1, 0);
  const protoMat = makeScreenMat(loader.load(sources[1].currentSrc || sources[1].src, fitTexture), 2, 0);
  const talkMat = makeScreenMat(loader.load(sources[2].currentSrc || sources[2].src, fitTexture), 3, 0);

  // 7. Dynamic Island + lente frontal óptica
  const islandMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x050608, roughness: 0.12, metalness: 0.2, transparent: true })
  );
  const island = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.082, 0.42, 6, 16)), islandMat);
  island.rotation.z = Math.PI / 2;
  island.position.set(0, H / 2 - 0.34, D / 2 + 0.068);
  group.add(island);

  const frontCam = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.038, 16)), opticMat);
  frontCam.position.set(0.16, H / 2 - 0.34, D / 2 + 0.155);
  group.add(frontCam);

  // 8. Sombra de contato radial suave
  const shadowTex = trackTex(createSoftShadowTexture(THREE));
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
  );
  const shadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(5.6, 5.6)), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -3.62;

  const allHardwareMats = [
    frameMat,
    bezelMat,
    backGlassMat,
    plateauMat,
    ringMat,
    lensBarrelMat,
    opticMat,
    flashMat,
    lidarMat,
    islandMat,
  ];

  const setOpacity = (opacity: number) => {
    for (const m of allHardwareMats) {
      m.opacity = opacity;
    }
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    group,
    shadow,
    shadowMat,
    screens: {
      task: taskMat,
      wire: wireMat,
      proto: protoMat,
      talk: talkMat,
    },
    setOpacity,
    dispose,
  };
}
