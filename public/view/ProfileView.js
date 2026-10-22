import { AbstractView } from "./AbstractView.js";
import { currentUser } from "../Controller/firebase_auth.js";

export class ProfileView extends AbstractView {
    // instance variables
    controller = null;

    constructor(controller) {
        super();
        this.controller = controller;
    }

    async onMount() {
        if (!currentUser) {
            this.parentElement.innerHTML = "<h1>Access Denied</h1>";
            return;
        }

        console.log("ProfileView.onMount() called");
    }

    async updateView() {
        console.log("ProfileView.updateView() called");

        const viewWrapper = document.createElement("div");

        // Load the profile page.
        const response = await fetch("/view/templates/profile.html", {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Could not load profile.html");
        }

        viewWrapper.innerHTML = await response.text();

        return viewWrapper;
    }

    attachEvents() {
        if (!currentUser) return;

        const user = currentUser;

        // Get the Profile form elements.
        const form = this.parentElement.querySelector("#profileForm");
        const nameInput = this.parentElement.querySelector("#profileName");
        const emailLabel = this.parentElement.querySelector("#profileEmail");
        const uidLabel = this.parentElement.querySelector("#profileUid");
        const message = this.parentElement.querySelector("#profileMessage");
        const saveButton = this.parentElement.querySelector("#saveProfileButton");

        // Display the current user's information.
        nameInput.value = user.displayName || "";
        emailLabel.textContent = user.email || "No email available";
        uidLabel.textContent = user.uid;

        // Save the student's name when the form is submitted.
        form.onsubmit = async (e) => {
            e.preventDefault();

            const name = nameInput.value.trim();

            if (!name) {
                message.textContent = "Please enter your name.";
                message.className = "small mt-2 mb-0 text-danger";
                return;
            }

            saveButton.disabled = true;
            message.textContent = "";

            try {
                // Controller passes the update to ProfileModel.
                await this.controller.saveName(user, name);

                nameInput.value = name;

                message.textContent = "Name updated successfully!";
                message.className = "small mt-2 mb-0 text-success";

                console.log("Profile name updated");

            } catch (error) {
                console.error("Error updating profile:", error);

                message.textContent = "Could not save name. Please try again.";
                message.className = "small mt-2 mb-0 text-danger";

            } finally {
                saveButton.disabled = false;
            }
        };
    }

    async onLeave() {
        console.log("ProfileView.onLeave() called");
    }
}
