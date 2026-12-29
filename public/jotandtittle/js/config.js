// Deploy-time configuration. Edit this file (it is not built or templated).

export const SIGNUP_CONFIG = Object.freeze({
  // Master switch for the Go Deeper weekly signup. When false the forms show a
  // "signups are paused" message and send nothing.
  enabled: true,

  // forms-worker contract: POST JSON, site is derived from the request Origin.
  endpoint: "https://forms-worker.troysybert.workers.dev/submit",

  // Voice of Repentance Turnstile widget: this page is served from voiceofrepentance.com.
  turnstileSiteKey: "0x4AAAAAADvNCYK6GF56tDw4",
});

export const SUPPORT_CONFIG = Object.freeze({
  // https URLs. A link is shown only once its URL is set; empty means omitted.
  kofiUrl: "",
  studyPackUrl: "",
});
