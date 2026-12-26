import type { Notice } from "./useNotice";

export function NoticeLine({
  notice,
  say,
  hold,
}: {
  notice: Notice | null;
  say: (next: Notice | null) => void;
  /** It must not go away while somebody is about to press its button. */
  hold?: (on: boolean) => void;
}) {
  const shown = notice && !notice.quiet;
  return (
    <div
      className={shown ? "rd-notice" : "rd-hidden"}
      onPointerEnter={() => hold?.(true)}
      onPointerLeave={(e) => hold?.(e.currentTarget.contains(document.activeElement))}
      onFocus={() => hold?.(true)}
      onBlur={() => hold?.(false)}
    >
      <p role="status">{notice?.text}</p>
      {notice?.action && (
        <button
          type="button"
          onClick={() => {
            const { run } = notice.action!;
            say(null);
            run();
          }}
        >
          {notice.action.label}
        </button>
      )}
    </div>
  );
}
