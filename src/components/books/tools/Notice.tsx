import type { Notice } from "./useNotice";

export function NoticeLine({
  notice,
  say,
}: {
  notice: Notice | null;
  say: (next: Notice | null) => void;
}) {
  const shown = notice && !notice.quiet;
  return (
    <div className={shown ? "rd-notice" : "rd-hidden"}>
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
