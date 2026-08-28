import { HomeView } from "../view/Homeview.js";
import { ProfileView } from "../view/ProfileView.js";
import { HomeController } from "./HomeController.js";
import { ProfileController } from "./ProfileController.js";
import { Router } from "./Router.js";

document.getElementById("appHeader").textContent = "Cloud Web Template";
document.title = "App Template";

const routes = [
    { path: "/", view: HomeView, controller: HomeController },
    { path: "/profile", view: ProfileView, controller: ProfileController }
];

// create a instance of router
const router = new Router(routes);
router.navigate(window.location.pathname);

const meunItems = document.querySelectorAll("a[data-path]");
meunItems.forEach(item => {
    item.onclick = function (e) {
        const path = item.getAttribute("data-path");
        router.navigate(path);
    }
});


// login form
document.forms.loginForm.onsubmit = function (e) {
    e.preventDefault(); // prevent from page reload
    console.log("login form submitted", e.target.email.value, e.target.password.value);
}

//logout button
document.getElementById("logoutButton").onclick = function (e) {
    console.log("logout button clicked");
}