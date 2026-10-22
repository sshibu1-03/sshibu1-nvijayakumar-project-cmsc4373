import { ProfileModel } from "../model/ProfileModel.js";

export class ProfileController {
    // instance variables
    model = null;
    view = null;

    constructor() {
        this.model = new ProfileModel();
    }

    setView(view) {
        this.view = view;
    }

    // Send the name change to the model.
    async saveName(user, name) {
        await this.model.updateName(user, name);
    }
}
