import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface BioWaveMesh3DProps {
  /** Changes wave phase/accent energy when switching clinical axes */
  accentIndex?: number;
}

function createGlowDotTexture(): THREE.CanvasTexture {
  const size = 48;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(255, 255, 255, 1)');
    g.addColorStop(0.35, 'rgba(255, 255, 255, 0.6)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * WebGL Three.js 3D Organic Bio-Wave Mesh:
 * Renders a living undulating 3D lattice + luminous vertex-colored particle surface
 * reacting to mouse parallax and the active clinical module.
 */
export function BioWaveMesh3D({ accentIndex = 0 }: BioWaveMesh3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const accentRef = useRef(accentIndex);
  accentRef.current = accentIndex;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 100);
    camera.position.set(0, 4.4, 7.2);
    camera.lookAt(0, -0.6, -1.2);

    // Full-bleed 3D Organic Bio-Surface Grid (oversized so edges never show)
    const segX = 82;
    const segY = 54;
    const geo = new THREE.PlaneGeometry(36, 26, segX, segY);
    geo.rotateX(-Math.PI * 0.44);

    const posAttr = geo.attributes.position as THREE.BufferAttribute;
    const count = posAttr.count;
    const baseCoords = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      baseCoords[i * 3] = posAttr.getX(i);
      baseCoords[i * 3 + 1] = posAttr.getY(i);
      baseCoords[i * 3 + 2] = posAttr.getZ(i);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const wireMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#c5a059'),
      wireframe: true,
      transparent: true,
      opacity: 0.12,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const wireMesh = new THREE.Mesh(geo, wireMat);
    scene.add(wireMesh);

    const dotTex = createGlowDotTexture();
    const ptsMat = new THREE.PointsMaterial({
      size: 0.11,
      map: dotTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const points = new THREE.Points(geo, ptsMat);
    scene.add(points);

    const cEmerald = new THREE.Color('#1b5e38');
    const cGold = new THREE.Color('#e2c275');
    const cRed = new THREE.Color('#ff2e3b');
    const tmpColor = new THREE.Color();

    const targetPtr = { x: 0, y: 0 };
    const curPtr = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      targetPtr.x = (e.clientX / window.innerWidth - 0.5) * 2;
      targetPtr.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const resize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 620;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      const t = clock.getElapsedTime();
      const idx = accentRef.current;

      curPtr.x += (targetPtr.x - curPtr.x) * 0.05;
      curPtr.y += (targetPtr.y - curPtr.y) * 0.05;

      const colorAttr = geo.attributes.color as THREE.BufferAttribute;

      for (let i = 0; i < count; i++) {
        const bx = baseCoords[i * 3];
        const by = baseCoords[i * 3 + 1];
        const bz = baseCoords[i * 3 + 2];

        // Multi-harmonic organic wave + pointer ripple
        const distPtr = Math.hypot(bx - curPtr.x * 5, bz - curPtr.y * 3);
        const ripple = Math.exp(-distPtr * 0.25) * Math.sin(distPtr * 1.4 - t * 3.2) * 0.45;
        const wave =
          Math.sin(bx * 0.45 + t * 0.95 + idx * 0.4) * 0.48 +
          Math.cos(bz * 0.58 - t * 0.75) * 0.38 +
          Math.sin((bx + bz) * 0.35 + t * 1.15) * 0.22 +
          ripple;

        posAttr.setY(i, by + wave);

        // Height-mapped vertex color: deep emerald troughs -> UPMS gold ridges -> crimson peaks
        const normH = Math.min(1, Math.max(0, (wave + 0.9) / 1.8));
        if (normH < 0.55) {
          tmpColor.copy(cEmerald).lerp(cGold, normH / 0.55);
        } else {
          tmpColor.copy(cGold).lerp(cRed, (normH - 0.55) / 0.45);
        }
        colorAttr.setXYZ(i, tmpColor.r, tmpColor.g, tmpColor.b);
      }

      posAttr.needsUpdate = true;
      colorAttr.needsUpdate = true;

      wireMesh.rotation.y = curPtr.x * 0.08;
      points.rotation.y = curPtr.x * 0.08;

      renderer.render(scene, camera);
      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      geo.dispose();
      wireMat.dispose();
      ptsMat.dispose();
      dotTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-75"
    />
  );
}
