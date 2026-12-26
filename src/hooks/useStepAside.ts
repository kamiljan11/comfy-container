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
      const to = window.scrollY;
      const left = document.documentElement.scrollHeight - window.innerHeight - to;
      setAside((now) => phone.matches && stepsAside({ from, to, left, now }));
      from = to;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  return aside;
}
