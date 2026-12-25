const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** The one shape check for an address, for the forms and the server. Pure. */
export const isValidEmail = (email: string): boolean => EMAIL_RE.test(email);
