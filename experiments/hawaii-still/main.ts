import * as THREE from "three";

const WIDTH = 1600;
const HEIGHT = 900;

const SKY_TOP = "#4eb6e0";
const SKY_BOTTOM = "#b7e8ef";
const SAND = "#e2c48a";
const SAND_DARK = "#d2b072";
const GRASS = "#34a868";
const WATER = "#2f9fbe";
const WATER_DEEP = "#1f7f9c";
const PALM_BARK = "#7a4e2c";
const PALM_LEAF = "#2f8a4a";
const PALM_LEAF_LIGHT = "#3aa35a";
const SKIN = "#f3c7a4";
const SKIN_SHADE = "#e0b090";
const HAIR = "#d4ae62";
const HAIR_DARK = "#c49a52";
const HAIR_LIGHT = "#e8c878";
const SHIRT = "#3faf62";
const SHIRT_LIGHT = "#57c878";
const SHORTS = "#fffdf8";

const textures = {
  sand: makeSandTexture(SAND, 11),
  wetSand: makeSandTexture(SAND_DARK, 19),
  grass: makeGrassTexture(),
  water: makeWaterTexture(WATER, 7),
  deepWater: makeWaterTexture(WATER_DEEP, 13),
  bark: makeBarkTexture(),
  leaf: makeLeafTexture(PALM_LEAF),
  leafLight: makeLeafTexture(PALM_LEAF_LIGHT),
  skin: makeSkinTexture(SKIN),
  skinShade: makeSkinTexture(SKIN_SHADE),
  hair: makeHairTexture(HAIR),
  hairDark: makeHairTexture(HAIR_DARK),
  hairLight: makeHairTexture(HAIR_LIGHT),
  shirt: makeClothTexture(SHIRT, 5),
  shirtLight: makeClothTexture(SHIRT_LIGHT, 9),
  shorts: makeClothTexture(SHORTS, 3),
};

const scene = new THREE.Scene();
scene.background = makeSkyTexture();
scene.fog = new THREE.Fog("#b7e8ef", 14, 36);

const camera = new THREE.PerspectiveCamera(36, WIDTH / HEIGHT, 0.1, 80);
camera.position.set(3.15, 1.92, 5.35);
camera.lookAt(0.05, 1.22, 0.05);

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(WIDTH, HEIGHT, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
document.body.appendChild(renderer.domElement);

const hemi = new THREE.HemisphereLight("#fff4d8", "#7aa0b4", 1.05);
scene.add(hemi);

const sunLight = new THREE.DirectionalLight("#fff1c8", 1.7);
sunLight.position.set(-6, 9, 4);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 28;
sunLight.shadow.camera.left = -12;
sunLight.shadow.camera.right = 12;
sunLight.shadow.camera.top = 10;
sunLight.shadow.camera.bottom = -8;
scene.add(sunLight);

scene.add(makeSun());
scene.add(makeCloud(-4.4, 4.15, -9, 1.05));
scene.add(makeCloud(1.2, 4.45, -11, 0.9));
scene.add(makeCloud(4.6, 3.95, -8.5, 0.75));
scene.add(makeGround());
scene.add(makeWater());
scene.add(makePalm(-2.7, -0.35, 0.92, 0.16));
scene.add(makePalm(-1.2, -1.65, 1.02, -0.1));
scene.add(makePalm(2.2, -1.3, 1.05, 0.18));
scene.add(makePalm(3.15, 0.05, 0.86, -0.08));
scene.add(makeSailboat(2.6, -6.2));

const malia = makeMalia();
malia.position.set(0, 0, 0.35);
malia.rotation.y = -0.55;
scene.add(malia);

renderer.render(scene, camera);

declare global {
  interface Window {
    __stillReady: boolean;
    __stillPng: () => string;
  }
}

window.__stillReady = true;
window.__stillPng = () => renderer.domElement.toDataURL("image/png");

function makeSkyTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 16;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Sky canvas is not available");
  const gradient = ctx.createLinearGradient(0, 0, 0, 256);
  gradient.addColorStop(0, SKY_TOP);
  gradient.addColorStop(1, SKY_BOTTOM);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 16, 256);
  return finishTexture(canvas, 1, 1);
}

function canvas2d(size: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Texture canvas is not available");
  return { canvas, ctx };
}

function finishTexture(canvas: HTMLCanvasElement, repeatX: number, repeatY: number): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.anisotropy = 8;
  return texture;
}

function hash(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

function makeSandTexture(base: string, seed: number): THREE.CanvasTexture {
  const { canvas, ctx } = canvas2d(512);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 1) {
    for (let x = 0; x < 512; x += 1) {
      const n = hash(x, y, seed);
      if (n > 0.42) {
        ctx.fillStyle = `rgba(120, 86, 42, ${0.12 + n * 0.2})`;
        ctx.fillRect(x, y, 1, 1);
        if (n > 0.88) {
          ctx.fillStyle = `rgba(255, 236, 196, ${0.16 + n * 0.18})`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }
  ctx.strokeStyle = "rgba(168, 124, 68, 0.28)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 18; i += 1) {
    const y = 20 + i * 28 + hash(i, 2, seed) * 10;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 16) {
      ctx.lineTo(x, y + Math.sin(x * 0.04 + i) * 4);
    }
    ctx.stroke();
  }
  return finishTexture(canvas, 8, 4);
}

function makeGrassTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = canvas2d(512);
  ctx.fillStyle = GRASS;
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1400; i += 1) {
    const x = hash(i, 1, 4) * 512;
    const y = hash(i, 2, 4) * 512;
    const h = 8 + hash(i, 3, 4) * 16;
    ctx.strokeStyle = hash(i, 4, 4) > 0.5 ? "rgba(36, 130, 78, 0.85)" : "rgba(78, 196, 122, 0.8)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 2, y - h * 0.5, x + (hash(i, 5, 4) - 0.5) * 6, y - h);
    ctx.stroke();
  }
  return finishTexture(canvas, 7, 2);
}

function makeWaterTexture(base: string, seed: number): THREE.CanvasTexture {
  const { canvas, ctx } = canvas2d(512);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 28; i += 1) {
    const y = 8 + i * 18 + hash(i, 1, seed) * 6;
    ctx.strokeStyle = i % 2 === 0 ? "rgba(210, 246, 250, 0.42)" : "rgba(18, 92, 112, 0.28)";
    ctx.lineWidth = 2 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 12) {
      ctx.lineTo(x, y + Math.sin(x * 0.035 + i * 0.7) * 5);
    }
    ctx.stroke();
  }
  return finishTexture(canvas, 6, 3);
}

function makeBarkTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = canvas2d(256);
  ctx.fillStyle = PALM_BARK;
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 10) {
    ctx.fillStyle = y % 20 === 0 ? "rgba(90, 52, 28, 0.45)" : "rgba(154, 104, 64, 0.35)";
    ctx.fillRect(0, y, 256, 3);
  }
  for (let i = 0; i < 80; i += 1) {
    ctx.fillStyle = "rgba(70, 40, 22, 0.18)";
    ctx.fillRect(hash(i, 1, 8) * 256, hash(i, 2, 8) * 256, 2, 8 + hash(i, 3, 8) * 10);
  }
  return finishTexture(canvas, 1, 3);
}

function makeLeafTexture(base: string): THREE.CanvasTexture {
  const { canvas, ctx } = canvas2d(256);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "rgba(36, 107, 56, 0.55)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(128, 0);
  ctx.lineTo(128, 256);
  ctx.stroke();
  ctx.lineWidth = 1.4;
  for (let y = 12; y < 256; y += 14) {
    ctx.beginPath();
    ctx.moveTo(128, y);
    ctx.lineTo(28, y + 18);
    ctx.moveTo(128, y);
    ctx.lineTo(228, y + 18);
    ctx.stroke();
  }
  return finishTexture(canvas, 1, 1);
}

function makeSkinTexture(base: string): THREE.CanvasTexture {
  const { canvas, ctx } = canvas2d(128);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 1) {
    for (let x = 0; x < 128; x += 1) {
      const n = hash(x, y, 21);
      if (n > 0.62) {
        ctx.fillStyle = `rgba(196, 132, 106, ${0.05 + n * 0.06})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return finishTexture(canvas, 1, 1);
}

function makeHairTexture(base: string): THREE.CanvasTexture {
  const { canvas, ctx } = canvas2d(256);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i += 1) {
    const x = hash(i, 1, 15) * 256;
    ctx.strokeStyle = i % 2 === 0 ? "rgba(232, 200, 120, 0.35)" : "rgba(168, 122, 62, 0.28)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 8, 80, x - 10, 160, x + 4, 256);
    ctx.stroke();
  }
  return finishTexture(canvas, 1, 1);
}

function makeClothTexture(base: string, seed: number): THREE.CanvasTexture {
  const { canvas, ctx } = canvas2d(128);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 128; i += 4) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 128);
    ctx.moveTo(0, i);
    ctx.lineTo(128, i);
    ctx.stroke();
  }
  for (let i = 0; i < 40; i += 1) {
    ctx.fillStyle = "rgba(20, 40, 24, 0.05)";
    ctx.fillRect(hash(i, 1, seed) * 128, hash(i, 2, seed) * 128, 3, 2);
  }
  return finishTexture(canvas, 2, 2);
}

function standard(color: string, map?: THREE.Texture, roughness = 0.82, metalness = 0.02): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, map, roughness, metalness });
}

function addMesh(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  x: number,
  y: number,
  z: number,
  castShadow = true,
): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function makeGround(): THREE.Group {
  const group = new THREE.Group();
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(28, 12, 32, 16), standard("#ffffff", textures.sand, 0.95));
  sand.rotation.x = -Math.PI / 2;
  sand.position.set(0, 0, 1.4);
  sand.receiveShadow = true;
  group.add(sand);

  const lip = new THREE.Mesh(new THREE.PlaneGeometry(28, 1.6), standard("#ffffff", textures.wetSand, 0.7));
  lip.rotation.x = -Math.PI / 2;
  lip.position.set(0, 0.01, -3.3);
  lip.receiveShadow = true;
  group.add(lip);

  const grass = new THREE.Mesh(new THREE.PlaneGeometry(28, 4), standard("#ffffff", textures.grass, 0.9));
  grass.rotation.x = -Math.PI / 2;
  grass.position.set(0, 0.015, 4.2);
  grass.receiveShadow = true;
  group.add(grass);
  return group;
}

function makeWater(): THREE.Group {
  const group = new THREE.Group();
  const near = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 10, 24, 8),
    standard("#ffffff", textures.water, 0.22, 0.08),
  );
  near.rotation.x = -Math.PI / 2;
  near.position.set(0, -0.04, -8.2);
  near.receiveShadow = true;
  group.add(near);

  const far = new THREE.Mesh(new THREE.PlaneGeometry(50, 22), standard("#ffffff", textures.deepWater, 0.28, 0.06));
  far.rotation.x = -Math.PI / 2;
  far.position.set(0, -0.06, -22);
  group.add(far);
  return group;
}

function makeSun(): THREE.Mesh {
  const sun = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 16), new THREE.MeshBasicMaterial({ color: "#f6d36a" }));
  sun.position.set(-5.1, 4.15, -11);
  return sun;
}

function makeCloud(x: number, y: number, z: number, scale: number): THREE.Group {
  const group = new THREE.Group();
  const material = standard("#f4fbff", undefined, 0.95);
  const puffs: [number, number, number, number][] = [
    [0, 0, 0, 0.55],
    [0.5, 0.08, 0.05, 0.42],
    [-0.48, 0.04, -0.04, 0.4],
    [0.12, 0.22, 0.02, 0.34],
  ];
  for (const [px, py, pz, radius] of puffs) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(radius, 16, 12), material);
    puff.position.set(px, py, pz);
    group.add(puff);
  }
  group.position.set(x, y, z);
  group.scale.setScalar(scale);
  return group;
}

function makePalm(x: number, z: number, height: number, lean: number): THREE.Group {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.14, height * 2.4, 14),
    standard("#ffffff", textures.bark, 0.88),
  );
  trunk.position.y = height * 1.2;
  trunk.rotation.z = lean;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  group.add(trunk);

  const crown = new THREE.Group();
  crown.position.set(Math.sin(lean) * height * 2.3, height * 2.35, 0);
  for (let i = 0; i < 7; i += 1) {
    const frond = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 10, 8),
      standard("#ffffff", i % 2 === 0 ? textures.leaf : textures.leafLight, 0.7),
    );
    frond.scale.set(1.55, 0.16, 0.38);
    const angle = (i / 7) * Math.PI * 2;
    frond.position.set(Math.cos(angle) * 0.42, -0.04, Math.sin(angle) * 0.42);
    frond.rotation.y = -angle;
    frond.rotation.z = -0.45;
    frond.castShadow = true;
    crown.add(frond);
  }
  const nut = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), standard("#6b4424", undefined, 0.8));
  nut.position.set(0.08, -0.12, 0.04);
  crown.add(nut);
  group.add(crown);
  group.position.set(x, 0, z);
  return group;
}

function makeSailboat(x: number, z: number): THREE.Group {
  const group = new THREE.Group();
  addMesh(group, new THREE.BoxGeometry(0.7, 0.12, 0.28), standard("#f4efe4", undefined, 0.6), 0, 0.08, 0);
  addMesh(group, new THREE.CylinderGeometry(0.02, 0.02, 0.7, 8), standard("#ffffff", textures.bark, 0.85), 0, 0.42, 0, false);
  const sail = addMesh(group, new THREE.ConeGeometry(0.28, 0.55, 3), standard("#ffffff", textures.shorts, 0.75), 0.08, 0.42, 0, false);
  sail.rotation.z = -0.2;
  group.position.set(x, -0.18, z);
  return group;
}

function makeMalia(): THREE.Group {
  const group = new THREE.Group();
  const skin = standard("#ffffff", textures.skin, 0.62);
  const skinShade = standard("#ffffff", textures.skinShade, 0.64);
  const hair = standard("#ffffff", textures.hair, 0.7);
  const hairDark = standard("#ffffff", textures.hairDark, 0.72);
  const hairLight = standard("#ffffff", textures.hairLight, 0.68);

  addMesh(group, new THREE.SphereGeometry(0.28, 24, 18), skin, 0, 1.62, 0);
  addMesh(group, new THREE.SphereGeometry(0.3, 20, 16), hair, -0.02, 1.72, -0.05);
  addMesh(group, new THREE.SphereGeometry(0.16, 16, 12), hairLight, -0.1, 1.8, 0.08);
  addMesh(group, new THREE.SphereGeometry(0.13, 16, 12), hairDark, 0.12, 1.76, 0.02);
  const bangs = addMesh(group, new THREE.SphereGeometry(0.18, 16, 12), hair, 0.04, 1.78, 0.16);
  bangs.scale.set(1.15, 0.45, 0.7);
  const backHair = addMesh(group, new THREE.SphereGeometry(0.22, 18, 14), hairDark, -0.16, 1.48, -0.12);
  backHair.scale.set(0.85, 1.35, 0.7);
  const sideHair = addMesh(group, new THREE.SphereGeometry(0.14, 16, 12), hair, 0.2, 1.5, -0.02);
  sideHair.scale.set(0.7, 1.4, 0.7);

  addMesh(group, new THREE.SphereGeometry(0.035, 10, 8), standard("#3a2a28", undefined, 0.4), 0.1, 1.64, 0.24);
  addMesh(group, new THREE.SphereGeometry(0.035, 10, 8), standard("#3a2a28", undefined, 0.4), 0.22, 1.64, 0.18);
  addMesh(group, new THREE.SphereGeometry(0.04, 10, 8), skinShade, 0.2, 1.56, 0.24);

  addMesh(group, new THREE.CylinderGeometry(0.07, 0.08, 0.12, 12), skin, 0.02, 1.36, 0);
  addMesh(group, new THREE.BoxGeometry(0.42, 0.46, 0.26), standard("#ffffff", textures.shirt, 0.78), 0.02, 1.1, 0);
  addMesh(group, new THREE.SphereGeometry(0.12, 12, 10), standard("#ffffff", textures.shirtLight, 0.76), -0.08, 1.18, 0.1);
  addMesh(group, new THREE.BoxGeometry(0.4, 0.16, 0.24), standard("#ffffff", textures.shorts, 0.8), 0.02, 0.82, 0);

  makeArm(group, -0.26, 1.24, 0.02, 0.18, true);
  makeArm(group, 0.28, 1.24, 0.04, -0.55, false);
  makeLeg(group, -0.1, skinShade);
  makeLeg(group, 0.14, skin);

  return group;
}

function makeArm(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  swing: number,
  far: boolean,
): void {
  const arm = new THREE.Group();
  arm.position.set(x, y, z);
  arm.rotation.z = far ? 0.18 : -0.12;
  arm.rotation.x = swing;
  const skin = standard("#ffffff", far ? textures.skinShade : textures.skin, 0.62);
  addMesh(arm, new THREE.SphereGeometry(0.08, 12, 10), standard("#ffffff", far ? textures.shirt : textures.shirtLight, 0.78), 0, -0.04, 0);
  addMesh(arm, new THREE.CylinderGeometry(0.045, 0.05, 0.28, 10), skin, 0, -0.22, 0);
  addMesh(arm, new THREE.SphereGeometry(0.055, 12, 10), skin, 0, -0.38, 0);
  if (!far) {
    addMesh(arm, new THREE.BoxGeometry(0.16, 0.1, 0.04), standard("#2b3348", undefined, 0.35, 0.2), 0.02, -0.38, 0.05);
    addMesh(arm, new THREE.BoxGeometry(0.11, 0.06, 0.02), standard("#7dffb3", undefined, 0.25, 0.1), 0.02, -0.38, 0.075, false);
    addMesh(arm, new THREE.SphereGeometry(0.05, 12, 10), skin, 0.02, -0.38, 0.05);
  }
  parent.add(arm);
}

function makeLeg(parent: THREE.Group, x: number, skin: THREE.Material): void {
  addMesh(parent, new THREE.CylinderGeometry(0.055, 0.06, 0.42, 12), skin, x, 0.5, 0);
  addMesh(parent, new THREE.CylinderGeometry(0.05, 0.055, 0.36, 12), skin, x, 0.2, 0.01);
  const foot = addMesh(parent, new THREE.SphereGeometry(0.07, 12, 10), skin, x, 0.05, 0.05);
  foot.scale.set(1, 0.55, 1.45);
}
