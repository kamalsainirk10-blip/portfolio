import * as THREE from 'three';

export function initThreeBackground(container) {
  if (!container) return () => {};

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x17130a, 0.045);

  const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.z = 12;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  // Warm Golden Grove Lighting
  const ambientLight = new THREE.AmbientLight(0xf5efd8, 0.6);
  scene.add(ambientLight);

  const goldLight = new THREE.PointLight(0xb69a67, 2.5, 40);
  goldLight.position.set(6, 6, 8);
  scene.add(goldLight);

  const warmLight = new THREE.PointLight(0xff7a1a, 2.2, 35);
  warmLight.position.set(-7, -4, 6);
  scene.add(warmLight);

  // Floating 3D Geometric Objects
  const shapes = [];
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xb69a67,
    metalness: 0.65,
    roughness: 0.25,
    wireframe: true,
    transparent: true,
    opacity: 0.38
  });

  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0x7a6640,
    metalness: 0.5,
    roughness: 0.35,
    transparent: true,
    opacity: 0.28
  });

  const icosa = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6, 1), goldMat);
  icosa.position.set(4.5, 1.2, -2);
  scene.add(icosa);
  shapes.push({ mesh: icosa, rx: 0.0025, ry: 0.0035, floatSpeed: 0.8, baseY: 1.2 });

  const torus = new THREE.Mesh(new THREE.TorusKnotGeometry(1.4, 0.38, 90, 16), goldMat);
  torus.position.set(-5.2, -1.8, -3);
  scene.add(torus);
  shapes.push({ mesh: torus, rx: 0.003, ry: 0.002, floatSpeed: 1.1, baseY: -1.8 });

  const octa = new THREE.Mesh(new THREE.OctahedronGeometry(1.5, 0), bronzeMat);
  octa.position.set(0.5, -3.5, -4);
  scene.add(octa);
  shapes.push({ mesh: octa, rx: 0.002, ry: 0.004, floatSpeed: 0.9, baseY: -3.5 });

  // Sunlit Golden Dust Particles
  const particleCount = 260;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 32;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 22;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 18 - 2;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0xdcc89a,
    size: 0.08,
    transparent: true,
    opacity: 0.65
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  let mouseX = 0;
  let mouseY = 0;
  const onMouseMove = (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  };
  window.addEventListener('mousemove', onMouseMove);

  const onResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };
  window.addEventListener('resize', onResize);

  let animId;
  const clock = new THREE.Clock();
  const animate = () => {
    animId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    shapes.forEach((item) => {
      item.mesh.rotation.x += item.rx;
      item.mesh.rotation.y += item.ry;
      item.mesh.position.y = item.baseY + Math.sin(t * item.floatSpeed) * 0.35;
    });

    particles.rotation.y = t * 0.025;
    camera.position.x += (mouseX * 1.1 - camera.position.x) * 0.04;
    camera.position.y += (-mouseY * 0.8 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  };
  animate();

  return () => {
    cancelAnimationFrame(animId);
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('resize', onResize);
    renderer.dispose();
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  };
}
