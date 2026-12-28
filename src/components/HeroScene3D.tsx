import { ReactNode, useEffect, useRef, useState } from 'react';
import { NetworkBackdrop } from './NetworkBackdrop';

interface HeroScene3DProps {
  children: ReactNode;
  className?: string;
}

/**
 * Deep futuristic #071629 hero backdrop with cyan network connections,
 * floating particles, receding 3D perspective grid, subtle scroll parallax,
 * cursor-tracking spotlight, and a floating translucent 3D geometric prism.
 */
export function HeroScene3D({ children, className = '' }: HeroScene3DProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [canTrack, setCanTrack] = useState(false);
  const [pointer, setPointer] = useState({ x: 62, y: 36, active: false });
  const [gridTilt, setGridTilt] = useState({ rx: 63, ry: 0, tx: 0 });
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const motionOk = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    setCanTrack(motionOk && finePointer);

    if (!motionOk) return;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, 700);
        setScrollY(y);
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!canTrack || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const px = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const py = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    const nx = px / 100 - 0.5;
    const ny = py / 100 - 0.5;
    setPointer({ x: px, y: py, active: true });
    setGridTilt({
      rx: 63 - ny * 4.5,
      ry: nx * 5.5,
      tx: nx * -18,
    });
  };

  const handleMouseLeave = () => {
    setPointer((prev) => ({ ...prev, active: false }));
    setGridTilt({ rx: 63, ry: 0, tx: 0 });
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative overflow-hidden mfd-band-dark ${className}`}
    >
      {/* Interactive Cyan Interconnected Nodes & Floating Particles */}
      <NetworkBackdrop density="medium" interactive className="z-0 opacity-90" />

      {/* Receding 3D Perspective Grid Plane with Subtle Scroll Parallax */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[78%] flex items-end justify-center overflow-hidden mfd-grid-stage z-0"
        style={{
          transform: canTrack ? `translate3d(0, ${(scrollY * 0.14).toFixed(1)}px, 0)` : undefined,
        }}
      >
        <div
          className="mfd-perspective-grid-dark w-[185%] max-w-[2500px] h-[165%] origin-bottom will-change-transform"
          style={{
            transform: `perspective(820px) rotateX(${gridTilt.rx.toFixed(2)}deg) rotateY(${gridTilt.ry.toFixed(2)}deg) translateX(${gridTilt.tx.toFixed(1)}px) translateZ(-24px)`,
            transition: pointer.active
              ? 'transform 160ms ease-out'
              : 'transform 600ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />
      </div>

      {/* Soft Cursor-Tracking Cyan Atmospheric Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500 z-0"
        style={{
          opacity: canTrack && pointer.active ? 1 : 0.72,
          background: `radial-gradient(600px circle at ${pointer.x.toFixed(1)}% ${pointer.y.toFixed(1)}%, rgba(8, 180, 210, 0.22), rgba(7, 59, 130, 0.14) 36%, transparent 72%)`,
        }}
      />

      {/* Ambient Cyan Horizon Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-10 h-72 z-0"
        style={{
          background:
            'radial-gradient(58% 100% at 74% 0%, rgba(8, 180, 210, 0.24), transparent 72%)',
        }}
      />

      {/* Subtle Floating 3D Geometric Glass Prism (desktop atmospheric accent) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute top-10 right-[5.5%] z-0 mfd-prism-stage opacity-90"
        style={{
          transform: canTrack
            ? `translate3d(${((pointer.x - 50) * 0.24).toFixed(1)}px, ${((pointer.y - 50) * 0.18 + scrollY * 0.08).toFixed(1)}px, 0)`
            : undefined,
          transition: pointer.active
            ? 'transform 180ms ease-out'
            : 'transform 650ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div className="mfd-prism-cube">
          <div className="mfd-prism-face mfd-face-front" />
          <div className="mfd-prism-face mfd-face-back" />
          <div className="mfd-prism-face mfd-face-right" />
          <div className="mfd-prism-face mfd-face-left" />
          <div className="mfd-prism-face mfd-face-top" />
          <div className="mfd-prism-face mfd-face-bottom" />
        </div>
      </div>

      {/* Foreground Content */}
      <div className="relative z-10">{children}</div>
    </section>
  );
}
