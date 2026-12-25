/**
 * Whether YouTube shows a film to everybody. A film often opens later than the post that links it, and
 * a planned hour can move, so the plan is not asked: YouTube is. Its oEmbed address is made for servers
 * and needs no key; it answers 200 for a film anybody can open, 401 or 403 for a private one, 400 or
 * 404 for one that is gone. Only the film's id is sent, nothing about the visitor.
 */

const ASK_MS = 2_000;
/** A film that is not open yet is asked about again soon, an open one rarely (it may be taken down). */
const ASK_AGAIN_MS = { closed: 5 * 60_000, open: 60 * 60_000 };

/** The HTTP status YouTube gives for this film. */
async function askYouTube(id: string): Promise<number> {
  const film = encodeURIComponent(`https://www.youtube.com/watch?v=${id}`);
  const res = await fetch(`https://www.youtube.com/oembed?url=${film}&format=json`, {
    signal: AbortSignal.timeout(ASK_MS),
  });
  await res.body?.cancel();
  return res.status;
}

/** The check with its memory; the one the site uses is below, tests make their own. */
export function createFilmCheck(
  ask: (id: string) => Promise<number> = askYouTube,
  clock: () => number = Date.now,
) {
  const known = new Map<string, { open: boolean; until: number }>();
  return async (id: string): Promise<boolean> => {
    const last = known.get(id);
    if (last && clock() < last.until) return last.open;
    // when YouTube is silent, what it said before still stands; a film it never spoke of stays closed
    let open = last?.open ?? false;
    try {
      const status = await ask(id);
      if (status === 429 || status >= 500) throw new Error(`HTTP ${String(status)}`);
      open = status === 200;
    } catch (error) {
      console.warn("[blog] YouTube did not say whether a film is public", id, String(error));
    }
    known.set(id, { open, until: clock() + (open ? ASK_AGAIN_MS.open : ASK_AGAIN_MS.closed) });
    return open;
  };
}

export const isFilmPublic = createFilmCheck();
