import type { track as mixpanelTrack } from "mixpanel-browser";

let mixpanelClient: typeof import("mixpanel-browser/src/loaders/loader-module-core");

export const IGNORE_EVENTS_KEY = "mxpnl_ignore_events";

export const init = async (deviceId: string) => {
  mixpanelClient = (await import("mixpanel-browser/src/loaders/loader-module-core")).default;

  const projectToken = import.meta.env.VITE_MIXPANEL_PROJECT_TOKEN;
  const useTunnel = import.meta.env.VITE_MIXPANEL_USE_TUNNEL === "true";
  const isDebug = import.meta.env.VITE_ENVIRONMENT === "local";
  const shouldIgnoreEvents = localStorage.getItem(IGNORE_EVENTS_KEY) === "true";

  mixpanelClient.init(projectToken, {
    ...(useTunnel ? { api_host: `${window.location.origin}/proxy-mxpnl` } : {}),
    autocapture: {
      click: false,
      input: false,
      scroll: false,
      submit: false,
    },
    debug: isDebug || shouldIgnoreEvents,
    persistence: "localStorage",
    record_sessions_percent: 0,
  });

  mixpanelClient.identify(deviceId);
};

export const track = (...args: Parameters<typeof mixpanelTrack>) => {
  mixpanelClient?.track(...args);
};
