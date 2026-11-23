import "./firebase_appcheck.js";
import { initializeAIPlanUI } from "../view/AIPlanView.js";

import { HomeView } from "../view/HomeView.js";
import { ProfileView } from "../view/ProfileView.js";
import { CourseView } from "../view/CourseView.js";
import { AssignmentView } from "../view/AssignmentView.js";
import { StudyPlansView } from "../view/StudyPlansView.js";

import { HomeController, glHomeModel } from "./HomeController.js";
import { ProfileController } from "./ProfileController.js";
import { CourseController } from "./CourseController.js";
import { AssignmentController } from "./AssignmentController.js";
import { Router } from "./Router.js";

import {
    loginFirebase,
    logoutFirebase,
    createAccount,
    watchAuthState
} from "./firebase_auth.js";

import {
    startSpinner,
    stopSpinner
} from "../view/util.js";

// Application routes.
const routes = [
    {
        path: "/",
        view: HomeView,
        controller: HomeController
    },
    {
        path: "/courses",
        view: CourseView,
        controller: CourseController
    },
    {
        path: "/assignments",
        view: AssignmentView,
        controller: AssignmentController
    },
    {
        path: "/study-plans",
        view: StudyPlansView,
        controller: AssignmentController
    },
    {
        path: "/profile",
        view: ProfileView,
        controller: ProfileController
    }
];

export const router = new Router(routes);

// Initialize the AI controls once for the assignment modal.
initializeAIPlanUI();

// Update the interface when Firebase Authentication changes.
watchAuthState(async user => {
    const loginDiv = document.getElementById("loginDiv");
    const createAccountDiv =
        document.getElementById("createAccountDiv");
    const navMenu =
        document.getElementById("navMenuContainer");
    const spaRoot =
        document.getElementById("spaRoot");

    if (user) {
        loginDiv.classList.add("d-none");
        createAccountDiv.classList.add("d-none");

        navMenu.classList.remove("d-none");
        spaRoot.classList.remove("d-none");

        await router.navigate(window.location.pathname);

    } else {
        navMenu.classList.add("d-none");
        spaRoot.classList.add("d-none");

        spaRoot.innerHTML = "";
        router.currentView = null;
        glHomeModel.reset();

        createAccountDiv.classList.add("d-none");
        loginDiv.classList.remove("d-none");
    }
});

// Navigate between SPA pages without reloading.
document.addEventListener("click", function (e) {
    const link = e.target.closest("[data-path]");

    if (!link) return;

    e.preventDefault();

    router.navigate(link.getAttribute("data-path"));
});

// Login.
document.forms.loginForm.onsubmit = async function (e) {
    e.preventDefault();

    const email = e.target.email.value;
    const password = e.target.password.value;

    startSpinner();

    try {
        await loginFirebase(email, password);
        console.log("user logged in:", email);

    } catch (error) {
        console.error("error logging in", error);

        alert(
            "Sign in failed: " +
            error.code + ", " +
            error.message
        );

    } finally {
        stopSpinner();
    }
};

// Logout.
document.getElementById("logoutButton").onclick =
    async function () {

        startSpinner();

        try {
            await logoutFirebase();
            console.log("user logged out");

        } catch (error) {
            console.error("error logging out", error);

            alert(
                "Sign out failed: " +
                error.code + ", " +
                error.message
            );

        } finally {
            stopSpinner();
        }
    };

// Create account.
document.forms.createAccountForm.onsubmit =
    async function (e) {

        e.preventDefault();

        const email = e.target.email.value;
        const emailConfirm = e.target.emailConfirm.value;

        if (email !== emailConfirm) {
            alert("Emails do not match");
            return;
        }

        startSpinner();

        try {
            await createAccount(
                email,
                e.target.password.value
            );

        } catch (error) {
            console.error("Error creating account:", error);

            alert(
                "Create account failed: " +
                error.code + ", " +
                error.message
            );

        } finally {
            stopSpinner();
        }
    };

// Switch to the account creation form.
document.getElementById("goToCreateAccount").onclick =
    function () {

        document.getElementById("loginDiv")
            .classList.add("d-none");

        document.getElementById("createAccountDiv")
            .classList.remove("d-none");

        document.forms.createAccountForm.reset();
    };

// Switch back to login.
document.getElementById("goToLogin").onclick =
    function () {

        document.getElementById("createAccountDiv")
            .classList.add("d-none");

        document.getElementById("loginDiv")
            .classList.remove("d-none");
    };
