import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.152/build/three.module.js';

// =====================
// CONTAINER
// =====================
const container = document.getElementById('canvas-container');

// =====================
// SCENE + CAMERA + RENDERER
// =====================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

const camera = new THREE.PerspectiveCamera(
  75,
  container.clientWidth / container.clientHeight,
  0.1,
  1000
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.shadowMap.enabled = true;
container.appendChild(renderer.domElement);

//camera
const cameraSettings = {
  mode: "orbit", // orbit | static
  speed: 0.2,
  zoom: 5
};

// =====================
// TEXTURES
// =====================
const textureLoader = new THREE.TextureLoader();
const earthTexture = textureLoader.load('textures/earth.jpg');

// =====================
// EARTH
// =====================
const earth = new THREE.Mesh(
  new THREE.SphereGeometry(1, 64, 64),
  new THREE.MeshStandardMaterial({
    map: earthTexture,
    roughness: 0.8,
    metalness: 0.1
  })
);

earth.castShadow = true;
earth.receiveShadow = true;
scene.add(earth);

// =====================
// MOON
// =====================
const moon = new THREE.Mesh(
  new THREE.SphereGeometry(0.25, 32, 32),
  new THREE.MeshStandardMaterial({ color: 0xcccccc })
);

scene.add(moon);

// =====================
// STARS
// =====================
const stars = [];

for (let i = 0; i < 500; i++) {
  const star = new THREE.Mesh(
    new THREE.SphereGeometry(0.03, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );

  star.position.set(
    (Math.random() - 0.5) * 100,
    (Math.random() - 0.5) * 100,
    (Math.random() - 0.5) * 100
  );

  scene.add(star);
  stars.push(star);
}

// =====================
// LIGHTING
// =====================
const light = new THREE.PointLight(0xffffff, 2);
light.position.set(5, 5, 5);
light.castShadow = true;
scene.add(light);

const ambient = new THREE.AmbientLight(0x404040);
scene.add(ambient);

// =====================
// CAMERA POSITION
// =====================
camera.position.set(0, 0, 5);
camera.lookAt(0, 0, 0);

// =====================
// SETTINGS (GUI CONTROL STATE)
// =====================
const settings = {
  rotationSpeed: 0.01,
  moonSpeed: 1,
  earthScale: 2,
  showStars: true,
  nightMode: false,
  reset: () => resetScene()
};

// =====================
// EARTH SCALE INIT
// =====================
earth.scale.set(settings.earthScale, settings.earthScale, settings.earthScale);

// =====================
// GUI
// =====================
const gui = new lil.GUI({ autoPlace: false });
container.appendChild(gui.domElement);

gui.domElement.style.position = 'absolute';
gui.domElement.style.top = '20px';
gui.domElement.style.right = '20px';

// 🌍 EARTH
const earthFolder = gui.addFolder('🌍 EARTH SYSTEM');

earthFolder.add(settings, 'rotationSpeed', 0, 0.1).name('Spin Power');
earthFolder.add(settings, 'earthScale', 1, 5).name('Size').onChange(v => {
  earth.scale.set(v, v, v);
});

//camera
const camFolder = gui.addFolder('🎥 CAMERA CONTROL');
camFolder.add(cameraSettings, 'mode', ['orbit', 'static']).name('Mode');
camFolder.add(cameraSettings, 'speed', 0.1, 2).name('Speed');
camFolder.add(cameraSettings, 'zoom', 3, 10).name('Distance');

// 🌙 MOON
const orbitFolder = gui.addFolder('🌙 ORBIT SYSTEM');
orbitFolder.add(settings, 'moonSpeed', 0, 5).name('Orbit Speed');

// 🌌 ENVIRONMENT
const envFolder = gui.addFolder('🌌 ENVIRONMENT SYSTEM');

envFolder.add(settings, 'showStars').name('Star Field').onChange(v => {
  stars.forEach(s => s.visible = v);
});

envFolder.add(settings, 'nightMode').name('Night Mode').onChange(v => {
  scene.background = new THREE.Color(v ? 0x000010 : 0x87ceeb);
});

// 🔧 SYSTEM
const sysFolder = gui.addFolder('🔧 SYSTEM');
sysFolder.add(settings, 'reset').name('Reset Earth');

// =====================
// RESET FUNCTION
// =====================
function resetScene() {
  earth.position.set(0, 0, 0);
  earth.rotation.set(0, 0, 0);
  earth.scale.set(2, 2, 2);
}

// =====================
// ANIMATION LOOP
// =====================
function animate() {
  requestAnimationFrame(animate);

  // Earth rotation
  earth.rotation.x += settings.rotationSpeed;
  earth.rotation.y += settings.rotationSpeed;

  // Moon orbit
  const t = Date.now() * 0.001 * settings.moonSpeed;
  moon.position.x = Math.cos(t) * 5;
  moon.position.z = Math.sin(t) * 5;

  //camera
  if (cameraSettings.mode === "orbit") {
  const t = Date.now() * 0.0005 * cameraSettings.speed;

  camera.position.x = Math.cos(t) * cameraSettings.zoom;
  camera.position.z = Math.sin(t) * cameraSettings.zoom;
  camera.position.y = Math.sin(t * 0.5) * 2;

  camera.lookAt(0, 0, 0);
}

  renderer.render(scene, camera);
}

animate();

// =====================
// RESIZE HANDLER
// =====================
window.addEventListener('resize', () => {
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
});

// =====================
// KEY CONTROLS
// =====================
document.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowRight') earth.position.x += 0.1;
  if (event.key === 'ArrowLeft') earth.position.x -= 0.1;
});

// =====================
// MOUSE CONTROL
// =====================
container.addEventListener('mousemove', (event) => {
  const rect = container.getBoundingClientRect();

  const mouseX = ((event.clientX - rect.left) / container.clientWidth) * 2 - 1;
  const mouseY = -((event.clientY - rect.top) / container.clientHeight) * 2 + 1;

  earth.rotation.x = mouseY * 2;
  earth.rotation.y = mouseX * 2;
});