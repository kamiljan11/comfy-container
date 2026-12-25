declare module "@tanstack/react-router" {
  interface HistoryState {
    /** Set when the address only followed the reader into the next chapter; every step has its own. */
    step?: string;
  }
}

/** The last step of the reading (useFlow.ts). While the address has it, the page on the screen stays. */
let step: string | undefined;

export function newStep(chapter: string): string {
  step = `${Date.now().toString(36)}-${chapter}`;
  return step;
}

/** A link or "back" ends the flow: the same address reached again is a page of its own. */
export function endSteps(): void {
  step = undefined;
}

/** Whether the address changed because somebody read on, and not because a link was followed. */
export const isStep = (state: { step?: string }): boolean =>
  state.step !== undefined && state.step === step;
