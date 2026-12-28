import { ReactNode, useEffect, useRef, useState } from 'react';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  glare?: boolean;
}

export function TiltCard({
  children,
  className = '',
  maxTilt = 4,
  glare = true,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [canTilt, setCanTilt] = useState(false);
  const [transform, setTransform] = useState('rotateX(0deg) rotateY(0deg) translateZ(0)');
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50, opacity: 0 });
  const [isInteracting, setIsInteracting] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const motionOk = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    setCanTilt(motionOk && finePointer);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canTilt || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const rotateY = (px - 0.5) * maxTilt * 2;
    const rotateX = (0.5 - py) * maxTilt * 2;

    setIsInteracting(true);
    setTransform(
      `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(6px)`
    );
    if (glare) {
      setGlarePos({
        x: px * 100,
        y: py * 100,
        opacity: 0.22,
      });
    }
  };

  const handleMouseLeave = () => {
    setIsInteracting(false);
    setTransform('rotateX(0deg) rotateY(0deg) translateZ(0)');
    if (glare) {
      setGlarePos((prev) => ({ ...prev, opacity: 0 }));
    }
  };

  return (
    <div className="mfd-perspective h-full">
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: canTilt ? transform : undefined,
          transformStyle: canTilt ? 'preserve-3d' : undefined,
          transition: isInteracting
            ? 'transform 90ms ease-out, box-shadow 180ms ease-out, border-color 180ms ease-out'
            : 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 360ms ease-out, border-color 360ms ease-out',
        }}
        className={`relative will-change-transform ${
          isInteracting ? 'ring-1 ring-[#08B4D2]/50 shadow-[0_22px_44px_-16px_rgba(8,180,210,0.28),0_10px_22px_-10px_rgba(9,45,85,0.2)]' : ''
        } ${className}`}
      >
        {children}
        {glare && canTilt && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 rounded-[inherit]"
            style={{
              opacity: glarePos.opacity,
              transition: isInteracting ? 'opacity 140ms ease-out' : 'opacity 360ms ease-out',
              background: `radial-gradient(380px circle at ${glarePos.x}% ${glarePos.y}%, rgba(255, 255, 255, 0.52), rgba(8, 180, 210, 0.16) 40%, transparent 65%)`,
            }}
          />
        )}
      </div>
    </div>
  );
}
