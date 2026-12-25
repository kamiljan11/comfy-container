// Preload for a local server that should live at another moment, for tests and for a look at a post
// before its day (docs/RUNBOOK.md):
//   SERVER_TIME=2027-01-14T12:00:00Z node --import ./e2e/server-clock.mjs .output/server/index.mjs
// The clock starts at SERVER_TIME and runs on. PUBLIC_FILMS (ids, comma separated) are the films
// YouTube shows; with it set, the server does not ask YouTube at all.
const shift = process.env.SERVER_TIME ? Date.parse(process.env.SERVER_TIME) - Date.now() : 0;
if (Number.isNaN(shift)) throw new Error(`SERVER_TIME "${process.env.SERVER_TIME}" is not a date`);

const RealDate = Date;
globalThis.Date = class extends RealDate {
  constructor(...args) {
    if (args.length) super(...args);
    else super(RealDate.now() + shift);
  }
  static now() {
    return RealDate.now() + shift;
  }
};

const films = process.env.PUBLIC_FILMS?.split(",");
const realFetch = globalThis.fetch;
globalThis.fetch = (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (!films || url.hostname !== "www.youtube.com") return realFetch(input, init);
  const id = new URL(url.searchParams.get("url") ?? "https://none").searchParams.get("v") ?? "";
  return Promise.resolve(new Response(null, { status: films.includes(id) ? 200 : 403 }));
};
