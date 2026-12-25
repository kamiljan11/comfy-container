// The limits have to fit the plan of the store that counts them, or the store closes the guru for a month.
import { describe, expect, it } from "vitest";
import { GURU, PLAN, PLANS } from "./settings";

const LONGEST_MONTH = 31;
/** One write a question (guru.ledger.test.ts, guru.guard.test.ts), and one a day for the alarm. */
const writesAMonth = (questionsADay: number) => LONGEST_MONTH * (questionsADay + 1);

describe.each(Object.entries(PLANS))("the limits on the plan %s", (_, plan) => {
  it("leave a fifth of the writes of the longest month free", () =>
    expect(writesAMonth(plan.everybody.day)).toBeLessThanOrEqual(0.8 * plan.writesAMonth));

  it("keep one visitor and one network far below everybody", () => {
    expect(plan.network.hour).toBeLessThanOrEqual(plan.everybody.hour / 4);
    expect(plan.network.day).toBeLessThanOrEqual(plan.everybody.day / 3);
    expect(plan.visitor.tries).toBeLessThanOrEqual(plan.network.day);
    // more than one person has room, and failures around do not use up the answers
    expect(plan.network.answers).toBeGreaterThanOrEqual(2 * plan.visitor.day);
    expect(plan.network.answers).toBeLessThan(plan.network.day);
  });
});

it("a question more a day than on Hobby would not always fit", () => {
  const { everybody, writesAMonth: most } = PLANS.hobby;
  expect(writesAMonth(everybody.day + 1)).toBeGreaterThan(0.8 * most);
});

it("a reader has five answers a day on every plan, and can ask them in one go", () => {
  for (const { visitor } of Object.values(PLANS)) {
    expect(visitor.day).toBe(5);
    // one more than allowed still reaches the sentence that says when to come back
    expect(visitor.minute).toBeGreaterThan(visitor.day);
    expect(visitor.tries).toBeGreaterThan(visitor.day);
  }
});

it("a network has 25 answers a day on our plan", () => expect(GURU.network.answers).toBe(25));

it("the chosen plan is the one that counts", () =>
  expect(GURU).toMatchObject({ everybody: PLANS[PLAN].everybody, network: PLANS[PLAN].network }));
