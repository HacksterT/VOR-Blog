// Go Deeper form glue shared by the landing page and the feed (mobile inline
// form and desktop right rail): consent checkbox, Turnstile widget, submit
// states. Also renders the honest-free support links. Decisions live in
// ./lib/signup.js and ./lib/support.js; this file is DOM glue only.

import { SIGNUP_CONFIG, SUPPORT_CONFIG } from "./config.js";
import { el } from "./dom.js";
import { submitSignup, validateSignup, isValidEmail, turnstileRequired, emailToPrefill } from "./lib/signup.js";
import { liveSupportLinks } from "./lib/support.js";
import { loadTurnstileApi, widgetSize } from "./turnstile.js";

const TURNSTILE_LOAD_ERROR = "We couldn't load the human check. Check your connection (or allow challenges.cloudflare.com), then try again.";
const SUBMIT_LABEL = "Send me the weekly study";

const markInvalid = (node, invalid) => (invalid ? node.setAttribute("aria-invalid", "true") : node.removeAttribute("aria-invalid"));

/**
 * Wires one Go Deeper form. Expected children (by data attribute):
 * [data-gd-email] [data-gd-consent] [data-gd-turnstile] [data-gd-submit] [data-gd-feedback]
 * @param {HTMLFormElement} form
 * @param {{ page: "landing" | "feed", getMediaVariant: () => "still" | "loop", turnstileSize?: "flexible" | "compact", config?: object }} options
 *   turnstileSize: "flexible" needs at least 300px; narrow columns (the desktop right rail) use "compact",
 *   and a "flexible" slot measured narrower than 300px gets "compact" too (widgetSize in turnstile.js).
 */
export function setupGoDeeperForm(form, { page, getMediaVariant, turnstileSize = "flexible", config = SIGNUP_CONFIG }) {
  const input = form.querySelector("[data-gd-email]");
  const consent = form.querySelector("[data-gd-consent]");
  const slot = form.querySelector("[data-gd-turnstile]");
  const submit = form.querySelector("[data-gd-submit]");
  const feedback = form.querySelector("[data-gd-feedback]");
  const needsToken = turnstileRequired(config);
  const ts = { token: "", widgetId: null, requested: false, failed: false };
  let busy = false;
  let touched = false; // the reader has focused or typed in the email field

  consent.checked = false; // never pre-checked, even if the browser restores form state

  const setFeedback = (kind, text) => {
    feedback.className = `drip-feedback${kind ? ` ${kind}` : ""}`;
    feedback.textContent = text;
  };

  function renderWidget() {
    if (!needsToken || ts.requested) return;
    ts.requested = true;
    ts.failed = false;
    slot.hidden = false;
    loadTurnstileApi().then(
      (api) => {
        ts.widgetId = api.render(slot, {
          sitekey: config.turnstileSiteKey,
          theme: "light",
          size: widgetSize(slot, turnstileSize),
          action: `go-deeper-${page}`,
          callback: (token) => {
            ts.token = token;
            if (feedback.dataset.pending === "verifying") { setFeedback("", ""); delete feedback.dataset.pending; }
          },
          "expired-callback": () => { ts.token = ""; },
          "error-callback": () => { ts.token = ""; },
        });
      },
      () => {
        ts.requested = false;
        ts.failed = true;
        slot.hidden = true;
      },
    );
  }

  if (needsToken) {
    // Render only when the reader nears this form. A form hidden by the layout
    // (display: none at this breakpoint) never intersects, so it never renders.
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((recs) => {
        if (recs.some((r) => r.isIntersecting)) { io.disconnect(); renderWidget(); }
      }, { rootMargin: "400px 0px" });
      io.observe(form);
    } else {
      renderWidget();
    }
    input.addEventListener("focus", renderWidget);
    consent.addEventListener("focus", renderWidget);
  }

  const markTouched = () => { touched = true; };
  input.addEventListener("focus", markTouched);
  input.addEventListener("input", markTouched);

  input.addEventListener("input", () => {
    if (input.getAttribute("aria-invalid") === "true" && isValidEmail(input.value)) {
      input.removeAttribute("aria-invalid");
      setFeedback("", "");
    }
  });
  consent.addEventListener("change", () => {
    if (consent.checked && consent.getAttribute("aria-invalid") === "true") {
      consent.removeAttribute("aria-invalid");
      setFeedback("", "");
    }
  });

  function resetWidget() {
    // Turnstile tokens are single use.
    ts.token = "";
    if (ts.widgetId !== null && window.turnstile) window.turnstile.reset(ts.widgetId);
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (busy) return;
    const email = input.value.trim();
    const request = { email, consent: consent.checked === true, turnstileToken: ts.token, config };

    const refused = validateSignup(request);
    if (refused) {
      delete feedback.dataset.pending;
      markInvalid(input, refused.kind === "invalid");
      markInvalid(consent, refused.kind === "consent");
      if (refused.kind === "invalid") input.focus();
      if (refused.kind === "consent") consent.focus();
      if (refused.kind === "verifying") {
        renderWidget();
        if (ts.failed) { setFeedback("error", TURNSTILE_LOAD_ERROR); return; }
        feedback.dataset.pending = "verifying";
      }
      setFeedback("error", refused.message);
      return;
    }
    input.removeAttribute("aria-invalid");
    consent.removeAttribute("aria-invalid");

    busy = true;
    submit.disabled = true;
    submit.textContent = "Sending…";
    form.setAttribute("aria-busy", "true");
    setFeedback("", "");

    const result = await submitSignup({ ...request, mediaVariant: getMediaVariant(), page });

    busy = false;
    submit.disabled = false;
    submit.textContent = SUBMIT_LABEL;
    form.removeAttribute("aria-busy");
    resetWidget();

    if (result.ok) {
      setFeedback("success", result.message);
      input.value = "";
      consent.checked = false;
      return;
    }
    setFeedback("error", result.message); // the typed email stays in the field
    if (result.kind === "invalid") {
      input.setAttribute("aria-invalid", "true");
      input.focus();
    }
  });

  return {
    /**
     * Puts the signed-in reader's account email in the field when it is still
     * empty and untouched (emailToPrefill). The field stays editable and the
     * consent box is left as it is: unchecked until the reader checks it.
     */
    prefillEmail(email) {
      const fill = emailToPrefill({ value: input.value, touched, email });
      if (fill !== null) input.value = fill;
    },
    focusEmail() {
      renderWidget();
      input.focus({ preventScroll: false });
    },
  };
}

/** Fills a support-links container with the configured links only; hides it when none are live. */
export function renderSupportLinks(container, { compact = false, config = SUPPORT_CONFIG } = {}) {
  if (!container) return;
  const links = liveSupportLinks(config);
  container.replaceChildren(
    ...links.map((l) =>
      el("a", { class: container.dataset.linkClass || "support-pill", href: l.url, target: "_blank", rel: "noopener" }, compact ? l.label.replace(/^Support Hosting on /, "") : l.label),
    ),
  );
  container.hidden = links.length === 0;
}
