import { AbstractView } from "./AbstractView.js";
import { currentUser } from "../Controller/firebase_auth.js";

export class AssignmentView extends AbstractView {
    // instance variables
    controller = null;

    constructor(controller) {
        super();
        this.controller = controller;
    }

    async onMount() {
        // Only logged-in students can access this view.
        if (!currentUser) {
            this.parentElement.innerHTML = '<h1>Access Denied</h1>';
            return;
        }

        console.log("AssignmentView.onMount() called");
    }

    async updateView() {
        console.log("AssignmentView.updateView() called");

        const viewWrapper = document.createElement("div");

        // Load the Assignments Bootstrap template.
        const response = await fetch("/view/templates/assignments.html", {
            cache: "no-store"
        });

        viewWrapper.innerHTML = await response.text();

        return viewWrapper;
    }

    attachEvents() {
        // Bootstrap handles opening and closing the modals.
        // Assignment saving and filtering will be added later.
    }

    async onLeave() {
        console.log("AssignmentView.onLeave() called");
    }
}
