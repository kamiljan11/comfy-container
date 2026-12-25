/**
 * Words the pages, forms and ready answers about the AI services must not hold: nobody knows what
 * such work costs before a talk about it (Kamil, 2026-12-25). Used by the tests only.
 */
export const MONEY =
  /(?<!\p{L})(zł|zł(ot[eya]|otych)|PLN|EUR|USD|ISK|euro?|dolar(y|ów)?|dollars?|cennik\p{L}*|widełk\p{L}*|tani|tanio|taniej|cheap\p{L}*|gratis)(?!\p{L})|[€$£]|(?<!\p{L})(od|from) \d+(?!\d| (minut|sekund|seconds))|\d+ ?%/iu;

/** A promise of when the work is done or when he replies. */
export const DEADLINE =
  /(?<!\p{L})(w|po|za|within|in|after) (ciągu )?(jednego |one |a |\d+ |kilka |kilku |a few )(dni|dnia|tygodni\p{L}*|godzin\p{L}*|miesi\p{L}+|(working )?days?|weeks?|hours?|months?)(?!\p{L})|(w tydzień|po tygodniu|do jutra|overnight)(?!\p{L})|24 ?h/iu;
