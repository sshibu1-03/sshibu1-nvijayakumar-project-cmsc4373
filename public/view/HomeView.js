import { AbstractView } from "./AbstractView.js";
import { currentUser } from "../Controller/firebase_auth.js";

export class HomeView extends AbstractView {
    // instance variables
    controller = null;
    userId = null;
    dashboard = null;
    loadError = "";

    constructor(controller) {
        super();
        this.controller = controller;
    }

    async onMount() {
        if (!currentUser) return;

        this.userId = currentUser.uid;

        try {
            this.dashboard = await this.controller.getDashboard(this.userId);
            this.loadError = "";

        } catch (error) {
            console.error("Error loading dashboard:", error);

            this.loadError =
                "Could not load assignments. Check the Firestore connection and rules.";
        }
    }

    async updateView() {
        const viewWrapper = document.createElement("div");

        const response = await fetch("/view/templates/home.html", {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Could not load home.html");
        }

        viewWrapper.innerHTML = await response.text();

        return viewWrapper;
    }

    attachEvents() {
        if (!currentUser || currentUser.uid !== this.userId) return;

        const root = this.parentElement;
        const message = root.querySelector("#dashboardMessage");

        message.textContent = this.loadError;
        message.classList.toggle("d-none", !this.loadError);

        if (!this.dashboard || this.loadError) return;

        // Update the three assignment summary cards.
        root.querySelector("#upcomingCount").textContent =
            this.dashboard.upcomingCount;

        root.querySelector("#inProgressCount").textContent =
            this.dashboard.inProgressCount;

        root.querySelector("#completedCount").textContent =
            this.dashboard.completedCount;

        // Display assignments due within the next week.
        const list = root.querySelector("#upcomingList");
        list.replaceChildren();

        if (this.dashboard.upcoming.length === 0) {
            const empty = document.createElement("p");

            empty.className = "text-body-secondary mb-0";
            empty.textContent =
                "No assignments due in the next seven days.";

            list.append(empty);
            return;
        }

        this.dashboard.upcoming.forEach(assignment => {
            const row = document.createElement("div");

            row.className =
                "d-flex flex-wrap justify-content-between align-items-center gap-2 py-2 border-bottom";

            const details = document.createElement("div");

            const title = document.createElement("div");
            title.className = "fw-semibold";
            title.textContent = assignment.title;

            const description = document.createElement("small");
            description.className = "text-body-secondary";

            const due = assignment.dueDateValue?.toLocaleDateString()
                || "No date";

            description.textContent =
                `${assignment.courseCode} · Due ${due}`;

            details.append(title, description);

            // Show the assignment priority.
            const badge = document.createElement("span");

            const priorityColor =
                assignment.priority === "High" ? "danger" :
                assignment.priority === "Medium" ? "warning" :
                "secondary";

            badge.className = `badge text-bg-${priorityColor}`;
            badge.textContent = assignment.priority || "Low";

            row.append(details, badge);
            list.append(row);
        });
    }

    async onLeave() {
        console.log("HomeView.onLeave() called");
    }
}
