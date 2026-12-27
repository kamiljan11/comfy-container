import { useEffect, useState } from "react";
import { stepsAside } from "../lib/stepAside";

/** Same breakpoint as `.chatbot-fab.aside` in site.css. */
const PHONE = "(max-width: 768px)";

/** Whether the chat button stands aside, because somebody reads on down a phone screen. */
export function useStepAside(): boolean {
  const [aside, setAside] = useState(false);
  useEffect(() => {
    const phone = window.matchMedia(PHONE);
    let from = window.scrollY;
    const onScroll = () => {
      const move = { from, to: window.scrollY };
      from = move.to;
      const left = document.documentElement.scrollHeight - window.innerHeight - move.to;
      // React may ask this later, when `from` is already that of the next move
      setAside((now) => phone.matches && stepsAside({ ...move, left, now }));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  return aside;
}
