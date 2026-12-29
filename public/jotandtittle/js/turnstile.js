// Cloudflare Turnstile's api.js, loaded on demand in explicit-render mode. The
// only place the script URL lives; Go Deeper and /signin render their widgets
// through it.

import { el } from "./dom.js";

const TURNSTILE_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=jtTurnstileReady";

// One script tag per page, shared by every form on it.
let turnstileApi = null;
export function loadTurnstileApi() {
  if (!turnstileApi) {
    turnstileApi = new Promise((resolve, reject) => {
      if (window.turnstile) { resolve(window.turnstile); return; }
      window.jtTurnstileReady = () => resolve(window.turnstile);
      const script = el("script", { src: TURNSTILE_SRC, async: true, defer: true });
      script.addEventListener("error", () => { turnstileApi = null; script.remove(); reject(new Error("turnstile load failed")); });
      document.head.append(script);
    });
  }
  return turnstileApi;
}

// Turnstile's "flexible" widget is never narrower than 300px. In a slot narrower than that (the
// sign-in card and the Go Deeper forms on a 320 to 375px phone) it would run past the card and
// pan the page sideways, so the slot gets the 150px "compact" widget instead. The slot is
// measured when the widget renders (it is shown just before); a slot with no width yet falls
// back to the viewport (340px and below).
export const FLEXIBLE_MIN_PX = 300;
export function widgetSize(slot, preferred = "flexible") {
  if (preferred !== "flexible") return preferred;
  const width = slot.clientWidth;
  if (width > 0) return width < FLEXIBLE_MIN_PX ? "compact" : "flexible";
  return window.matchMedia("(max-width: 340px)").matches ? "compact" : "flexible";
}
