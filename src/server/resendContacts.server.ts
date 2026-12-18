/**
 * Resend Contacts: the site's only list of people (course waitlist, leads from the chat and the
 * consultation form). One module owns how a contact is written, so the waitlist and the leads
 * cannot drift apart. No database: the contact list in Resend is the store (ADR 0011).
 */
const RESEND = "https://api.resend.com";
const TIMEOUT_MS = 10_000;
const USER_AGENT = "kamiljan.com/1.0";

export type Resend = (path: string, method: "POST" | "PATCH", body?: unknown) => Promise<Response>;

/** Resend API client with a User-Agent and a 10 s timeout, so a hung call never holds a form. */
export function createResend(apiKey: string): Resend {
  return (path, method, body) =>
    fetch(`${RESEND}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "User-Agent": USER_AGENT,
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
}

/** True when Resend refused a contact because a property key does not exist yet. Pure. */
export function isMissingPropertyError(status: number, body: string): boolean {
  return status >= 400 && status < 500 && /propert/i.test(body);
}

/** True when the contact already exists, so it has to be updated instead. Pure. */
export function isDuplicateContact(status: number, body: string): boolean {
  return status === 409 || (status >= 400 && status < 500 && /already exist/i.test(body));
}

export type ContactWrite = {
  email: string;
  firstName?: string;
  /** String properties; every key is created in Resend on first use. */
  properties: Record<string, string>;
  /** Value for a NEW contact. On an existing one it is written only when `resubscribe` is set. */
  unsubscribed: boolean;
  /** Set only on an explicit, fresh opt-in (the waitlist confirmation click). */
  resubscribe?: boolean;
  segmentId?: string;
  /** Which flow wrote the contact, logged as `tag` (e.g. "waitlist" or "lead"). */
  tag: string;
};

async function ensureProperties(resend: Resend, keys: string[]): Promise<void> {
  // In parallel, so a slow Resend costs one timeout, not one per key. An existing key comes back
  // as an error: that is fine, the goal is that it exists.
  await Promise.all(
    keys.map((key) => resend("/contact-properties", "POST", { key, type: "string" })),
  );
}

/** One write, retried once after creating missing properties. */
async function writeOnce(
  resend: Resend,
  keys: string[],
  path: string,
  method: "POST" | "PATCH",
  body: unknown,
): Promise<{ ok: boolean; status: number; text: string }> {
  let r = await resend(path, method, body);
  let text = r.ok ? "" : await r.text();
  if (!r.ok && isMissingPropertyError(r.status, text) && !isDuplicateContact(r.status, text)) {
    await ensureProperties(resend, keys);
    r = await resend(path, method, body);
    text = r.ok ? "" : await r.text();
  }
  return { ok: r.ok, status: r.status, text };
}

/**
 * Creates the contact, or updates it when it already exists. An update never changes the
 * subscription unless `resubscribe` is set: a lead who writes to Kamil must not be put back on a
 * list they left, and a waitlist member who later writes must stay on it. Segment membership is
 * best effort and does not change the result. Network errors count as "not saved", never throw.
 */
export async function upsertContact(resend: Resend, c: ContactWrite): Promise<boolean> {
  const keys = Object.keys(c.properties);
  const name = c.firstName ? { first_name: c.firstName } : {};
  try {
    let w = await writeOnce(resend, keys, "/contacts", "POST", {
      email: c.email,
      ...name,
      unsubscribed: c.unsubscribed,
      properties: c.properties,
      ...(c.segmentId ? { segments: [{ id: c.segmentId }] } : {}),
    });
    if (!w.ok && isDuplicateContact(w.status, w.text)) {
      const id = encodeURIComponent(c.email);
      w = await writeOnce(resend, keys, `/contacts/${id}`, "PATCH", {
        ...name,
        ...(c.resubscribe ? { unsubscribed: c.unsubscribed } : {}),
        properties: c.properties,
      });
      if (w.ok && c.segmentId) {
        const seg = await resend(`/contacts/${id}/segments/${c.segmentId}`, "POST");
        if (!seg.ok)
          console.warn("[contacts] contact saved, segment add failed", {
            tag: c.tag,
            status: seg.status,
          });
      }
    }
    if (!w.ok) {
      console.error("[contacts] contact not saved", {
        tag: c.tag,
        status: w.status,
        body: w.text.slice(0, 300),
      });
    }
    return w.ok;
  } catch (err) {
    console.error("[contacts] contact request failed", { tag: c.tag, error: String(err) });
    return false;
  }
}
