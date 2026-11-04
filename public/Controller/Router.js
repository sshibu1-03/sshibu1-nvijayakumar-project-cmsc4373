export class Router {
    // instance variables
    routes = null;
    currentView = null;

    constructor(routes) {
        this.routes = routes;

        // Handle the browser's Back and Forward buttons.
        window.onpopstate = () => {
            this.#loadRoute(window.location.pathname);
        };
    }

    async navigate(path) {
        // Separate the route from its query parameters.
        const url = new URL(path, window.location.origin);

        const matchedRoute = this.routes.find(
            route => route.path === url.pathname
        );

        const routePath = matchedRoute
            ? url.pathname
            : this.routes[0].path;

        const nextPath = matchedRoute
            ? routePath + url.search
            : routePath;

        // Update the browser URL without reloading the page.
        if (window.location.pathname + window.location.search !== nextPath) {
            window.history.pushState(null, "", nextPath);
        }

        await this.#loadRoute(routePath);
    }

    async #loadRoute(path) {
        let matchedRoute = this.routes.find(
            route => route.path === path
        );

        if (!matchedRoute) {
            console.warn("Route not found:", path);

            matchedRoute = this.routes[0];

            window.history.replaceState(
                null,
                "",
                matchedRoute.path
            );
        }

        // Leave the previous view.
        if (this.currentView) {
            await this.currentView.onLeave();
        }

        // Create the controller and view for the selected route.
        const controller = new matchedRoute.controller();
        const view = new matchedRoute.view(controller);

        controller.setView(view);

        this.currentView = view;

        await view.onMount();
        await view.render();
    }
}
