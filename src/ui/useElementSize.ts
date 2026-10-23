import { useLayoutEffect, useRef, useState } from 'react';

/** The element's content-box size, kept current with a ResizeObserver. */
export function useElementSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = (width: number, height: number) => setSize((s) => (s.width === width && s.height === height ? s : { width, height }));
    // Measure right away: the observer's first report waits for a frame, and until then the
    // contents would be laid out for a 0 × 0 box.
    const cs = getComputedStyle(el);
    const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    update(Math.max(0, el.clientWidth - padX), Math.max(0, el.clientHeight - padY));
    const ro = new ResizeObserver(([entry]) => update(entry.contentRect.width, entry.contentRect.height));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}
