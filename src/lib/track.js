import { MIXPANEL_TOKEN } from "@/config/site";

let mpInstance = null;
let initPromise = null;
const pendingEvents = [];

/**
 * Lazily load and initialize Mixpanel in production builds so `mixpanel-browser`
 * (and Session Replay) stay out of the critical initial JS bundle.
 *
 * Safe to call multiple times: subsequent calls return the same promise.
 */
export function initMixpanel() {
  if (!MIXPANEL_TOKEN || process.env.NODE_ENV !== "production") {
    return Promise.resolve(null);
  }
  if (mpInstance) return Promise.resolve(mpInstance);
  if (initPromise) return initPromise;

  initPromise = import("mixpanel-browser")
    .then(({ default: mixpanel }) => {
      mixpanel.init(MIXPANEL_TOKEN, {
        autocapture: true,
        record_sessions_percent: 100,
        // Session Replay masks all text + inputs and blocks images/media by
        // default. Unmask everything so replays show the real rendered page.
        // Note: this means anything typed into forms (e.g. the contact form)
        // is captured verbatim in recordings.
        record_mask_all_text: false,
        record_mask_all_inputs: false,
        record_block_selector: "",
        persistence: "localStorage",
      });
      mpInstance = mixpanel;
      while (pendingEvents.length) {
        const [event, props] = pendingEvents.shift();
        try {
          mixpanel.track(event, props);
        } catch {
          // never let analytics break the UI
        }
      }
      return mixpanel;
    })
    .catch(() => {
      initPromise = null;
      return null;
    });

  return initPromise;
}

/**
 * Fire a Mixpanel event.
 *
 * Event names follow a strict top-down hierarchy joined with "/":
 *   <action>/<element_descriptor>
 * e.g. "button_clicked/twitter_icon_footer".
 * See CLAUDE.md ("Mixpanel events") for the full convention and
 * `MIXPANEL_EVENTS.md` for the registry of every tracked element.
 *
 * Safe to call anywhere: it no-ops outside production builds and queues events
 * fired before Mixpanel finishes lazy-loading.
 *
 * @param {string} event  hierarchical event name, e.g. "button_clicked/linkedin_icon_footer"
 * @param {Object} [props] optional event properties
 */
export function track(event, props = {}) {
  if (process.env.NODE_ENV !== "production") return;
  try {
    if (mpInstance) {
      mpInstance.track(event, props);
      return;
    }
    pendingEvents.push([event, props]);
    void initMixpanel();
  } catch {
    // never let analytics break the UI
  }
}
