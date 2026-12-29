import { useEffect, useRef, useState } from 'react';
import { BRAND } from '../data/siteData';

/**
 * Full-screen cyan curtain intro on initial URL entry / reload.
 * Uses GPU-composited Web Animations API with a single unified easing curve:
 *  1. Curtain & logo hold briefly centered on exact navbar cyan (#08B4D2).
 *  2. Curtain glides smoothly upward to match the exact header height while the
 *     logo travels inside the curtain directly into the top-left navbar logo slot.
 *  3. Once settled pixel-to-pixel, the overlay fades away smoothly to reveal nav links.
 */
export function SplashCurtain() {
  const [done, setDone] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  });

  const overlayRef = useRef<HTMLDivElement>(null);
  const curtainRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const startedRef = useRef(false);
  const finishedRef = useRef(false);
  const activeAnimsRef = useRef<Animation[]>([]);

  const cleanupAndFinish = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    activeAnimsRef.current.forEach((a) => {
      try {
        a.cancel();
      } catch {
        // Ignore already-finished animations
      }
    });
    activeAnimsRef.current = [];
    document.body.classList.remove('mfd-splash-active');
    document.body.style.overflow = '';
    setDone(true);
  };

  const runGlide = () => {
    if (startedRef.current || finishedRef.current) return;
    startedRef.current = true;

    const overlay = overlayRef.current;
    const curtain = curtainRef.current;
    const logo = logoRef.current;
    const tagline = taglineRef.current;
    const header = document.querySelector<HTMLElement>('header');
    const navLogo = document.querySelector<HTMLImageElement>('[data-mfd-nav-logo="true"]');

    if (!overlay || !curtain || !logo) {
      cleanupAndFinish();
      return;
    }

    // Unlock scrolling & clicks once the hero starts unveiling
    document.body.style.overflow = '';
    overlay.style.pointerEvents = 'none';

    // Exact shared easing curve — instant gentle takeoff, velvety deceleration into place
    const SILKY_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
    const GLIDE_MS = 860;
    const FADE_MS = 220;

    // 1. Tagline fades gently out first so only the clean logo travels
    if (tagline) {
      const tagAnim = tagline.animate(
        [
          { opacity: 1, transform: 'translate3d(0, 0, 0)' },
          { opacity: 0, transform: 'translate3d(0, -10px, 0)' },
        ],
        { duration: 220, easing: 'ease-out', fill: 'forwards' }
      );
      activeAnimsRef.current.push(tagAnim);
    }

    // 2. Measure exact viewport & navbar landing targets
    const viewportH = window.innerHeight;
    const headerRect = header?.getBoundingClientRect();
    const headerBottom = headerRect ? Math.max(48, headerRect.bottom) : 64;
    const curtainEndOffset = Math.max(0, viewportH - headerBottom);

    let dx = 0;
    let dy = 0;
    let targetScale = 0.52;

    if (navLogo) {
      const targetRect = navLogo.getBoundingClientRect();
      const sourceRect = logo.getBoundingClientRect();
      if (targetRect.width > 0 && sourceRect.width > 0) {
        dx = targetRect.left + targetRect.width / 2 - (sourceRect.left + sourceRect.width / 2);
        dy = targetRect.top + targetRect.height / 2 - (sourceRect.top + sourceRect.height / 2);
        targetScale = targetRect.height / sourceRect.height;
      }
    }

    // 3. Curtain rises smoothly to become the exact height of the top cyan navbar
    const curtainAnim = curtain.animate(
      [
        { transform: 'translate3d(0, 0, 0)' },
        { transform: `translate3d(0, -${curtainEndOffset}px, 0)` },
      ],
      { duration: GLIDE_MS, easing: SILKY_EASE, fill: 'forwards' }
    );

    // 4. Logo rides smoothly inside the curtain straight into the top-left navbar slot
    const logoAnim = logo.animate(
      [
        { transform: 'translate3d(0, 0, 0) scale(1)' },
        { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${targetScale})` },
      ],
      { duration: GLIDE_MS, easing: SILKY_EASE, fill: 'forwards' }
    );

    activeAnimsRef.current.push(curtainAnim, logoAnim);

    // 5. Once both land cleanly, reveal the real navbar underneath and dissolve overlay
    Promise.all([curtainAnim.finished, logoAnim.finished])
      .then(() => {
        if (finishedRef.current) return;
        // Reveal real navbar underneath while flying logo sits identically on top
        document.body.classList.remove('mfd-splash-active');
        const fadeAnim = overlay.animate(
          [{ opacity: 1 }, { opacity: 0 }],
          { duration: FADE_MS, easing: 'ease-out', fill: 'forwards' }
        );
        activeAnimsRef.current.push(fadeAnim);
        return fadeAnim.finished;
      })
      .then(() => cleanupAndFinish())
      .catch(() => cleanupAndFinish());
  };

  useEffect(() => {
    if (done) return;

    document.body.classList.add('mfd-splash-active');
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Crisp subtle entrance for logo + tagline using WAAPI so zero fill-mode conflicts on glide
    const logo = logoRef.current;
    const tagline = taglineRef.current;

    if (logo) {
      const enterAnim = logo.animate(
        [
          { opacity: 0, transform: 'translate3d(0, 10px, 0) scale(0.95)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
        ],
        { duration: 300, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
      activeAnimsRef.current.push(enterAnim);
    }
    if (tagline) {
      const tagEnter = tagline.animate(
        [
          { opacity: 0, transform: 'translate3d(0, 8px, 0)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0)' },
        ],
        { duration: 340, delay: 50, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' }
      );
      activeAnimsRef.current.push(tagEnter);
    }

    let rafId = 0;
    const holdTimer = window.setTimeout(() => {
      // Align start to the next clean paint frame after images/fonts settle
      rafId = window.requestAnimationFrame(() => runGlide());
    }, 520);

    // Safety fallback so splash can never stick under any circumstance
    const safetyTimer = window.setTimeout(() => cleanupAndFinish(), 2600);

    return () => {
      window.clearTimeout(holdTimer);
      window.clearTimeout(safetyTimer);
      window.cancelAnimationFrame(rafId);
      activeAnimsRef.current.forEach((a) => {
        try {
          a.cancel();
        } catch {
          // Ignore
        }
      });
      activeAnimsRef.current = [];
      document.body.classList.remove('mfd-splash-active');
      document.body.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  if (done) return null;

  return (
    <div
      ref={overlayRef}
      role="presentation"
      aria-hidden="true"
      onClick={() => runGlide()}
      className="fixed inset-0 z-[100] pointer-events-auto cursor-pointer select-none"
    >
      {/* Solid #08B4D2 cyan curtain matching navbar exactly — zero heavy moving shadow */}
      <div
        ref={curtainRef}
        className="absolute inset-0 bg-[#08B4D2] will-change-transform"
      >
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-px bg-[#092D55]/25"
        />
      </div>

      {/* Centered logo + tagline layer gliding cleanly on the exact same GPU curve */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-6">
        <img
          ref={logoRef}
          src="/assets/aistudio/logo-header-cyan.png"
          alt={BRAND.name}
          draggable={false}
          className="h-16 sm:h-20 md:h-[88px] w-auto object-contain select-none will-change-transform origin-center"
        />
        <p
          ref={taglineRef}
          className="mt-4 text-xs sm:text-sm font-semibold tracking-[0.16em] uppercase text-[#092D55]/80 will-change-transform"
        >
          {BRAND.tagline}
        </p>
      </div>
    </div>
  );
}
