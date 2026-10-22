import { HomeModel } from "../model/HomeModel.js";

// Keep the shared model because Firebase resets it after logout.
export const glHomeModel = new HomeModel();

export class HomeController {
    // instance variables
    model = null;
    view = null;

    constructor() {
        this.model = glHomeModel;
    }

    setView(view) {
        this.view = view;
    }

    // Later we will load actual assignment counts from Firestore.
    // The old Lab 2 number generator is no longer needed.
}
