/** Kamil's public profiles: one place for the footer, the contact block and the Person schema (sameAs). */
export const SOCIAL = {
  linkedin: "https://linkedin.com/in/kamiljan11",
  github: "https://github.com/kamiljan11",
  youtube: "https://www.youtube.com/@kamiljan11",
} as const;

export const SAME_AS: readonly string[] = [SOCIAL.linkedin, SOCIAL.github, SOCIAL.youtube];
