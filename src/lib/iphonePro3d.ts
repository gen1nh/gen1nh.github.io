import type * as ThreeNS from 'three';

/* Mockup 3D único e padronizado de iPhone Pro em Titânio Grafite:
   - Um único modelo físico em todas as etapas (sem variante azul)
   - toneMapped: false nas telas + sem véu branco -> prints 100% nítidos com contraste original do Figma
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
  screens: ThreeNS.MeshBasicMaterial[];
  setActiveScreen: (index: number, transitionAlpha?: number) => void;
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
  grad.addColorStop(0, 'rgba(10, 12, 16, 0.52)');
  grad.addColorStop(0.45, 'rgba(10, 12, 16, 0.2)');
  grad.addColorStop(0.78, 'rgba(10, 12, 16, 0.04)');
  grad.addColorStop(1, 'rgba(10, 12, 16, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/* Tela vetorial de contexto/campo (Etapa 02 - Quem usa) */
function createContextCanvas(): HTMLCanvasElement {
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

  ctx.fillStyle = '#f5f5f2';
  ctx.fillRect(0, 0, W, H);

  // Dot-grid sutil
  ctx.fillStyle = 'rgba(14, 16, 18, 0.08)';
  for (let x = 28; x < W; x += 36) {
    for (let y = 110; y < H - 40; y += 36) {
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Cabeçalho
  ctx.fillStyle = '#16a36b';
  rr(56, 150, 210, 44, 22);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText('02 · QUEM USA', 82, 179);

  ctx.fillStyle = '#0e1012';
  ctx.font = '800 50px system-ui, sans-serif';
  ctx.fillText('Cenário real', 56, 272);
  ctx.fillText('em campo.', 56, 330);

  // 3 cartões de perguntas reais
  const cards = [
    { tag: 'AMBIENTE', title: 'E se estiver no sol forte?', desc: 'Contraste alto e toque fácil com uma mão.' },
    { tag: 'CONEXÃO', title: 'E se a internet cair?', desc: 'Resumo legível e fluxo sem perder o que foi feito.' },
    { tag: 'ROTINA', title: 'O que ele faz hoje?', desc: 'Sai da planilha manual para um resumo direto.' },
  ];

  cards.forEach((c, i) => {
    const y = 408 + i * 280;
    ctx.fillStyle = '#ffffff';
    rr(56, y, W - 112, 236, 30);
    ctx.fill();
    ctx.strokeStyle = 'rgba(14, 16, 18, 0.1)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#16a36b';
    ctx.font = '800 20px monospace';
    ctx.fillText(c.tag, 94, y + 60);

    ctx.fillStyle = '#0e1012';
    ctx.font = '800 34px system-ui, sans-serif';
    ctx.fillText(c.title, 94, y + 118);

    ctx.fillStyle = '#4e585f';
    ctx.font = '500 25px system-ui, sans-serif';
    ctx.fillText(c.desc, 94, y + 174);
  });

  // Rodapé de status
  ctx.fillStyle = '#0e1012';
  rr(56, 1280, W - 112, 130, 28);
  ctx.fill();
  ctx.fillStyle = '#9ef0c8';
  ctx.font = '700 20px monospace';
  ctx.fillText('DECISÃO DE FLUXO', 94, 1334);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 26px system-ui, sans-serif';
  ctx.fillText('O ambiente define a hierarquia.', 94, 1378);

  return canvas;
}

/* Tela vetorial de Wireframe (Etapa 03 - O desenho) */
function createWireframeCanvas(): HTMLCanvasElement {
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

  ctx.strokeStyle = 'rgba(14, 16, 18, 0.045)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Moldura de wireframe estilo Figma
  ctx.strokeStyle = '#16a36b';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  rr(28, 120, W - 56, H - 156, 26);
  ctx.stroke();
  ctx.setLineDash([]);

  // Cabeçalho
  ctx.strokeStyle = '#6c7680';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(78, 166);
  ctx.lineTo(58, 186);
  ctx.lineTo(78, 206);
  ctx.stroke();

  ctx.fillStyle = '#9aa5af';
  rr(112, 172, 240, 26, 13);
  ctx.fill();

  ctx.strokeStyle = '#c5ced6';
  ctx.lineWidth = 4;
  rr(538, 162, 148, 46, 23);
  ctx.stroke();

  // Meses
  const monthW = (W - 116 - 48) / 4;
  for (let i = 0; i < 4; i++) {
    const mx = 58 + i * (monthW + 16);
    rr(mx, 250, monthW, 62, 18);
    ctx.fillStyle = i === 1 ? '#16a36b' : '#ebeff2';
    ctx.fill();
  }

  // Card de resumo
  ctx.fillStyle = '#f8f9fa';
  rr(58, 352, W - 116, 218, 28);
  ctx.fill();
  ctx.strokeStyle = '#cfd7de';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.fillStyle = '#9aa5af';
  rr(92, 390, 280, 24, 12);
  ctx.fill();
  ctx.fillStyle = '#dce2e8';
  rr(92, 444, W - 184, 22, 11);
  ctx.fill();
  ctx.fillStyle = '#16a36b';
  rr(92, 444, (W - 184) * 0.62, 22, 11);
  ctx.fill();
  ctx.fillStyle = '#cbd3db';
  rr(92, 498, 350, 18, 9);
  ctx.fill();

  // Busca
  ctx.fillStyle = '#ffffff';
  rr(58, 608, W - 116, 80, 24);
  ctx.fill();
  ctx.strokeStyle = '#cfd7de';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // 4 linhas de serviços
  for (let i = 0; i < 4; i++) {
    const ry = 724 + i * 142;
    ctx.fillStyle = '#ffffff';
    rr(58, ry, W - 116, 116, 26);
    ctx.fill();
    ctx.strokeStyle = '#d3dbe2';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.fillStyle = i === 0 ? 'rgba(22, 163, 107, 0.16)' : '#eef2f5';
    rr(84, ry + 25, 66, 66, 18);
    ctx.fill();

    ctx.fillStyle = '#9aa5af';
    rr(172, ry + 34, 240 - (i % 2) * 35, 22, 11);
    ctx.fill();
    ctx.fillStyle = '#dce2e8';
    rr(172, ry + 70, 175 + (i % 2) * 30, 16, 8);
    ctx.fill();

    ctx.fillStyle = i === 0 ? 'rgba(22, 163, 107, 0.24)' : '#e7ecf0';
    rr(W - 180, ry + 41, 92, 34, 17);
    ctx.fill();
  }

  // FAB
  ctx.fillStyle = '#16a36b';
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

  ctx.fillStyle = '#16a36b';
  rr(140, H - 92, 170, 24, 12);
  ctx.fill();
  ctx.fillStyle = '#d3dbe2';
  rr(440, H - 92, 170, 24, 12);
  ctx.fill();

  return canvas;
}

/* Tela de entrega final (Etapa 06 - A entrega) */
function createDeliveryCanvas(): HTMLCanvasElement {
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

  ctx.fillStyle = '#0e1012';
  ctx.fillRect(0, 0, W, H);

  // Dot-grid escuro sutil
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  for (let x = 28; x < W; x += 36) {
    for (let y = 110; y < H - 40; y += 36) {
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = 'rgba(22, 163, 107, 0.18)';
  rr(56, 180, 218, 46, 23);
  ctx.fill();
  ctx.fillStyle = '#4ade80';
  ctx.font = '700 22px monospace';
  ctx.fillText('06 · ENTREGA', 82, 210);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 58px system-ui, sans-serif';
  ctx.fillText('Usável,', 56, 330);
  ctx.fillText('dinâmica e', 56, 398);
  ctx.fillStyle = '#4ade80';
  ctx.fillText('intuitiva.', 56, 466);

  const items = [
    ['DESIGN SYSTEM', 'Componentes próprios prontos para escalar.'],
    ['PROTÓTIPO REAL', 'Fluxo testado antes de virar código.'],
    ['HANDOFF LIMPO', 'Estados, margens e comportamento claros.'],
  ];
  items.forEach(([k, v], i) => {
    const y = 570 + i * 220;
    ctx.fillStyle = '#16191d';
    rr(56, y, W - 112, 180, 26);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#4ade80';
    ctx.font = '800 20px monospace';
    ctx.fillText(k, 92, y + 64);

    ctx.fillStyle = '#e6eaee';
    ctx.font = '600 26px system-ui, sans-serif';
    ctx.fillText(v, 92, y + 118);
  });

  return canvas;
}

export function buildIPhoneProRig(
  THREE: typeof ThreeNS,
  loader: ThreeNS.TextureLoader,
  imageUrls: [string, string, string]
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

  // 1. Chassi ÚNICO em Titânio Grafite Escovado (sem nunca mudar de cor!)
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
      color: 0x343840,
      metalness: 0.92,
      roughness: 0.24,
      clearcoat: 0.45,
      clearcoatRoughness: 0.18,
      reflectivity: 0.92,
      envMapIntensity: 1.6,
    })
  );
  group.add(new THREE.Mesh(frameGeo, frameMat));

  // 2. Moldura OLED ultrafina
  const bezelGeo = trackGeo(new THREE.ShapeGeometry(roundedRectShape(THREE, W - 0.05, H - 0.05, R - 0.03), 32));
  const bezelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x090b0e,
      roughness: 0.16,
      metalness: 0.15,
      envMapIntensity: 1.1,
    })
  );
  const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
  bezelMesh.position.z = D / 2 + 0.049;
  group.add(bezelMesh);

  // 3. Traseira em vidro fosco grafite
  const backGeo = trackGeo(new THREE.ShapeGeometry(roundedRectShape(THREE, W - 0.06, H - 0.06, R - 0.03), 32));
  const backGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x1e2228,
      metalness: 0.18,
      roughness: 0.44,
      clearcoat: 0.38,
      clearcoatRoughness: 0.3,
      envMapIntensity: 1.25,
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
      envMapIntensity: 1.75,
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

  const flash = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.1, 20)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xf4ebd6, roughness: 0.25, metalness: 0.1 }))
  );
  flash.position.set(0.31, 0.42, 0.1);
  camGroup.add(flash);

  const lidar = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.095, 20)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x0a0d12, roughness: 0.15, metalness: 0.4 }))
  );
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

  // 6. Telas OLED 100% nítidas (toneMapped: false e SEM véu branco!)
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
        toneMapped: false, // Mantém 100% das cores e contraste originais do Figma!
      })
    );
    const mesh = new THREE.Mesh(screenGeo, mat);
    mesh.position.z = D / 2 + 0.052 + zIndex * 0.0016;
    group.add(mesh);
    return mat;
  };

  // 6 telas na ordem exata do processo (01..06)
  const screens: ThreeNS.MeshBasicMaterial[] = [
    makeScreenMat(loader.load(imageUrls[0], fitTexture), 0, 1), // 01 A tarefa (Sugestões)
    makeScreenMat(new THREE.CanvasTexture(createContextCanvas()), 1, 0), // 02 Quem usa
    makeScreenMat(new THREE.CanvasTexture(createWireframeCanvas()), 2, 0), // 03 O desenho (Wireframe)
    makeScreenMat(loader.load(imageUrls[1], fitTexture), 3, 0), // 04 O protótipo (Planejamentos)
    makeScreenMat(loader.load(imageUrls[2], fitTexture), 4, 0), // 05 A conversa (Mês finalizado)
    makeScreenMat(new THREE.CanvasTexture(createDeliveryCanvas()), 5, 0), // 06 A entrega
  ];

  // 7. Dynamic Island + lente frontal óptica
  const island = new THREE.Mesh(
    trackGeo(new THREE.CapsuleGeometry(0.082, 0.42, 6, 16)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x050608, roughness: 0.12, metalness: 0.2 }))
  );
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
      opacity: 0.45,
      depthWrite: false,
    })
  );
  const shadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(5.6, 5.6)), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -3.65;

  const setActiveScreen = (index: number) => {
    screens.forEach((mat, i) => {
      mat.opacity = i === index ? 1 : 0;
    });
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
    screens,
    setActiveScreen,
    dispose,
  };
}
