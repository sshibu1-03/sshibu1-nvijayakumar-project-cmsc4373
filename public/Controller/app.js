import { HomeView } from "../view/HomeView.js";
import { ProfileView } from "../view/ProfileView.js";
import { CourseView } from "../view/CourseView.js";
import { AssignmentView } from "../view/AssignmentView.js";
import { HomeController, glHomeModel } from "./HomeController.js";
import { ProfileController } from "./ProfileController.js";
import { CourseController } from "./CourseController.js";
import { AssignmentController } from "./AssignmentController.js";
import { Router } from "./Router.js";
import { loginFirebase, logoutFirebase, createAccount, watchAuthState } from "./firebase_auth.js";
import { startSpinner, stopSpinner } from "../view/util.js";

// The Router still uses the View and Controller classes from our Lab 2 template.
const routes = [
    { path: "/", view: HomeView, controller: HomeController },
    { path: "/courses", view: CourseView, controller: CourseController },
    { path: "/assignments", view: AssignmentView, controller: AssignmentController },
    { path: "/profile", view: ProfileView, controller: ProfileController }
];

export const router = new Router(routes);

// Set up the screen after Firebase finishes checking the login session.
// Keeping the auth listener here prevents a circular import with the Views.
watchAuthState(async user => {
    const loginDiv = document.getElementById("loginDiv");
    const createAccountDiv = document.getElementById("createAccountDiv");
    const navMenu = document.getElementById("navMenuContainer");
    const spaRoot = document.getElementById("spaRoot");

    if (user) {
        loginDiv.classList.add("d-none");
        createAccountDiv.classList.add("d-none");
        navMenu.classList.remove("d-none");
        spaRoot.classList.remove("d-none");

        // Now currentUser is available and the Router can render the view.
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

// Buttons and links marked data-path navigate without reloading the browser.
document.addEventListener("click", function (e) {
    const link = e.target.closest("[data-path]");
    if (!link) return;

    e.preventDefault();
    router.navigate(link.getAttribute("data-path"));
});

// The following handlers use the professor's Firebase helper functions.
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
        alert("Sign in failed: " + error.code + ", " + error.message);
    } finally {
        stopSpinner();
    }
};

// Sign out; the auth listener above will return to the Login screen.
document.getElementById("logoutButton").onclick = async function () {
    startSpinner();
    try {
        await logoutFirebase();
        console.log("user logged out");
    } catch (error) {
        console.error("error logging out", error);
        alert("Sign out failed: " + error.code + ", " + error.message);
    } finally {
        stopSpinner();
    }
};

// Existing registration form, with the same Firebase helper.
document.forms.createAccountForm.onsubmit = async function (e) {
    e.preventDefault();
    const email = e.target.email.value;
    const emailConfirm = e.target.emailConfirm.value;

    if (email !== emailConfirm) {
        alert("Emails do not match");
        return;
    }

    startSpinner();
    try {
        await createAccount(email, e.target.password.value);
    } catch (error) {
        console.error("Error creating account:", error);
        alert("Create account failed: " + error.code + ", " + error.message);
    } finally {
        stopSpinner();
    }
};

// Switch between the two existing authentication forms.
document.getElementById("goToCreateAccount").onclick = function () {
    document.getElementById("loginDiv").classList.add("d-none");
    document.getElementById("createAccountDiv").classList.remove("d-none");
    document.forms.createAccountForm.reset();
};

document.getElementById("goToLogin").onclick = function () {
    document.getElementById("createAccountDiv").classList.add("d-none");
    document.getElementById("loginDiv").classList.remove("d-none");
};
