/**
 * The robot's body (ThreadBot in the corner, the dancer at the signup button). `arms`: the dancer
 * grows arms (kurs.css animates them). Decorative: the caller hides it from screen readers.
 */
export function RobotFigure({ className, arms = false }: { className: string; arms?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 64 64" focusable="false" aria-hidden="true">
      {arms && (
        <g className="kurs-bot-arms">
          <path className="kurs-bot-arm is-left" d="M8 36c-6-2-9-8-8-15" />
          <path className="kurs-bot-arm is-right" d="M56 36c6-2 9-8 8-15" />
        </g>
      )}
      <line className="kurs-bot-antenna" x1="32" y1="4" x2="32" y2="13" />
      <circle className="kurs-bot-light" cx="32" cy="4" r="3.5" />
      <rect className="kurs-bot-head" x="7" y="13" width="50" height="40" rx="9" />
      <circle className="kurs-bot-dot" cx="15" cy="20" r="2" />
      <rect className="kurs-bot-screen" x="13" y="25" width="38" height="22" rx="5" />
      <g className="kurs-bot-eyes">
        <rect x="21" y="29" width="6" height="7" rx="2" />
        <rect x="37" y="29" width="6" height="7" rx="2" />
      </g>
      {/* eater mode: angry brows (kurs.css shows them with red eyes) */}
      <path className="kurs-bot-brows" d="M19 26l9 3M45 26l-9 3" />
      {/* happy: a smile in place of the mouth line */}
      <path className="kurs-bot-smile" d="M25 40q7 6 14 0" />
      {/* the mouth: a line at rest, it opens and closes while the robot types */}
      <rect className="kurs-bot-mouth" x="26" y="39.5" width="12" height="3" rx="1.5" />
      <path className="kurs-bot-feet" d="M20 53v6M44 53v6" />
    </svg>
  );
}
