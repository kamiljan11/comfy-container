import { useEffect, useState } from "react";

/** Whether the window fits the query; nothing until the browser has said so (the server cannot know). */
export function useMedia(query: string): boolean | undefined {
  const [fits, setFits] = useState<boolean>();
  useEffect(() => {
    const mq = window.matchMedia(query);
    const sync = () => {
      setFits(mq.matches);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
    };
  }, [query]);
  return fits;
}
