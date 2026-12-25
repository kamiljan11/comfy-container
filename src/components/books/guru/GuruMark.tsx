/** The guru's sign: the spiral of the book's cover, a light in the middle and the point it leads to. The
 *  colour comes from the text around it, so it works on paper and on night. While the guru looks for an
 *  answer a light runs along the line; when it could not answer the line is broken and the light is out. */
const SPIRAL =
  "M12.97 15.98C12.77 15.98 12.19 16.06 11.81 16.00C11.43 15.95 11.04 15.83 10.68 15.65C10.33 15.48 9.98 15.23 9.69 14.95C9.40 14.66 9.14 14.31 8.95 13.93C8.76 13.56 8.61 13.13 8.55 12.70C8.48 12.27 8.48 11.80 8.56 11.35C8.63 10.91 8.79 10.44 9.01 10.03C9.23 9.62 9.53 9.21 9.89 8.88C10.24 8.55 10.67 8.24 11.13 8.03C11.59 7.82 12.11 7.66 12.64 7.61C13.16 7.55 13.73 7.57 14.26 7.69C14.80 7.80 15.36 8.01 15.85 8.30C16.33 8.60 16.82 8.99 17.20 9.44C17.59 9.89 17.93 10.43 18.16 11.01C18.40 11.58 18.56 12.24 18.59 12.88C18.63 13.53 18.57 14.23 18.39 14.87C18.22 15.52 17.92 16.19 17.53 16.78C17.14 17.36 16.63 17.92 16.05 18.37C15.47 18.81 14.77 19.20 14.05 19.45C13.33 19.69 12.51 19.84 11.72 19.84C10.92 19.85 10.07 19.72 9.28 19.46C8.50 19.19 7.69 18.79 7.01 18.26C6.32 17.74 5.66 17.07 5.16 16.33C4.66 15.58 4.24 14.70 3.99 13.80C3.74 12.90 3.62 11.89 3.67 10.91C3.73 9.94 3.95 8.91 4.33 7.97C4.71 7.03 5.27 6.08 5.95 5.28C6.64 4.49 8.04 3.53 8.45 3.18";

export type GuruMood = "calm" | "thinking" | "error";

export function GuruMark({ mood = "calm" }: { mood?: GuruMood }) {
  return (
    <svg
      className={`guru-mark guru-mark-${mood}`}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path className="guru-mark-line" d={SPIRAL} pathLength={100} />
      {mood === "thinking" && <path className="guru-mark-run" d={SPIRAL} pathLength={100} />}
      <circle className="guru-mark-light" cx="12.6" cy="12.5" r="1.9" />
      <circle className="guru-mark-point" cx="8.45" cy="3.18" r="1.45" />
    </svg>
  );
}
