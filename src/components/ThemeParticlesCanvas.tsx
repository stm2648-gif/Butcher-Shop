import { useEffect, useRef } from 'react';
import type { ThemeMode } from '../types/butcher';

interface ThemeParticlesCanvasProps {
  theme: ThemeMode;
}

interface HalloweenParticle {
  x: number;
  y: number;
  speedX: number;
  speedY: number;
  icon: string;
  size: number;
  opacity: number;
}

interface SnowParticle {
  x: number;
  y: number;
  r: number;
  d: number;
}

export function ThemeParticlesCanvas({ theme }: ThemeParticlesCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (theme === 'default') {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    const icons = ['🦇', '🎃', '👻', '💀', '🕷️'];
    const halloweenParticles: HalloweenParticle[] =
      theme === 'halloween'
        ? Array.from({ length: 24 }, () => ({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            speedX: (Math.random() - 0.5) * 1.8,
            speedY: Math.random() * 1.2 + 0.4,
            icon: icons[Math.floor(Math.random() * icons.length)],
            size: Math.random() * 10 + 14,
            opacity: Math.random() * 0.45 + 0.35,
          }))
        : [];

    const snowParticles: SnowParticle[] =
      theme === 'christmas'
        ? Array.from({ length: 70 }, () => ({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            r: Math.random() * 2.8 + 1,
            d: Math.random() * 1.3 + 0.45,
          }))
        : [];

    let animId = 0;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (theme === 'halloween') {
        for (const p of halloweenParticles) {
          ctx.font = `${p.size}px sans-serif`;
          ctx.fillStyle = `rgba(249, 115, 22, ${p.opacity})`;
          ctx.fillText(p.icon, p.x, p.y);
          p.x += p.speedX;
          p.y += p.speedY;
          if (p.y > canvas.height + 24) {
            p.y = -20;
            p.x = Math.random() * canvas.width;
          }
          if (p.x > canvas.width + 24) p.x = -20;
          if (p.x < -24) p.x = canvas.width + 20;
        }
      } else if (theme === 'christmas') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath();
        for (const p of snowParticles) {
          ctx.moveTo(p.x, p.y);
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2, true);
          p.y += p.d;
          p.x += Math.sin(p.y * 0.01) * 0.45;
          if (p.y > canvas.height) {
            p.y = -10;
            p.x = Math.random() * canvas.width;
          }
        }
        ctx.fill();
      }

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-screen h-screen pointer-events-none z-40"
    />
  );
}
