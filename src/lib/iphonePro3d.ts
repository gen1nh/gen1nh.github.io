import type * as ThreeNS from 'three';

/* Mockup 3D padronizado de iPhone Pro em Three.js com qualidade de estúdio:
   - Iluminação IBL real via RoomEnvironment + PMREMGenerator (reflexos metálicos reais)
   - Chassi em Titânio escovado (MeshPhysicalMaterial) com chanfros suaves
   - Botões físicos laterais (Power, Action, Volume + / -)
   - Traseira em vidro fosco + módulo de câmeras Pro triplo (aros metálicos, lentes ópticas, LiDAR e flash)
   - Moldura frontal ultrafina, Dynamic Island com lente frontal e vidro OLED com reflexo especular (clearcoat)
   - Sombra de contato radial suave em CanvasTexture (sem círculo duro artificial) */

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
  frameMat: ThreeNS.MeshPhysicalMaterial;
  backGlassMat: ThreeNS.MeshPhysicalMaterial;
  bezelMat: ThreeNS.MeshStandardMaterial;
  glassOverlayMat: ThreeNS.MeshPhysicalMaterial;
  islandMat: ThreeNS.MeshStandardMaterial;
  screens: {
    task: ThreeNS.MeshBasicMaterial;
    wire: ThreeNS.MeshBasicMaterial;
    proto: ThreeNS.MeshBasicMaterial;
    talk: ThreeNS.MeshBasicMaterial;
  };
  setOpacity: (opacity: number, wireMix: number) => void;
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
  grad.addColorStop(0, 'rgba(12, 16, 22, 0.58)');
  grad.addColorStop(0.42, 'rgba(12, 16, 22, 0.24)');
  grad.addColorStop(0.75, 'rgba(12, 16, 22, 0.06)');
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

  const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  };

  // Fundo claro editorial com grid Figma de alta precisão
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(47, 127, 196, 0.065)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 30) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 30) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Moldura de seleção azul estilo Figma
  ctx.strokeStyle = 'rgba(47, 127, 196, 0.42)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  roundRect(26, 118, W - 52, H - 156, 28);
  ctx.stroke();
  ctx.setLineDash([]);

  // Handles de seleção nos 4 cantos do wireframe
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#2f7fc4';
  ctx.lineWidth = 3;
  for (const [hx, hy] of [
    [20, 112],
    [W - 32, 112],
    [20, H - 44],
    [W - 32, H - 44],
  ]) {
    ctx.fillRect(hx, hy, 12, 12);
    ctx.strokeRect(hx, hy, 12, 12);
  }

  // Cabeçalho
  ctx.strokeStyle = '#8fa0ae';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(76, 162);
  ctx.lineTo(56, 182);
  ctx.lineTo(76, 202);
  ctx.stroke();

  ctx.fillStyle = '#aeb9c2';
  roundRect(108, 168, 250, 26, 13);
  ctx.fill();

  ctx.strokeStyle = '#c7d0d8';
  ctx.lineWidth = 4;
  roundRect(540, 158, 150, 46, 23);
  ctx.stroke();
  ctx.fillStyle = '#d4dbe1';
  roundRect(574, 174, 82, 14, 7);
  ctx.fill();

  // Seletor de meses
  const monthW = (W - 116 - 48) / 4;
  for (let i = 0; i < 4; i++) {
    const mx = 58 + i * (monthW + 16);
    roundRect(mx, 248, monthW, 62, 18);
    if (i === 1) {
      ctx.fillStyle = '#287a55';
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      roundRect(mx + 26, 271, monthW - 52, 16, 8);
      ctx.fill();
    } else {
      ctx.fillStyle = '#e5eaee';
      ctx.fill();
      ctx.fillStyle = '#bcc6ce';
      roundRect(mx + 26, 271, monthW - 52, 16, 8);
      ctx.fill();
    }
  }

  // Card de resumo do mês
  ctx.fillStyle = '#ffffff';
  roundRect(58, 348, W - 116, 220, 28);
  ctx.fill();
  ctx.strokeStyle = '#cbd5dd';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#aeb9c2';
  roundRect(92, 386, 290, 24, 12);
  ctx.fill();

  ctx.fillStyle = '#dde3e8';
  roundRect(92, 440, W - 184, 22, 11);
  ctx.fill();
  ctx.fillStyle = '#287a55';
  roundRect(92, 440, (W - 184) * 0.62, 22, 11);
  ctx.fill();

  ctx.fillStyle = '#d4dbe1';
  roundRect(92, 494, 380, 18, 9);
  ctx.fill();
  ctx.fillStyle = '#e5eaee';
  roundRect(92, 526, 230, 16, 8);
  ctx.fill();

  // Barra de busca
  ctx.fillStyle = '#ffffff';
  roundRect(58, 606, W - 116, 80, 24);
  ctx.fill();
  ctx.strokeStyle = '#d4dbe1';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = '#aeb9c2';
  ctx.beginPath();
  ctx.arc(104, 646, 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#d4dbe1';
  roundRect(140, 637, 210, 18, 9);
  ctx.fill();

  // Lista de 4 serviços em wireframe
  for (let i = 0; i < 4; i++) {
    const ry = 722 + i * 142;
    ctx.fillStyle = '#ffffff';
    roundRect(58, ry, W - 116, 116, 26);
    ctx.fill();
    ctx.strokeStyle = '#d4dbe1';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = i === 0 ? 'rgba(40, 122, 85, 0.16)' : '#eef2f5';
    roundRect(84, ry + 25, 66, 66, 18);
    ctx.fill();

    ctx.fillStyle = '#aeb9c2';
    roundRect(172, ry + 34, 250 - (i % 2) * 40, 22, 11);
    ctx.fill();
    ctx.fillStyle = '#dde3e8';
    roundRect(172, ry + 70, 170 + (i % 2) * 35, 16, 8);
    ctx.fill();

    ctx.fillStyle = i === 0 ? 'rgba(40, 122, 85, 0.22)' : '#e8edf1';
    roundRect(W - 180, ry + 41, 92, 34, 17);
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
  ctx.fillRect(0, H - 146, W, 146);
  ctx.strokeStyle = '#e2e7eb';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, H - 146);
  ctx.lineTo(W, H - 146);
  ctx.stroke();

  ctx.fillStyle = '#287a55';
  roundRect(140, H - 94, 170, 24, 12);
  ctx.fill();
  ctx.fillStyle = '#d4dbe1';
  roundRect(440, H - 94, 170, 24, 12);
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

  // 1. Chassi externo em Titânio Escovado (Apple Natural/Graphite Titanium)
  const titaniumColor = new THREE.Color(0x3b3f47);
  const blueprintColor = new THREE.Color(0x4b77a3);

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
      color: titaniumColor.clone(),
      metalness: 0.92,
      roughness: 0.24,
      clearcoat: 0.45,
      clearcoatRoughness: 0.18,
      reflectivity: 0.9,
      envMapIntensity: 1.55,
      transparent: true,
    })
  );
  const frameMesh = new THREE.Mesh(frameGeo, frameMat);
  group.add(frameMesh);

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

  // 3. Traseira em vidro fosco (matte frosted glass)
  const backGeo = trackGeo(new THREE.ShapeGeometry(roundedRectShape(THREE, W - 0.06, H - 0.06, R - 0.03), 32));
  const backGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x22262d,
      metalness: 0.18,
      roughness: 0.46,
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

  // 4. Módulo de câmeras Pro traseiro (plateau + 3 lentes ópticas com anéis de titânio + LiDAR + Flash)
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
      color: 0x2a2e36,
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

  const lensPositions: Array<[number, number]> = [
    [-0.31, 0.34],
    [-0.31, -0.34],
    [0.31, 0.0],
  ];
  for (const [lx, ly] of lensPositions) {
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

  // Flash TrueTone + Scanner LiDAR
  const flashGeo = trackGeo(new THREE.CircleGeometry(0.1, 20));
  const flashMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf4ebd6,
      roughness: 0.25,
      metalness: 0.1,
      transparent: true,
    })
  );
  const flash = new THREE.Mesh(flashGeo, flashMat);
  flash.position.set(0.31, 0.42, 0.1);
  camGroup.add(flash);

  const lidarGeo = trackGeo(new THREE.CircleGeometry(0.095, 20));
  const lidarMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0a0d12,
      roughness: 0.15,
      metalness: 0.4,
      transparent: true,
    })
  );
  const lidar = new THREE.Mesh(lidarGeo, lidarMat);
  lidar.position.set(0.31, -0.42, 0.1);
  camGroup.add(lidar);

  group.add(camGroup);

  // 5. Botões físicos laterais em titânio (Power à direita; Action + Vol +/- à esquerda)
  const addSideButton = (x: number, y: number, h: number) => {
    const btnGeo = trackGeo(new THREE.BoxGeometry(0.065, h, 0.11));
    const btn = new THREE.Mesh(btnGeo, ringMat);
    btn.position.set(x, y, 0);
    group.add(btn);
  };
  addSideButton(W / 2 + 0.045, 0.65, 0.72); // Power
  addSideButton(-W / 2 - 0.045, 1.52, 0.28); // Action button
  addSideButton(-W / 2 - 0.045, 0.92, 0.52); // Volume +
  addSideButton(-W / 2 - 0.045, 0.26, 0.52); // Volume -

  // 6. Telas OLED de alta definição (Tarefa, Wireframe, Protótipo, Conversa)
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
    const mat = trackMat(new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: initialOpacity }));
    const mesh = new THREE.Mesh(screenGeo, mat);
    mesh.position.z = D / 2 + 0.052 + zIndex * 0.0018;
    group.add(mesh);
    return mat;
  };

  const taskMat = makeScreenMat(loader.load(sources[0].currentSrc || sources[0].src, fitTexture), 0, 1);
  const wireMat = makeScreenMat(new THREE.CanvasTexture(createWireframeCanvas()), 1, 0);
  const protoMat = makeScreenMat(loader.load(sources[1].currentSrc || sources[1].src, fitTexture), 2, 0);
  const talkMat = makeScreenMat(loader.load(sources[2].currentSrc || sources[2].src, fitTexture), 3, 0);

  // 7. Camada de vidro frontal com reflexo especular sutil (efeito Apple Ceramic Shield)
  const glassOverlayMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.04,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1.35,
      transparent: true,
      opacity: 0.08,
      depthWrite: false,
    })
  );
  const glassOverlay = new THREE.Mesh(screenGeo, glassOverlayMat);
  glassOverlay.position.z = D / 2 + 0.062;
  group.add(glassOverlay);

  // 8. Dynamic Island + lente frontal óptica sutil
  const islandGeo = trackGeo(new THREE.CapsuleGeometry(0.082, 0.42, 6, 16));
  const islandMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x050608,
      roughness: 0.12,
      metalness: 0.2,
      transparent: true,
    })
  );
  const island = new THREE.Mesh(islandGeo, islandMat);
  island.rotation.z = Math.PI / 2;
  island.position.set(0, H / 2 - 0.34, D / 2 + 0.068);
  group.add(island);

  const frontCamGeo = trackGeo(new THREE.CircleGeometry(0.038, 16));
  const frontCam = new THREE.Mesh(frontCamGeo, opticMat);
  frontCam.position.set(0.16, H / 2 - 0.34, D / 2 + 0.155);
  group.add(frontCam);

  // 9. Sombra de contato radial realista (CanvasTexture)
  const shadowTex = trackTex(createSoftShadowTexture(THREE));
  const shadowGeo = trackGeo(new THREE.PlaneGeometry(5.6, 5.6));
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
  );
  const shadow = new THREE.Mesh(shadowGeo, shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -3.62;

  const secondaryMats = [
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

  const setOpacity = (opacity: number, wireMix: number) => {
    frameMat.color.copy(titaniumColor).lerp(blueprintColor, wireMix * 0.65);
    frameMat.opacity = opacity;
    glassOverlayMat.opacity = 0.085 * opacity;
    for (const m of secondaryMats) {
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
    frameMat,
    backGlassMat,
    bezelMat,
    glassOverlayMat,
    islandMat,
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
