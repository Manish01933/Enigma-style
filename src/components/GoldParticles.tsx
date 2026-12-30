import { useEffect, useRef } from 'react';

interface GoldParticlesProps {
  enabled?: boolean;
  density?: 'subtle' | 'reveal';
}

export function GoldParticles({ enabled = true, density = 'subtle' }: GoldParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const count = density === 'reveal' ? 42 : 20;
    const particles = Array.from({ length: count }, (_, idx) => ({
      x: ((idx * 197.3) % 1000) / 1000 * width,
      y: ((idx * 353.7) % 1000) / 1000 * height,
      r: density === 'reveal' ? 1.1 + (idx % 3) * 0.65 : 0.85 + (idx % 3) * 0.4,
      vy: -(0.12 + (idx % 5) * 0.045),
      vx: ((idx % 2 === 0 ? 1 : -1) * (0.04 + (idx % 4) * 0.02)),
      alpha: density === 'reveal' ? 0.25 + (idx % 4) * 0.14 : 0.14 + (idx % 4) * 0.07,
    }));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.y += p.vy;
        p.x += p.vx;
        if (p.y < -10) {
          p.y = height + 10;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(214, 173, 85, ${p.alpha})`;
        ctx.fill();
      }
      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [enabled, density]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-90"
    />
  );
}
