import { useEffect, useRef, type ReactNode } from "react";

/** A panel from the bottom edge on a phone, a window on a wide screen. The browser's own dialog
 *  keeps the focus inside, closes on Escape and gives the focus back. */
export function Sheet({
  open,
  title,
  close,
  onClose,
  name,
  children,
}: {
  open: boolean;
  title: string;
  close: string;
  onClose: () => void;
  name: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      const list = d.querySelector(".rd-sheet-scroll");
      const here = d.querySelector("[aria-current]");
      if (list && here) {
        const [a, b] = [list.getBoundingClientRect(), here.getBoundingClientRect()];
        list.scrollTop += b.top - a.top - (a.height - b.height) / 2;
      }
    }
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={`rd-sheet rd-sheet-${name}`}
      aria-labelledby={`rd-sheet-${name}`}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose(); // the darkened area around the panel
      }}
    >
      {/* the head stands still, only the list under it (.rd-sheet-scroll) moves */}
      <div className="rd-sheet-in">
        <div className="rd-sheet-top">
          <h2 id={`rd-sheet-${name}`}>{title}</h2>
          <button type="button" onClick={onClose} aria-label={close}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
