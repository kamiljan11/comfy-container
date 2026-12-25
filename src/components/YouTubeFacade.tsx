import { useEffect, useRef, useState } from "react";
import { type Lang } from "../i18n";
import { embedUrl, opensMeanwhile, watchUrl } from "../lib/youtube";

/**
 * A YouTube video in a blog post (ADR 0009). Until the reader clicks, this is
 * our own poster image and a button: the browser makes no request to YouTube,
 * so the page keeps its "no third-party cookies" promise. The click swaps in
 * the youtube-nocookie player, which then starts playing; focus moves into it
 * so a keyboard or screen reader user is not thrown back to the top of the page.
 *
 * A film that is not public yet has the same place, picture and play button (Kamil, 2026-12-25). Until
 * its premiere a click says when it starts instead of loading YouTube's "this video is private".
 */

const COPY: Record<Lang, { play: string; note: string; open: string; wait: string }> = {
  pl: {
    play: "Odtwórz film",
    note: "Po kliknięciu film ładuje się z YouTube (Google).",
    open: "Otwórz na YouTube",
    wait: "Film zacznie grać w tym miejscu.",
  },
  en: {
    play: "Play the video",
    note: "After the click the video loads from YouTube (Google).",
    open: "Open on YouTube",
    wait: "The film will play right here.",
  },
};

/**
 * The player itself, mounted only after the click (so it may autoplay). Focus
 * moves into it on mount so a keyboard or screen reader user is not thrown back
 * to the top of the page. Separate from the facade so the after-click markup is
 * unit-tested without a browser.
 */
export function YouTubePlayer({ id, title }: { id: string; title: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    frame.current?.focus();
  }, []);
  return (
    <iframe
      ref={frame}
      src={embedUrl(id)}
      title={title}
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
    />
  );
}

export function YouTubeFacade({
  id,
  title,
  poster,
  lang,
  soon,
  premiere,
  tall,
}: {
  id: string;
  title: string;
  poster: string;
  lang: Lang;
  /** the film is not public yet: the sentence that says when it opens */
  soon?: string;
  /** when it opens (ms): a page left open over that moment plays the film at the next click */
  premiere?: number;
  /** a short, 9:16 */
  tall?: boolean;
}) {
  const [playing, setPlaying] = useState(false);
  const [asked, setAsked] = useState(false);
  const [openedAt] = useState(() => Date.now());
  const c = COPY[lang];
  const figure = tall ? "post-video post-video-tall" : "post-video";
  const size = tall ? { width: 720, height: 1280 } : { width: 1280, height: 720 };
  const click = () => {
    if (soon && !opensMeanwhile(premiere, openedAt, Date.now())) setAsked(true);
    else setPlaying(true);
  };
  return (
    <figure className={figure}>
      <div className="post-video-frame">
        {playing ? (
          <YouTubePlayer id={id} title={title} />
        ) : (
          <button
            type="button"
            className="post-video-play"
            onClick={click}
            aria-label={`${c.play}: ${title}${soon ? `. ${soon}` : ""}`}
          >
            <img src={poster} alt="" {...size} loading="lazy" decoding="async" />
            <span className="post-video-icon" aria-hidden="true" />
          </button>
        )}
        {soon && !playing && (
          <p className="post-video-wait" role="status">
            {asked && `${soon} ${c.wait}`}
          </p>
        )}
      </div>
      <figcaption>
        {soon ?? (
          <>
            {c.note}{" "}
            <a href={watchUrl(id)} target="_blank" rel="noreferrer">
              {c.open} ↗
            </a>
          </>
        )}
      </figcaption>
    </figure>
  );
}
