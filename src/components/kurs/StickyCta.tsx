import { useEffect, useState } from "react";
import { CTA } from "../../content/kurs/pl";

/**
 * Mobile bar with the same action as the hero button. It appears only once the hero CTA has left the
 * screen and hides again near the signup form, so a phone never shows two identical buttons at once.
 */
export function StickyCta({ watchId, formId }: { watchId: string; formId: string }) {
  const [heroGone, setHeroGone] = useState(false);
  const [formNear, setFormNear] = useState(false);

  useEffect(() => {
    const hero = document.getElementById(watchId);
    const form = document.getElementById(formId);
    if (!hero || !form || !("IntersectionObserver" in window)) return;
    const a = new IntersectionObserver(([e]) => setHeroGone(!e.isIntersecting));
    const b = new IntersectionObserver(([e]) => setFormNear(e.isIntersecting), {
      rootMargin: "0px 0px 20% 0px",
    });
    a.observe(hero);
    b.observe(form);
    return () => {
      a.disconnect();
      b.disconnect();
    };
  }, [watchId, formId]);

  const shown = heroGone && !formNear;
  return (
    <div className={shown ? "kurs-sticky is-shown" : "kurs-sticky"} aria-hidden={!shown}>
      <a className="kurs-btn" href={`#${formId}`} tabIndex={shown ? 0 : -1}>
        {CTA}
      </a>
    </div>
  );
}
