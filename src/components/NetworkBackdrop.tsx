import { useEffect, useRef } from 'react';

interface NetworkBackdropProps {
  className?: string;
  density?: 'low' | 'medium';
  interactive?: boolean;
}

interface NodePt {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  pulseOffset: number;
}

/**
 * Lightweight, DPR-aware HTML5 canvas rendering subtle cyan floating particles,
 * interconnected network nodes, and cursor-reactive link highlights.
 * Automatically renders a calm static frame when prefers-reduced-motion is set.
 */
export function NetworkBackdrop({
  className = '',
  density = 'medium',
  interactive = true,
}: NetworkBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionOk =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let nodes: NodePt[] = [];
    const pointer = { x: -9999, y: -9999, active: false };

    const initNodes = () => {
      const area = width * height;
      const baseCount = density === 'low' ? Math.round(area / 34000) : Math.round(area / 24000);
      const count = Math.max(14, Math.min(density === 'low' ? 26 : 44, baseCount));
      nodes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.34,
        vy: (Math.random() - 0.5) * 0.28,
        r: 1.5 + (i % 3) * 0.85,
        pulseOffset: i * 0.85,
      }));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initNodes();
    };

    const drawFrame = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      const maxDist = density === 'low' ? 128 : 148;
      const t = time * 0.0012;

      // Update positions gently
      if (motionOk) {
        for (const n of nodes) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < -12) n.x = width + 12;
          if (n.x > width + 12) n.x = -12;
          if (n.y < -12) n.y = height + 12;
          if (n.y > height + 12) n.y = -12;
        }
      }

      // Draw interconnected cyan network lines
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.24;
            ctx.strokeStyle = `rgba(8, 180, 210, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        // Cursor-reactive cyan link highlight
        if (interactive && pointer.active) {
          const pdx = a.x - pointer.x;
          const pdy = a.y - pointer.y;
          const pdist = Math.hypot(pdx, pdy);
          if (pdist < 175) {
            const pAlpha = (1 - pdist / 175) * 0.42;
            ctx.strokeStyle = `rgba(125, 221, 244, ${pAlpha.toFixed(3)})`;
            ctx.lineWidth = 1.05;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      // Draw glowing cyan nodes
      for (const n of nodes) {
        const pulse = motionOk ? 0.72 + Math.sin(t * 1.9 + n.pulseOffset) * 0.28 : 0.85;
        ctx.fillStyle = `rgba(8, 180, 210, ${(0.18 * pulse).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * 3.1, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(125, 221, 244, ${(0.78 * pulse).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = (time: number) => {
      drawFrame(time);
      rafId = window.requestAnimationFrame(loop);
    };

    const parent = canvas.parentElement;
    const onMove = (e: MouseEvent) => {
      if (!interactive) return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };

    resize();
    if (motionOk) {
      rafId = window.requestAnimationFrame(loop);
    } else {
      drawFrame(0);
    }

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (ro && parent) ro.observe(parent);
    window.addEventListener('resize', resize);
    if (interactive && parent) {
      parent.addEventListener('mousemove', onMove);
      parent.addEventListener('mouseleave', onLeave);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('resize', resize);
      if (interactive && parent) {
        parent.removeEventListener('mousemove', onMove);
        parent.removeEventListener('mouseleave', onLeave);
      }
    };
  }, [density, interactive]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 w-full h-full ${className}`}
    />
  );
}
