import { HomeModel } from "../model/HomeModel.js";

// The login listener calls reset() when the user logs out.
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

    // Request dashboard information from the model.
    async getDashboard(uid) {
        return await this.model.getDashboard(uid);
    }
}
