import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { LumaKeyedMedia } from './LumaKeyedMedia';

interface CardiacScene3DProps {
  /** Normalized hero scroll progress (0..1) */
  scrollProgress?: number;
}

/** Procedural crisp calibration dial texture for the 3D tilted glass HUD rings. */
function createHudRingTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    ctx.clearRect(0, 0, size, size);

    // Outer metallic ring
    ctx.beginPath();
    ctx.arc(cx, cy, 480, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(226, 238, 232, 0.42)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Inner subtle ring
    ctx.beginPath();
    ctx.arc(cx, cy, 418, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(197, 160, 89, 0.35)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Soft glass band fill
    ctx.beginPath();
    ctx.arc(cx, cy, 449, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(200, 225, 215, 0.06)';
    ctx.lineWidth = 60;
    ctx.stroke();

    // Precision degree tick marks (120 ticks)
    for (let i = 0; i < 120; i++) {
      const angle = (i / 120) * Math.PI * 2;
      const major = i % 10 === 0;
      const mid = i % 5 === 0;
      const rInner = major ? 426 : mid ? 436 : 444;
      const rOuter = 468;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * rInner, cy + Math.sin(angle) * rInner);
      ctx.lineTo(cx + Math.cos(angle) * rOuter, cy + Math.sin(angle) * rOuter);
      ctx.strokeStyle = major
        ? 'rgba(226, 194, 117, 0.72)'
        : 'rgba(226, 238, 232, 0.32)';
      ctx.lineWidth = major ? 2.4 : 1.2;
      ctx.stroke();
    }

    // Highlighted orbital telemetry arcs
    ctx.beginPath();
    ctx.arc(cx, cy, 480, -0.4, 0.85);
    ctx.strokeStyle = 'rgba(255, 90, 100, 0.85)';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 480, Math.PI - 0.5, Math.PI + 0.65);
    ctx.strokeStyle = 'rgba(226, 194, 117, 0.85)';
    ctx.lineWidth = 3.5;
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Silky circular radial bokeh texture for 3D depth particles. */
function createBokehTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.35, 'rgba(255, 240, 220, 0.55)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/** Realistic bi-phasic lub-dub cardiac beat (72 BPM -> 0.833s cycle). */
function cardiacPulse(elapsedSeconds: number): number {
  const cycle = 0.833;
  const phase = (elapsedSeconds % cycle) / cycle;
  const lub = Math.exp(-Math.pow((phase - 0.14) / 0.042, 2));
  const dub = 0.58 * Math.exp(-Math.pow((phase - 0.30) / 0.05, 2));
  return Math.min(1, lub + dub);
}

/**
 * Option C Futuristic 3D Hologram Stage:
 * Synchronizes a WebGL Three.js scene (tilted 3D calibrated glass HUD rings +
 * 3D volumetric bokeh particles + 3D luminous ECG wave) with a photorealistic
 * 3D anatomical heart render pulsing on a live 72 BPM lub-dub cycle.
 */
export function CardiacScene3D({ scrollProgress = 0 }: CardiacScene3DProps) {
  const webglMountRef = useRef<HTMLDivElement>(null);
  const heartLayerRef = useRef<HTMLDivElement>(null);
  const glowLayerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef(scrollProgress);
  scrollRef.current = scrollProgress;

  useEffect(() => {
    const container = webglMountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 0);
      container.appendChild(renderer.domElement);
    } catch {
      renderer = null;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 0, 6.2);

    const rig = new THREE.Group();
    scene.add(rig);

    // 1. Two 3D Tilted Calibrated Glass HUD Rings wrapping the heart
    const hudTex = createHudRingTexture();
    const hudPlaneGeo = new THREE.PlaneGeometry(4.5, 4.5);

    const hudMatLower = new THREE.MeshBasicMaterial({
      map: hudTex,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const hudRingLower = new THREE.Mesh(hudPlaneGeo, hudMatLower);
    hudRingLower.position.set(0, -0.78, -0.2);
    hudRingLower.rotation.set(Math.PI * 0.41, 0.08, 0);
    rig.add(hudRingLower);

    const hudMatUpper = new THREE.MeshBasicMaterial({
      map: hudTex,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const hudRingUpper = new THREE.Mesh(hudPlaneGeo, hudMatUpper);
    hudRingUpper.scale.setScalar(0.84);
    hudRingUpper.position.set(0.18, 0.62, -0.45);
    hudRingUpper.rotation.set(Math.PI * 0.39, -0.14, 1.2);
    rig.add(hudRingUpper);

    // 2. 3D Volumetric Bokeh Particle Cloud
    const pCount = 190;
    const pPos = new Float32Array(pCount * 3);
    const pCol = new Float32Array(pCount * 3);
    const cWarm = new THREE.Color('#f7dfad');
    const cRed = new THREE.Color('#ff4d57');
    const cWhite = new THREE.Color('#ffffff');

    for (let i = 0; i < pCount; i++) {
      const radius = 1.2 + Math.random() * 2.9;
      const theta = Math.random() * Math.PI * 2;
      const ySpread = (Math.random() - 0.5) * 3.6;
      pPos[i * 3] = Math.cos(theta) * radius;
      pPos[i * 3 + 1] = ySpread;
      pPos[i * 3 + 2] = Math.sin(theta) * radius * 0.75;

      const c = i % 5 === 0 ? cRed : i % 3 === 0 ? cWarm : cWhite;
      pCol[i * 3] = c.r;
      pCol[i * 3 + 1] = c.g;
      pCol[i * 3 + 2] = c.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
    const bokehTex = createBokehTexture();
    const pMat = new THREE.PointsMaterial({
      size: 0.09,
      map: bokehTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    rig.add(particles);

    // Pointer tracking for unified 3D parallax
    const targetPtr = { x: 0, y: 0 };
    const currentPtr = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      targetPtr.x = (e.clientX / window.innerWidth - 0.5) * 2;
      targetPtr.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const resize = () => {
      if (!renderer) return;
      const w = container.clientWidth || 520;
      const h = container.clientHeight || 520;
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
      const elapsed = clock.getElapsedTime();
      const sp = scrollRef.current;

      currentPtr.x += (targetPtr.x - currentPtr.x) * 0.06;
      currentPtr.y += (targetPtr.y - currentPtr.y) * 0.06;

      const beat = prefersReduced ? 0.15 : cardiacPulse(elapsed);

      // Sync WebGL 3D HUD rings & particles
      if (!prefersReduced) {
        hudRingLower.rotation.z = elapsed * 0.22;
        hudRingUpper.rotation.z = -elapsed * 0.17;
        particles.rotation.y = elapsed * 0.075 + currentPtr.x * 0.25;
        particles.rotation.x = currentPtr.y * 0.12;
        particles.scale.setScalar(1 + beat * 0.03);

        rig.rotation.y = currentPtr.x * 0.22 + sp * 0.45;
        rig.rotation.x = currentPtr.y * 0.16;
      }

      if (renderer) {
        renderer.render(scene, camera);
      }

      // Sync photorealistic 3D heart image with the exact same 3D perspective & lub-dub pulse
      if (heartLayerRef.current) {
        // Subtle float & parallax drift; the video already carries the anatomical contraction
        const s = 1 + beat * 0.008;
        const tx = (currentPtr.x * 8).toFixed(1);
        const ty = (-sp * 24 + Math.sin(elapsed * 0.9) * 5 + currentPtr.y * 6).toFixed(1);
        heartLayerRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${s.toFixed(4)})`;
      }

      if (glowLayerRef.current) {
        glowLayerRef.current.style.opacity = (0.42 + beat * 0.48).toFixed(3);
        glowLayerRef.current.style.transform = `scale(${(0.96 + beat * 0.16).toFixed(3)})`;
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      hudPlaneGeo.dispose();
      hudMatLower.dispose();
      hudMatUpper.dispose();
      hudTex.dispose();
      pGeo.dispose();
      pMat.dispose();
      bokehTex.dispose();
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="relative mx-auto flex h-[380px] w-full max-w-[540px] items-center justify-center sm:h-[460px] lg:h-[520px] lg:max-w-[580px]"
    >
      {/* Pulsing Crimson-Gold Volumetric Core Halo */}
      <div
        ref={glowLayerRef}
        className="pointer-events-none absolute h-[320px] w-[320px] rounded-full bg-[radial-gradient(circle,rgba(255,46,59,0.42)_0%,rgba(226,194,117,0.16)_42%,transparent_72%)] blur-3xl will-change-transform"
      />

      {/* Glowing Horizontal Volumetric ECG Pulse Behind Heart */}
      <svg
        viewBox="0 0 640 160"
        className="pointer-events-none absolute top-1/2 left-1/2 w-[112%] -translate-x-1/2 -translate-y-1/2 opacity-80"
        fill="none"
      >
        <path
          d="M0 84 H74 L92 84 L104 62 L116 84 L132 84 L144 98 L156 26 L170 132 L184 84 L218 84 H422 L442 84 L454 64 L466 84 L484 84 L496 98 L510 24 L524 134 L538 84 L568 84 H640"
          stroke="url(#heroEcgPulse)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="ecg-live-path"
        />
        <defs>
          <linearGradient id="heroEcgPulse" x1="0" y1="80" x2="640" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="rgba(255, 90, 100, 0)" />
            <stop offset="22%" stopColor="#ff6b57" />
            <stop offset="50%" stopColor="#e2c275" />
            <stop offset="78%" stopColor="#ff4d57" />
            <stop offset="100%" stopColor="rgba(255, 90, 100, 0)" />
          </linearGradient>
        </defs>
      </svg>

      {/* WebGL Three.js 3D Calibrated HUD Rings & 3D Bokeh Particles */}
      <div
        ref={webglMountRef}
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      />

      {/* Photorealistic 3D Anatomical Hologram Heart (Screen-blended, 3D Tilt + Lub-Dub) */}
      <div
        ref={heartLayerRef}
        className="pointer-events-none relative z-20 flex h-[86%] w-[86%] items-center justify-center will-change-transform"
      >
        <LumaKeyedMedia
          imageSrc="/assets/images/heart_hologram_3d.jpg"
          videoSrc="/assets/videos/heart_loop.mp4"
          fit="cover"
          className="h-full w-full object-contain drop-shadow-[0_0_28px_rgba(255,46,59,0.4)]"
        />
      </div>
    </div>
  );
}
