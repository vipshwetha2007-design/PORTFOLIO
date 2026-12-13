import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  createBrushedMetalBumpTexture,
  createStudioRenderer,
  disposeSceneResources,
  scheduleNextFrame,
} from './webglUtils';

const _dummy = new THREE.Object3D();
const _targetCam = new THREE.Vector3();

/**
 * Builds a composite multi-part sculptural orbital AI core (8 distinct machined parts)
 * with varied PBR roughness/metalness so specular reflections read crisply.
 */
function buildSculpturalOrbitalRig(bumpTex: THREE.CanvasTexture): {
  group: THREE.Group;
  outerRing: THREE.Group;
  innerRing: THREE.Group;
  satelliteA: THREE.Group;
  satelliteB: THREE.Group;
} {
  const group = new THREE.Group();

  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0xc2d0dc,
    metalness: 0.92,
    roughness: 0.2,
    bumpMap: bumpTex,
    bumpScale: 0.015,
  });

  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x161920,
    metalness: 0.35,
    roughness: 0.68,
  });

  const magentaAccentMat = new THREE.MeshStandardMaterial({
    color: 0xb600a8,
    emissive: 0x5c0056,
    emissiveIntensity: 0.65,
    metalness: 0.78,
    roughness: 0.18,
  });

  const copperAccentMat = new THREE.MeshStandardMaterial({
    color: 0xd96b27,
    emissive: 0x451b06,
    emissiveIntensity: 0.45,
    metalness: 0.88,
    roughness: 0.24,
  });

  // Outer machined gimbal ring assembly (primary silhouette + 4 anchor collars)
  const outerRing = new THREE.Group();
  const mainTorus = new THREE.Mesh(
    new THREE.TorusGeometry(2.92, 0.052, 20, 88),
    titaniumMat,
  );
  outerRing.add(mainTorus);

  const outerBevelRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.08, 0.018, 12, 88),
    obsidianMat,
  );
  outerRing.add(outerBevelRing);

  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.1, 0.24, 12),
      i % 2 === 0 ? magentaAccentMat : copperAccentMat,
    );
    collar.position.set(Math.cos(angle) * 2.92, Math.sin(angle) * 2.92, 0);
    collar.rotation.z = angle;
    outerRing.add(collar);
  }
  outerRing.rotation.set(0.32, -0.25, 0.12);
  group.add(outerRing);

  // Inner counter-rotating orbital ring with recessed track
  const innerRing = new THREE.Group();
  const innerTorus = new THREE.Mesh(
    new THREE.TorusGeometry(2.3, 0.034, 16, 72),
    obsidianMat,
  );
  const innerTrim = new THREE.Mesh(
    new THREE.TorusGeometry(2.22, 0.015, 12, 72),
    titaniumMat,
  );
  innerRing.add(innerTorus, innerTrim);
  innerRing.rotation.set(-0.48, 0.35, -0.2);
  group.add(innerRing);

  // Left flanking composite 3D polyhedron sculpture (4 parts)
  const satelliteA = new THREE.Group();
  const coreA = new THREE.Mesh(new THREE.OctahedronGeometry(0.58, 0), obsidianMat);
  const cageA = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.7, 0),
    new THREE.MeshStandardMaterial({
      color: 0xbbccd7,
      metalness: 0.85,
      roughness: 0.22,
      wireframe: true,
    }),
  );
  const haloA = new THREE.Mesh(
    new THREE.TorusGeometry(0.88, 0.024, 12, 48),
    magentaAccentMat,
  );
  haloA.rotation.x = Math.PI / 2.6;
  const pinA = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.45, 12), titaniumMat);
  satelliteA.add(coreA, cageA, haloA, pinA);
  satelliteA.position.set(-4.55, 0.45, -0.7);
  group.add(satelliteA);

  // Right flanking composite 3D architectural prism assembly (5 parts)
  const satelliteB = new THREE.Group();
  const hubB = new THREE.Mesh(new THREE.DodecahedronGeometry(0.52, 0), titaniumMat);
  const shellB = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.64, 0.042, 64, 10, 2, 3),
    obsidianMat,
  );
  const bandB = new THREE.Mesh(
    new THREE.TorusGeometry(0.86, 0.022, 12, 48),
    copperAccentMat,
  );
  bandB.rotation.y = Math.PI / 3;
  const finTop = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.38, 6), magentaAccentMat);
  finTop.position.y = 0.8;
  const finBot = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.38, 6), magentaAccentMat);
  finBot.position.y = -0.8;
  finBot.rotation.z = Math.PI;
  satelliteB.add(hubB, shellB, bandB, finTop, finBot);
  satelliteB.position.set(4.55, -0.4, -0.5);
  group.add(satelliteB);

  // Position orbital halo slightly lower so it frames the portrait cleanly below the navbar
  group.position.set(0, -0.55, 0);

  return { group, outerRing, innerRing, satelliteA, satelliteB };
}

export function Hero3DScene() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let isVisible = true;
    const frameHandle = { current: 0 };

    let renderer: THREE.WebGLRenderer;
    let envTexture: THREE.Texture;
    let isSoftwareGl: boolean;

    try {
      const bundle = createStudioRenderer(container, true);
      renderer = bundle.renderer;
      envTexture = bundle.envTexture;
      isSoftwareGl = bundle.isSoftwareGl;
    } catch {
      setWebglFailed(true);
      return;
    }

    const scene = new THREE.Scene();
    scene.environment = envTexture;
    scene.fog = new THREE.FogExp2(0x0c0c0c, 0.052);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(0, 0.15, 9.6);

    // 3-point warm/cool studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0x9fb8d4, 0x1a1026, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1e0, 1.9);
    keyLight.position.set(6, 7, 8);
    scene.add(keyLight);

    const rimMagenta = new THREE.PointLight(0xb600a8, 12, 18, 1.7);
    rimMagenta.position.set(-5.2, 2.2, 2.5);
    scene.add(rimMagenta);

    const rimWarm = new THREE.PointLight(0xbe4c00, 10, 18, 1.7);
    rimWarm.position.set(5.2, -1.8, 3.0);
    scene.add(rimWarm);

    const bumpTex = createBrushedMetalBumpTexture();
    const rig = buildSculpturalOrbitalRig(bumpTex);
    scene.add(rig.group);

    // Instanced orbital neural data nodes (72 instances in 1 draw call)
    const nodeCount = 72;
    const nodeGeo = new THREE.OctahedronGeometry(0.055, 0);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xd7e2ea,
      metalness: 0.7,
      roughness: 0.25,
    });
    const instancedNodes = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    instancedNodes.frustumCulled = false;

    const nodeSeeds = Array.from({ length: nodeCount }, (_, idx) => {
      const phi = Math.acos(1 - (2 * (idx + 0.5)) / nodeCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * idx;
      const radius = 3.8 + (idx % 5) * 0.65;
      const scale = 0.65 + (idx % 4) * 0.28;
      return { phi, theta, radius, scale, speed: 0.08 + (idx % 7) * 0.015 };
    });

    const palette = [
      new THREE.Color(0xbbccd7),
      new THREE.Color(0xb600a8),
      new THREE.Color(0x7621b0),
      new THREE.Color(0xbe4c00),
    ];
    for (let i = 0; i < nodeCount; i++) {
      instancedNodes.setColorAt(i, palette[i % palette.length]);
    }
    if (instancedNodes.instanceColor) {
      instancedNodes.instanceColor.needsUpdate = true;
    }
    scene.add(instancedNodes);

    // Subtle spatial floor grid far below center for architectural depth
    const grid = new THREE.GridHelper(26, 26, 0x3b424d, 0x1a1d22);
    grid.position.set(0, -3.55, -2.0);
    const gridMaterials = Array.isArray(grid.material) ? grid.material : [grid.material];
    gridMaterials.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.32;
    });
    scene.add(grid);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(canvas);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const mouse = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onContextLost = (e: Event) => {
      e.preventDefault();
      window.cancelAnimationFrame(frameHandle.current);
      window.clearTimeout(frameHandle.current);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    const resizeObserver = new ResizeObserver(() => {
      if (disposed || !container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (isVisible) {
        renderer.render(scene, camera);
      }
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const wasVisible = isVisible;
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible && !wasVisible && !disposed) {
          lastTime = performance.now();
          tick();
        }
      },
      { threshold: 0.02 },
    );
    intersectionObserver.observe(container);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let elapsed = 0;
    let lastTime = performance.now();

    const tick = () => {
      if (disposed || !isVisible) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      if (!prefersReduced) {
        elapsed += dt;
      }

      // Smooth exponential camera damping reacting to pointer position
      _targetCam.set(mouse.x * 0.85, 0.15 + mouse.y * 0.45, 9.6);
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCam.x, 3.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCam.y, 3.5, dt);
      camera.lookAt(0, 0, 0);

      // Smooth sculptural kinematics
      rig.outerRing.rotation.z = 0.12 + elapsed * 0.16;
      rig.outerRing.rotation.y = -0.25 + Math.sin(elapsed * 0.25) * 0.18 + mouse.x * 0.18;
      rig.innerRing.rotation.z = -0.2 - elapsed * 0.24;
      rig.innerRing.rotation.x = -0.48 + Math.cos(elapsed * 0.3) * 0.15 + mouse.y * 0.15;

      rig.satelliteA.rotation.x = elapsed * 0.35;
      rig.satelliteA.rotation.y = elapsed * 0.48;
      rig.satelliteA.position.y = 0.75 + Math.sin(elapsed * 0.9) * 0.24;

      rig.satelliteB.rotation.y = -elapsed * 0.42;
      rig.satelliteB.rotation.z = elapsed * 0.28;
      rig.satelliteB.position.y = -0.35 + Math.cos(elapsed * 0.85) * 0.24;

      // Update instanced orbital particle field
      for (let i = 0; i < nodeCount; i++) {
        const s = nodeSeeds[i];
        const a = s.theta + elapsed * s.speed;
        const x = s.radius * Math.sin(s.phi) * Math.cos(a) * 1.45;
        const y = s.radius * Math.cos(s.phi) * 0.85;
        const z = s.radius * Math.sin(s.phi) * Math.sin(a) - 1.4;
        _dummy.position.set(x, y, z);
        _dummy.rotation.set(elapsed * 0.5 + i, elapsed * 0.3 + i, 0);
        _dummy.scale.setScalar(s.scale);
        _dummy.updateMatrix();
        instancedNodes.setMatrixAt(i, _dummy.matrix);
      }
      instancedNodes.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);

      if (!prefersReduced) {
        scheduleNextFrame(renderer, isSoftwareGl, tick, frameHandle, () => disposed || !isVisible);
      }
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameHandle.current);
      window.clearTimeout(frameHandle.current);
      window.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      bumpTex.dispose();
      disposeSceneResources(scene, renderer, envTexture);
    };
  }, []);

  if (webglFailed) {
    return (
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(118,33,176,0.18),rgba(12,12,12,0.96)_65%)]"
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      ref={mountRef}
      data-testid="hero-3d-canvas"
      className="pointer-events-none absolute inset-0 z-0"
      aria-hidden="true"
    />
  );
}
