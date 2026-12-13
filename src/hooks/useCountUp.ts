import { useEffect, useState } from 'react';

export function useCountUp(target: number, duration = 700, decimals = 0): number {
  const [value, setValue] = useState<number>(target);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || duration <= 0) {
      setValue(target);
      return;
    }

    let frameId = 0;
    let startTime: number | null = null;
    const factor = 10 ** decimals;

    setValue(0);

    const step = (timestamp: number): void => {
      if (startTime === null) {
        startTime = timestamp;
      }
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      const next = Math.round(target * eased * factor) / factor;
      setValue(next);

      if (progress < 1) {
        frameId = window.requestAnimationFrame(step);
      } else {
        setValue(target);
      }
    };

    frameId = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [target, duration, decimals]);

  return value;
}
