import { createRouter } from "@tanstack/react-router";
import { DefaultErrorComponent } from "./components/DefaultErrorComponent";
import { restoresScroll } from "./lib/earlyScroll";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const router = createRouter({
    routeTree,
    context: {},
    scrollRestoration: restoresScroll(),
    // /o-mnie#engage etc. from the header dropdown: without this the router's
    // own scroll restoration wins and the page stays at the top.
    defaultHashScrollIntoView: { block: "start" },
    defaultPreloadStaleTime: 0,
    defaultErrorComponent: DefaultErrorComponent,
    // Cross-fade between pages (View Transitions API; site.css styles it, reduced motion turns it
    // off). Only when the path changes: a ?lang or #hash update right after load would start a
    // second transition, which skips the first and throws "Transition was skipped" (PR #140 e2e).
    // Browsers without the API just switch pages as before.
    defaultViewTransition: { types: ({ pathChanged }) => (pathChanged ? ["page"] : false) },
  });

  return router;
};
