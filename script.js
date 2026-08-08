import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://unpkg.com/three@0.160.0/examples/jsm/controls/OrbitControls.js';

const container = document.getElementById('scene');

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x050816, 0.05);

const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 100);
camera.position.set(0, 0.2, 4.3);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enableZoom = false;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.55;
controls.target.set(0, 0.1, 0);

const group = new THREE.Group();
scene.add(group);

const ambient = new THREE.HemisphereLight(0xbfefff, 0x050816, 1.3);
scene.add(ambient);

const keyLight = new THREE.PointLight(0x74f0ff, 24, 20, 2);
keyLight.position.set(3, 2.2, 3);
scene.add(keyLight);

const rimLight = new THREE.PointLight(0xb088ff, 18, 20, 2);
rimLight.position.set(-3, 1.2, -2.6);
scene.add(rimLight);

const floor = new THREE.Mesh(
  new THREE.CylinderGeometry(2.3, 2.75, 0.16, 72),
  new THREE.MeshPhysicalMaterial({
    color: 0x050816,
    roughness: 0.3,
    metalness: 0.25,
    clearcoat: 1,
    clearcoatRoughness: 0.16,
  })
);
floor.position.y = -1.35;
scene.add(floor);

const video = document.createElement('video');
video.src = 'assets/1407955.mp4';
video.loop = true;
video.muted = true;
video.playsInline = true;
video.autoplay = true;
video.setAttribute('playsinline', 'true');
video.play().catch(() => {});

const texture = new THREE.VideoTexture(video);
texture.colorSpace = THREE.SRGBColorSpace;
texture.minFilter = THREE.LinearFilter;
texture.magFilter = THREE.LinearFilter;

const videoMaterial = new THREE.MeshPhysicalMaterial({
  map: texture,
  color: 0xffffff,
  emissive: 0x0a1b36,
  emissiveIntensity: 0.1,
  roughness: 0.16,
  metalness: 0.04,
  clearcoat: 1,
  clearcoatRoughness: 0.1,
  sheen: 0.8,
  sheenColor: new THREE.Color(0x9ddcff),
});

const mediaSphere = new THREE.Mesh(new THREE.SphereGeometry(1.1, 72, 72), videoMaterial);
mediaSphere.position.y = 0.15;
group.add(mediaSphere);

const glowSphere = new THREE.Mesh(
  new THREE.SphereGeometry(1.3, 36, 36),
  new THREE.MeshBasicMaterial({ color: 0x74f0ff, transparent: true, opacity: 0.08 })
);
glowSphere.position.y = 0.15;
group.add(glowSphere);

const ring = new THREE.Mesh(
  new THREE.TorusGeometry(1.6, 0.03, 14, 180),
  new THREE.MeshBasicMaterial({ color: 0x9ddcff, transparent: true, opacity: 0.7 })
);
ring.rotation.x = Math.PI / 2;
group.add(ring);

const particleGeometry = new THREE.BufferGeometry();
const particleCount = 900;
const positions = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount; i += 1) {
  const radius = 2.2 + Math.random() * 1.2;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
  positions[i * 3 + 1] = radius * Math.cos(phi) * 0.7 + 0.35;
  positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
}
particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const particles = new THREE.Points(
  particleGeometry,
  new THREE.PointsMaterial({ color: 0x9ddcff, size: 0.008, transparent: true, opacity: 0.8, depthWrite: false })
);
scene.add(particles);

const clock = new THREE.Clock();
const mouse = new THREE.Vector2(0, 0);

container.addEventListener('pointermove', (event) => {
  const rect = container.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;
  mouse.set((x - 0.5) * 0.25, (0.5 - y) * 0.25);
});

window.addEventListener('resize', () => {
  const width = container.clientWidth;
  const height = container.clientHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
});

function animate() {
  const elapsed = clock.getElapsedTime();

  mediaSphere.rotation.y = elapsed * 0.45;
  glowSphere.rotation.x = elapsed * 0.14;
  ring.rotation.z = elapsed * 0.22;
  group.rotation.y = elapsed * 0.15 + mouse.x * 0.1;
  group.position.y = Math.sin(elapsed * 0.85) * 0.08 + 0.15;

  camera.position.x = mouse.x * 0.8 + Math.sin(elapsed * 0.35) * 0.1;
  camera.position.y = 0.2 + mouse.y * 0.3 + Math.sin(elapsed * 0.6) * 0.05;
  camera.lookAt(0, 0.2, 0);
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

animate();
