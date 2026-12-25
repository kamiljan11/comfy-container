import { useSyncExternalStore } from "react";

const never = () => () => {};

/**
 * False in the HTML from the server, true once the script runs the page. A form's button waits for
 * it: sent earlier, the form would reach nobody and what was typed would be gone.
 */
export const useScriptReady = () =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
