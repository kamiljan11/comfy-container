import { useEffect, useRef } from "react";

/**
 * Three waves drifting sideways at different speeds, one against the other two,
 * behind a page's content, without an end. Decorative only: aria-hidden, no
 * pointer events, and still under prefers-reduced-motion (the rules are in
 * site.css, `.flow-waves`). Out of sight and in a hidden tab they wait
 * (`data-rest`, shelf.css), so a phone does not draw what nobody sees. The
 * parent needs `position: relative` and content above `z-index: 0`.
 */
export function FlowWaves() {
  const waves = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = waves.current;
    if (!el) return;
    let seen = true;
    const read = () => el.toggleAttribute("data-rest", !seen || document.hidden);
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      read();
    });
    watch.observe(el);
    document.addEventListener("visibilitychange", read);
    return () => {
      watch.disconnect();
      document.removeEventListener("visibilitychange", read);
    };
  }, []);
  return (
    <div className="flow-waves" aria-hidden="true" ref={waves}>
      <div className="flow-wave flow-wave-1" />
      <div className="flow-wave flow-wave-2" />
      <div className="flow-wave flow-wave-3" />
    </div>
  );
}
