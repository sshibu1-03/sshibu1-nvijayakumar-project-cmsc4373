import { HomeView } from "../view/Homeview.js";
import { ProfileView } from "../view/ProfileView.js";
import { HomeController } from "./HomeController.js";
import { ProfileController } from "./ProfileController.js";
import { Router } from "./Router.js";
import { loginFirebase, logoutFirebase } from "./firebase_auth.js";


document.getElementById("appHeader").textContent = "Cloud Web Template";
document.title = "App Template";

const routes = [
    { path: "/", view: HomeView, controller: HomeController },
    { path: "/profile", view: ProfileView, controller: ProfileController }
];

// create a instance of router
export const router = new Router(routes);
router.navigate(window.location.pathname);

const meunItems = document.querySelectorAll("a[data-path]");
meunItems.forEach(item => {
    item.onclick = function (e) {
        const path = item.getAttribute("data-path");
        router.navigate(path);
    }
});


// login form
document.forms.loginForm.onsubmit = async function (e) {
    e.preventDefault(); // prevent from page reload
    const email = e.target.email.value;
    const password = e.target.password.value;
    try {
        await loginFirebase(email, password);
        console.log("user logged in: ", email);
    } catch (e) {
        console.error("error logging in", e);
        const errorCode = e.code;
        const errorMessage = e.message;
        alert("sign in failed: " + errorCode + ", " + errorMessage);
    }
}

//logout button
document.getElementById("logoutButton").onclick = async function (e) {
    try {
        await logoutFirebase();
        console.log("user logged out");
    } catch (e) {
        console.error("error logging out", e);
        const errorCode = e.code;
        const errorMessage = e.message;
        alert("sign out failed: " + errorCode + ", " + errorMessage);
    }
}