import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { guruPage, runGuru } from "../../server/guru.server";
import { firstForwardedIp } from "../../server/rateLimit";
import { toGuruAsk } from "./input";
import type { GuruEvent, GuruPage } from "./types";

/** Whether the pages of the books show the guru, and the token they ask with. */
export const openGuru = createServerFn({ method: "GET" }).handler(async (): Promise<GuruPage> =>
  guruPage(firstForwardedIp(getRequestHeader("x-forwarded-for"))),
);

export const askGuru = createServerFn({ method: "POST" })
  .inputValidator(toGuruAsk)
  .handler(async ({ data }): Promise<ReadableStream<GuruEvent>> => {
    const caller = {
      ip: firstForwardedIp(getRequestHeader("x-forwarded-for")),
      origin: getRequestHeader("origin"),
      host: getRequestHeader("x-forwarded-host") ?? getRequestHeader("host"),
      site: getRequestHeader("sec-fetch-site"),
    };
    // nobody reads any more (window closed, connection cut): the model is told to stop as well
    const gone = new AbortController();
    return new ReadableStream<GuruEvent>({
      async start(controller) {
        const send = (event: GuruEvent) => {
          if (!gone.signal.aborted) controller.enqueue(event);
        };
        send({ type: "done", reply: await runGuru(data, caller, send, gone.signal) });
        if (!gone.signal.aborted) controller.close();
      },
      cancel() {
        gone.abort();
      },
    });
  });
