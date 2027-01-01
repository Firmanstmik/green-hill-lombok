import "@testing-library/jest-dom";

// Node-environment tests (e.g. the database checks) have no window.
if (typeof window !== "undefined") Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});

// The browser fetches a language when somebody reads it; the tests have them all.
const { loadLanguage } = await import("@/lib/i18n/languages");
await Promise.all((["id", "nl", "es"] as const).map(loadLanguage));
