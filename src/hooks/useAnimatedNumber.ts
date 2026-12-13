import { useEffect, useRef, useState } from 'react';

export function useAnimatedNumber(target: number, durationMs = 560): number {
  const [displayValue, setDisplayValue] = useState<number>(target);
  const currentRef = useRef<number>(target);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || durationMs <= 0) {
      currentRef.current = target;
      setDisplayValue(target);
      return;
    }

    const startValue = currentRef.current;
    const delta = target - startValue;
    if (Math.abs(delta) < 0.001) {
      currentRef.current = target;
      setDisplayValue(target);
      return;
    }

    let frameId = 0;
    const startTime = performance.now();

    const tick = (now: number): void => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      // Cubic ease-out for crisp Clarvo metric roll-up
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = startValue + delta * eased;
      currentRef.current = next;
      setDisplayValue(next);

      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      } else {
        currentRef.current = target;
        setDisplayValue(target);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [target, durationMs]);

  return displayValue;
}
