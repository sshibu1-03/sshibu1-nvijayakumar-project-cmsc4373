import { AbstractView } from "./AbstractView.js";
import { currentUser } from "../Controller/firebase_auth.js";

export class HomeView extends AbstractView {
    // instance variables
    controller = null;

    constructor(controller) {
        super();
        this.controller = controller;
    }

    async onMount() {
        // Only show the dashboard after the student logs in.
        if (!currentUser) {
            this.parentElement.innerHTML = '<h1>Access Denied</h1>';
            return;
        }

        console.log("HomeView.onMount() called");
    }

    async updateView() {
        console.log("HomeView.updateView() called");

        // Create a wrapper to hold the HTML.
        const viewWrapper = document.createElement("div");

        // Load the dashboard already created by our team.
        const response = await fetch("/view/templates/home.html", {
            cache: "no-store"
        });

        viewWrapper.innerHTML = await response.text();

        // The old Lab 2 number table has been removed.
        return viewWrapper;
    }

    attachEvents() {
        // app.js handles navigation to the Assignments page.
        // No database events are needed for this UI preview.
    }

    async onLeave() {
        console.log("HomeView.onLeave() called");
    }
}
