export class Router {
    // instance variables 
    routes = null;
    currentView = null;

    constructor(routes) {
        this.routes = routes;

        // Browser back/forward buttons should load a view without refreshing.
        window.onpopstate = () => {
            this.#loadRoute(window.location.pathname);
        };
    }

    async navigate(path) {
        // Only use paths we registered in app.js.
        const matchedRoute = this.routes.find(route => route.path === path);
        const nextPath = matchedRoute ? path : this.routes[0].path;

        if (window.location.pathname !== nextPath) {
            window.history.pushState(null, "", nextPath);
        }
        await this.#loadRoute(nextPath);
    }

    async #loadRoute(path) {
        let matchedRoute = this.routes.find(route => route.path === path);

        if (!matchedRoute) {
            // Don't set location.pathname here; doing so reloads the whole app.
            console.warn("Route not found:", path);
            matchedRoute = this.routes[0];
            window.history.replaceState(null, "", matchedRoute.path);
        }

        // Leave the old view before opening the new one.
        if (this.currentView) {
            await this.currentView.onLeave();
        }

        const controller = new matchedRoute.controller();
        const view = new matchedRoute.view(controller);
        controller.setView(view);

        this.currentView = view;
        await view.onMount();
        await view.render();
    }
}
