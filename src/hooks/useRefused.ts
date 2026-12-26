import { useCallback, useEffect, useState, type RefObject } from "react";

/**
 * A form that was sent with a field missing. False until the first refused try, so nobody is corrected
 * while still typing; from then on the messages follow what is typed. Every refusal moves the focus to the
 * first field to correct (data-wrong, lib/formFields.ts), after its message is in the page to be read out.
 */
export function useRefused(formRef: RefObject<HTMLFormElement | null>) {
  const [times, setTimes] = useState(0);
  useEffect(() => {
    if (times === 0) return;
    formRef.current?.querySelector<HTMLElement>('[data-wrong="true"]')?.focus();
  }, [times, formRef]);
  const refuse = useCallback(() => {
    setTimes((n) => n + 1);
  }, []);
  return { refused: times > 0, refuse };
}
