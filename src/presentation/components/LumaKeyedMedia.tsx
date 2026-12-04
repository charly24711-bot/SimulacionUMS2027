import { useEffect, useRef } from 'react';

interface LumaKeyedMediaProps {
  imageSrc: string;
  /** Optional looping video (e.g. exported from Google Flow / Veo). Falls back to imageSrc if missing. */
  videoSrc?: string;
  /** How to fit the source inside the square luma-keyed canvas ('cover' crops black sidebars of 16:9 renders). */
  fit?: 'contain' | 'cover';
  className?: string;
}

/**
 * Renders an image or video on a canvas, converting its black background into real
 * transparency (luma key with un-premultiplied color). This avoids relying on
 * mix-blend-mode, which breaks inside transformed/isolated stacking contexts.
 */
export function LumaKeyedMedia({
  imageSrc,
  videoSrc,
  fit = 'contain',
  className,
}: LumaKeyedMediaProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    let cancelled = false;
    let rafId = 0;
    const SIZE = 720;
    canvas.width = SIZE;
    canvas.height = SIZE;

    const keyFrame = (source: CanvasImageSource, sw: number, sh: number) => {
      ctx.clearRect(0, 0, SIZE, SIZE);
      const scale =
        fit === 'cover' ? Math.max(SIZE / sw, SIZE / sh) : Math.min(SIZE / sw, SIZE / sh);
      const dw = sw * scale;
      const dh = sh * scale;
      ctx.drawImage(source, (SIZE - dw) / 2, (SIZE - dh) / 2, dw, dh);

      const frame = ctx.getImageData(0, 0, SIZE, SIZE);
      const d = frame.data;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i];
        const g = d[i + 1];
        const b = d[i + 2];
        const max = Math.max(r, g, b);
        // Soft threshold: pure/near black -> transparent, keeps glow falloff smooth
        const a = Math.min(255, Math.max(0, (max - 10) * 1.35));
        if (a <= 0) {
          d[i + 3] = 0;
          continue;
        }
        // Un-premultiply so the keyed pixel composites like the original glow
        const k = 255 / a;
        d[i] = Math.min(255, r * k);
        d[i + 1] = Math.min(255, g * k);
        d[i + 2] = Math.min(255, b * k);
        d[i + 3] = a;
      }
      ctx.putImageData(frame, 0, 0);
    };

    const useImage = () => {
      const img = new Image();
      img.onload = () => {
        if (!cancelled) keyFrame(img, img.naturalWidth, img.naturalHeight);
      };
      img.src = imageSrc;
    };

    if (!videoSrc) {
      useImage();
      return () => {
        cancelled = true;
      };
    }

    const video = document.createElement('video');
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.src = videoSrc;

    let lastTime = -1;
    const loop = () => {
      if (cancelled) return;
      if (video.readyState >= 2 && video.currentTime !== lastTime) {
        lastTime = video.currentTime;
        keyFrame(video, video.videoWidth, video.videoHeight);
      }
      rafId = window.requestAnimationFrame(loop);
    };

    video.addEventListener('error', useImage, { once: true });
    video.addEventListener(
      'canplay',
      () => {
        video.play().catch(useImage);
        loop();
      },
      { once: true },
    );

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      video.pause();
      video.removeAttribute('src');
      video.load();
    };
  }, [imageSrc, videoSrc, fit]);

  return <canvas ref={canvasRef} className={className} />;
}
