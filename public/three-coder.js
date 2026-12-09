import * as THREE from 'three';

export function initCodingHuman(container) {
  if (!container) return () => {};

  const width = container.clientWidth || 380;
  const height = container.clientHeight || 300;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
  camera.position.set(0, 1.85, 3.6);
  camera.lookAt(0, 0.72, 0);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  // Lighting
  const ambient = new THREE.AmbientLight(0xf5efd8, 0.9);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.5);
  keyLight.position.set(3, 5, 4);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xff7a1a, 0.85);
  rimLight.position.set(-3, 3, -3);
  scene.add(rimLight);

  const screenGlow = new THREE.PointLight(0xff7a1a, 1.8, 4.5);
  screenGlow.position.set(0, 0.82, 0.35);
  scene.add(screenGlow);

  // Realistic Materials
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd8a17a, roughness: 0.52 });
  const lipMat = new THREE.MeshStandardMaterial({ color: 0xb06d57, roughness: 0.6 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1c1612, roughness: 0.65 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0x3b2f1c, roughness: 0.7 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e1a14, roughness: 0.8 });
  const deskMat = new THREE.MeshStandardMaterial({ color: 0x2a2214, roughness: 0.4, metalness: 0.15 });

  // MacBook Air Aluminum Materials
  const macAluminum = new THREE.MeshStandardMaterial({
    color: 0xc8ccd0,
    metalness: 0.85,
    roughness: 0.22
  });
  const macDark = new THREE.MeshStandardMaterial({ color: 0x161618, roughness: 0.5 });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0xff7a1a,
    emissive: 0xff7a1a,
    emissiveIntensity: 0.55
  });

  const root = new THREE.Group();
  root.rotation.y = -0.4;
  scene.add(root);

  // Desk
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 1.15), deskMat);
  deskTop.position.set(0, 0.45, 0.35);
  root.add(deskTop);

  // MacBook Air
  const macbook = new THREE.Group();
  macbook.position.set(0, 0.49, 0.32);
  root.add(macbook);

  // MacBook Air Base
  const macBase = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.022, 0.56), macAluminum);
  macBase.position.set(0, 0.011, 0);
  macbook.add(macBase);

  // Trackpad (closest to human at -z)
  const trackpad = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.004, 0.17),
    new THREE.MeshStandardMaterial({ color: 0xb4b8bc, metalness: 0.8, roughness: 0.25 })
  );
  trackpad.position.set(0, 0.023, -0.16);
  macbook.add(trackpad);

  // Individual Animated Keyboard Keys
  const keys = [];
  const rows = 4;
  const cols = 12;
  const keyBaseY = 0.025;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const keyMat = new THREE.MeshStandardMaterial({
        color: 0x1c1d20,
        roughness: 0.4,
        emissive: 0xff7a1a,
        emissiveIntensity: 0
      });
      const keyMesh = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.01, 0.042), keyMat);
      const kx = (c - (cols - 1) / 2) * 0.056;
      const kz = -0.02 + r * 0.054;
      keyMesh.position.set(kx, keyBaseY, kz);
      macbook.add(keyMesh);
      keys.push({ mesh: keyMesh, mat: keyMat, phase: r * 3.1 + c * 1.7 });
    }
  }

  // MacBook Air Lid / Screen (hinged at +z far edge, facing -z toward human)
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.022, 0.27);
  lidGroup.rotation.x = 0.28; // tilted back ~106 degrees, facing the human
  macbook.add(lidGroup);

  const lidBack = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.54, 0.014), macAluminum);
  lidBack.position.set(0, 0.27, 0);
  lidGroup.add(lidBack);

  // Subtle glowing emblem on back of MacBook Air (+z side)
  const backLogo = new THREE.Mesh(
    new THREE.CircleGeometry(0.038, 24),
    new THREE.MeshBasicMaterial({ color: 0xf5efd8 })
  );
  backLogo.position.set(0, 0.28, 0.008);
  lidGroup.add(backLogo);

  // Screen Bezel & Display (-z side, facing the human)
  const bezel = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.5), macDark);
  bezel.position.set(0, 0.27, -0.008);
  bezel.rotation.y = Math.PI;
  lidGroup.add(bezel);

  const display = new THREE.Mesh(
    new THREE.PlaneGeometry(0.75, 0.45),
    new THREE.MeshBasicMaterial({ color: 0x14110a })
  );
  display.position.set(0, 0.27, -0.009);
  display.rotation.y = Math.PI;
  lidGroup.add(display);

  // Glowing Code Editor Lines on MacBook Air Screen
  for (let i = 0; i < 6; i++) {
    const lineW = 0.22 + ((i * 7) % 4) * 0.11;
    const codeLine = new THREE.Mesh(
      new THREE.PlaneGeometry(lineW, 0.024),
      i % 2 === 0 ? accentMat : new THREE.MeshBasicMaterial({ color: 0xdcc89a })
    );
    codeLine.position.set(0.18 - lineW / 2, 0.42 - i * 0.055, -0.011);
    codeLine.rotation.y = Math.PI;
    lidGroup.add(codeLine);
  }

  // Chair
  const chairSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 24), deskMat);
  chairSeat.position.set(0, 0.2, -0.45);
  root.add(chairSeat);

  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.7, 0.08), deskMat);
  chairBack.position.set(0, 0.58, -0.72);
  root.add(chairBack);

  // Realistic Human (Man Coding)
  const human = new THREE.Group();
  human.position.set(0, 0.24, -0.42);
  root.add(human);

  // Legs (sitting)
  [-0.13, 0.13].forEach((x) => {
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.34, 8, 16), pantsMat);
    thigh.rotation.x = Math.PI / 2;
    thigh.position.set(x, 0.06, 0.22);
    human.add(thigh);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.34, 8, 16), pantsMat);
    shin.position.set(x, -0.14, 0.42);
    human.add(shin);
  });

  // Torso (Fitted Shirt)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.35, 10, 20), shirtMat);
  torso.scale.set(1.12, 1, 0.7);
  torso.position.set(0, 0.36, 0);
  torso.rotation.x = 0.14;
  human.add(torso);

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.068, 0.13, 16), skinMat);
  neck.position.set(0, 0.64, 0.03);
  human.add(neck);

  // Realistic Head Group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.81, 0.06);
  human.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.165, 24, 24), skinMat);
  head.scale.set(0.9, 1.08, 0.95);
  headGroup.add(head);

  // Ears
  [-0.15, 0.15].forEach((x) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), skinMat);
    ear.scale.set(0.5, 1.1, 0.7);
    ear.position.set(x, -0.01, 0);
    headGroup.add(ear);
  });

  // Realistic Eyes & Eyebrows
  const scleraMat = new THREE.MeshBasicMaterial({ color: 0xfafafa });
  const irisMat = new THREE.MeshBasicMaterial({ color: 0x3b2a1a });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x111111 });

  [-0.055, 0.055].forEach((x) => {
    const eye = new THREE.Group();
    eye.position.set(x, 0.018, 0.142);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 12), scleraMat);
    sclera.scale.set(1.15, 0.75, 0.45);
    eye.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 12), irisMat);
    iris.position.set(0, 0, 0.006);
    eye.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 8), pupilMat);
    pupil.position.set(0, 0, 0.01);
    eye.add(pupil);

    headGroup.add(eye);

    // Eyebrow
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.01, 0.015), hairMat);
    brow.position.set(x, 0.048, 0.145);
    headGroup.add(brow);
  });

  // Nose & Lips
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.045, 8), skinMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, -0.018, 0.16);
  headGroup.add(nose);

  const lips = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.012, 0.015), lipMat);
  lips.position.set(0, -0.068, 0.145);
  headGroup.add(lips);

  // Natural Hair
  const hairTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.172, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairTop.scale.set(0.92, 1.06, 0.98);
  hairTop.rotation.x = -0.2;
  hairTop.position.set(0, 0.018, -0.01);
  headGroup.add(hairTop);

  // Glasses (sleek dark frames)
  const glassFrameMat = new THREE.MeshStandardMaterial({ color: 0x181614, metalness: 0.6, roughness: 0.3 });
  [-0.055, 0.055].forEach((x) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.004, 8, 20), glassFrameMat);
    rim.position.set(x, 0.016, 0.155);
    headGroup.add(rim);
  });
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.006, 0.006), glassFrameMat);
  bridge.position.set(0, 0.02, 0.155);
  headGroup.add(bridge);

  // Over-ear Headphones
  const hpBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.175, 0.014, 10, 24, Math.PI),
    glassFrameMat
  );
  hpBand.position.set(0, 0.03, -0.01);
  headGroup.add(hpBand);

  [-0.17, 0.17].forEach((x) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.032, 18), glassFrameMat);
    cup.rotation.z = Math.PI / 2;
    cup.position.set(x, 0.0, -0.01);
    headGroup.add(cup);
  });

  // Hoodie Collar / Hood behind neck
  const hood = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.05, 10, 20), shirtMat);
  hood.rotation.x = Math.PI / 2.3;
  hood.position.set(0, 0.58, -0.04);
  human.add(hood);

  // Articulated Arms & Hands over MacBook Air Keyboard
  function createArm(xOffset) {
    const armGroup = new THREE.Group();
    armGroup.position.set(xOffset, 0.54, 0.04);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.22, 8, 12), shirtMat);
    upperArm.position.set(0, -0.12, 0.06);
    upperArm.rotation.x = -0.55;
    armGroup.add(upperArm);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.22, 8, 12), skinMat);
    forearm.rotation.x = Math.PI / 2;
    forearm.position.set(0, -0.22, 0.28);
    armGroup.add(forearm);

    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.025, 0.09), skinMat);
    hand.position.set(0, -0.22, 0.42);
    armGroup.add(hand);

    // Subtle Fingers
    for (let f = -1; f <= 1; f++) {
      const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.035, 4, 8), skinMat);
      finger.rotation.x = Math.PI / 2.2;
      finger.position.set(f * 0.02, -0.225, 0.48);
      armGroup.add(finger);
    }

    human.add(armGroup);
    return armGroup;
  }

  const leftArm = createArm(-0.27);
  const rightArm = createArm(0.27);

  // Full 360-degree Drag-to-Rotate Controls
  let isDragging = false;
  let prevX = 0;
  let targetRotY = -0.4;

  const onPointerDown = (e) => {
    isDragging = true;
    prevX = e.clientX;
    container.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    if (!isDragging) return;
    const dx = e.clientX - prevX;
    prevX = e.clientX;
    targetRotY += dx * 0.012;
  };

  const onPointerUp = (e) => {
    isDragging = false;
    container.releasePointerCapture?.(e.pointerId);
  };

  container.addEventListener('pointerdown', onPointerDown);
  container.addEventListener('pointermove', onPointerMove);
  container.addEventListener('pointerup', onPointerUp);
  container.addEventListener('pointerleave', onPointerUp);

  const onResize = () => {
    if (!container.clientWidth || !container.clientHeight) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  };
  window.addEventListener('resize', onResize);

  let animId;
  const clock = new THREE.Clock();
  const animate = () => {
    animId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Typing motion on arms
    leftArm.rotation.x = Math.sin(t * 14) * 0.08;
    rightArm.rotation.x = Math.cos(t * 14 + 0.9) * 0.08;

    // Individual MacBook Air keyboard key press + glow animation
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const wave = Math.sin(t * 12 + k.phase);
      if (wave > 0.85) {
        k.mesh.position.y = keyBaseY - 0.005;
        k.mat.emissiveIntensity = 0.8;
      } else {
        k.mesh.position.y = keyBaseY;
        k.mat.emissiveIntensity = 0;
      }
    }

    // Subtle head nod & breathing
    headGroup.rotation.x = 0.1 + Math.sin(t * 2.1) * 0.035;
    torso.position.y = 0.36 + Math.sin(t * 2.1) * 0.008;

    // Smooth 360 rotation
    root.rotation.y += (targetRotY - root.rotation.y) * 0.1;

    renderer.render(scene, camera);
  };
  animate();

  return () => {
    cancelAnimationFrame(animId);
    container.removeEventListener('pointerdown', onPointerDown);
    container.removeEventListener('pointermove', onPointerMove);
    container.removeEventListener('pointerup', onPointerUp);
    container.removeEventListener('pointerleave', onPointerUp);
    window.removeEventListener('resize', onResize);
    renderer.dispose();
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  };
}
