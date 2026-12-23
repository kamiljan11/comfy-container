/** Kamil's public profiles: one place for the footer, the contact block and the Person schema (sameAs). */
export const SOCIAL = {
  linkedin: "https://linkedin.com/in/kamiljan11",
  github: "https://github.com/kamiljan11",
  youtube: "https://www.youtube.com/@kamiljan11",
} as const;

/** How to reach him; the chat quotes these; bot.prompt.test.ts holds them against /cv, the
 * form on /kontakt and the footer. */
export const CONTACT = {
  email: "hello@kamiljan.com",
  phone: "+354 8888901",
  whatsapp: "wa.me/3548888901",
} as const;

export const SAME_AS: readonly string[] = [SOCIAL.linkedin, SOCIAL.github, SOCIAL.youtube];
