// Go Deeper weekly signup: validation, payload builder and submit with explicit
// error states. Pure logic with injected fetch and clock; never reports success
// on a non-2xx, and never sends anything without consent or (when a Turnstile
// site key is configured) without a Turnstile token.

export const SUBSCRIBER_NAME = "Jot & Tittle subscriber";
export const INVALID_EMAIL_MESSAGE = "Please enter a valid email address.";
export const CONSENT_REQUIRED_MESSAGE = "Please check the consent box so we have your permission to email you the weekly study letter.";
export const TURNSTILE_PENDING_MESSAGE = "Just a moment while we confirm you're human. Finish the check above the button, then send again.";
export const SUCCESS_MESSAGE = "You're on the list. Go Deeper, the Sunday letter from Voice of Repentance, will come to your inbox.";
export const SIGNUP_PAGES = Object.freeze(["landing", "feed"]);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email) {
  return typeof email === "string" && EMAIL_PATTERN.test(email.trim());
}

/**
 * The signed-in reader's account email from a getSession() result
 * ({ ok: true, user: { email } }), or "" for a signed-out, failed or malformed one.
 */
export function accountEmail(result) {
  const email = result && typeof result === "object" && result.ok === true && result.user && typeof result.user === "object" ? result.user.email : undefined;
  return isValidEmail(email) ? email.trim() : "";
}

/**
 * What to put in a Go Deeper email field for a signed-in reader, or null to
 * leave it alone: only a field that is still empty and that the reader has not
 * focused or typed in gets a well-formed email. Never replaces anything.
 * @param {{ value: unknown, touched: boolean, email: unknown }} field
 * @returns {string | null}
 */
export function emailToPrefill({ value, touched, email }) {
  if (touched !== false || value !== "" || !isValidEmail(email)) return null;
  return email.trim();
}

/** A Turnstile token is required whenever a site key is configured. */
export function turnstileRequired(config) {
  return typeof config?.turnstileSiteKey === "string" && config.turnstileSiteKey.trim() !== "";
}

/**
 * Checks that run before anything is sent, in the order the reader sees them.
 * @returns {null | { ok: false, kind: "invalid" | "consent" | "disabled" | "verifying", message: string }}
 */
export function validateSignup({ email, consent, turnstileToken = "", config }) {
  if (!isValidEmail(email)) return { ok: false, kind: "invalid", message: INVALID_EMAIL_MESSAGE };
  if (consent !== true) return { ok: false, kind: "consent", message: CONSENT_REQUIRED_MESSAGE };
  if (!config?.enabled || !config.endpoint) return { ok: false, kind: "disabled", message: DISABLED_MESSAGE };
  if (turnstileRequired(config) && !(typeof turnstileToken === "string" && turnstileToken)) {
    return { ok: false, kind: "verifying", message: TURNSTILE_PENDING_MESSAGE };
  }
  return null;
}

/**
 * Exact request body for forms-worker POST /submit. There is no `site` field:
 * the worker derives the site from the request Origin. Only call this once the
 * reader has ticked the consent box; `consentTimestamp` is when they submitted.
 */
export function buildSignupPayload({ email, mediaVariant, turnstileToken = "", consentTimestamp, page }) {
  const metadata = {
    track: "wisdom-of-solomon",
    theme: "taming-the-tongue",
    mediaVariant: mediaVariant === "still" ? "still" : "loop",
    form: "go-deeper-weekly",
    consent: true,
    consentTimestamp: String(consentTimestamp ?? ""),
  };
  if (SIGNUP_PAGES.includes(page)) metadata.page = page;
  return {
    name: SUBSCRIBER_NAME,
    email: String(email ?? "").trim(),
    source: "newsletter",
    metadata,
    website: "",
    cf_turnstile_response: typeof turnstileToken === "string" ? turnstileToken : "",
  };
}

const HTTP_MESSAGES = {
  400: "That signup didn't go through. Check your email address and try again.",
  403: "We couldn't verify this signup. Please try again in a moment.",
  503: "Signup verification is temporarily unavailable. Please try again shortly.",
};
const GENERIC_HTTP_MESSAGE = "Something went wrong on our side. Your email is still here; please try again.";
const NETWORK_MESSAGE = "We couldn't reach the signup service. Check your connection and try again.";
const DISABLED_MESSAGE = "Weekly study letter signups are paused right now. Please check back later.";

export function messageForStatus(status) {
  return HTTP_MESSAGES[status] ?? GENERIC_HTTP_MESSAGE;
}

/**
 * @returns {Promise<
 *   { ok: true, message: string } |
 *   { ok: false, kind: "invalid" | "consent" | "disabled" | "verifying" | "http" | "network", status?: number, message: string }
 * >}
 */
export async function submitSignup({
  email,
  consent,
  mediaVariant,
  turnstileToken = "",
  page,
  config,
  fetchImpl = globalThis.fetch,
  now = () => new Date(),
}) {
  const refused = validateSignup({ email, consent, turnstileToken, config });
  if (refused) return refused;

  const body = buildSignupPayload({ email, mediaVariant, turnstileToken, consentTimestamp: now().toISOString(), page });
  let response;
  try {
    response = await fetchImpl(config.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    return { ok: false, kind: "network", message: NETWORK_MESSAGE };
  }

  const status = Number(response?.status ?? 0);
  if (status >= 200 && status < 300) return { ok: true, message: SUCCESS_MESSAGE };
  return { ok: false, kind: "http", status, message: messageForStatus(status) };
}
