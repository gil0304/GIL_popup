import "./style.css";
import * as THREE from "three";

type FloatingLetter = {
  group: THREE.Group;
  basePosition: THREE.Vector3;
  orbitRadiusX: number;
  orbitRadiusZ: number;
  orbitSpeed: number;
  bobAmplitude: number;
  bobSpeed: number;
  bobOffset: number;
  phase: number;
};

type NebulaSprite = {
  sprite: THREE.Sprite;
  basePosition: THREE.Vector3;
  baseScale: number;
  driftAmplitude: number;
  driftSpeed: number;
  pulseOffset: number;
};

const canvas = document.querySelector<HTMLCanvasElement>("#scene");

if (!canvas) {
  throw new Error("Canvas element not found");
}

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.setClearColor(0x01030a, 1);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x01030a);
scene.fog = new THREE.FogExp2(0x030816, 0.04);

const camera = new THREE.PerspectiveCamera(
  34,
  window.innerWidth / window.innerHeight,
  0.1,
  150,
);
camera.position.set(0, 0.15, 9.4);

const ambientLight = new THREE.HemisphereLight(0xb6d4ff, 0x02050b, 1.4);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0xdbe9ff, 2.3);
keyLight.position.set(4.5, 3.8, 7.5);
scene.add(keyLight);

const fillLight = new THREE.PointLight(0x58b8ff, 22, 26, 2);
fillLight.position.set(-5.5, 1.5, 3.5);
scene.add(fillLight);

const rimLight = new THREE.PointLight(0xffb45e, 14, 24, 2);
rimLight.position.set(5.2, -1.2, 1.2);
scene.add(rimLight);

const backLight = new THREE.PointLight(0x5ef0ff, 8, 28, 2);
backLight.position.set(0, 0, -8);
scene.add(backLight);

const glowTexture = createGlowTexture();

const farStars = createStarField({
  count: 4200,
  minZ: -140,
  maxZ: -42,
  spreadX: 118,
  spreadY: 74,
  size: 0.16,
  opacity: 0.72,
  texture: glowTexture,
});
farStars.rotation.z = THREE.MathUtils.degToRad(8);
scene.add(farStars);

const midStars = createStarField({
  count: 1600,
  minZ: -82,
  maxZ: -18,
  spreadX: 72,
  spreadY: 42,
  size: 0.24,
  opacity: 0.84,
  texture: glowTexture,
});
midStars.rotation.z = THREE.MathUtils.degToRad(-6);
scene.add(midStars);

const nearStars = createStarField({
  count: 780,
  minZ: -34,
  maxZ: -8,
  spreadX: 40,
  spreadY: 26,
  size: 0.38,
  opacity: 0.94,
  texture: glowTexture,
});
scene.add(nearStars);

const foregroundStars = createStarField({
  count: 180,
  minZ: -12,
  maxZ: -4,
  spreadX: 20,
  spreadY: 14,
  size: 0.55,
  opacity: 0.98,
  texture: glowTexture,
});
scene.add(foregroundStars);

const nebulae: NebulaSprite[] = [
  createNebulaSprite(
    glowTexture,
    0x1b4cff,
    new THREE.Vector3(-8.5, 4.2, -24),
    22,
    0.22,
    0.18,
  ),
  createNebulaSprite(
    glowTexture,
    0x2ec5ff,
    new THREE.Vector3(8.8, -1.6, -20),
    18,
    0.18,
    0.22,
  ),
  createNebulaSprite(
    glowTexture,
    0xffb24d,
    new THREE.Vector3(5.2, 5.4, -18),
    12,
    0.12,
    0.3,
  ),
  createNebulaSprite(
    glowTexture,
    0x0f6cff,
    new THREE.Vector3(-2.6, -5.2, -16),
    16,
    0.16,
    0.26,
  ),
  createNebulaSprite(
    glowTexture,
    0x71d7ff,
    new THREE.Vector3(-11.8, -1.4, -28),
    20,
    0.14,
    0.14,
  ),
  createNebulaSprite(
    glowTexture,
    0x7f5bff,
    new THREE.Vector3(11.6, 4.8, -32),
    24,
    0.1,
    0.12,
  ),
];

const heroGroup = new THREE.Group();
scene.add(heroGroup);

const loader = new THREE.TextureLoader();
const maxPhotoWidth = 3.16;
const maxPhotoHeight = 4.12;
const framePaddingX = 0.39;
const framePaddingY = 0.43;
const photoTexture = loader.load("/gil.jpg", () => {
  applyPhotoLayout(photoTexture);
});
photoTexture.colorSpace = THREE.SRGBColorSpace;

const card = new THREE.Mesh(
  new THREE.BoxGeometry(
    maxPhotoWidth + framePaddingX,
    maxPhotoHeight + framePaddingY,
    0.16,
  ),
  new THREE.MeshPhysicalMaterial({
    color: 0x071321,
    metalness: 0.55,
    roughness: 0.22,
    clearcoat: 0.7,
    clearcoatRoughness: 0.14,
    emissive: 0x081627,
    emissiveIntensity: 0.7,
  }),
);
card.rotation.set(
  THREE.MathUtils.degToRad(-4),
  THREE.MathUtils.degToRad(8),
  THREE.MathUtils.degToRad(-1.5),
);
heroGroup.add(card);

const photo = new THREE.Mesh(
  new THREE.PlaneGeometry(maxPhotoWidth, maxPhotoHeight),
  new THREE.MeshBasicMaterial({
    map: photoTexture,
    toneMapped: false,
  }),
);
photo.position.set(0, 0, 0.085);
card.add(photo);

const glass = new THREE.Mesh(
  new THREE.PlaneGeometry(maxPhotoWidth, maxPhotoHeight),
  new THREE.MeshPhysicalMaterial({
    color: 0xd8ecff,
    transparent: true,
    opacity: 0.12,
    transmission: 0.45,
    roughness: 0.04,
    clearcoat: 0.82,
    clearcoatRoughness: 0.08,
  }),
);
glass.position.set(0, 0, 0.095);
card.add(glass);

const backPlate = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: glowTexture,
    color: 0x050913,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  }),
);
backPlate.position.set(0, 0.1, -2.1);
backPlate.scale.set(10.2, 10.2, 1);
scene.add(backPlate);

const aura = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: glowTexture,
    color: 0x143f8f,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }),
);
aura.position.set(0, 0.1, -1.8);
aura.scale.set(9.5, 9.5, 1);
scene.add(aura);

const letterMaterials = [
  new THREE.MeshPhysicalMaterial({
    color: 0x6fe7ff,
    emissive: 0x1b4f8f,
    emissiveIntensity: 1.15,
    metalness: 0.34,
    roughness: 0.18,
    clearcoat: 0.9,
  }),
  new THREE.MeshPhysicalMaterial({
    color: 0xe9f3ff,
    emissive: 0x315cc9,
    emissiveIntensity: 0.8,
    metalness: 0.24,
    roughness: 0.14,
    clearcoat: 0.85,
  }),
  new THREE.MeshPhysicalMaterial({
    color: 0xffc86e,
    emissive: 0x7c4519,
    emissiveIntensity: 0.9,
    metalness: 0.28,
    roughness: 0.18,
    clearcoat: 0.82,
  }),
];

const floatingLetters: FloatingLetter[] = [
  buildFloatingLetter(
    "G",
    new THREE.Vector3(-3.02, 1.08, 0.82),
    0.34,
    0.26,
    0.2,
    0.42,
    0.68,
    letterMaterials[0],
  ),
  buildFloatingLetter(
    "I",
    new THREE.Vector3(2.34, 1.22, -0.28),
    0.26,
    0.22,
    0.18,
    -0.38,
    0.58,
    letterMaterials[1],
  ),
  buildFloatingLetter(
    "L",
    new THREE.Vector3(3.18, -1.2, 0.18),
    0.3,
    0.24,
    0.18,
    0.34,
    0.62,
    letterMaterials[2],
  ),
];

for (const letter of floatingLetters) {
  scene.add(letter.group);
}

const clock = new THREE.Clock();

function animate() {
  const elapsed = clock.getElapsedTime();

  heroGroup.position.y = Math.sin(elapsed * 0.36) * 0.08;
  heroGroup.position.x = Math.sin(elapsed * 0.22) * 0.05;
  heroGroup.position.z = Math.sin(elapsed * 0.42) * 0.12;

  aura.material.opacity = 0.24 + Math.sin(elapsed * 0.8) * 0.05;

  farStars.rotation.y = elapsed * 0.006;
  farStars.rotation.x = Math.sin(elapsed * 0.035) * 0.025;
  midStars.rotation.y = -elapsed * 0.011;
  midStars.rotation.x = Math.cos(elapsed * 0.05) * 0.02;
  nearStars.rotation.y = -elapsed * 0.018;
  nearStars.rotation.z = Math.sin(elapsed * 0.08) * 0.02;
  foregroundStars.rotation.y = elapsed * 0.026;
  foregroundStars.rotation.x = Math.sin(elapsed * 0.09) * 0.02;

  for (const nebula of nebulae) {
    nebula.sprite.position.x =
      nebula.basePosition.x +
      Math.sin(elapsed * nebula.driftSpeed + nebula.pulseOffset) *
        nebula.driftAmplitude;
    nebula.sprite.position.y =
      nebula.basePosition.y +
      Math.cos(elapsed * nebula.driftSpeed * 0.8 + nebula.pulseOffset) *
        nebula.driftAmplitude;
    const pulse =
      1 +
      Math.sin(elapsed * nebula.driftSpeed * 1.2 + nebula.pulseOffset) * 0.06;
    nebula.sprite.scale.setScalar(nebula.baseScale * pulse);
  }

  floatingLetters.forEach((letter) => updateFloatingLetter(letter, elapsed));

  renderer.render(scene, camera);
  window.requestAnimationFrame(animate);
}

function resize() {
  const { innerWidth, innerHeight } = window;
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
}

window.addEventListener("resize", resize);
resize();
animate();

applyPhotoLayout(photoTexture);

function buildFloatingLetter(
  glyph: "G" | "I" | "L",
  position: THREE.Vector3,
  orbitRadiusX: number,
  orbitRadiusZ: number,
  bobAmplitude: number,
  orbitSpeed: number,
  scale: number,
  material: THREE.Material,
): FloatingLetter {
  const group = new THREE.Group();
  group.position.copy(position);
  group.scale.setScalar(scale);

  const geometry = createGlyphGroup(glyph, material);
  group.add(geometry);

  return {
    group,
    basePosition: position.clone(),
    orbitRadiusX,
    orbitRadiusZ,
    orbitSpeed,
    bobAmplitude,
    bobSpeed: 1.2 + bobAmplitude * 0.8,
    bobOffset: Math.random() * Math.PI * 2,
    phase: Math.random() * Math.PI * 2,
  };
}

function updateFloatingLetter(letter: FloatingLetter, elapsed: number) {
  const orbitAngle = elapsed * letter.orbitSpeed + letter.phase;
  const x = letter.basePosition.x + Math.cos(orbitAngle) * letter.orbitRadiusX;
  const y =
    letter.basePosition.y +
    Math.sin(elapsed * letter.bobSpeed + letter.bobOffset) *
      letter.bobAmplitude;
  const z = letter.basePosition.z + Math.sin(orbitAngle) * letter.orbitRadiusZ;

  letter.group.position.set(x, y, z);
  letter.group.rotation.set(0, 0, 0);
}

function applyPhotoLayout(texture: THREE.Texture) {
  const image = texture.image as
    | {
        width?: number;
        height?: number;
        naturalWidth?: number;
        naturalHeight?: number;
      }
    | undefined;

  if (!image) {
    return;
  }

  const imageWidth = image.naturalWidth ?? image.width ?? 1;
  const imageHeight = image.naturalHeight ?? image.height ?? 1;

  if (imageWidth <= 0 || imageHeight <= 0) {
    return;
  }

  const aspect = imageWidth / imageHeight;
  let photoWidth = maxPhotoWidth;
  let photoHeight = photoWidth / aspect;

  if (photoHeight > maxPhotoHeight) {
    photoHeight = maxPhotoHeight;
    photoWidth = photoHeight * aspect;
  }

  card.geometry.dispose();
  card.geometry = new THREE.BoxGeometry(
    photoWidth + framePaddingX,
    photoHeight + framePaddingY,
    0.16,
  );

  photo.geometry.dispose();
  photo.geometry = new THREE.PlaneGeometry(photoWidth, photoHeight);

  glass.geometry.dispose();
  glass.geometry = new THREE.PlaneGeometry(photoWidth, photoHeight);
}

function createGlyphGroup(glyph: "G" | "I" | "L", material: THREE.Material) {
  const group = new THREE.Group();
  const depth = 0.42;
  const addBlock = (width: number, height: number, x: number, y: number) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      material,
    );
    mesh.position.set(x, y, 0);
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    group.add(mesh);

    const edge = new THREE.LineSegments(
      new THREE.EdgesGeometry(mesh.geometry),
      new THREE.LineBasicMaterial({
        color: 0xeef8ff,
        transparent: true,
        opacity: 0.28,
      }),
    );
    mesh.add(edge);
  };

  if (glyph === "G") {
    addBlock(0.42, 2.48, -0.86, 0);
    addBlock(1.78, 0.42, -0.02, 1.04);
    addBlock(1.78, 0.42, -0.02, -1.04);
    addBlock(1.04, 0.42, 0.34, -0.08);
    addBlock(0.42, 1.06, 0.82, -0.5);
  }

  if (glyph === "I") {
    addBlock(1.84, 0.42, 0, 1.08);
    addBlock(0.48, 2.42, 0, 0);
    addBlock(1.84, 0.42, 0, -1.08);
  }

  if (glyph === "L") {
    addBlock(0.46, 2.5, -0.56, 0);
    addBlock(1.96, 0.44, 0.18, -1.04);
  }
  return group;
}

function createGlowTexture() {
  const size = 128;
  const glowCanvas = document.createElement("canvas");
  glowCanvas.width = size;
  glowCanvas.height = size;

  const context = glowCanvas.getContext("2d");

  if (!context) {
    throw new Error("2D context not available");
  }

  const gradient = context.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.16, "rgba(255,255,255,0.95)");
  gradient.addColorStop(0.42, "rgba(255,255,255,0.26)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");

  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(glowCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  return texture;
}

function createStarField({
  count,
  minZ,
  maxZ,
  spreadX,
  spreadY,
  size,
  opacity,
  texture,
}: {
  count: number;
  minZ: number;
  maxZ: number;
  spreadX: number;
  spreadY: number;
  size: number;
  opacity: number;
  texture: THREE.Texture;
}) {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const starColors = [
    new THREE.Color(0xffffff),
    new THREE.Color(0x8dc8ff),
    new THREE.Color(0xc7deff),
    new THREE.Color(0xffe3a8),
  ];

  for (let index = 0; index < count; index += 1) {
    const stride = index * 3;
    const x = THREE.MathUtils.randFloatSpread(spreadX);
    const y = THREE.MathUtils.randFloatSpread(spreadY);
    const z = THREE.MathUtils.lerp(minZ, maxZ, Math.random());

    positions[stride] = x;
    positions[stride + 1] = y;
    positions[stride + 2] = z;

    const color = starColors[Math.floor(Math.random() * starColors.length)];
    const intensity = 0.55 + Math.random() * 0.45;
    colors[stride] = color.r * intensity;
    colors[stride + 1] = color.g * intensity;
    colors[stride + 2] = color.b * intensity;
  }

  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  return new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      size,
      map: texture,
      alphaMap: texture,
      transparent: true,
      opacity,
      depthWrite: false,
      sizeAttenuation: true,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
    }),
  );
}

function createNebulaSprite(
  texture: THREE.Texture,
  color: number,
  position: THREE.Vector3,
  scale: number,
  opacity: number,
  driftSpeed: number,
) {
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: texture,
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );

  sprite.position.copy(position);
  sprite.scale.set(scale, scale, 1);
  scene.add(sprite);

  return {
    sprite,
    basePosition: position.clone(),
    baseScale: scale,
    driftAmplitude: scale * 0.025,
    driftSpeed,
    pulseOffset: Math.random() * Math.PI * 2,
  };
}
