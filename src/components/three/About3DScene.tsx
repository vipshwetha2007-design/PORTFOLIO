import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  createBrushedMetalBumpTexture,
  createStudioRenderer,
  disposeSceneResources,
  scheduleNextFrame,
} from './webglUtils';

/**
 * Renders 4 composite multi-part 3D sculptural objects positioned in the four corners
 * of the About section (replacing the 4 static corner PNGs in the reference design
 * with genuine interactive WebGL PBR sculptures).
 */
export function About3DScene() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let isVisible = false;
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

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 820;
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.set(0, 0, 11.5);

    // Warm/cool studio 3-point lighting
    scene.add(new THREE.HemisphereLight(0xb7cde2, 0x1e132b, 0.9));
    const key = new THREE.DirectionalLight(0xfff4e6, 2.0);
    key.position.set(5, 8, 9);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x9a44d6, 1.1);
    rim.position.set(-7, -4, 4);
    scene.add(rim);

    const bumpTex = createBrushedMetalBumpTexture();

    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xd0dce6,
      metalness: 0.94,
      roughness: 0.16,
      bumpMap: bumpTex,
      bumpScale: 0.012,
    });
    const matteBasaltMat = new THREE.MeshStandardMaterial({
      color: 0x20252d,
      metalness: 0.25,
      roughness: 0.72,
    });
    const violetMetalMat = new THREE.MeshStandardMaterial({
      color: 0x8c2fc7,
      emissive: 0x2a0845,
      emissiveIntensity: 0.45,
      metalness: 0.85,
      roughness: 0.22,
    });
    const amberMetalMat = new THREE.MeshStandardMaterial({
      color: 0xd96b27,
      emissive: 0x381504,
      emissiveIntensity: 0.35,
      metalness: 0.88,
      roughness: 0.24,
    });

    // 1. Top-Left: Lunar Astrolabe Sphere (4 parts)
    const topLeft = new THREE.Group();
    topLeft.add(
      new THREE.Mesh(new THREE.SphereGeometry(0.76, 28, 28), matteBasaltMat),
      (() => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.045, 16, 64), chromeMat);
        ring.rotation.set(0.9, 0.3, 0);
        return ring;
      })(),
      (() => {
        const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.022, 12, 64), violetMetalMat);
        ring2.rotation.set(-0.5, 0.8, 0.3);
        return ring2;
      })(),
      (() => {
        const moonlet = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), amberMetalMat);
        moonlet.position.set(1.06, 0.22, 0.15);
        return moonlet;
      })(),
    );

    // 2. Top-Right: Modular Neural Cubic Lattice (6 parts)
    const topRight = new THREE.Group();
    const blockGeo = new THREE.BoxGeometry(0.54, 0.54, 0.54);
    const offsets: [number, number, number][] = [
      [-0.3, 0.3, 0],
      [0.3, 0.3, 0.18],
      [-0.25, -0.28, 0.22],
      [0.32, -0.26, -0.15],
    ];
    offsets.forEach(([x, y, z], idx) => {
      const m = new THREE.Mesh(
        blockGeo,
        idx === 0 ? chromeMat : idx === 1 ? violetMetalMat : idx === 2 ? matteBasaltMat : amberMetalMat,
      );
      m.position.set(x, y, z);
      topRight.add(m);
    });
    const connector = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.024, 12, 48), chromeMat);
    connector.rotation.set(0.6, 0.4, 0);
    topRight.add(connector);

    // 3. Bottom-Left: Machined Torus-Core Assembly (4 parts)
    const bottomLeft = new THREE.Group();
    bottomLeft.add(
      new THREE.Mesh(new THREE.TorusKnotGeometry(0.66, 0.16, 72, 16, 2, 3), chromeMat),
      new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 20), violetMetalMat),
      (() => {
        const collar = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.025, 12, 48), matteBasaltMat);
        collar.rotation.x = Math.PI / 2.2;
        return collar;
      })(),
    );

    // 4. Bottom-Right: Faceted Crystalline Prism Cluster (5 parts)
    const bottomRight = new THREE.Group();
    bottomRight.add(
      new THREE.Mesh(new THREE.IcosahedronGeometry(0.72, 0), matteBasaltMat),
      new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.88, 0),
        new THREE.MeshStandardMaterial({
          color: 0xd7e2ea,
          metalness: 0.9,
          roughness: 0.2,
          wireframe: true,
        }),
      ),
      (() => {
        const spire1 = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.95, 6), amberMetalMat);
        spire1.position.set(0.55, 0.48, 0.1);
        spire1.rotation.z = -0.55;
        return spire1;
      })(),
      (() => {
        const spire2 = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.85, 6), violetMetalMat);
        spire2.position.set(-0.52, -0.42, 0.15);
        spire2.rotation.z = 2.5;
        return spire2;
      })(),
    );

    scene.add(topLeft, topRight, bottomLeft, bottomRight);

    const positionCorners = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 820;
      const aspect = w / Math.max(h, 1);
      const xSpread = Math.min(Math.max(aspect * 3.55, 2.45), 5.85);
      const ySpread = 2.85;
      const scale = w < 640 ? 0.5 : w < 1024 ? 0.68 : 0.78;

      topLeft.position.set(-xSpread, ySpread, -0.5);
      topRight.position.set(xSpread, ySpread, -0.4);
      bottomLeft.position.set(-xSpread * 0.96, -ySpread, -0.3);
      bottomRight.position.set(xSpread * 0.96, -ySpread, -0.5);

      [topLeft, topRight, bottomLeft, bottomRight].forEach((g) => g.scale.setScalar(scale));
    };
    positionCorners();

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

    const resizeObserver = new ResizeObserver(() => {
      if (disposed || !container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 820;
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      positionCorners();
      if (isVisible) renderer.render(scene, camera);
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
      if (!prefersReduced) elapsed += dt;

      camera.position.x = THREE.MathUtils.damp(camera.position.x, mouse.x * 0.45, 3, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, mouse.y * 0.35, 3, dt);
      camera.lookAt(0, 0, 0);

      topLeft.rotation.y = elapsed * 0.38;
      topLeft.rotation.x = Math.sin(elapsed * 0.45) * 0.25;

      topRight.rotation.y = -elapsed * 0.34;
      topRight.rotation.z = Math.cos(elapsed * 0.4) * 0.22;

      bottomLeft.rotation.x = elapsed * 0.3;
      bottomLeft.rotation.y = elapsed * 0.42;

      bottomRight.rotation.y = -elapsed * 0.4;
      bottomRight.rotation.x = Math.sin(elapsed * 0.35) * 0.28;

      renderer.render(scene, camera);

      if (!prefersReduced) {
        scheduleNextFrame(renderer, isSoftwareGl, tick, frameHandle, () => disposed || !isVisible);
      }
    };

    // Draw 1 initial frame cleanly
    renderer.render(scene, camera);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameHandle.current);
      window.clearTimeout(frameHandle.current);
      window.removeEventListener('pointermove', onPointerMove);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      bumpTex.dispose();
      disposeSceneResources(scene, renderer, envTexture);
    };
  }, []);

  if (webglFailed) return null;

  return (
    <div
      ref={mountRef}
      data-testid="about-3d-canvas"
      className="pointer-events-none absolute inset-0 z-0 opacity-90"
      aria-hidden="true"
    />
  );
}
