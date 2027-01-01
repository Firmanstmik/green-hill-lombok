/** Counts the loading fallbacks on screen, so the curtain knows when a page's code has arrived. */
let waiting = 0;

export const pageWait = {
  get active() {
    return waiting > 0;
  },
  /** Call while a fallback is mounted; the returned function ends the wait. */
  begin() {
    waiting += 1;
    return () => {
      waiting -= 1;
    };
  },
};
