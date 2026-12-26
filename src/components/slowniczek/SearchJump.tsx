import { useEffect, useState } from "react";

/**
 * A phone's way to the search field of the dictionary: the field stands under the word of the day, two
 * screens down, and a list of up to 176 entries runs on below it. The button lies where the thumb is and
 * goes away while the field is on the screen and from the form at the end of the page on. Only on a phone
 * (slowniczek.css), and only with the script: without it the field could not search either.
 */
export function SearchJump({
  inputId,
  endId,
  label,
}: {
  inputId: string;
  /** from this section on there is something else to do */
  endId: string;
  label: string;
}) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const field = document.getElementById(inputId);
    const end = document.getElementById(endId);
    if (!field || !end) return;
    let fieldSeen = false;
    let ended = false;
    const watch = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === field) fieldSeen = e.isIntersecting;
        else ended = e.isIntersecting || e.boundingClientRect.bottom <= 0;
      }
      setShown(!fieldSeen && !ended);
    });
    watch.observe(field);
    watch.observe(end);
    return () => watch.disconnect();
  }, [inputId, endId]);

  const onClick = () => {
    const field = document.getElementById(inputId);
    if (!field) return;
    // at once, inside the tap: iOS opens the keyboard only then
    field.focus({ preventScroll: true });
    field.scrollIntoView({ block: "start", behavior: "instant" });
  };
  return (
    <button
      type="button"
      className="slw-jump"
      data-shown={shown ? "" : undefined}
      tabIndex={shown ? undefined : -1}
      aria-hidden={shown ? undefined : true}
      onClick={onClick}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="M15.5 15.5 21 21" />
      </svg>
      {label}
    </button>
  );
}
