import { createRouter } from "@tanstack/react-router";
import { DefaultErrorComponent } from "./components/DefaultErrorComponent";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const router = createRouter({
    routeTree,
    context: {},
    scrollRestoration: true,
    // /o-mnie#engage etc. from the header dropdown: without this the router's
    // own scroll restoration wins and the page stays at the top.
    defaultHashScrollIntoView: { block: "start" },
    defaultPreloadStaleTime: 0,
    defaultErrorComponent: DefaultErrorComponent,
    // Cross-fade between pages (View Transitions API; site.css styles it, reduced motion turns it
    // off). Browsers without the API just switch pages as before.
    defaultViewTransition: true,
  });

  return router;
};
