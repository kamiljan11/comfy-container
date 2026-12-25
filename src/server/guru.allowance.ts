/**
 * How many answers one person may get today, which is one browser (src/lib/guru/visitor.ts). The only place that decides it: the guard counts against this
 * number, the page shows what is left of it. A larger allowance for somebody would be decided here, once
 * there is a way to know that somebody (ADR 0020, next step).
 */
import { GURU } from "../lib/guru/settings";

export const answersToday = (): number => GURU.visitor.day;
